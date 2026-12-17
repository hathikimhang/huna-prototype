"""Cache only byte-identical resources already referenced by the export; no replacements."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import urllib.request,re,hashlib,json
root=Path(__file__).resolve().parent.parent
paths=list(root.glob('*/code.html'))+list((root/'assets/js').glob('*.js'))
urls=set()
for p in paths:
 urls.update(re.findall(r'https://lh3\.googleusercontent\.com/[^\s\"\'<>`)}]+',p.read_text()))
def get(url):
 name=hashlib.sha256(url.encode()).hexdigest()[:20]+'.img'
 path=root/'assets/images'/name
 try:
  path.parent.mkdir(exist_ok=True,parents=True)
  if not path.exists():
   with urllib.request.urlopen(url,timeout=25) as r:
    if not r.headers.get('Content-Type','').startswith('image/'): raise ValueError('Original URL did not return image data; kept original URL')
    path.write_bytes(r.read())
  return url,'../assets/images/'+name,None
 except Exception as e:return url,None,str(e)
results=list(ThreadPoolExecutor(max_workers=10).map(get,sorted(urls)))
for p in paths:
 s=p.read_text()
 for url,local,error in results:
  if local:s=s.replace(url,local)
 p.write_text(s)
# Trích xuất đúng ảnh favicon từ màn hình Nhận diện thương hiệu được cung cấp.
s=(root/'design-system/brand-identity.html').read_text()
for size in (16,32,192):
 m=re.search(r'<img src="([^"]+)" alt="Huna HU Monogram '+str(size)+'px"',s)
 if m:
  for p in root.glob('*/code.html'):
   t=p.read_text(); t=re.sub(r'(?:\.\./)+images/favicon-hu-'+str(size)+r'\.png',m[1],t);p.write_text(t)
(root/'assets/asset-manifest.json').write_text(json.dumps([{'source':a,'local':b,'error':c} for a,b,c in results],indent=2))
print('Cached',sum(b is not None for a,b,c in results),'of',len(results),'original images')
