"""Dependency-free static prototype server (no API, database or payment endpoint)."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import argparse
parser=argparse.ArgumentParser()
parser.add_argument('--port',type=int,default=4173)
args=parser.parse_args()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
class AssetServer(ThreadingHTTPServer):
 # Browsers open many connections together for image grids and responsive assets.
 # The default backlog (5) can reset image requests during a page load.
 request_queue_size=128
root=Path(__file__).resolve().parent.parent
server=AssetServer(('127.0.0.1',args.port),partial(Handler,directory=str(root)))
print(f'Huna Prototype: http://127.0.0.1:{args.port}/',flush=True)
try:server.serve_forever()
except KeyboardInterrupt:server.server_close()
