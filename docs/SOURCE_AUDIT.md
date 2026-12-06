# Source audit — trước khi sửa

Nguồn: `backups/source-original.tar.gz` (bản sao nguyên trạng, tạo trước lần chỉnh sửa đầu tiên).

- 74 HTML; 57 engine trùng nội dung hoàn toàn (SHA-256 trong JSON).
- 789 href HTML tương đối không tồn tại; 220 href favicon bị thiếu.
- Không có index gốc; tất cả màn hình ở `*/code.html`.
- 1009 tham chiếu HTML/asset tương đối không tồn tại; 784 anchor không có ID (bao gồm placeholder). Số đếm phân biệt tham chiếu tĩnh với chuỗi trong JS.
- Không có thư mục images; favicon bị thiếu. Ảnh sản phẩm/banner/logo dùng Googleusercontent; Tailwind CDN và Google Fonts cần mạng.
- Engine có state `huna_proto_state_v1`, catalog 8 sản phẩm, toast, confirm, search, account dropdown, mini cart. Page scripts có filter, sort, gallery, tabs, form validation, OTP và try-on mô phỏng.
- Xung đột: page scripts tự cập nhật số lượng/cart/wishlist trong DOM, không ghi engine; checkout dùng subtotal 8.980.000 cố định và session `mira_latest_order`; login ghi `1` nhưng success kiểm tra `true`.
- Product detail ban đầu luôn là blazer dù URL chứa ID khác. Try-on add-to-cart chỉ hiện toast. Header search/account và mini cart có thể bị gắn handler hai lần trên frame chuyên biệt.
- OTP mặc định kiểm tra 123456; các frame invalid/expired/resend không có JS riêng. Account profile/address chỉ thay đổi DOM. Chưa được xem là chức năng hoàn chỉnh chỉ vì có frame.
- Không thấy gọi AI, backend, gửi email hoặc payment gateway trong script. Camera là mô phỏng.

Chi tiết tất cả href/src/action, assets, anchor và script: `tools/original-audit.json`. Route trong JS, template, location được quét bằng biểu thức riêng; browser crawl là bước bổ sung bắt buộc.

## Toàn bộ màn hình

| File | Nhóm | Engine | Inline scripts |
|---|---|---|---|
| `pages/01-home-brand/home.html` | Main screen | Có | 3 |
| `pages/01-home-brand/newsletter-popup.html` | UI State | Có | 3 |
| `pages/01-home-brand/about.html` | Main screen | Có | 2 |
| `pages/02-product-catalog/clothing-list.html` | Main screen | Có | 3 |
| `pages/02-product-catalog/clothing-list-filter-applied.html` | UI State | Có | 3 |
| `pages/02-product-catalog/jewelry-list.html` | Main screen | Có | 3 |
| `pages/02-product-catalog/jewelry-list-filter-applied.html` | UI State | Có | 3 |
| `pages/02-product-catalog/collection-list.html` | Main screen | Có | 2 |
| `pages/02-product-catalog/collection-detail.html` | Main screen | Có | 3 |
| `pages/02-product-catalog/product-detail-care.html` | UI State | Có | 3 |
| `pages/02-product-catalog/product-detail-clothing.html` | Main screen | Có | 3 |
| `pages/02-product-catalog/product-detail-shipping.html` | UI State | Có | 3 |
| `pages/02-product-catalog/product-detail-reviews.html` | UI State | Có | 3 |
| `pages/02-product-catalog/product-detail-information.html` | UI State | Có | 3 |
| `pages/02-product-catalog/search-results-empty.html` | UI State | Có | 3 |
| `pages/02-product-catalog/search-results.html` | Main screen | Có | 3 |
| `pages/02-product-catalog/search-results-filtered-empty.html` | UI State | Có | 3 |
| `pages/02-product-catalog/header-search-closed.html` | UI State | Có | 3 |
| `pages/02-product-catalog/header-search-loading.html` | UI State | Có | 3 |
| `pages/02-product-catalog/header-search-multiple-results.html` | UI State | Có | 3 |
| `pages/02-product-catalog/header-search-no-results.html` | UI State | Có | 3 |
| `pages/02-product-catalog/header-search-one-result.html` | UI State | Có | 3 |
| `pages/02-product-catalog/header-search-suggested-keywords.html` | UI State | Có | 3 |
| `pages/03-virtual-tryon/try-on-clothing.html` | Main screen | Có | 3 |
| `pages/03-virtual-tryon/try-on-clothing-mvp.html` | Main screen | Có | 3 |
| `pages/03-virtual-tryon/try-on-guide.html` | Main screen | Có | 3 |
| `pages/03-virtual-tryon/try-on-guide-mvp.html` | Main screen | Có | 3 |
| `pages/04-shopping-checkout/wishlist-empty.html` | UI State | Có | 2 |
| `pages/04-shopping-checkout/wishlist.html` | Main screen | Có | 3 |
| `pages/04-shopping-checkout/shopping-cart-empty.html` | UI State | Có | 2 |
| `pages/04-shopping-checkout/shopping-cart.html` | Main screen | Có | 3 |
| `pages/04-shopping-checkout/mini-cart-empty.html` | UI State | Có | 3 |
| `pages/04-shopping-checkout/mini-cart-filled.html` | UI State | Có | 3 |
| `pages/04-shopping-checkout/checkout.html` | Main screen | Có | 3 |
| `pages/04-shopping-checkout/order-success.html` | Main screen | Có | 3 |
| `pages/04-shopping-checkout/guest-order-expired.html` | UI State | Có | 2 |
| `pages/04-shopping-checkout/guest-order-invalid.html` | UI State | Có | 2 |
| `pages/04-shopping-checkout/guest-order-detail.html` | UI State | Có | 3 |
| `pages/05-authentication/login.html` | Main screen | Có | 3 |
| `pages/05-authentication/register.html` | Main screen | Có | 3 |
| `pages/05-authentication/forgot-password.html` | Main screen | Có | 3 |
| `pages/05-authentication/email-otp.html` | Main screen | Có | 3 |
| `pages/05-authentication/email-otp-expired.html` | UI State | Không | 1 |
| `pages/05-authentication/email-otp-invalid.html` | UI State | Không | 1 |
| `pages/05-authentication/email-otp-resend.html` | UI State | Không | 1 |
| `pages/05-authentication/reset-password.html` | Main screen | Có | 3 |
| `pages/05-authentication/reset-password-success.html` | Main screen | Có | 2 |
| `pages/06-my-account/account-overview.html` | Main screen | Có | 3 |
| `pages/06-my-account/account-profile.html` | Main screen | Có | 4 |
| `pages/06-my-account/account-orders.html` | Main screen | Có | 4 |
| `pages/06-my-account/account-order-detail.html` | Main screen | Có | 3 |
| `pages/06-my-account/account-addresses.html` | Main screen | Có | 4 |
| `pages/06-my-account/account-password.html` | Main screen | Có | 4 |
| `pages/07-blog-support/news-list.html` | Main screen | Có | 2 |
| `pages/07-blog-support/blog-post.html` | Main screen | Có | 2 |
| `pages/07-blog-support/contact-form-default.html` | UI State | Không | 1 |
| `pages/07-blog-support/contact-form-error.html` | UI State | Không | 1 |
| `pages/07-blog-support/contact-form-submitting.html` | UI State | Không | 1 |
| `pages/07-blog-support/contact-form-success.html` | UI State | Không | 1 |
| `pages/07-blog-support/contact-form-validation-error.html` | UI State | Không | 1 |
| `pages/07-blog-support/contact.html` | Main screen | Có | 3 |
| `pages/07-blog-support/shopping-policy.html` | Main screen | Có | 3 |
| `pages/07-blog-support/return-policy.html` | Main screen | Có | 3 |
| `pages/07-blog-support/privacy-policy.html` | Main screen | Có | 3 |
| `pages/08-system-states/not-found.html` | Main screen | Có | 3 |
| `design-system/brand-identity.html` | Design System | Không | 1 |
| `design-system/typography-quicksand.html` | Design System | Không | 1 |
| `design-system/button-system.html` | Design System | Không | 1 |
| `design-system/form-components.html` | Design System | Không | 1 |
| `design-system/content-cards.html` | Design System | Không | 1 |
| `design-system/status-badges.html` | Design System | Không | 1 |
| `design-system/global-navigation.html` | Design System | Không | 1 |
| `archive/try-on-landing-full.html` | Archive | Không | 2 |
| `archive/try-on-landing-mvp.html` | Archive | Không | 2 |

## Tính toàn vẹn bản sao

SHA-256 `source-original.tar.gz`: `c2e5a9f99a820e234dc1b2556bef261f0884a1e2995a68f1a5c6f9673a8f2d46`.

Audit trước sửa không kết luận các luồng đã Pass. Kết quả thực thi sau sửa nằm ở `TEST_REPORT.md`.
