# HUNA VI/EN — Phase 1

Ngày kiểm tra: 16/12/2026.

## Kiến trúc

`assets/js/i18n/storefront.js` chứa bảng key UI VI/EN, API `window.HunaI18n.t(key)`, `setLocale(locale)` và `content(record, field)` cho dữ liệu CMS tương lai theo quy ước `name_vi`/`name_en` hoặc `name.vi`/`name.en`. UI dictionary tách khỏi bản ghi nội dung. Chọn `?lang` hợp lệ trước `localStorage`, mặc định VI; cập nhật `html.lang` và URL hiện tại bằng History API, không reload. Click link nội bộ cùng origin giữ `lang` cùng query ID/filter/page; `HunaRouter.url()` cũng được bọc để giữ locale. DOM mới được dịch trong một MutationObserver chỉ theo childList, gom lượt bằng microtask. Key không có bản dịch trả về key và được ghi vào `HunaI18n.missing`; nội dung CMS thiếu EN giữ bản VI.

Bản dịch UI hiện là tập key có thể xác định chắc chắn, bao gồm nav, footer, Product Card, Collection CTA, một phần Checkout, auth, catalog, try-on và một số heading/CTA. Các đoạn nội dung dài, validation đặc thù từng màn hình, toast/modal và dữ liệu sản phẩm/bài viết chưa được dịch đầy đủ. **Không coi toàn bộ website đã có EN hoàn chỉnh.**

## File

- Mới: `assets/js/i18n/storefront.js`, `assets/css/components/i18n.css`.
- 67 HTML Storefront nạp CSS/JS i18n sau UI chung. Không sửa `pages/09-admin/index.html`. Trong 67 file, 10 màn hình trạng thái/redirect không có Header chính hoặc chuyển URL ngay; switcher không xuất hiện tại chúng: shopping-cart-empty, wishlist-empty, email-otp-expired/invalid/resend và 5 contact-form-* states. Các màn hình này cần bổ sung ở lượt hoàn thiện UI.
- Báo cáo này.

## Switcher

- Desktop: trong Header, sau nav và trước `#header-actions` (Search → Account → Wishlist → Cart), icon Globe + VI/EN + chevron; dropdown Tiếng Việt/English; click ngoài và Escape đóng.
- Tablet/mobile: đầu `#primary-nav` trong hamburger, trên danh sách điều hướng, nhãn “Ngôn ngữ / Language” và VI | EN; không thêm icon vào hàng Header.
- CSS trong `assets/css/components/i18n.css`; phần sticky Header hiện có giữ nguyên.

## Kết quả kiểm thử thực tế

| Nhóm | Kết quả | Ghi chú |
| --- | --- | --- |
| Switcher 1440/768/390, EN, reload | PASS | Nav và nút View Details đổi; lang=en giữ sau reload, không pageerror trong 3 lượt |
| Smoke test 67 HTML Storefront | PASS một phần | 57 file có switcher và lang=en; 10 file trạng thái/redirect nêu trên chưa có switcher, không có pageerror |
| Header overflow 1440/768/390 | PASS | `scrollWidth - innerWidth = 0` ở Trang chủ |
| VI ↔ EN Checkout 390 | PASS | Giữ giá trị trường nhập và query product/sort/page; Payment Method đổi và trở về VI |
| Product Detail từ card | PASS | Giữ đúng ID sản phẩm và lang=en |
| `?lang=vi/en` và sort | PASS | URL override locale, sort không xóa lang |
| Toàn bộ chuỗi UI ở tất cả màn hình | FAIL | Dictionary hiện chưa phủ hết nội dung và trạng thái động |
| CMS content EN (tên/mô tả sản phẩm, BST, bài viết) | BLOCKED | Chưa có dữ liệu EN/API; không tự bịa bản dịch |
| Google/AI auto translation, backend, DB | NOT RUN | Ngoài Phase 1 |
| Wishlist, Cart, tất cả modal/toast, validation từng màn hình | NOT RUN | Cần kiểm thử và bổ sung key còn thiếu |
| Cloudflare online | NOT RUN | Chưa deploy |

## Build và kế tiếp

`npm run build` đã chạy, tạo 75 màn hình trong `dist/`; các lượt browser nêu trên dùng HTTP `/dist/`. Giai đoạn 2 cần hoàn thiện dictionary cho toàn bộ text tĩnh và dynamic, kiểm kê missing theo route, bổ sung EN content có biên tập. Giai đoạn 3 mới tích hợp Admin nhập VI, backend dịch AI, review và lưu VI/EN trong database; Storefront đọc theo locale qua `content()` hoặc API adapter.
