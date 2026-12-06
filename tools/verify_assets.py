from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import urllib.request,json
root=Path(__file__).resolve().parent.parent
manifest=json.loads((root/'assets/asset-manifest.json').read_text())
def verify(row):
 result={'source':row['source']}
 try:
  req=urllib.request.Request(row['source'],method='HEAD')
  with urllib.request.urlopen(req,timeout=20) as response:
   result.update(status=response.status,finalURL=response.url,contentType=response.headers.get('Content-Type',''))
   result['imageAvailable']=result['contentType'].startswith('image/')
 except Exception as e:result.update(imageAvailable=False,error=str(e))
 return result
results=list(ThreadPoolExecutor(max_workers=10).map(verify,manifest))
(root/'tests/asset-results.json').write_text(json.dumps(results,indent=2))
print('Actual image responses:',sum(r['imageAvailable'] for r in results),'/',len(results))
