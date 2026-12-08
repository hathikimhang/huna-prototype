# Huna — Fashion & Jewelry Interactive Prototype

Prototype static từ Google Stitch, dùng cho usability testing trước giai đoạn WordPress. Không có backend, AI thật, email/OTP thật hoặc thanh toán thật. Đã giữ 74 màn hình gốc, CSS nhúng, Tailwind config, Be Vietnam Pro và màu thiết kế.

**Giới hạn cần xử lý để xem đầy đủ hình ảnh:** 70 URL ảnh gốc Googleusercontent chuyển hướng sang trang đăng nhập Google trong môi trường kiểm tra. Logo, banner, ảnh sản phẩm và ảnh Try-On có thể không hiển thị. Không có bản ảnh gốc trong ZIP để phục hồi; không thay bằng ảnh khác. Font và Tailwind đã lưu cục bộ. Xem `data/IMAGE_MAPPING.json` và `docs/MISSING_IMAGES.md`.

## Chạy local — một lệnh

Yêu cầu Python 3, không cần cài npm để dùng website:

```sh
python3 tools/serve.py
```

Mở **http://127.0.0.1:4173/**. `index.html` chuyển tới Homepage, giữ query/fragment. Dừng server bằng Ctrl+C. Nếu cổng đang dùng:

```sh
python3 tools/serve.py --port 4175
```

Dùng HTTP server, không mở trực tiếp `file://`. Có thể chạy `npm start` nếu đã có Node/npm.

## Dữ liệu demo và reset

Mỗi trình duyệt có dữ liệu riêng trong `huna_proto_state_v1`. Giỏ, sản phẩm được chọn, wishlist, mock account, biến thể, lựa chọn Try-On và mock orders dùng chung giữa các trang. Hai máy không đồng bộ với nhau vì không có backend. Thay đổi ở tab khác được tải lại qua sự kiện `storage`.

Tại Homepage, nhấn biểu tượng Tài khoản → **Đặt lại dữ liệu mẫu** khi đang ở trạng thái Guest. Hoặc mở DevTools Console:

```js
HunaProto.reset();
location.reload();
```

Reset khôi phục 2 món trong giỏ, 2 món wishlist, Guest và xóa session OTP/order/login. Dùng `demo@huna.example`, số `0901234567` và mật khẩu thử `Demo@2026`. Mật khẩu không được lưu. Thông tin nhập ở checkout, profile và địa chỉ không được lưu dưới dạng dữ liệu cá nhân thật; đơn hàng/địa chỉ lưu bằng fixture Demo. Không nhập thông tin nhạy cảm.

## Các luồng trải nghiệm

1. Homepage → Trang phục/Trang sức → lọc, sắp xếp, phân trang → chi tiết sản phẩm → chọn biến thể/số lượng → thêm giỏ. Header có menu mở bằng hover/focus, search, tài khoản, wishlist và mini cart.
2. Wishlist → thêm giỏ vẫn giữ wishlist → xóa wishlist → tải lại kiểm tra. Mini cart mở/đóng, tăng/giảm/xóa; giỏ hàng đồng bộ sau khi chuyển trang.
3. Giỏ hàng → bỏ chọn ít nhất 1 món (có thể thử mã HUNA5) → Thanh toán → **Điền dữ liệu mẫu** → đồng ý điều khoản → Đặt hàng → Xem đơn hàng. Chỉ món được chọn được đặt; món chưa chọn còn trong giỏ. Guest không cần đăng nhập. Mọi phương thức thanh toán đều mô phỏng, không thu tiền.
4. Phòng thử đồ ảo mở thẳng Studio full design. Dùng ảnh mẫu hoặc upload ảnh JPG/PNG/WebP dưới 10MB → chọn Trang phục/Trang sức/Kết hợp, cascading selectors → Bắt đầu thử ảo → Processing → Result. Thử tab so sánh, mock Camera, mô phỏng lỗi, Retry, Reset và thêm giỏ. Ảnh upload chỉ ở bộ nhớ tab, không tải lên server. Hiển thị/tải ảnh kết quả gốc còn phụ thuộc asset Google đang thiếu.
5. Tài khoản → Đăng nhập hoặc Đăng ký. Đây là xác thực demo bằng kiểm tra định dạng, không xác minh tài khoản thật. `wrong@huna.vn` mô phỏng đăng nhập lỗi.
6. Quên mật khẩu → nhập email mẫu → Email OTP **123456** → mật khẩu mới → Thành công. **000000** mô phỏng mã hết hạn, mã khác mô phỏng không hợp lệ; trang có nút demo trạng thái. Resend tạo lại mã mẫu, không gửi email/SMS. Không có reset link qua email.
7. My Account → thông tin cá nhân, đơn hàng, chi tiết, địa chỉ thêm/sửa/xóa/mặc định, đổi mật khẩu, đăng xuất. Các thay đổi là dữ liệu mẫu.
8. Liên hệ → kiểm tra validation → gửi mô phỏng/switch mô phỏng lỗi. Popup newsletter được giữ tại `pages/01-home-brand/newsletter-popup.html`; mở trực tiếp để thử đăng ký và đóng bằng nút, nền hoặc Escape.

Các liên kết cần màn hình chưa có sẽ hiện toast thông báo. Chỉ bộ sưu tập Lumina và bài viết đúng nội dung có trang chi tiết trong export; các nội dung còn thiếu không trỏ nhầm sang trang khác. Design System và Archive vẫn giữ để đối chiếu; không có route chính đi vào Archive.

## Cấu trúc và bảo trì

- `index.html`: điểm vào, chuyển đến `pages/01-home-brand/home.html` và giữ query/fragment.
- `pages/`: 65 trang tương tác và UI states, phân nhóm từ `01-home-brand` đến `08-system-states`; tên file dùng lowercase kebab-case.
- `design-system/`: 7 màn hình tham chiếu. `archive/`: 2 frame cũ và ảnh reference; không tham gia user flow chính.
- `assets/css/vendor/`, `assets/js/`, `assets/fonts/`, `assets/icons/`, `assets/images/`: CSS, JavaScript, font, icon placeholder và các nhóm ảnh.
- `routes.json`: route registry tập trung, ánh xạ route Stitch cũ và screen identifier sang file HTML hiện tại; `docs/ROUTE_MAPPING.md` là bảng đọc nhanh.
- `data/`: Image Mapping, inventory, ví dụ thay ảnh và screen mapping. `docs/`: audit, reports, hướng dẫn, missing screens/images và lịch sử thay đổi.
- `assets/js/prototype-engine.js`: engine dùng chung, catalog/state, toast/confirm, global search/account/mini cart; trước đây lặp nguyên khối ở 57 trang.
- `assets/js/router.js`: nạp registry trước khi controller gắn navigation, hỗ trợ hosting dưới subdirectory.
- `assets/js/interactions.js`, `account-orders.js`, `shop-navigation.js`, `ui-states.js`: nối interaction hiện có với state và route dùng chung. Logic riêng từng trang vẫn nằm trong HTML.
- `backups/source-original.tar.gz`: bản Stitch gốc; `backups/image-assets-baseline/`: kết quả kiểm thử trước image phase. Không chạy lại script migration lịch sử `repair.py`, `connect_flows.py`, `tryon.py`.
- `tests/`: Playwright checks, crawl, visual snapshots và reports. `tools/`: server, build và source maintenance.

## Chạy kiểm thử

Yêu cầu Node.js và Google Chrome cho các bài browser test; dependency chỉ dùng để kiểm thử:

```sh
npm install
python3 tools/serve.py --port 4175
```

Mở terminal thứ hai:

```sh
npm test
npm run test:visual
```

Chạy `npm run build` trước suite edge nếu đã chỉnh code; suite đó kiểm tra `/dist/`. Browser tests chặn request ảnh Google vì đã xác minh ảnh trả trang đăng nhập. Không dùng kết quả này để khẳng định ảnh hoạt động. Visual test tự dựng baseline từ backup; so sánh 5 viewport desktop, không thay thế kiểm tra thủ công toàn bộ responsive states.

## Deploy static

Tạo bundle:

```sh
python3 tools/build.py
```

Upload **nội dung `dist/`** lên static hosting. Bundle có 72 màn hình (65 trang prototype và 7 trang Design System), ngoài `index.html`; không chứa Archive, backups, tests hay tools. Các file gốc ngoài `dist/` vẫn nguyên để làm việc. Không có backend runtime.

- **Netlify:** build command `python3 tools/build.py`, publish `dist`. Đã có `netlify.toml`; cũng có thể kéo thả `dist/`.
- **Vercel:** preset Other, build command như trên, Output Directory `dist`. Đã có `vercel.json`.
- **GitHub Pages:** publish nội dung `dist/` vào nhánh/thư mục Pages hoặc upload artifact bằng workflow; có `.nojekyll`. URL có prefix tên repository được hỗ trợ. Không cần SPA rewrite vì mỗi màn hình là file HTML thật.

Chưa publish lên tài khoản hosting nào. Khi có bộ ảnh gốc, tạo mapping theo Image ID rồi dùng `tools/image_assets.py apply` để tự cập nhật mọi tham chiếu; hướng dẫn đầy đủ trong `IMAGE_ASSETS.md`. Chạy lại asset/visual/browser tests sau import.

## Image Asset Management

Inventory 70 URL: `data/IMAGE_ASSET_INVENTORY.csv`; browser evidence: `data/IMAGE_MAPPING.json`; danh sách thiếu: `docs/MISSING_IMAGES.md`. Hướng dẫn cập nhật bằng Image ID: `docs/IMAGE_ASSETS.md`. Báo cáo: `docs/IMAGE_ASSET_TEST_REPORT.md`.


Interaction audit and new flows: `docs/INTERACTION_AUDIT.md`, `docs/SCREEN_INVENTORY.md`, `docs/USER_FLOW_TEST_REPORT.md`. Payment simulator supports success/failed/pending and retry without duplicate orders. Guest lookup uses mock Email OTP 123456. Default Try-On is MVP. These audit reports record untested scope explicitly.


## Quy ước phát triển

Xem `docs/CODING_CONVENTIONS.md` về cấu trúc source, Design Token, HTML/CSS/JavaScript và cách thêm màn hình/component. `.editorconfig` và `.prettierrc.json` thống nhất UTF-8, LF và 2 spaces. Prettier chưa được cài trong toolchain; có thể thêm bằng `npm install --save-dev prettier` rồi dùng `npm run format:check` hoặc `npm run format`.
