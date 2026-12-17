"""Produce the static runtime bundle in dist/ from separated website/, admin/, and shared/ sources."""
from __future__ import annotations
from pathlib import Path
import shutil

root = Path(__file__).resolve().parent.parent
out = root / "dist"
IGNORE = shutil.ignore_patterns(".DS_Store", ".gitkeep")


def copy_tree_into(src: Path, dst: Path) -> None:
    if not src.exists():
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(src, dst, ignore=IGNORE, dirs_exist_ok=True)


def copy_flat_files(src: Path, dst: Path, suffix: str | None = None) -> None:
    if not src.exists():
        return
    dst.mkdir(parents=True, exist_ok=True)
    for item in sorted(src.iterdir()):
        if not item.is_file() or item.name in {".DS_Store", ".gitkeep"}:
            continue
        if suffix and item.suffix != suffix:
            continue
        shutil.copy2(item, dst / item.name)


if out.exists():
    shutil.rmtree(out)
out.mkdir()

# 1. Root static configs & entry point
shutil.copy2(root / "website/html/index.html", out / "index.html")
for name in ("routes.json", "netlify.toml", "vercel.json"):
    p = root / name
    if p.exists():
        shutil.copy2(p, out / name)

# 2. Website HTML (01-home-brand .. 08-system-states -> dist/pages/)
pages_out = out / "pages"
pages_out.mkdir(parents=True, exist_ok=True)
for item in sorted((root / "website/html").iterdir()):
    if item.is_dir():
        copy_tree_into(item, pages_out / item.name)

# 3. Admin SPA entry (admin/html/index.html -> dist/pages/09-admin/index.html)
admin_html_out = pages_out / "09-admin"
admin_html_out.mkdir(parents=True, exist_ok=True)
shutil.copy2(root / "admin/html/index.html", admin_html_out / "index.html")

# 4. CSS -> dist/assets/css/
css_out = out / "assets/css"
css_out.mkdir(parents=True, exist_ok=True)
shutil.copy2(root / "website/css/base.css", css_out / "base.css")
copy_tree_into(root / "website/css/components", css_out / "components")
copy_tree_into(root / "website/css/pages", css_out / "pages")
copy_tree_into(root / "admin/css", css_out / "admin")
copy_tree_into(root / "shared/vendor/css", css_out / "vendor")

# 5. JavaScript -> dist/assets/js/
js_out = out / "assets/js"
js_out.mkdir(parents=True, exist_ok=True)
copy_flat_files(root / "website/js/core", js_out, ".js")
copy_flat_files(root / "website/js/features", js_out, ".js")
copy_flat_files(root / "website/components", js_out, ".js")
copy_tree_into(root / "website/js/i18n", js_out / "i18n")
copy_tree_into(root / "website/js/pages", js_out / "pages")
copy_flat_files(root / "admin/js", js_out / "admin", ".js")
copy_flat_files(root / "admin/components", js_out / "admin", ".js")
copy_tree_into(root / "shared/vendor/js", js_out / "vendor")

# 6. Shared & scoped assets -> dist/assets/
assets_out = out / "assets"
for sub in ("images", "fonts", "icons"):
    copy_tree_into(root / "shared/assets" / sub, assets_out / sub)
for manifest in ("asset-manifest.json", "vendor-manifest.json"):
    mp = root / "shared/assets" / manifest
    if mp.exists():
        shutil.copy2(mp, assets_out / manifest)
if any(p.is_file() and p.name not in {".DS_Store", ".gitkeep"} for p in (root / "website/assets").rglob("*")):
    copy_tree_into(root / "website/assets", assets_out / "website")
if any(p.is_file() and p.name not in {".DS_Store", ".gitkeep"} for p in (root / "admin/assets").rglob("*")):
    copy_tree_into(root / "admin/assets", assets_out / "admin")

# 7. Design system & runtime mock data
copy_tree_into(root / "design-system", out / "design-system")
(out / "data").mkdir(parents=True, exist_ok=True)
shutil.copy2(root / "data/collections.json", out / "data/collections.json")
(out / ".nojekyll").touch()

count = len(list(out.rglob("*.html"))) - 1
print(f"Built {count} screens into {out}")
