from pathlib import Path
import re,urllib.request,hashlib,json
root=Path(__file__).resolve().parent.parent
folder=root/'assets/vendor';folder.mkdir(parents=True,exist_ok=True)
urls=set()
for p in root.glob('*/code.html'):
 urls.update(re.findall(r'(?:src|href)="(https://(?:cdn\.tailwindcss\.com|fonts\.googleapis\.com)[^"]*)"',p.read_text()))
manifest=[]
for raw in sorted(urls):
 url=raw.replace('&amp;','&'); suffix='.js' if 'cdn.tailwind' in url else '.css'
 name=hashlib.sha256(url.encode()).hexdigest()[:16]+suffix
 try:
  req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
  data=urllib.request.urlopen(req,timeout=30).read().decode()
  if suffix=='.css':
   for remote in set(re.findall(r'url\((https://[^)]+)\)',data)):
    fontname=hashlib.sha256(remote.encode()).hexdigest()[:20]+'.'+remote.split('?')[0].split('.')[-1]
    (folder/fontname).write_bytes(urllib.request.urlopen(remote,timeout=30).read())
    data=data.replace(remote,'./'+fontname)
  (folder/name).write_text(data)
  for p in root.glob('*/code.html'):
   s=p.read_text().replace(raw,'../assets/vendor/'+name);p.write_text(s)
  manifest.append({'source':url,'local':'assets/vendor/'+name})
 except Exception as e:manifest.append({'source':url,'error':str(e)})
(root/'assets/vendor-manifest.json').write_text(json.dumps(manifest,indent=2))
print(manifest)
