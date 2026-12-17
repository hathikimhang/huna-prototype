"""Dependency-free static prototype server serving dist/ (no API, database or payment endpoint)."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import unquote
import argparse
import os
import subprocess
import sys

parser = argparse.ArgumentParser()
parser.add_argument("--port", type=int, default=4174)
args = parser.parse_args()

root = Path(__file__).resolve().parent.parent
dist = root / "dist"
if not (dist / "index.html").exists():
    subprocess.run([sys.executable, str(root / "tools/build.py")], check=True)


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def translate_path(self, path):
        clean = unquote(path.split("?", 1)[0].split("#", 1)[0])
        if clean == "/dist" or clean.startswith("/dist/"):
            rel = clean[len("/dist"):].lstrip("/")
            base = dist
        elif clean.startswith("/tests/baseline/"):
            rel = clean.lstrip("/")
            base = root
        else:
            rel = clean.lstrip("/")
            base = dist
        parts = [p for p in rel.split("/") if p and p not in (".", "..")]
        target = base.joinpath(*parts) if parts else base
        return str(target)


class AssetServer(ThreadingHTTPServer):
    # Trình duyệt mở đồng thời nhiều kết nối khi tải lưới hình ảnh và tài nguyên responsive.
    # Hàng đợi mặc định (5) dễ làm ngắt kết nối yêu cầu ảnh khi tải nhiều tài nguyên cùng lúc.
    request_queue_size = 128


server = AssetServer(("127.0.0.1", args.port), Handler)
print(f"Huna Prototype (static dist) — Website: http://localhost:{args.port}/ | Admin: http://localhost:{args.port}/admin/", flush=True)
try:
    server.serve_forever()
except KeyboardInterrupt:
    server.server_close()
