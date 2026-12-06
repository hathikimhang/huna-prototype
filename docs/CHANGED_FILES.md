# Full Interaction phase

Backup: `backups/before-full-interaction-*.tar.gz`. Thêm 2 screens, `assets/js/completion.js`, `data/collections.json`, các browser tests và 3 audit reports. Cập nhật navigation MVP trên pages/shared JS, Account path conditions, Checkout payment routing, route registry, build data và test setup cho account/MVP. Ảnh/assets gốc được giữ. Chưa đạt nghiệm thu mọi control; xem INTERACTION_AUDIT.md.

# Folder Structure Refactoring — 06/12/2026

Đã di chuyển **101 file**: 74 HTML (65 vào `pages/`, 7 vào `design-system/`, 2 vào `archive/`), 14 vendor assets, 9 tài liệu Markdown, 3 file image data và 1 ảnh reference archive. Không xóa nội dung source; 2 Archive được giữ trong source nhưng loại khỏi `dist/`. Project không có Git metadata nên migration dùng script thay cho `git mv`.

Cập nhật đường dẫn trong HTML, JavaScript navigation, route registry, CSS font URLs, test/build scripts và tài liệu. `routes.json` là registry runtime. Runtime changes giới hạn ở ánh xạ route sau khi đổi tên; không thay nghiệp vụ, mock data, LocalStorage keys, layout hay design token. Router nạp registry trước khi controller bind link để tránh route race.

Kiểm thử: `npm test` 33/33; crawl 72/72 không lỗi; `npm run test:visual` 5/5 với 0 pixel khác; build sinh 72 màn hình (73 file HTML tính cả index) và loại Archive/backups/tests/tools.

# Danh sách file đã thay đổi

So sánh với `backups/source-original.tar.gz`. Không xóa màn hình gốc. Không tính `dist/` vì là bundle sinh lại từ source; không tính baseline tạm khi test.

## File gốc đã sửa (74)

- `pages/01-home-brand/home.html`
- `pages/01-home-brand/newsletter-popup.html`
- `pages/01-home-brand/about.html`
- `pages/02-product-catalog/clothing-list.html`
- `pages/02-product-catalog/clothing-list-filter-applied.html`
- `pages/02-product-catalog/jewelry-list.html`
- `pages/02-product-catalog/jewelry-list-filter-applied.html`
- `pages/02-product-catalog/collection-list.html`
- `pages/02-product-catalog/collection-detail.html`
- `pages/02-product-catalog/product-detail-care.html`
- `pages/02-product-catalog/product-detail-clothing.html`
- `pages/02-product-catalog/product-detail-shipping.html`
- `pages/02-product-catalog/product-detail-reviews.html`
- `pages/02-product-catalog/product-detail-information.html`
- `pages/02-product-catalog/search-results-empty.html`
- `pages/02-product-catalog/search-results.html`
- `pages/02-product-catalog/search-results-filtered-empty.html`
- `pages/02-product-catalog/header-search-closed.html`
- `pages/02-product-catalog/header-search-loading.html`
- `pages/02-product-catalog/header-search-multiple-results.html`
- `pages/02-product-catalog/header-search-no-results.html`
- `pages/02-product-catalog/header-search-one-result.html`
- `pages/02-product-catalog/header-search-suggested-keywords.html`
- `pages/03-virtual-tryon/try-on-clothing.html`
- `pages/03-virtual-tryon/try-on-clothing-mvp.html`
- `pages/03-virtual-tryon/try-on-guide.html`
- `pages/03-virtual-tryon/try-on-guide-mvp.html`
- `pages/04-shopping-checkout/wishlist-empty.html`
- `pages/04-shopping-checkout/wishlist.html`
- `pages/04-shopping-checkout/shopping-cart-empty.html`
- `pages/04-shopping-checkout/shopping-cart.html`
- `pages/04-shopping-checkout/mini-cart-empty.html`
- `pages/04-shopping-checkout/mini-cart-filled.html`
- `pages/04-shopping-checkout/checkout.html`
- `pages/04-shopping-checkout/order-success.html`
- `pages/04-shopping-checkout/guest-order-expired.html`
- `pages/04-shopping-checkout/guest-order-invalid.html`
- `pages/04-shopping-checkout/guest-order-detail.html`
- `pages/05-authentication/login.html`
- `pages/05-authentication/register.html`
- `pages/05-authentication/forgot-password.html`
- `pages/05-authentication/email-otp.html`
- `pages/05-authentication/email-otp-expired.html`
- `pages/05-authentication/email-otp-invalid.html`
- `pages/05-authentication/email-otp-resend.html`
- `pages/05-authentication/reset-password.html`
- `pages/05-authentication/reset-password-success.html`
- `pages/06-my-account/account-overview.html`
- `pages/06-my-account/account-profile.html`
- `pages/06-my-account/account-orders.html`
- `pages/06-my-account/account-order-detail.html`
- `pages/06-my-account/account-addresses.html`
- `pages/06-my-account/account-password.html`
- `pages/07-blog-support/news-list.html`
- `pages/07-blog-support/blog-post.html`
- `pages/07-blog-support/contact-form-default.html`
- `pages/07-blog-support/contact-form-error.html`
- `pages/07-blog-support/contact-form-submitting.html`
- `pages/07-blog-support/contact-form-success.html`
- `pages/07-blog-support/contact-form-validation-error.html`
- `pages/07-blog-support/contact.html`
- `pages/07-blog-support/shopping-policy.html`
- `pages/07-blog-support/return-policy.html`
- `pages/07-blog-support/privacy-policy.html`
- `pages/08-system-states/not-found.html`
- `design-system/brand-identity.html`
- `design-system/typography-quicksand.html`
- `design-system/button-system.html`
- `design-system/form-components.html`
- `design-system/content-cards.html`
- `design-system/status-badges.html`
- `design-system/global-navigation.html`
- `archive/try-on-landing-full.html`
- `archive/try-on-landing-mvp.html`

## File mới (77)

- `.gitignore`
- `MISSING_SCREENS.md`
- `README.md`
- `ROUTE_MAPPING.md`
- `SOURCE_AUDIT.md`
- `TEST_REPORT.md`
- `assets/asset-manifest.json`
- `assets/js/account-orders.js`
- `assets/js/interactions.js`
- `assets/js/prototype-engine.js`
- `assets/js/router.js`
- `assets/js/shop-navigation.js`
- `assets/js/ui-states.js`
- `assets/vendor/1dd2a1e6f859e207.css`
- `assets/vendor/2d66b0dbdfa29c06a015.ttf`
- `assets/vendor/42d30e67e781591d4b35.ttf`
- `assets/vendor/4f15dcea2137364766f0.ttf`
- `assets/vendor/5bff49eb5fe8201e.js`
- `assets/vendor/621c2b9288d42a0a375c.ttf`
- `assets/vendor/7575bc93b496b0c92ab8.ttf`
- `assets/vendor/92b7bd48bb54cf80.css`
- `assets/vendor/b8644cec0d8974a956c2.ttf`
- `assets/vendor/c15c755ccd3d95f66a86.ttf`
- `assets/vendor/d41f0764c267e582ac80.ttf`
- `assets/vendor/dbd1bb1cd0e9c1d13221.ttf`
- `assets/vendor/f8352824b3c8bceb15a1.ttf`
- `assets/vendor/fcaeb037cb0e813e02a7.ttf`
- `assets/vendor-manifest.json`
- `backups/source-original.tar.gz`
- `index.html`
- `netlify.toml`
- `package.json`
- `routes.json`
- `tests/asset-results.json`
- `tests/component-results.json`
- `tests/components.cjs`
- `tests/crawl-results.json`
- `tests/crawl.cjs`
- `tests/design-preservation.json`
- `tests/edge-cases.cjs`
- `tests/edge-results.json`
- `tests/flow-results.json`
- `tests/flows.cjs`
- `tests/runtime.cjs`
- `tests/screenshots/01.01_trang_ch_default_desktop-after.png`
- `tests/screenshots/01.01_trang_ch_default_desktop-before.png`
- `tests/screenshots/01.01_trang_ch_default_desktop-diff.png`
- `tests/screenshots/01.02_gi_i_thi_u_default_desktop-after.png`
- `tests/screenshots/01.02_gi_i_thi_u_default_desktop-before.png`
- `tests/screenshots/01.02_gi_i_thi_u_default_desktop-diff.png`
- `tests/screenshots/03.01_ph_ng_th_o_full_design_desktop-after.png`
- `tests/screenshots/03.01_ph_ng_th_o_full_design_desktop-before.png`
- `tests/screenshots/03.01_ph_ng_th_o_full_design_desktop-diff.png`
- `tests/screenshots/07.04_ch_nh_s_ch_mua_h_ng_default_desktop-after.png`
- `tests/screenshots/07.04_ch_nh_s_ch_mua_h_ng_default_desktop-before.png`
- `tests/screenshots/07.04_ch_nh_s_ch_mua_h_ng_default_desktop-diff.png`
- `tests/screenshots/09.03_typography_quicksand_scale-after.png`
- `tests/screenshots/09.03_typography_quicksand_scale-before.png`
- `tests/screenshots/09.03_typography_quicksand_scale-diff.png`
- `tests/screenshots/homepage.png`
- `tests/visual-results.json`
- `tests/visual.cjs`
- `tools/assets.py`
- `tools/build.py`
- `tools/check.cjs`
- `tools/connect_flows.py`
- `tools/missing-anchors.json`
- `tools/missing-content.json`
- `tools/original-audit.json`
- `tools/prepare_baseline.py`
- `tools/repair.py`
- `tools/serve.py`
- `tools/tryon.py`
- `tools/vendor.py`
- `tools/verify_assets.py`
- `vercel.json`
- `CHANGED_FILES.md`

## Image Asset phase — bổ sung

Không đổi 83 file HTML/JS/CSS/entry đã chụp hash. Chỉ thay README/TEST_REPORT/tài liệu thay đổi và thêm:

- `IMAGE_ASSET_INVENTORY.csv`, `MISSING_IMAGES.md`, `IMAGE_MAPPING.json`.
- `IMAGE_ASSETS.md`, `IMAGE_ASSET_TEST_REPORT.md`, `image-replacements.example.json`.
- `tools/image_assets.py`, `tools/image_decode.cjs`.
- `tests/image-assets-browser.cjs`, `tests/test_image_mapping.py`.
- `tests/image-assets-before.json`, `tests/image-assets-preservation.json`, `tests/image-assets-browser-results.json`, `tests/image-asset-summary.json`, `tests/image-assets-final-summary.json`.
- `tests/image-mapping-tool-test.log`, `tests/image-asset-regression.log`, `tests/image-asset-visual.log`.
- `.gitkeep` trong 8 nhóm thư mục `assets/images/`; không có file ảnh thay thế.
- `backups/image-assets-baseline/`: báo cáo và screenshot trước xử lý ảnh.

Các report/screenshot regression cũ được chạy lại và bundle `dist/` được build lại; không sửa logic các bộ test cũ.


# Source Code Refactoring — 06/12/2026

- Format lại `index.html` nhiều dòng; 77 HTML ở pages, design-system, archive và entry point đều nhiều dòng.
- Thêm `.editorconfig`, `.prettierrc.json`, `.prettierignore`, lệnh `format`/`format:check`, `docs/CODING_CONVENTIONS.md`.
- Cập nhật README conventions. Không chuyển Tailwind utility classes hoặc inline runtime styles hàng loạt.
- Regression: 33/33; Visual Regression: 5/5, 0 pixel khác; build được tạo trong `dist/`. Prettier chưa được cài; cấu hình và scripts đã sẵn sàng sau khi thêm dev dependency.
