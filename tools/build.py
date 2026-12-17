"""Produce the static runtime bundle in dist/ from separated website/, admin/, and shared/ sources."""
from __future__ import annotations
from pathlib import Path
import re
import shutil

root = Path(__file__).resolve().parent.parent
out = root / "dist"
IGNORE = shutil.ignore_patterns(".DS_Store", ".gitkeep")
INCLUDE_RE = re.compile(r"<!--\s*@include\s+([a-zA-Z0-9_./-]+)\s*-->")


def render_html_includes(text: str) -> str:
    def _replace(match: re.Match[str]) -> str:
        rel = match.group(1)
        inc_path = (root / rel).resolve()
        if not str(inc_path).startswith(str(root)) or not inc_path.is_file():
            raise FileNotFoundError(f"Missing @include partial: {rel}")
        return inc_path.read_text(encoding="utf-8")

    return INCLUDE_RE.sub(_replace, text)


def copy_html_tree_with_includes(src: Path, dst: Path) -> None:
    if not src.exists():
        return
    dst.mkdir(parents=True, exist_ok=True)
    for item in sorted(src.iterdir()):
        if item.name in {".DS_Store", ".gitkeep"}:
            continue
        target = dst / item.name
        if item.is_dir():
            copy_html_tree_with_includes(item, target)
        elif item.suffix == ".html":
            raw = item.read_text(encoding="utf-8")
            target.write_text(render_html_includes(raw), encoding="utf-8")
        else:
            shutil.copy2(item, target)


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

# 1. Tệp cấu hình tĩnh ở thư mục gốc và điểm vào chính
shutil.copy2(root / "website/html/index.html", out / "index.html")
for name in ("routes.json", "netlify.toml", "vercel.json"):
    p = root / name
    if p.exists():
        shutil.copy2(p, out / name)

# 2. HTML Website (01-home-brand .. 08-system-states -> dist/pages/) kèm mở rộng thành phần @include
pages_out = out / "pages"
pages_out.mkdir(parents=True, exist_ok=True)
for item in sorted((root / "website/html").iterdir()):
    if item.is_dir():
        copy_html_tree_with_includes(item, pages_out / item.name)

# 3. Điểm vào Admin SPA (cả /admin/ chuẩn và /pages/09-admin/ cũ) kèm template và component
admin_src_html = (root / "admin/html/index.html").read_text(encoding="utf-8")

# Điểm vào kế thừa: dist/pages/09-admin/index.html (dùng ../../assets/...)
admin_legacy_out = pages_out / "09-admin"
admin_legacy_out.mkdir(parents=True, exist_ok=True)
(admin_legacy_out / "index.html").write_text(admin_src_html, encoding="utf-8")

# Điểm vào chuẩn: dist/admin/index.html (dùng ../assets/... — chạy ổn định cả Local và Cloudflare Workers)
admin_canonical_out = out / "admin"
admin_canonical_out.mkdir(parents=True, exist_ok=True)
admin_canonical_html = admin_src_html.replace("../../assets/", "../assets/")
(admin_canonical_out / "index.html").write_text(admin_canonical_html, encoding="utf-8")

admin_templates_out = out / "assets/admin/templates"
for item in sorted((root / "admin/html").iterdir()):
    if item.is_dir():
        copy_tree_into(item, admin_templates_out / item.name)
copy_flat_files(root / "admin/components", out / "assets/admin/components", ".html")

# 4. Sao chép CSS vào dist/assets/css/
css_out = out / "assets/css"
css_out.mkdir(parents=True, exist_ok=True)
copy_tree_into(root / "website/css/base", css_out / "base")
shutil.copy2(root / "website/css/base/tokens.css", css_out / "base.css")
copy_tree_into(root / "website/css/components", css_out / "components")
copy_tree_into(root / "website/css/pages", css_out / "pages")
copy_tree_into(root / "admin/css", css_out / "admin")
copy_tree_into(root / "shared/vendor/css", css_out / "vendor")

# 5. Sao chép JavaScript vào dist/assets/js/
js_out = out / "assets/js"
js_out.mkdir(parents=True, exist_ok=True)
copy_flat_files(root / "website/js/core", js_out, ".js")
copy_flat_files(root / "website/js/features", js_out, ".js")
copy_flat_files(root / "website/components", js_out, ".js")
copy_tree_into(root / "website/js/components", js_out / "components")
copy_tree_into(root / "website/js/services", js_out / "services")
copy_tree_into(root / "website/js/utils", js_out / "utils")
copy_tree_into(root / "website/js/i18n", js_out / "i18n")
copy_tree_into(root / "website/js/pages", js_out / "pages")
copy_tree_into(root / "admin/js", js_out / "admin")
copy_tree_into(root / "shared/vendor/js", js_out / "vendor")

# 6. Sao chép tài nguyên dùng chung và tài nguyên theo phạm vi vào dist/assets/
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

# 7. Sao chép Design System và dữ liệu mẫu runtime
copy_tree_into(root / "design-system", out / "design-system")
(out / "data").mkdir(parents=True, exist_ok=True)
shutil.copy2(root / "data/collections.json", out / "data/collections.json")
shutil.copy2(root / "data/vn-admin-units-2025.json", out / "data/vn-admin-units-2025.json")
(out / ".nojekyll").touch()

count = len(list(out.rglob("*.html"))) - 1
print(f"Built {count} screens into {out}")
