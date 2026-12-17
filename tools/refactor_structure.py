"""One-time, repeat-safe Huna source layout migration."""
from pathlib import Path
import json, os, re, shutil

ROOT = Path(__file__).resolve().parent.parent

def target_for(folder):
    name = folder.name
    patterns = [
      (r'^01\.01_.*newsletter_popup', '01-home-brand', 'newsletter-popup'),
      (r'^01\.01_', '01-home-brand', 'home'),
      (r'^01\.02_', '01-home-brand', 'about'),
      (r'^02\.01_.*filter_applied', '02-product-catalog', 'clothing-list-filter-applied'),
      (r'^02\.01_', '02-product-catalog', 'clothing-list'),
      (r'^02\.03_.*filter_applied', '02-product-catalog', 'jewelry-list-filter-applied'),
      (r'^02\.03_', '02-product-catalog', 'jewelry-list'),
      (r'^02\.05_', '02-product-catalog', 'collection-list'),
      (r'^02\.06_', '02-product-catalog', 'collection-detail'),
      (r'^02\.07_.*ch_t_li_u', '02-product-catalog', 'product-detail-care'),
      (r'^02\.07_.*giao_h_ng', '02-product-catalog', 'product-detail-shipping'),
      (r'^02\.07_.*nh_gi', '02-product-catalog', 'product-detail-reviews'),
      (r'^02\.07_.*th_ng_tin', '02-product-catalog', 'product-detail-information'),
      (r'^02\.07_', '02-product-catalog', 'product-detail-clothing'),
      (r'^02\.08_k_.*filtered_empty', '02-product-catalog', 'search-results-filtered-empty'),
      (r'^02\.08_k_.*empty', '02-product-catalog', 'search-results-empty'),
      (r'^02\.08_k_', '02-product-catalog', 'search-results'),
      (r'^02\.08_t_.*closed', '02-product-catalog', 'header-search-closed'),
      (r'^02\.08_t_.*loading', '02-product-catalog', 'header-search-loading'),
      (r'^02\.08_t_.*multiple', '02-product-catalog', 'header-search-multiple-results'),
      (r'^02\.08_t_.*no_results', '02-product-catalog', 'header-search-no-results'),
      (r'^02\.08_t_.*one_product', '02-product-catalog', 'header-search-one-result'),
      (r'^02\.08_t_', '02-product-catalog', 'header-search-suggested-keywords'),
      (r'^03\.01_.*mvp', '03-virtual-tryon', 'try-on-clothing-mvp'),
      (r'^03\.01_', '03-virtual-tryon', 'try-on-clothing'),
      (r'^03\.04_.*mvp', '03-virtual-tryon', 'try-on-guide-mvp'),
      (r'^03\.04_', '03-virtual-tryon', 'try-on-guide'),
      (r'^04\.01_.*empty', '04-shopping-checkout', 'wishlist-empty'),
      (r'^04\.01_', '04-shopping-checkout', 'wishlist'),
      (r'^04\.02_.*mini_cart_empty', '04-shopping-checkout', 'mini-cart-empty'),
      (r'^04\.02_.*mini_cart_filled', '04-shopping-checkout', 'mini-cart-filled'),
      (r'^04\.02_.*empty', '04-shopping-checkout', 'shopping-cart-empty'),
      (r'^04\.02_', '04-shopping-checkout', 'shopping-cart'),
      (r'^04\.03_', '04-shopping-checkout', 'checkout'),
      (r'^04\.04_', '04-shopping-checkout', 'order-success'),
      (r'^04\.07_.*expired', '04-shopping-checkout', 'guest-order-expired'),
      (r'^04\.07_.*invalid', '04-shopping-checkout', 'guest-order-invalid'),
      (r'^04\.07_', '04-shopping-checkout', 'guest-order-detail'),
      (r'^05\.01_', '05-authentication', 'login'),
      (r'^05\.02_', '05-authentication', 'register'),
      (r'^05\.03_', '05-authentication', 'forgot-password'),
      (r'^05\.04_.*expired', '05-authentication', 'email-otp-expired'),
      (r'^05\.04_.*invalid', '05-authentication', 'email-otp-invalid'),
      (r'^05\.04_.*resend', '05-authentication', 'email-otp-resend'),
      (r'^05\.04_', '05-authentication', 'email-otp'),
      (r'^05\.05_', '05-authentication', 'reset-password'),
      (r'^05\.06_', '05-authentication', 'reset-password-success'),
      (r'^06\.01_', '06-my-account', 'account-overview'),
      (r'^06\.02_', '06-my-account', 'account-profile'),
      (r'^06\.03_', '06-my-account', 'account-orders'),
      (r'^06\.04_', '06-my-account', 'account-order-detail'),
      (r'^06\.05_', '06-my-account', 'account-addresses'),
      (r'^06\.08_', '06-my-account', 'account-password'),
      (r'^07\.01_', '07-blog-support', 'news-list'),
      (r'^07\.02_', '07-blog-support', 'blog-post'),
      (r'^07\.03_.*contact_form_error', '07-blog-support', 'contact-form-error'),
      (r'^07\.03_.*contact_form_submitting', '07-blog-support', 'contact-form-submitting'),
      (r'^07\.03_.*contact_form_success', '07-blog-support', 'contact-form-success'),
      (r'^07\.03_.*contact_form_validation_error', '07-blog-support', 'contact-form-validation-error'),
      (r'^07\.03_.*contact_form', '07-blog-support', 'contact-form-default'),
      (r'^07\.03_', '07-blog-support', 'contact'),
      (r'^07\.04_', '07-blog-support', 'shopping-policy'),
      (r'^07\.05_', '07-blog-support', 'return-policy'),
      (r'^07\.06_', '07-blog-support', 'privacy-policy'),
    ]
    for pattern, section, slug in patterns:
        if re.search(pattern, name):
            return ROOT / 'pages' / section / (slug + '.html')
    if name.startswith('08.01_'):
        return ROOT / 'pages/08-system-states/not-found.html'
    if name.startswith('09.'):
        slugs = {'09.01':'brand-identity','09.03':'typography-quicksand','09.05':'button-system','09.06':'form-components','09.07_content':'content-cards','09.07_content_components_status':'status-badges','09.08':'global-navigation'}
        prefix = name[:5]
        if name.startswith('09.07_content_components_status'): prefix='09.07_content_components_status'
        if name.startswith('09.07_content_components_cards'): prefix='09.07_content'
        return ROOT / 'design-system' / (slugs[prefix] + '.html')
    if name.startswith('b_10.01_'):
        return ROOT / 'archive/try-on-landing-full.html'
    if name.startswith('b_10.02_'):
        return ROOT / 'archive/try-on-landing-mvp.html'
    raise ValueError('Unmapped screen directory: ' + name)

folders = sorted(p for p in ROOT.iterdir() if p.is_dir() and (p/'code.html').is_file())
if len(folders) != 74:
    raise SystemExit(f'Expected 74 source screens before migration, found {len(folders)}')
moves = {p: target_for(p) for p in folders}
destinations = list(moves.values())
if len(set(destinations)) != len(destinations):
    raise SystemExit('Screen filename collision; refusing to move files')

# Đảm bảo xác định xong toàn bộ đường dẫn trước khi thay đổi bất kỳ tệp nào.
old_to_new = {p.name: str(t.relative_to(ROOT).as_posix()) for p,t in moves.items()}
screens = {old: new for old,new in old_to_new.items()}

# Di chuyển các trang nguồn và sắp xếp lại tài nguyên thư viện bên thứ ba.
for old, new in moves.items():
    new.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(old/'code.html'), str(new))
    old.rmdir()

for file in sorted((ROOT/'assets/vendor').glob('*')):
    if file.suffix == '.css': target = ROOT/'assets/css/vendor'/file.name
    elif file.suffix in ('.ttf','.woff','.woff2','.otf'): target = ROOT/'assets/fonts'/file.name
    elif file.suffix == '.js': target = ROOT/'assets/js/vendor'/file.name
    else: continue
    target.parent.mkdir(parents=True, exist_ok=True); shutil.move(str(file),str(target))
(ROOT/'assets/vendor').rmdir()
(ROOT/'assets/icons').mkdir(parents=True,exist_ok=True)
(ROOT/'assets/icons/README.md').write_text('Reserved for supplied, approved local icon assets. No original icon files were available in the Stitch export.\n')

# Lưu trữ riêng khung tham chiếu thiết kế tĩnh không tương tác.
ref=ROOT/'10.03_archive_huna_logo_upload_reference'
if ref.exists():
    (ROOT/'archive/reference').mkdir(parents=True,exist_ok=True)
    shutil.move(str(ref/'screen.png'),str(ROOT/'archive/reference/screen.png')); ref.rmdir()

# Chuẩn hóa đường dẫn tài nguyên dùng chung trong HTML (trang nguồn nằm sâu 2 cấp thư mục).
for file in list((ROOT/'pages').rglob('*.html')) + list((ROOT/'design-system').glob('*.html')) + list((ROOT/'archive').glob('*.html')):
    text=file.read_text()
    text=text.replace('../assets/','../../assets/')
    # Viết lại đường dẫn tương đối giữa các màn hình, giữ nguyên query string và hash.
    for old,new in old_to_new.items():
        text=text.replace('../'+old+'/code.html','../../'+new)
        text=text.replace('./'+old+'/code.html','../../'+new)
    file.write_text(text)

# Đặt dữ liệu rà soát ảnh trong data và tài liệu trong docs.
for name in ['IMAGE_ASSET_INVENTORY.csv','IMAGE_MAPPING.json','image-replacements.example.json']:
    p=ROOT/name
    if p.exists():
        (ROOT/'data').mkdir(exist_ok=True); shutil.move(str(p),str(ROOT/'data'/name))
for name in ['SOURCE_AUDIT.md','TEST_REPORT.md','CHANGED_FILES.md','ROUTE_MAPPING.md','MISSING_SCREENS.md','MISSING_IMAGES.md','IMAGE_ASSETS.md','IMAGE_ASSET_TEST_REPORT.md','09.00_huna_design_system.md']:
    p=ROOT/name
    if p.exists():
        (ROOT/'docs').mkdir(exist_ok=True); shutil.move(str(p),str(ROOT/'docs'/name))

# Sổ đăng ký route trung tâm ánh xạ định danh Stitch cũ và alias công khai sang đường dẫn chuẩn.
routes_path=ROOT/'routes.json'
old_routes=json.loads(routes_path.read_text()) if routes_path.exists() else {'aliases':{},'screens':{}}
aliases={k: old_to_new.get(v.removeprefix('../').split('/')[0],v) for k,v in old_routes.get('aliases',{}).items()}
aliases={k: (v if v.startswith('pages/') or v.startswith('design-system/') or v.startswith('archive/') else v) for k,v in aliases.items()}
old_routes['aliases']=aliases
old_routes['screens']=screens
routes_path.write_text(json.dumps(old_routes,ensure_ascii=False,indent=2)+'\n')

# Cập nhật script dùng chung và trang gốc, giữ nguyên query string và hash.
router=ROOT/'assets/js/router.js'
router.write_text("""/* Static routes resolve from the deployed root and preserve subdirectory hosting. */
(() => {
  const root = new URL('../../', document.currentScript.src);
  let routeMap = {};
  fetch(new URL('routes.json', root)).then(r => r.json()).then(data => { routeMap = data.screens || {}; window.HunaRouter.routes = routeMap; }).catch(() => {});
  const routes = {};
  window.HunaRouter = {
    root, routes,
    url: (key, query = '') => new URL((routes[key] || key).replace(/^\\//, '') + query, root).href,
    go(key, query = '') { location.href = this.url(key, query); }
  };
  fetch(new URL('routes.json', root)).then(r => r.json()).then(data => Object.assign(routes, data.screens || {})).catch(() => {});
})();
""")
index=ROOT/'index.html'
index.write_text(index.read_text().replace('./pages/01-home-brand/home.html','./pages/01-home-brand/home.html'))

# Cập nhật tham chiếu thư viện trong manifest sang vị trí mới.
for manifest in [ROOT/'assets/vendor-manifest.json']:
    if manifest.exists():
        data=json.loads(manifest.read_text())
        for item in data:
            old=item['local']; item['local']=old.replace('assets/vendor/','assets/css/vendor/' if old.endswith('.css') else 'assets/js/vendor/' if old.endswith('.js') else 'assets/fonts/')
        manifest.write_text(json.dumps(data,indent=2)+'\n')

# Cập nhật trình build sử dụng route chuẩn và đóng gói đầy đủ tệp tĩnh hỗ trợ.
build=ROOT/'tools/build.py'
build.write_text('''"""Produce the static bundle without archives, backups, tests, or tooling."""\nfrom pathlib import Path\nimport json, shutil\nroot=Path(__file__).resolve().parent.parent\nout=root/"dist"\nif out.exists(): shutil.rmtree(out)\nout.mkdir()\nfor name in ("index.html", "routes.json", "netlify.toml", "vercel.json"):\n p=root/name\n if p.exists(): shutil.copy2(p,out/name)\nfor name in ("assets", "pages", "design-system"):\n p=root/name\n if p.exists(): shutil.copytree(p,out/name)\narchive=root/"archive"\nif archive.exists():\n (out/"archive").mkdir()\n for page in archive.glob("*.html"): shutil.copy2(page,out/"archive"/page.name)\n(out/".nojekyll").touch()\nprint(f"Built {len(list(out.rglob(\"*.html\")))-1} screens into {out}")\n''')

# Lưu bảng ánh xạ di chuyển phục vụ kiểm tra, tài liệu và công cụ.
(ROOT/'data').mkdir(exist_ok=True)
(ROOT/'data/screen-mapping.json').write_text(json.dumps({'screens':old_to_new},ensure_ascii=False,indent=2)+'\n')
print(f'Moved {len(moves)} screens; reorganized assets and documentation.')
