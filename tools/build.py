"""Produce the static bundle without archives, backups, tests, or tooling."""
from pathlib import Path
import shutil
root=Path(__file__).resolve().parent.parent
out=root/"dist"
if out.exists(): shutil.rmtree(out)
out.mkdir()
for name in ("index.html", "routes.json", "netlify.toml", "vercel.json"):
 p=root/name
 if p.exists(): shutil.copy2(p,out/name)
for name in ("assets", "pages", "design-system"):
 p=root/name
 if p.exists(): shutil.copytree(p,out/name)
(out/"data").mkdir()
shutil.copy2(root/"data/collections.json",out/"data/collections.json")
(out/".nojekyll").touch()
count=len(list(out.rglob("*.html")))-1
print(f"Built {count} screens into {out}")
