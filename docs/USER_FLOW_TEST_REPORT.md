# User Flow Test Report

PASS chỉ áp dụng cho các thao tác đã chạy; inventory/crawl không thay thế interaction test.

| Check thực thi | Kết quả | Chi tiết lỗi |
|---|---|---|
| Homepage entry point, query preserved, header/footer routing | PASS |  |
| Header search loading, results, Enter and result product identity | PASS |  |
| Homepage wishlist one click and persistence | PASS |  |
| Homepage cart adds once; mini cart opens/closes without scroll loss | PASS |  |
| Product card detail identity, variant, qty, cart and wishlist | PASS |  |
| Wishlist add-to-cart keeps wishlist, remove persists | PASS |  |
| Cart quantity and selected items persist through reload | PASS |  |
| Guest checkout only selected items, success, order detail and leftover cart | PASS |  |
| Email OTP invalid, valid, reset password success | PASS |  |
| Login, account dropdown and logout synchronize state | PASS |  |
| Virtual Try-On guest sample processing result tabs error retry and cart | PASS |  |
| Reset demo clears shared and session order/auth state | PASS |  |
| Runtime errors during flow tests | PASS |  |
| Mega menu hover and keyboard, category routing | PASS |  |
| Filter, clear, sort by price and pagination | PASS |  |
| Product gallery, zoom, size guide and tabs | PASS |  |
| Standalone mini-cart state uses shared quantities | PASS |  |
| Registration validation and success with mock account marker | PASS |  |
| Profile save and password-change mock validation | PASS |  |
| Address add, edit, default and delete persist without entered personal data | PASS |  |
| Contact validation, mock success and reset | PASS |  |
| Newsletter popup validation, mock subscription and close | PASS |  |
| Email OTP expired state and resend | PASS |  |
| Runtime errors during component tests | PASS |  |
| Static subdirectory deployment entry and router preserve query | PASS |  |
| Corrupt LocalStorage recovers to defaults | PASS |  |
| Shared state across tabs remains stable without reload loop | PASS |  |
| Global confirmation cancel and confirm, account state | PASS |  |
| Search empty result and Escape close | PASS |  |
| Try-on upload previews local file, cascading selects and mock camera | PASS |  |
| Jewelry product identity, sizes, gallery and unchanged clothing navigation | PASS |  |
| Cart coupon persists into checkout with correct discount | PASS |  |
| Cart empty and checkout with no selected items | PASS |  |
| momo checkout / failed / retry / pending / success without duplicate orders | PASS |  |
| vnpay checkout / failed / retry / pending / success without duplicate orders | PASS |  |
| Guest lookup invalid and valid Email OTP to exact order | PASS |  |
| Collection summer opens its own identity then product detail | PASS |  |
| Product detail selects exact item in MVP studio | PASS |  |
| Guest account route displays login and lookup recovery | PASS |  |
| Unknown guest order recovers to lookup | PASS |  |

## Not Tested đầy đủ

- Customer Checkout → Account Detail: logic đã nối, chưa có E2E riêng hoàn chỉnh.
- Blog listing/detail đúng article context trên mọi card.
- Contact Error branch, tất cả gallery/slider và state Out-of-stock.
- Camera permission denied/unsupported và thao tác Focus/Hover trên mọi control.
- Visual đầy đủ khi thiếu ảnh: không thể xác nhận; xem image audit trước.

## Bằng chứng

`tests/full-audit-regression.log`, `tests/full-audit-visual.log`, `tests/payment-lookup-results.json`, `tests/navigation-completeness-results.json`, `tests/crawl-results.json`.
