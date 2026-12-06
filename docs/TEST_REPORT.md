# Test Report — Huna Prototype

Ngày kiểm thử: 06/12/2026. Môi trường: local HTTP server, Google Chrome headless qua Playwright, desktop 1440×1000, Node.js 22 và Python 3.9. Mock data; không gửi email, gọi AI hoặc thu tiền.

## Kết quả thực thi

- **74/74** HTML source tải qua browser crawl; **0 pageerror**, **0 liên kết/file nội bộ thiếu**, **0 anchor có fragment không tìm được ID** trong DOM sau khởi tạo.
- **33/33** checks trong flow/component/edge suites đạt. Bao gồm 2 checks tổng hợp runtime; mỗi check chức năng bên dưới đã chạy thao tác trong trình duyệt.
- Static syntax/path check: **137** inline/shared scripts parse thành công; không còn tham chiếu relative tĩnh thiếu file. Dynamic href được kiểm tra bổ sung qua DOM và các user flow.
- **74/74** inline CSS và Tailwind config giống nguyên bản backup. Không thay font, palette hoặc thiết kế layout.
- Static build tạo **74 màn hình**; entry và router đã chạy dưới prefix `/dist/`, giữ query khi redirect. Không chỉ thử ở site root.

Ảnh Google bị chặn trong browser suites vì nguồn trả trang đăng nhập. Điều này **không** được tính là ảnh hoạt động. Asset verification tách riêng; xem giới hạn bên dưới.

## Các interaction đã chạy

| Check | Kết quả |
|---|---|
| Homepage entry point, query preserved, header/footer routing | PASS |
| Header search loading, results, Enter and result product identity | PASS |
| Homepage wishlist one click and persistence | PASS |
| Homepage cart adds once; mini cart opens/closes without scroll loss | PASS |
| Product card detail identity, variant, qty, cart and wishlist | PASS |
| Wishlist add-to-cart keeps wishlist, remove persists | PASS |
| Cart quantity and selected items persist through reload | PASS |
| Guest checkout only selected items, success, order detail and leftover cart | PASS |
| Email OTP invalid, valid, reset password success | PASS |
| Login, account dropdown and logout synchronize state | PASS |
| Virtual Try-On guest sample processing result tabs error retry and cart | PASS |
| Reset demo clears shared and session order/auth state | PASS |
| Runtime errors during flow tests | PASS |
| Mega menu hover and keyboard, category routing | PASS |
| Filter, clear, sort by price and pagination | PASS |
| Product gallery, zoom, size guide and tabs | PASS |
| Standalone mini-cart state uses shared quantities | PASS |
| Registration validation and success with mock account marker | PASS |
| Profile save and password-change mock validation | PASS |
| Address add, edit, default and delete persist without entered personal data | PASS |
| Contact validation, mock success and reset | PASS |
| Newsletter popup validation, mock subscription and close | PASS |
| Email OTP expired state and resend | PASS |
| Runtime errors during component tests | PASS |
| Static subdirectory deployment entry and router preserve query | PASS |
| Corrupt LocalStorage recovers to defaults | PASS |
| Shared state across tabs remains stable without reload loop | PASS |
| Global confirmation cancel and confirm, account state | PASS |
| Search empty result and Escape close | PASS |
| Try-on upload previews local file, cascading selects and mock camera | PASS |
| Jewelry product identity, sizes, gallery and unchanged clothing navigation | PASS |
| Cart coupon persists into checkout with correct discount | PASS |
| Cart empty and checkout with no selected items | PASS |

## Visual regression

So sánh với HTML trong backup trước sửa, cùng viewport 1440×1000, cùng Tailwind/font gốc và chặn cùng tập ảnh không truy cập được ở cả hai phía. Dùng pixelmatch threshold 0.1; ảnh before/after/diff trong `tests/screenshots/`.

| Frame | Pixel khác | Tỷ lệ |
|---|---:|---:|
| `pages/01-home-brand/home.html` | 0 | 0.00000% |
| `pages/01-home-brand/about.html` | 0 | 0.00000% |
| `pages/03-virtual-tryon/try-on-clothing.html` | 101 | 0.00701% |
| `pages/07-blog-support/shopping-policy.html` | 0 | 0.00000% |
| `design-system/typography-quicksand.html` | 0 | 0.00000% |

4 viewport giống từng pixel; Studio khác 101 pixel (~0,00701%), khu vực số badge và chữ trong select. Đã xem ảnh diff; không thấy dịch chuyển layout. Đây không phải chứng nhận pixel-perfect cho toàn bộ 74 màn hình, mọi trạng thái, mobile hay hình ảnh gốc đang thiếu.

## Giới hạn, chưa đánh dấu Pass

- **Ảnh gốc: chưa đạt.** 70 URL được kiểm tra riêng qua HTTP redirect/content-type trong `tests/asset-results.json`; source giữ nguyên URL, không thay ảnh. Logo/favicon/banner/product/try-on có thể không hiển thị. Không thể kiểm tra visual đầy đủ hay download result khi thiếu image bytes.
- Không có nội dung chi tiết của các bộ sưu tập ngoài Lumina và nhiều bài viết; control tương ứng báo thiếu. Xem `MISSING_SCREENS.md`.
- Chi tiết sản phẩm dùng template có sẵn với đúng mock ID/tên/giá/biến thể; mô tả/thông số/gallery riêng của toàn catalog chưa được export. Không xem đây là catalog thương mại hoàn chỉnh.
- Các frame contact/OTP/search trạng thái vẫn được giữ. Functional contact/OTP/search nằm ở màn hình default; frame OTP error/expired/resend hỗ trợ quay lại controller OTP, không tạo email thật.
- Chưa kiểm thử trực tiếp trên điện thoại, Safari/Firefox hoặc cả 74 trang ở mọi breakpoint/overlay combination. Chưa triển khai lên hosting thật.
- Dữ liệu chỉ đồng bộ cùng browser origin, không đồng bộ giữa hai máy. Các tài khoản/mật khẩu/OTP/payment đều mock.

## Tái chạy và bằng chứng

Lệnh trong `README.md`. `npm test` tạo lại bundle trước khi chạy. Source browser suites không kiểm tra JavaScript syntax thay cho interaction; syntax là check riêng.

- `tests/crawl-results.json`: từng HTML, runtime errors, links, anchors, ảnh không có dữ liệu.
- `tests/flow-results.json`: shopping, checkout guest, OTP, account, try-on.
- `tests/component-results.json`: menu/keyboard, filter/sort/pagination, gallery/modal, profile/address/password, contact/newsletter.
- `tests/edge-results.json`: prefix deployment, storage recovery/multi-tab, confirm, search empty, upload/camera, jewelry, coupon, cart empty.
- `tests/design-preservation.json`: đối chiếu CSS/config cả 74 màn hình.
- `tests/visual-results.json`, `tests/screenshots/`: so sánh 5 viewport.
- `tools/original-audit.json`: số liệu source trước sửa; không dùng làm bằng chứng chức năng đã đạt.

## Kiểm thử lại sau Image Asset Audit

Đã chạy lại 33/33 checks và crawl 74 màn hình, không thay logic runtime. Lượt visual regression mới: 5/5 viewport 0 pixel khác so với baseline Stitch. Browser asset audit độc lập vẫn 0/70 ảnh hiển thị; toàn bộ 70 URL trả Google sign-in HTML. Bằng chứng và phạm vi: `IMAGE_ASSET_TEST_REPORT.md`.


## Kiểm thử sau Folder Structure Refactoring

Ngày 06/12/2026, sau khi đổi route và vị trí file:

- `npm test`: **33/33 checks đạt** (13 flow, 11 component, 9 edge); crawl **72/72** trang prototype/Design System, **0 runtime error**, **0 file nội bộ thiếu**. Static check parse 138 script, không phát hiện tham chiếu tĩnh thiếu.
- `npm run test:visual`: **5/5 màn hình, 0 pixel khác** tại 1440×1000. Ảnh Google gốc vẫn không khả dụng như đã ghi ở image report.
- `python3 tools/build.py`: bundle gồm 72 màn hình (73 file HTML tính cả index), không có `archive/`, `backups/`, `tests/` hoặc `tools/`.
- Hai HTML trong `archive/` không nằm trong crawl user flow chính.
