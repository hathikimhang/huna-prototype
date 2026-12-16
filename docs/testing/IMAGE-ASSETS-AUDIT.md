# IMAGE ASSETS AUDIT — HUNA

Ngày kiểm tra: 15/12/2026. Phạm vi: Storefront và design system; không chỉnh CMS/Admin.

## Kết quả thực tế

- 76 HTML được truy cập: 68 file trong `pages/` (gồm Admin shell), 7 design system và `index.html`; build gọi đây là 75 màn hình, không tính entry. 62 HTML có img sau render/redirect.
- Local: 228 lượt (76 × 1440/768/390). Ảnh nội bộ đều decode thành công sau sửa server; 5 URL favicon cũ còn lỗi được sửa sau lượt này và kiểm tra lại riêng ở cả ba viewport.
- Production HTTP: 228 lượt, 1.521 img nodes được kiểm tra `complete`, `naturalWidth`, kích thước render; 67 URL ảnh duy nhất. **PASS: 0 ảnh hỏng, 0 ảnh đang hiển thị có kích thước bằng 0.** Ảnh ẩn trong tab/modal/khối responsive được ghi nhận riêng, không coi là ảnh mất.
- 299 file ảnh/icon/favicon trong assets: HTTP 200 và decode được; bao gồm file không nằm trên trang mặc định.
- 3 CSS background URL duy nhất là SVG data URI của control checkbox/radio/select; không có background ảnh HTTP lỗi trong các DOM đã rà.
- 45 trạng thái tương tác ở ba viewport: phân trang 1/2 Trang phục và Trang sức, gallery thumbnail, zoom modal, các tab Product Detail, từng hero slide và trang Brand Identity sau sửa. **PASS.**
- 439 file assets được đối chiếu SHA-256 với dist: không thiếu file hoặc khác bytes.

## Nguyên nhân và khắc phục

### 1. Ảnh local mất ngẫu nhiên — đã sửa

`tools/serve.py` dùng `ThreadingHTTPServer` với backlog mặc định 5. Khi tải nhiều ảnh đồng thời, Chrome ghi nhận `net::ERR_CONNECTION_RESET` (đã tái hiện cả khi reload Home riêng). File logo/banner/sản phẩm vẫn tồn tại, HTTP fetch lại trả 200 và decode tốt; đây không phải lỗi đường dẫn hay file hỏng. Tăng `request_queue_size` lên 128 trong subclass server, rồi chạy lại toàn bộ kiểm tra trên server mới. Không còn ERR_CONNECTION_RESET ở lượt sau.

Trước sửa: 49 img nodes lỗi/28 URL duy nhất trong lượt 228 kiểm tra; 23 URL nội bộ bị mất ngẫu nhiên và 5 favicon ngoài. Sau sửa server: còn đúng 15 nodes/5 URL ngoài trên 3 viewport. Sau sửa favicon: production còn 0.

| Trang/vị trí đã quan sát | URL nội bộ tiêu biểu được phục hồi | Kết quả |
| --- | --- | --- |
| Header/Footer, entry/Home/newsletter | `/assets/images/brand/huna-logo-pink.png` | 200, decode PASS |
| Hero Home/entry | `/assets/images/banners/huna-home-hero-slide-1.png` | 200, decode PASS |
| Home/About — ảnh người mẫu | `/assets/images/virtual-tryon/jewelry-model-pexels-14030665.webp` | 200, decode PASS |
| Card sản phẩm và ảnh render động | `/assets/images/products/clothing/linen-clothing-pexels-7789137.webp`, `/assets/images/products/jewelry/gold-bracelet-pexels-34399115.webp` và các biến thể responsive | 200, decode PASS |
| Collection detail hero | `/assets/images/collections/lumina-hero-pexels-9853293.jpg` | 200, decode PASS |
| Collection cards | `/assets/images/collections/linen-clothing-pexels-6461325.webp`, `woman-blazer-pexels-10182310.webp`, `jewelry-model-pexels-10543120-600.webp` | 200, decode PASS |
| Checkout payment | `/assets/icons/payment/momo.svg` | 200, decode PASS |

Tất cả URL nội bộ còn lại cùng status và kích thước decode nằm ở `IMAGE-ASSETS-AUDIT-results.json` → `asset_http_decode`. Không đổi bất kỳ bytes ảnh nào.

### 2. Brand Identity — 5 favicon dùng URL Google cũ

Trang `design-system/brand-identity.html`, khối `logo-monogram-favicon`, dòng 50/54/58/62/66. Chrome hiện ghi `net::ERR_BLOCKED_BY_ORB`; metadata audit cũ trong `data/IMAGE_MAPPING.json` ghi redirect đến Google login HTML. Không ghi nhận 403 thực tế cho các URL này trong lượt hiện tại. Dùng đúng bộ HU favicon nội bộ theo size, không tạo hay thiết kế lại logo.

| Vị trí | URL cũ | URL đã sửa |
| --- | --- | --- |
| HU 512px | `https://lh3.googleusercontent.com/aida/ALJJyrBj-gfV08PCeF2ei0gNrn46x9JnR4H5T-oVfLfIX4Ab1BRowDv_NRkrscdkinBELfQ0EJbR7j3uqTEVB8I1YCFZofzf-NwehdK-JntIJoPQ_apLxhmrffH8f35mK-_wwjox3UWrIW5w4hH1Uu_bChd9D5fzBEgdNq-A7TBQ0UK5G4IqprvIYnTkLdzBOdlZQINqeISUo7JB5-2LK3Bvaq227fgfD2Ax2PBKE1iXNTUpD0_tWyQbbHQ` | `../assets/images/brand/favicon-512x512.png` |
| HU 192px | `https://lh3.googleusercontent.com/aida/ALJJyrA9DjBs9FlQKRvBZZJwpcmsAqvRmhgTZ8slrZdLdRuimghdQWbvBJmaWMZvcql2tzeigneJKtI28U6yCjB5f0r59LEsVNp2c9wDd1Mm8kcSw8mTB6PCKxfJnYGDkUDmSJDcYFgYsIB42yJk41rAKHNPex_kWMmisn-J6YSQ7ehHDhlO2kaRIRjYIPEjeF1vmYC_PeDLUW50ZtcJjq_lgnS-ji7m3ThvPb9PiXBxWzT0uZ5sMzSqR-AX` | `../assets/images/brand/favicon-192x192.png` |
| HU 48px | `https://lh3.googleusercontent.com/aida/ALJJyrBm383E9ZmT9hVyznXvlcE86RCuolbhkRxSJFCCpSb4ftGpxPWowUhKEcCTtScrF-aNB2Un4jji-1jq5M2OUDbuSIAZ2qF5beTDR-4rD3TVe3z5yLmANYUWtP9ueBndyhfQ4k9CG2eQktZuc2OjYknbGsmq8xOIjI74Z-KX3F6ZutZlo84q5aqU4Fgomk9nVB8dZ4PjI-0knYL8fpm3ukyXyoo2TLP3iK3fOdYcxKI4IOeF1FQckA` | `../assets/images/brand/favicon-48x48.png` |
| HU 32px | `https://lh3.googleusercontent.com/aida/ALJJyrDfOvljXR9wNuX9VpLTvWneO5WUELoRfLW_-M6ZIHgJT-AoSn3xKX0WvDZBbWdBqh0aTTssGVsnFAiIQ5Wz5mfwp6O8RUveUJVHQO9UHTIDdXZaxdsGErKk5q_xI4DyLOGAAzbFcCp-OcfV7ha-jaCW-UpzXVepFnsz2bEElVkjYIFRCPQACMGHrgdUCwyxdQdgd2s3oy_-0_l6oYsdVtRyltaXKeVD31vB2y2InuvK_ebfYukVbw` | `../assets/images/brand/favicon-32x32.png` |
| HU 16px | `https://lh3.googleusercontent.com/aida/ALJJyrDtIHLLJ0lh-MFqAS1wBxXWSCXgjdgAxtweA1Zty01wyxgrRv5oZTHvT0WaGuy7zZeZ04AJCLMzKJU5y_3KDmD8HJcu2PUvokYb-yGgFx1GWO7ou7HvVZCs9Oaq59h5jRJburlkfzJUeQm4slcbsct8ZJznpHiKIcdYF78JgPgY2U2Ptjk5VAdU5vpsHpP7n5omxaeF77mq4yzXV-sWxZGd_zC8GzPm8X_rqjd0d7-ZsshbhFhTGg` | `../assets/images/brand/favicon-16x16.png` |

## File thay đổi

- `tools/serve.py`: tăng backlog server local cho tải ảnh đồng thời.
- `design-system/brand-identity.html`: sửa 5 src favicon về file nội bộ.
- `docs/testing/IMAGE-ASSETS-AUDIT.md` và `IMAGE-ASSETS-AUDIT-results.json`: báo cáo/evidence.

## Kiểm tra đường dẫn và build

PASS: rà ảnh src/srcset/data-src/CSS/JS nội bộ, request URL thực tế sau render ở trang con, favicon/icon, lazy loading bằng cuộn trang và decode ảnh ẩn. Không thấy đường dẫn ảnh trỏ file máy cá nhân trong Storefront. Các URL ảnh thực tế trên production HTTP đều là nội bộ. Phân biệt hoa/thường được kiểm tra qua HTTP và khớp asset paths; chưa chạy trên host Linux riêng.

Chạy đúng `npm run build` → `python3 tools/build.py`: **PASS, 75 màn hình**. Truy cập bản build tại `http://127.0.0.1:4199/dist/` qua HTTP; các đường dẫn `/assets/` được phục vụ như khi deploy dist ở root. Đã so sánh hash mọi asset source/build để xác nhận chúng cùng bytes.

Khởi động lại server cũ để nhận bản sửa: `npm start -- --port 4173` (hoặc `python3 tools/serve.py --port 4173`). Audit đã chạy trên server mới port 4199. Chỉ build dist không cập nhật một process server cũ đang chạy.

## Giới hạn và trạng thái

| Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- |
| Storefront HTML/ảnh động mặc định, lazy-load, responsive | PASS | Local và production HTTP |
| Gallery/zoom/tab/hero/pagination đã liệt kê | PASS | 45 trạng thái, ba viewport |
| Build và asset parity | PASS | 439 file assets, 299 file ảnh decode |
| Ảnh gốc thiếu trong Storefront | Không phát hiện | Không thêm placeholder, không đổi ảnh sản phẩm |
| Các route CMS sau đăng nhập | BLOCKED | Không có phiên thật; Admin shell chỉ tới màn hình đăng nhập, không sửa Admin |
| Kết quả AI/camera và dữ liệu tài khoản server thật | NOT RUN | Không có dịch vụ/camera/tài khoản thực trong lượt audit; các asset tĩnh của màn hình vẫn được quét |
| Cloudflare Pages online | NOT RUN | Chưa có URL deployed được cung cấp; không deploy và không đánh dấu PASS |

## Danh sách trang đã truy cập (production HTTP)

| HTML | Img nodes ở 1440px | 1440 / 768 / 390 |
| --- | ---: | --- |
| `pages/01-home-brand/about.html` | 4 | PASS / PASS / PASS |
| `index.html` | 23 | PASS / PASS / PASS |
| `pages/01-home-brand/home.html` | 23 | PASS / PASS / PASS |
| `pages/01-home-brand/newsletter-popup.html` | 32 | PASS / PASS / PASS |
| `pages/02-product-catalog/clothing-list-filter-applied.html` | 21 | PASS / PASS / PASS |
| `pages/02-product-catalog/clothing-list.html` | 21 | PASS / PASS / PASS |
| `pages/02-product-catalog/collection-detail.html` | 16 | PASS / PASS / PASS |
| `pages/02-product-catalog/collection-list.html` | 11 | PASS / PASS / PASS |
| `pages/02-product-catalog/header-search-closed.html` | 3 | PASS / PASS / PASS |
| `pages/02-product-catalog/header-search-loading.html` | 3 | PASS / PASS / PASS |
| `pages/02-product-catalog/header-search-multiple-results.html` | 7 | PASS / PASS / PASS |
| `pages/02-product-catalog/header-search-no-results.html` | 3 | PASS / PASS / PASS |
| `pages/02-product-catalog/header-search-one-result.html` | 4 | PASS / PASS / PASS |
| `pages/02-product-catalog/header-search-suggested-keywords.html` | 3 | PASS / PASS / PASS |
| `pages/02-product-catalog/jewelry-list-filter-applied.html` | 19 | PASS / PASS / PASS |
| `pages/02-product-catalog/jewelry-list.html` | 19 | PASS / PASS / PASS |
| `pages/02-product-catalog/product-detail-care.html` | 10 | PASS / PASS / PASS |
| `pages/02-product-catalog/product-detail-clothing.html` | 13 | PASS / PASS / PASS |
| `pages/02-product-catalog/product-detail-information.html` | 10 | PASS / PASS / PASS |
| `pages/02-product-catalog/product-detail-reviews.html` | 10 | PASS / PASS / PASS |
| `pages/02-product-catalog/product-detail-shipping.html` | 10 | PASS / PASS / PASS |
| `pages/02-product-catalog/search-results-empty.html` | 3 | PASS / PASS / PASS |
| `pages/02-product-catalog/search-results-filtered-empty.html` | 3 | PASS / PASS / PASS |
| `pages/02-product-catalog/search-results.html` | 9 | PASS / PASS / PASS |
| `pages/03-virtual-tryon/try-on-clothing-mvp.html` | 14 | PASS / PASS / PASS |
| `pages/03-virtual-tryon/try-on-clothing.html` | 14 | PASS / PASS / PASS |
| `pages/03-virtual-tryon/try-on-guide-mvp.html` | 5 | PASS / PASS / PASS |
| `pages/03-virtual-tryon/try-on-guide.html` | 6 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/checkout.html` | 8 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/guest-order-detail.html` | 6 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/guest-order-expired.html` | 3 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/guest-order-invalid.html` | 3 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/mini-cart-empty.html` | 33 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/mini-cart-filled.html` | 33 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/order-lookup.html` | 3 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/order-success.html` | 6 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/payment-result.html` | 3 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/shopping-cart-empty.html` | 5 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/shopping-cart.html` | 5 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/wishlist-empty.html` | 5 | PASS / PASS / PASS |
| `pages/04-shopping-checkout/wishlist.html` | 5 | PASS / PASS / PASS |
| `pages/05-authentication/email-otp-expired.html` | 0 | PASS / PASS / PASS |
| `pages/05-authentication/email-otp-invalid.html` | 0 | PASS / PASS / PASS |
| `pages/05-authentication/email-otp-resend.html` | 0 | PASS / PASS / PASS |
| `pages/05-authentication/email-otp.html` | 2 | PASS / PASS / PASS |
| `pages/05-authentication/forgot-password.html` | 2 | PASS / PASS / PASS |
| `pages/05-authentication/login.html` | 2 | PASS / PASS / PASS |
| `pages/05-authentication/register.html` | 2 | PASS / PASS / PASS |
| `pages/05-authentication/reset-password-success.html` | 2 | PASS / PASS / PASS |
| `pages/05-authentication/reset-password.html` | 2 | PASS / PASS / PASS |
| `pages/06-my-account/account-addresses.html` | 2 | PASS / PASS / PASS |
| `pages/06-my-account/account-order-detail.html` | 2 | PASS / PASS / PASS |
| `pages/06-my-account/account-orders.html` | 2 | PASS / PASS / PASS |
| `pages/06-my-account/account-overview.html` | 2 | PASS / PASS / PASS |
| `pages/06-my-account/account-password.html` | 2 | PASS / PASS / PASS |
| `pages/06-my-account/account-profile.html` | 2 | PASS / PASS / PASS |
| `pages/07-blog-support/blog-post.html` | 9 | PASS / PASS / PASS |
| `pages/07-blog-support/contact-form-default.html` | 0 | PASS / PASS / PASS |
| `pages/07-blog-support/contact-form-error.html` | 0 | PASS / PASS / PASS |
| `pages/07-blog-support/contact-form-submitting.html` | 0 | PASS / PASS / PASS |
| `pages/07-blog-support/contact-form-success.html` | 0 | PASS / PASS / PASS |
| `pages/07-blog-support/contact-form-validation-error.html` | 0 | PASS / PASS / PASS |
| `pages/07-blog-support/contact.html` | 3 | PASS / PASS / PASS |
| `pages/07-blog-support/news-list.html` | 15 | PASS / PASS / PASS |
| `pages/07-blog-support/privacy-policy.html` | 3 | PASS / PASS / PASS |
| `pages/07-blog-support/return-policy.html` | 3 | PASS / PASS / PASS |
| `pages/07-blog-support/shopping-policy.html` | 3 | PASS / PASS / PASS |
| `pages/08-system-states/not-found.html` | 2 | PASS / PASS / PASS |
| `pages/09-admin/index.html` | 0 | PASS / PASS / PASS (Admin shell: chỉ login) |
| `design-system/brand-identity.html` | 7 | PASS / PASS / PASS |
| `design-system/button-system.html` | 0 | PASS / PASS / PASS |
| `design-system/content-cards.html` | 0 | PASS / PASS / PASS |
| `design-system/form-components.html` | 0 | PASS / PASS / PASS |
| `design-system/global-navigation.html` | 1 | PASS / PASS / PASS |
| `design-system/status-badges.html` | 0 | PASS / PASS / PASS |
| `design-system/typography-quicksand.html` | 0 | PASS / PASS / PASS |

## Phụ lục: 23 URL nội bộ từng mất ngẫu nhiên trước sửa server

Từng file dưới đây đã xác minh lại HTTP 200 và decode PASS; nguyên nhân kết nối reset ở server cũ, không thiếu file.

| Vị trí quan sát trước sửa | URL path | Kết quả sau sửa |
| --- | --- | --- |
| Checkout — phương thức thanh toán | `/assets/icons/payment/momo.svg` | 200 / 570×570 / PASS |
| Entry/Home hero | `/assets/images/banners/huna-home-hero-slide-1.png` | 200 / 1672×941 / PASS |
| Entry/Header/Footer/newsletter | `/assets/images/brand/huna-logo-pink.png` | 200 / 800×399 / PASS |
| Collection list — card | `/assets/images/collections/jewelry-model-pexels-10543120-600.webp` | 200 / 600×900 / PASS |
| Entry — Collection | `/assets/images/collections/linen-clothing-pexels-6461325.webp` | 200 / 1600×1068 / PASS |
| Collection detail — hero | `/assets/images/collections/lumina-hero-pexels-9853293.jpg` | 200 / 5974×3983 / PASS |
| Home — Collection responsive | `/assets/images/collections/woman-blazer-pexels-10182310-600.webp` | 200 / 600×900 / PASS |
| Entry — Collection | `/assets/images/collections/woman-blazer-pexels-10182310.webp` | 200 / 1600×2400 / PASS |
| Entry/Home — ảnh Try-On | `/assets/images/virtual-tryon/diamond-ring-pexels-10799226.webp` | 200 / 1600×1600 / PASS |
| About/Home | `/assets/images/virtual-tryon/jewelry-model-pexels-14030665.webp` | 200 / 1600×2400 / PASS |
| Clothing-list-filter-applied — card | `/assets/images/products/clothing/linen-clothing-pexels-17281873.webp` | 200 / 1600×2400 / PASS |
| Newsletter — sản phẩm responsive | `/assets/images/products/clothing/linen-clothing-pexels-22441297-600.webp` | 200 / 600×899 / PASS |
| Entry — card động | `/assets/images/products/clothing/linen-clothing-pexels-7789137.webp` | 200 / 1600×2000 / PASS |
| Newsletter — sản phẩm responsive | `/assets/images/products/clothing/woman-blazer-pexels-4816596-600.webp` | 200 / 600×900 / PASS |
| Entry — card động | `/assets/images/products/clothing/woman-blazer-pexels-4816596.webp` | 200 / 1600×2400 / PASS |
| Entry — card động | `/assets/images/products/clothing/woman-blazer-pexels-7970146.webp` | 200 / 1600×2400 / PASS |
| Entry — card động | `/assets/images/products/jewelry/gold-bracelet-pexels-34399115.webp` | 200 / 1600×2400 / PASS |
| Home — sản phẩm responsive | `/assets/images/products/jewelry/gold-jewelry-pexels-12753202-600.webp` | 200 / 600×900 / PASS |
| Entry — ảnh sản phẩm | `/assets/images/products/jewelry/gold-jewelry-pexels-12753202.webp` | 200 / 1600×2400 / PASS |
| Home — ảnh responsive | `/assets/images/products/jewelry/gold-jewelry-pexels-4735888-600.webp` | 200 / 600×900 / PASS |
| Newsletter — sản phẩm responsive | `/assets/images/products/jewelry/gold-necklace-pexels-13924051-600.webp` | 200 / 600×1066 / PASS |
| Entry — card động | `/assets/images/products/jewelry/gold-necklace-pexels-4735885.webp` | 200 / 1600×2400 / PASS |
| Entry — card động | `/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp` | 200 / 1600×1600 / PASS |
