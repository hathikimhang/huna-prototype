"""Audit original image references and explicitly map supplied originals. No runtime hooks.
Audit: python3 tools/image_assets.py audit [--fetch]
Apply: python3 tools/image_assets.py apply --replacements supplied.json [--write]
All imports must decode in Chromium before source changes. No authentication/cookies.
"""
from pathlib import Path
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timezone
from collections import Counter
import argparse,csv,hashlib,html,json,mimetypes,os,re,shutil,subprocess,tempfile,urllib.request,urllib.error
ROOT=Path(__file__).resolve().parent.parent
FOLDERS=['brand','banners','products/clothing','products/jewelry','collections','blog','virtual-tryon','illustrations']
REMOTE=re.compile(r'https?://[^\s\"\'<>`)}\\]+')
IMAGE_EXT=re.compile(r'\.(png|jpe?g|webp|gif|avif|svg|ico|bmp)(?:[?#].*)?$',re.I)
def digest(s):return hashlib.sha256(s.encode()).hexdigest()
def image_id(url):return 'IMG-'+digest(url)[:12].upper()
def runtime_files(root):
 return sorted(set(root.glob('*/code.html'))|set((root/'assets').rglob('*.js'))|set((root/'assets').rglob('*.css'))|{root/'index.html'})
def dump(path,value):path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def timestamp():return datetime.now(timezone.utc).isoformat()
def sniff(data):
 if data.startswith(b'\x89PNG\r\n\x1a\n'):return 'image/png','.png'
 if data.startswith(b'\xff\xd8\xff'):return 'image/jpeg','.jpg'
 if data[:6] in (b'GIF87a',b'GIF89a'):return 'image/gif','.gif'
 if data[:4]==b'RIFF' and data[8:12]==b'WEBP':return 'image/webp','.webp'
 if data[:4]==b'\0\0\1\0':return 'image/x-icon','.ico'
 if data[:2]==b'BM':return 'image/bmp','.bmp'
 if data[4:8]==b'ftyp' and any(x in data[8:40] for x in (b'avif',b'avis')):return 'image/avif','.avif'
 if re.search(br'<svg(?:\s|>)',data[:8192],re.I):return 'image/svg+xml','.svg'
 return None,None
class Scanner(HTMLParser):
 def __init__(self,path,screen,add,dynamic,metadata):
  super().__init__(convert_charrefs=True);self.path=path;self.screen=screen;self.add=add;self.dynamic=dynamic;self.metadata=metadata;self.stack=[]
 def section(self):
  candidates=[a.get('id') or a.get('aria-label') or a.get('data-component-id') or t for t,a in self.stack if t in ('section','main','header','footer','article','figure','head','aside')]
  return ' > '.join(candidates[-3:]) or 'Page'
 def record(self,url,kind,desc=''):
  url=html.unescape(url.strip())
  if not url or url.startswith('#'):return
  item={'source_file':self.path,'screens':[self.screen],'line':self.getpos()[0],'section':self.section(),'binding':kind,'description':desc}
  if '${' in url or url.startswith(('blob:','data:')):
   self.dynamic.append(dict(item,expression=url));return
  self.add(url,item)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag not in ('img','link','meta','input','source','br','hr'):self.stack.append((tag,a))
  desc=a.get('alt') or a.get('title') or a.get('aria-label') or ''
  if tag=='img' or (tag=='input' and a.get('type')=='image'):
   if a.get('src'):self.record(a['src'],'img src',desc)
   for key in ('data-src','data-lazy-src'):
    if a.get(key):self.record(a[key],key,desc)
  if a.get('srcset'):
   # URL ảnh trong srcset nguồn không chứa dấu phẩy; data URL được theo dõi như dữ liệu động.
   for candidate in a['srcset'].split(','):self.record(candidate.strip().split(' ')[0],'srcset',desc)
  if tag=='link' and any(x in a.get('rel','').lower() for x in ('icon','apple-touch')):self.record(a.get('href',''),'favicon',a.get('sizes','favicon'))
  if tag=='meta' and a.get('property') in ('og:image','twitter:image'):self.record(a.get('content',''),'social image',desc)
  for k,v in a.items():
   if k in ('data-gallery-src','poster'):self.record(v,k,desc)
   if k=='style':
    for url in re.findall(r'url\([\"\']?([^\)\"\']+)',v):self.record(url,'CSS inline background',desc)
   if k.startswith('data-stitch-original'):
    self.metadata.append({'file':self.path,'line':self.getpos()[0],'attribute':k,'value':v,'scope':'export metadata, not a runtime request'})
 def handle_endtag(self,tag):
  for i in range(len(self.stack)-1,-1,-1):
   if self.stack[i][0]==tag:self.stack=self.stack[:i];break

def category(usage,url):
 text=(' '.join(x.get('description','')+' '+x.get('section','')+' '+x.get('legacy_hint','') for x in usage)).lower()
 if any(x['binding']=='favicon' for x in usage) or any(x in text for x in ['huna — fashion','monogram','logo-header','logo-footer','brand-logo']):return 'brand'
 if any(x in text for x in ['hero-banner','page-title-banner','hero_jewelry','hero_apparel']):return 'banners'
 if any(x in text for x in ['collection','bộ sưu tập','b_s_u_t_p']) and any('collection' in x.get('section','').lower() for x in usage):return 'collections'
 if any(x in text for x in ['article-hero','blog','article_detail','journal']):return 'blog'
 if any(x in text for x in ['resultimg','preview','ảnh cá nhân','người mẫu mẫu','sample','tryon','try-on','studio','workspace']):return 'virtual-tryon'
 if any(x in text for x in ['nhẫn','vòng','khuyên','hoa tai','dây chuyền','jewelry','pendant','earring','ring','bangle','cuff']):return 'products/jewelry'
 if any(x in text for x in ['đầm','váy','áo','quần','clothing','apparel','blazer','linen','shirt','dress','knit','trouser']):return 'products/clothing'
 if any(x in text for x in ['collection','b_s_u_t_p']):return 'collections'
 return 'illustrations'

def scan(root):
 entries={};dynamic=[];metadata=[];screens={};sources=runtime_files(root)
 previous=json.loads((root/'data/IMAGE_MAPPING.json').read_text()) if (root/'data/IMAGE_MAPPING.json').exists() else {'assets':[]}
 previous_by_url={a['original_url']:a for a in previous['assets']}
 local_originals={(root/a['local_path']).resolve():a['original_url'] for a in previous['assets'] if a.get('local_path')}
 for p in root.glob('*/code.html'):
  s=p.read_text();m=re.search(r'<title>(.*?)</title>',s,re.S);screens[p.relative_to(root).as_posix()]=html.unescape(m[1].strip()) if m else p.parent.name
 consumers={}
 for screen in screens:
  p=root/screen
  for value in re.findall(r'<(?:script|link)[^>]*\b(?:src|href)="([^"]+\.(?:js|css)(?:[?][^"]*)?)"',p.read_text()):
   if not value.startswith(('http:','https:')):consumers.setdefault((p.parent/value.split('?')[0]).resolve(),[]).append(screen)
 def add(url,item):
  if not url.startswith(('http:','https:','data:','blob:')):
   file=root/item['source_file'];base=file.parent
   if file.suffix=='.js' and consumers.get(file.resolve()):base=(root/consumers[file.resolve()][0]).parent
   url=local_originals.get((base/url.split('?')[0].split('#')[0]).resolve(),url)
  entries.setdefault(url,[]).append(item)
 for p in sources:
  if not p.exists():continue
  rel=p.relative_to(root).as_posix();s=p.read_text()
  if p.suffix=='.html':Scanner(rel,rel,add,dynamic,metadata).feed(s)
  bindings=[]
  if p.suffix=='.html':
   bindings.extend((m.start(1),m[1],'JavaScript literal',m[0]) for m in re.finditer(r'<script[^>]*>(.*?)</script>',s,re.S) if m[1].strip())
   bindings.extend((m.start(1),m[1],'CSS background',m[0]) for m in re.finditer(r'<style[^>]*>(.*?)</style>',s,re.S))
  else:bindings=[(0,s,'JavaScript literal' if p.suffix=='.js' else 'CSS background',s)]
  for start,body,binding,whole in bindings:
   hints=[]
   if binding=='JavaScript literal':
    attr=re.search(r'data-stitch-original-script="([^"]+)"',whole)
    if attr:hints=[x.split('===',1)[-1] for x in attr[1].split('|||')]
    candidates=list(re.finditer(r'''https?://[^\s"'<>`)}\\]+|(?:\.\.?/)+(?:assets/)?images/[^\s"'<>`)}\\]+''',body))
   else:candidates=list(re.finditer(r'url\([\"\']?([^\)\"\']+)',body))
   for i,m in enumerate(candidates):
    url=m[0] if binding=='JavaScript literal' else m[1]
    if not ('googleusercontent.com' in url or IMAGE_EXT.search(url) or url.startswith(('data:image/','blob:'))):continue
    line=s.count('\n',0,start+m.start())+1
    surrounding=body[max(0,m.start()-250):m.start()]
    names=re.findall(r'''(?:name|alt|label)\s*:\s*['"]([^'"]+)['"]''',surrounding)
    desc=names[-1] if names else ''
    prop=re.search(r'(\w+)\s*:\s*[\"\']?$',surrounding)
    item={'source_file':rel,'screens':[rel] if p.suffix=='.html' else consumers.get(p.resolve(),[]), 'line':line,'section':('Shared engine / ' if p.suffix=='.js' else 'Page script / ')+(prop[1] if prop else binding),'binding':binding,'description':desc}
    if len(hints)==len(candidates):item['legacy_hint']=hints[i]
    if '${' in url or url.startswith(('blob:','data:')):dynamic.append(dict(item,expression=url))
    else:add(html.unescape(url),item)
   if binding=='JavaScript literal':
    for m in re.finditer(r'''(?:\b(?:src|srcset)\s*=\s*["']([^"']*[\$][{][^"']+)["']|\.src\s*=\s*([^;\n]+))''',body):
     dynamic.append({'source_file':rel,'line':s.count('\n',0,start+m.start())+1,'binding':'dynamic image assignment','expression':m[1] or m[2],'screens':[rel] if p.suffix=='.html' else consumers.get(p.resolve(),[])})
 assets=[]
 for url,usage in sorted(entries.items()):
  cat=category(usage,url);key=image_id(url)
  hints=sorted(set(x['legacy_hint'] for x in usage if x.get('legacy_hint')))
  base=Path(hints[0]).stem if hints else ('favicon' if any(x['binding']=='favicon' for x in usage) else cat.split('/')[-1])
  base=re.sub('[^a-zA-Z0-9_-]','-',base).strip('-') or 'image'
  extension=Path(hints[0]).suffix if hints else '.png'
  assets.append({'image_id':key,'original_url':url,'category':cat,'suggested_local_path':f'assets/images/{cat}/{base}-{key[4:].lower()}{extension}', 'local_path':None,'applied':False,'source_occurrence_count':len(usage),'html_files':sorted(set(f for x in usage for f in x['screens'])),'descriptions':sorted(set(x['description'] for x in usage if x['description'])),'legacy_hints':hints,'usages':usage,'http':{'classification':'not_checked'},'browser':{'loaded':False,'status':'not_checked'}})
 for a in assets:
  old=previous_by_url.get(a['original_url'])
  if old:
   for key in ['local_path','applied','supplied_sha256','downloaded_from_original','suggested_local_path','restored_at']:
    if key in old:a[key]=old[key]
 return assets,{'checked_at':timestamp(),'screens':screens,'dynamic_bindings':dynamic,'export_metadata':metadata,'source_files':[p.relative_to(root).as_posix() for p in sources if p.exists()],'coverage':{'img_src':True,'srcset':'parsed; '+str(sum('srcset=' in p.read_text() for p in sources if p.exists()))+' source files contain srcset','css_url':True,'inline_and_shared_javascript':True,'favicon':True,'dynamic_urls':'catalog literals plus dynamic binding inventory; user file/blob/data values are not fixed original URLs'}}

class Redirects(urllib.request.HTTPRedirectHandler):
 def __init__(self):self.chain=[]
 def redirect_request(self,req,fp,code,msg,headers,newurl):
  self.chain.append({'status':code,'from':req.full_url,'to':newurl})
  return super().redirect_request(req,fp,code,msg,headers,newurl)
def fetch(asset,root,download):
 url=asset['original_url'];redirects=Redirects();result={'checked_at':timestamp(),'method':'GET','redirect_chain':redirects.chain}
 if not url.startswith(('https://','http://')):
  base=root/asset['usages'][0]['source_file'];path=(base.parent/url).resolve();data=path.read_bytes() if path.exists() else b'';mime,ext=sniff(data)
  return dict(result,classification='local_candidate' if mime else 'missing_local_file',content_type=mime,byte_count=len(data))
 try:
  opener=urllib.request.build_opener(redirects)
  with opener.open(urllib.request.Request(url,headers={'User-Agent':'Huna-Asset-Audit/1.0'}),timeout=25) as response:
   data=response.read(30*1024*1024+1);ctype=response.headers.get('Content-Type','').split(';')[0];final=response.url
   result.update(status=response.status,content_type=ctype,final_url=final,byte_count=len(data))
   mime,ext=sniff(data)
   if 'accounts.google.com' in final or (ctype=='text/html' and b'accounts.google.com' in data[:100000]):result['classification']='google_login_html'
   elif not ctype.startswith('image/'):result['classification']='non_image_response'
   elif not mime:result['classification']='invalid_image_bytes'
   elif len(data)>30*1024*1024:result['classification']='image_exceeds_download_limit'
   else:
    result.update(classification='image_bytes_received',sha256=hashlib.sha256(data).hexdigest(),detected_mime=mime)
    if download:
     relative=str(Path(asset['suggested_local_path']).with_suffix(ext));target=root/relative;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data);asset['local_path']=relative;asset['downloaded_from_original']=True
 except urllib.error.HTTPError as e:result.update(classification='http_error',status=e.code,content_type=(e.__dict__.get('hdrs') or {}).get('Content-Type'),final_url=e.__dict__.get('url',url))
 except Exception as e:result.update(classification='network_error',error=str(e))
 return result

def export(root,mapping):
 assets=mapping['assets'];screens=mapping['audit']['screens']
 for a in assets:
  kind=a['http']['classification'];loaded=a.get('browser',{}).get('loaded',False)
  a['status']='browser_verified' if loaded else 'pending_site_verification' if a.get('applied') else kind
  a['handling']='Local đã xác nhận decode; có thể áp dụng mapping' if loaded else 'Cần ảnh gốc; không đăng nhập hoặc vượt xác thực' if kind=='google_login_html' else 'Chờ xác nhận URL local trong trình duyệt' if a.get('applied') else 'Chờ kiểm tra trình duyệt' if kind in ('image_bytes_received','local_candidate') else 'Kiểm tra nguồn hoặc cung cấp ảnh gốc; giữ nguyên URL'
 summary={'unique_image_urls':len(assets),'local_downloads':sum(bool(a.get('downloaded_from_original')) for a in assets),'local_image_files':sum(bool(a.get('local_path')) for a in assets),'supplied_originals':sum(bool(a.get('applied')) for a in assets),'browser_verified_images':sum(a.get('browser',{}).get('loaded',False) for a in assets),'unavailable_images':sum(not a.get('browser',{}).get('loaded',False) for a in assets),'http_classifications':dict(Counter(a['http']['classification'] for a in assets)),'affected_screens':sorted({f for a in assets if not a.get('browser',{}).get('loaded',False) for f in a['html_files']}),'runtime_files_unchanged_by_audit':True}
 mapping['summary']=summary;dump(root/'data/IMAGE_MAPPING.json',mapping)
 columns=['Image ID','Original URL','File HTML sử dụng','Tên màn hình','Section','Loại hình ảnh','Mô tả hình ảnh','Số lần sử dụng','Trạng thái tải','Tên file local đề xuất','Phương án xử lý']
 with (root/'data/IMAGE_ASSET_INVENTORY.csv').open('w',encoding='utf-8-sig',newline='') as handle:
  writer=csv.writer(handle);writer.writerow(columns)
  for a in assets:
   sections=sorted({x['source_file']+':'+str(x['line'])+' — '+x['section']+' ('+x['binding']+')' for x in a['usages']})
   writer.writerow([a['image_id'],a['original_url'],'; '.join(a['html_files']),'; '.join(screens.get(f,f) for f in a['html_files']),'; '.join(sections),a['category'],'; '.join(a['descriptions']),a['source_occurrence_count'],a['status'],a.get('local_path') or a['suggested_local_path'],a['handling']])
 lines=['# Missing Image Assets — Huna','','Audit chỉ quản lý ảnh. Không sửa HTML layout, object-fit, container, CSS, routing hoặc interaction.','',f"- URL ảnh duy nhất: **{summary['unique_image_urls']}**.",f"- File ảnh tải local: **{summary['local_downloads']}**.",f"- Ảnh xác nhận decode trong trình duyệt: **{summary['browser_verified_images']}**.",f"- Chưa hiển thị được trong browser: **{summary['unavailable_images']}**.",f"- Màn hình có tham chiếu ảnh bị ảnh hưởng: **{len(summary['affected_screens'])}**.",'','## Phân biệt trạng thái','','`google_login_html`: phản hồi là HTML Google sign-in, kể cả khi HTTP cuối là 200. Không coi là tải ảnh thành công. `http_error`, `network_error`, `non_image_response`, `invalid_image_bytes` là lỗi khác, không gộp thành yêu cầu đăng nhập. Chỉ `browser_verified` mới được xem là ảnh đã khôi phục. Chi tiết status/content-type/final URL/redirect chain và naturalWidth/naturalHeight ở `IMAGE_MAPPING.json`.','','Số lần sử dụng trong CSV là số tham chiếu literal trong source (không nhân bản shared JavaScript theo số màn hình). Danh sách HTML bao gồm cả màn hình có thể dùng ảnh qua engine chung; không khẳng định ảnh nào cũng đang hiển thị ở trạng thái mặc định. Các binding `${...}`, `.src = ...` và upload/blob được lưu riêng trong mapping để tránh tạo URL ảnh giả. `data-stitch-original-script` chỉ là metadata export, không được đếm như request ảnh.','','## Danh sách ảnh thiếu','','| Image ID | Loại | Trạng thái | Mô tả | Đích local dự kiến |','|---|---|---|---|---|']
 for a in assets:
  if not a.get('browser',{}).get('loaded',False):lines.append('| '+a['image_id']+' | '+a['category']+' | '+a['status']+' | '+(' / '.join(a['descriptions'][:3]) or 'Xem vị trí source trong mapping').replace('|','/')+' | `'+a['suggested_local_path']+'` |')
 lines+=['','## Các màn hình bị ảnh hưởng','','| HTML | Tên màn hình |','|---|---|']
 lines += ['| `'+f+'` | '+screens.get(f,f).replace('|','/')+' |' for f in summary['affected_screens']]
 lines+=['','## Cung cấp và áp dụng ảnh gốc','','Xem `IMAGE_ASSETS.md`. Dùng Image ID thay vì đoán ảnh từ tên file. Audit không áp dụng mapping khi chưa có ảnh hợp lệ. Không dùng random image, placeholder hoặc ảnh thay thế. Import phải được decode thực tế trong Chromium trước khi ghi source. Sau apply, reset dữ liệu demo để bỏ URL cũ đã nằm trong LocalStorage; chạy lại 33 checks, visual regression và build.']
 (root/'docs/MISSING_IMAGES.md').write_text('\n'.join(lines)+'\n')
 dump(root/'tests/image-asset-summary.json',summary)

def apply(root,replacements,write):
 mapping=json.loads((root/'data/IMAGE_MAPPING.json').read_text());byid={a['image_id']:a for a in mapping['assets']}; supplied=json.loads(replacements.read_text());plan=[]
 for key,name in supplied.items():
  if key not in byid:raise ValueError('Unknown Image ID: '+key)
  a=byid[key];source=Path(name).expanduser();source=source if source.is_absolute() else replacements.parent/source
  data=source.read_bytes();mime,ext=sniff(data)
  if not mime:raise ValueError('Not recognized image bytes: '+key)
  relative=str(Path(a['suggested_local_path']).with_suffix(ext));destination=root/relative
  if not destination.resolve().is_relative_to((root/'assets/images').resolve()):raise ValueError('Unsafe local mapping path')
  if destination.exists() and destination.read_bytes()!=data:raise ValueError('Local image already exists with different bytes: '+relative)
  plan.append({'image_id':key,'source':str(source.resolve()),'local_path':relative,'mime':mime,'sha256':hashlib.sha256(data).hexdigest()})
 # Bắt buộc giải mã ảnh bằng trình duyệt ngay cả khi chạy thử để kiểm tra byte thực tế thay vì chỉ xem đuôi tệp.
 with tempfile.NamedTemporaryFile(mode='w',suffix='.json',delete=False) as handle:json.dump(plan,handle);planfile=handle.name
 try:
  result=subprocess.run(['node',str(ROOT/'tools/image_decode.cjs'),planfile],capture_output=True,text=True,check=True)
  decoded=json.loads(result.stdout)
 finally:Path(planfile).unlink(missing_ok=True)
 for p in plan:
  evidence=decoded[p['image_id']]
  if not evidence.get('loaded'):raise ValueError('Browser cannot decode supplied image: '+p['image_id'])
  p['browser']=evidence
 changes={}
 for file in runtime_files(root):
  if not file.exists():continue
  old=file.read_text();new=old
  for item in plan:
   a=byid[item['image_id']];target=root/item['local_path']
   if file.suffix=='.js':
    # Chuỗi đường dẫn ảnh trong JS được phân giải tương đối theo tài liệu HTML, không theo thư mục script.
    consumers=[root/f for f in a['html_files']]
    depths={len(f.parent.relative_to(root).parts) for f in consumers}
    if len(depths)>1:raise ValueError('Mixed HTML depths require explicit mapping for shared JS')
    base=consumers[0].parent if consumers else root/'screen'
   else:base=file.parent
   replacement=os.path.relpath(target,base).replace(os.sep,'/')
   previous_local=os.path.relpath(root/a['local_path'],base).replace(os.sep,'/') if a.get('local_path') else None
   for previous in set(filter(None,[a['original_url'],html.escape(a['original_url'],quote=True),previous_local])):
    new=re.sub(re.escape(previous)+r'''(?=["'\s<)>`]|$)''',lambda _:replacement,new)
  if new!=old:changes[file]=new
 print(json.dumps({'write':write,'images':plan,'changed_files':[str(p.relative_to(root)) for p in changes]},ensure_ascii=False,indent=2))
 if not write:return
 backup=root/'backups'/('images-before-apply-'+datetime.now().strftime('%Y%m%dT%H%M%S%f'))
 for file in changes:
  to=backup/file.relative_to(root);to.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(file,to)
 backup.mkdir(parents=True,exist_ok=True);shutil.copy2(root/'data/IMAGE_MAPPING.json',backup/'IMAGE_MAPPING.json')
 for item in plan:
  target=root/item['local_path'];target.parent.mkdir(parents=True,exist_ok=True);
  if Path(item['source']).resolve()!=target.resolve():shutil.copy2(item['source'],target)
 for file,new in changes.items():file.write_text(new)
 for item in plan:
  a=byid[item['image_id']];a.update(local_path=item['local_path'],applied=True,browser={'loaded':False,'status':'pending_site_verification','supplied_bytes_decode':item['browser']},supplied_sha256=item['sha256'],restored_at=timestamp())
 export(root,mapping)

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--root',type=Path,default=ROOT);sub=parser.add_subparsers(dest='command',required=True)
 audit=sub.add_parser('audit');audit.add_argument('--fetch',action='store_true');audit.add_argument('--download',action='store_true')
 sub.add_parser('finalize')
 ap=sub.add_parser('apply');ap.add_argument('--replacements',required=True,type=Path);ap.add_argument('--write',action='store_true')
 args=parser.parse_args();root=args.root.resolve()
 if args.command=='audit':
  for name in FOLDERS:
   directory=root/'assets/images'/name;directory.mkdir(parents=True,exist_ok=True);(directory/'.gitkeep').touch()
  assets,auditinfo=scan(root)
  mapping={'schema_version':1,'audit':auditinfo,'assets':assets,'notes':['Original URLs are identity keys; deduplicated only by exact URL.','Shared JS consumers include potential usage, not just default visible state.','Downloaded image bytes are never marked restored until browser decoding passes.']}
  if args.fetch:
   def check(a):a['http']=fetch(a,root,args.download);return a
   mapping['assets']=list(ThreadPoolExecutor(max_workers=8).map(check,assets))
  export(root,mapping);print(json.dumps(mapping['summary'],ensure_ascii=False))
 elif args.command=='finalize':export(root,json.loads((root/'data/IMAGE_MAPPING.json').read_text()))
 else:apply(root,args.replacements.resolve(),args.write)
if __name__=='__main__':main()
