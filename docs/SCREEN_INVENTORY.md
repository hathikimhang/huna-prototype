# Screen Inventory

Baseline: 74 màn hình (65 prototype, 7 Design System, 2 Archive). Sau thay đổi: 76 màn hình (67 prototype, 7 Design System, 2 Archive); không tính index redirect.

| File | Phân loại |
|---|---|
| `pages/01-home-brand/about.html` | pages |
| `pages/01-home-brand/home.html` | pages |
| `pages/01-home-brand/newsletter-popup.html` | pages |
| `pages/02-product-catalog/clothing-list-filter-applied.html` | pages |
| `pages/02-product-catalog/clothing-list.html` | pages |
| `pages/02-product-catalog/collection-detail.html` | pages |
| `pages/02-product-catalog/collection-list.html` | pages |
| `pages/02-product-catalog/header-search-closed.html` | pages |
| `pages/02-product-catalog/header-search-loading.html` | pages |
| `pages/02-product-catalog/header-search-multiple-results.html` | pages |
| `pages/02-product-catalog/header-search-no-results.html` | pages |
| `pages/02-product-catalog/header-search-one-result.html` | pages |
| `pages/02-product-catalog/header-search-suggested-keywords.html` | pages |
| `pages/02-product-catalog/jewelry-list-filter-applied.html` | pages |
| `pages/02-product-catalog/jewelry-list.html` | pages |
| `pages/02-product-catalog/product-detail-care.html` | pages |
| `pages/02-product-catalog/product-detail-clothing.html` | pages |
| `pages/02-product-catalog/product-detail-information.html` | pages |
| `pages/02-product-catalog/product-detail-reviews.html` | pages |
| `pages/02-product-catalog/product-detail-shipping.html` | pages |
| `pages/02-product-catalog/search-results-empty.html` | pages |
| `pages/02-product-catalog/search-results-filtered-empty.html` | pages |
| `pages/02-product-catalog/search-results.html` | pages |
| `pages/03-virtual-tryon/try-on-clothing-mvp.html` | pages |
| `pages/03-virtual-tryon/try-on-clothing.html` | pages |
| `pages/03-virtual-tryon/try-on-guide-mvp.html` | pages |
| `pages/03-virtual-tryon/try-on-guide.html` | pages |
| `pages/04-shopping-checkout/checkout.html` | pages |
| `pages/04-shopping-checkout/guest-order-detail.html` | pages |
| `pages/04-shopping-checkout/guest-order-expired.html` | pages |
| `pages/04-shopping-checkout/guest-order-invalid.html` | pages |
| `pages/04-shopping-checkout/mini-cart-empty.html` | pages |
| `pages/04-shopping-checkout/mini-cart-filled.html` | pages |
| `pages/04-shopping-checkout/order-lookup.html` | pages |
| `pages/04-shopping-checkout/order-success.html` | pages |
| `pages/04-shopping-checkout/payment-result.html` | pages |
| `pages/04-shopping-checkout/shopping-cart-empty.html` | pages |
| `pages/04-shopping-checkout/shopping-cart.html` | pages |
| `pages/04-shopping-checkout/wishlist-empty.html` | pages |
| `pages/04-shopping-checkout/wishlist.html` | pages |
| `pages/05-authentication/email-otp-expired.html` | pages |
| `pages/05-authentication/email-otp-invalid.html` | pages |
| `pages/05-authentication/email-otp-resend.html` | pages |
| `pages/05-authentication/email-otp.html` | pages |
| `pages/05-authentication/forgot-password.html` | pages |
| `pages/05-authentication/login.html` | pages |
| `pages/05-authentication/register.html` | pages |
| `pages/05-authentication/reset-password-success.html` | pages |
| `pages/05-authentication/reset-password.html` | pages |
| `pages/06-my-account/account-addresses.html` | pages |
| `pages/06-my-account/account-order-detail.html` | pages |
| `pages/06-my-account/account-orders.html` | pages |
| `pages/06-my-account/account-overview.html` | pages |
| `pages/06-my-account/account-password.html` | pages |
| `pages/06-my-account/account-profile.html` | pages |
| `pages/07-blog-support/blog-post.html` | pages |
| `pages/07-blog-support/contact-form-default.html` | pages |
| `pages/07-blog-support/contact-form-error.html` | pages |
| `pages/07-blog-support/contact-form-submitting.html` | pages |
| `pages/07-blog-support/contact-form-success.html` | pages |
| `pages/07-blog-support/contact-form-validation-error.html` | pages |
| `pages/07-blog-support/contact.html` | pages |
| `pages/07-blog-support/news-list.html` | pages |
| `pages/07-blog-support/privacy-policy.html` | pages |
| `pages/07-blog-support/return-policy.html` | pages |
| `pages/07-blog-support/shopping-policy.html` | pages |
| `pages/08-system-states/not-found.html` | pages |
| `design-system/brand-identity.html` | design-system |
| `design-system/button-system.html` | design-system |
| `design-system/content-cards.html` | design-system |
| `design-system/form-components.html` | design-system |
| `design-system/global-navigation.html` | design-system |
| `design-system/status-badges.html` | design-system |
| `design-system/typography-quicksand.html` | design-system |
| `archive/try-on-landing-full.html` | archive |
| `archive/try-on-landing-mvp.html` | archive |

## Màn hình mới

- `payment-result.html`: bước thanh toán MoMo/VNPAY mock, success/failed/pending, retry trên cùng mã đơn. Layout: shell Shopping Policy, button/token Huna.
- `order-lookup.html`: nhập mã đơn/email mẫu → Email OTP → đúng Guest Detail. Layout: shell Shopping Policy, input và button dùng token hiện có.
- Collections dùng chung Collection Detail theo query, không nhân bản HTML; tên/ảnh lấy card gốc, phần mô tả mới ghi rõ mock.
