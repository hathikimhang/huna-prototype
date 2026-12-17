"""Exercise importer against an isolated temp project, never substitute prototype images."""
import unittest,tempfile,subprocess,json,hashlib,importlib.util
from unittest.mock import patch,MagicMock
import urllib.error
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
TOOL=ROOT/'tools/image_assets.py'
class MappingTest(unittest.TestCase):
 def test_explicit_original_updates_all_reference_kinds_without_layout_changes(self):
  with tempfile.TemporaryDirectory(prefix='huna-image-mapping-') as directory:
   root=Path(directory);url='https://images.invalid/original.png?v=1&size=2';escaped=url.replace('&','&amp;')
   (root/'assets/js').mkdir(parents=True);(root/'assets/css').mkdir()
   for folder in ('screen-a','screen-b'):
    (root/folder).mkdir();(root/folder/'code.html').write_text('<html><head><title>Fixture</title><link rel="icon" href="'+escaped+'"><script src="../assets/js/core.js"></script></head><body><section id="hero"><img style="object-fit:cover;width:240px" src="'+escaped+'" srcset="'+escaped+' 1x, '+escaped+' 2x"><div style="background-image:url(\''+escaped+'\')"></div></section></body></html>')
   (root/'index.html').write_text('<html>fixture only</html>')
   js='const productImage = "'+url+'";';css='body { background-image: url("'+url+'"); }'
   (root/'assets/js/core.js').write_text(js);(root/'assets/css/image.css').write_text(css)
   def call(*args,check=True):return subprocess.run(['python3',str(TOOL),'--root',str(root),*args],capture_output=True,text=True,check=check)
   call('audit');mapping=json.loads((root/'IMAGE_MAPPING.json').read_text());self.assertEqual(len(mapping['assets']),1)
   a=mapping['assets'][0];self.assertEqual(a['html_files'],['screen-a/code.html','screen-b/code.html']);self.assertTrue({'img src','srcset','favicon','CSS inline background','CSS background','JavaScript literal'} <= {u['binding'] for u in a['usages']})
   original=root/'supplied.png';original.write_bytes((ROOT/'10.03_archive_huna_logo_upload_reference/screen.png').read_bytes())
   manifest=root/'supplied.json';manifest.write_text(json.dumps({a['image_id']:'supplied.png'}))
   before={p:p.read_text() for p in [root/'screen-a/code.html',root/'screen-b/code.html',root/'assets/js/core.js',root/'assets/css/image.css']}
   call('apply','--replacements',str(manifest));self.assertTrue(all(p.read_text()==s for p,s in before.items()))
   call('apply','--replacements',str(manifest),'--write')
   after=json.loads((root/'IMAGE_MAPPING.json').read_text())['assets'][0];self.assertTrue(after['applied']);self.assertFalse(after['browser']['loaded']);self.assertEqual(after['browser']['status'],'pending_site_verification')
   target=root/after['local_path'];self.assertEqual(target.read_bytes(),original.read_bytes())
   for p,s in before.items():
    new=p.read_text();self.assertNotIn(url,new);self.assertNotIn(escaped,new)
    self.assertIn('object-fit:cover;width:240px',new) if p.suffix=='.html' else None
   self.assertIn('../assets/images/',(root/'assets/js/core.js').read_text());self.assertIn('../images/',(root/'assets/css/image.css').read_text())
   stable={p:p.read_bytes() for p in before};call('audit');self.assertEqual(json.loads((root/'IMAGE_MAPPING.json').read_text())['assets'][0]['image_id'],a['image_id']);call('apply','--replacements',str(manifest),'--write');self.assertTrue(all(p.read_bytes()==s for p,s in stable.items()))
   # Dữ liệu HTML giả mạo ảnh và tệp ảnh không hợp lệ không được phép đi vào mã nguồn runtime.
   bad=root/'not-an-image.png';bad.write_text('<html>Google sign-in</html>');manifest.write_text(json.dumps({a['image_id']:str(bad)}));self.assertNotEqual(call('apply','--replacements',str(manifest),'--write',check=False).returncode,0)
   bad.write_bytes(b'\x89PNG\r\n\x1a\ncorrupt');self.assertNotEqual(call('apply','--replacements',str(manifest),'--write',check=False).returncode,0)
   self.assertTrue(all(p.read_bytes()==s for p,s in stable.items()))
class HTTPClassificationTest(unittest.TestCase):
 def test_errors_are_not_misreported_as_google_authentication(self):
  spec=importlib.util.spec_from_file_location('huna_images',TOOL);module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
  asset={'original_url':'https://images.invalid/original.png'}
  for final,ctype,data,expected in [
   ('https://accounts.google.com/signin','text/html',b'<html>sign in</html>','google_login_html'),
   ('https://images.invalid/info','text/html',b'<html>not an image</html>','non_image_response'),
   ('https://images.invalid/bad','image/png',b'not image bytes','invalid_image_bytes')]:
   response=MagicMock();response.status=200;response.url=final;response.headers={'Content-Type':ctype};response.read.return_value=data
   opener=MagicMock();opener.open.return_value.__enter__.return_value=response
   with patch.object(module.urllib.request,'build_opener',return_value=opener):self.assertEqual(module.fetch(asset,ROOT,False)['classification'],expected)
  for error,expected in [(urllib.error.HTTPError(asset['original_url'],404,'Not Found',{},None),'http_error'),(TimeoutError('unreachable'),'network_error')]:
   opener=MagicMock();opener.open.side_effect=error
   with patch.object(module.urllib.request,'build_opener',return_value=opener):self.assertEqual(module.fetch(asset,ROOT,False)['classification'],expected)
if __name__=='__main__':unittest.main()
