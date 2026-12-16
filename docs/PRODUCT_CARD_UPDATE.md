# Product Card — 15/12/2026

Đã thực hiện trên source HUNA hiện tại, không commit/push.

## File thay đổi trong task

- `assets/js/prototype-engine.js`: registry 46 bản ghi được trích từ dữ liệu có sẵn trong HTML/JavaScript export. Không tạo sản phẩm mới. ID ổn định từ SHA-256 của tên và giá; khác dữ liệu không dùng nhầm ID p1/p2 vốn bị trùng giữa các renderer cũ. Registry được nạp cùng engine nên deep link hoạt động ở phiên trình duyệt sạch.
- `assets/js/interactions.js`: dùng registry theo tên + giá, shared action renderer, xử lý card sau render động, wishlist, URL chi tiết, dữ liệu Product Detail và thông báo khi ID không tồn tại.
- `assets/js/completion.js`: bỏ đoạn collection tạo ID phụ theo chỉ số card, dùng chung registry và controller thay thế.
- `assets/js/pages/03-virtual-tryon/try-on-clothing.inline-1.js` và `try-on-clothing-mvp.inline-1.js`: studio đọc cùng registry khi nhận product ID.
- `tests/product-cards.cjs`: kiểm thử browser.
- `artifacts/product-cards/`: kết quả và 21 screenshot tại ba viewport.
- `docs/PRODUCT_CARD_UPDATE.md`: báo cáo này.

## UI và phạm vi

Mỗi card có một vùng hành động ở cuối: Xem chi tiết (outline, nền sáng) trước, Thử đồ ảo (hồng HUNA, chữ trắng) sau. Cùng chiều rộng, bo góc và xếp dọc. Không tạo nút disabled hoặc chỗ trống dành cho Try-On không có. Các ảnh, tiêu đề, giá, badge và cấu trúc lưới/carousel giữ nguyên.

Logic chung áp dụng vào card tại trang chủ, danh sách trang phục/trang sức và các trạng thái lọc, danh mục qua query, kết quả tìm kiếm được render lại, chi tiết bộ sưu tập, related products ở các tab chi tiết, wishlist. Trang danh sách bộ sưu tập chỉ chứa card bộ sưu tập, không chuyển thành Product Card.

Đã kiểm tra 56 card instances ở 7 trang đại diện: Home 8; Clothing 12; Jewelry 12; Search mặc định 6; Collection Detail 12; Related 4; Wishlist 2. Đây là số card xuất hiện ở từng khu vực, không phải 56 sản phẩm duy nhất. Registry gồm 46 bản ghi dữ liệu gốc, 13 bản ghi có metadata Try-On true.

## Mapping và metadata

- Resolver lấy tên và giá của card để tìm đúng bản ghi export. Dữ liệu không có trong registry được đăng ký từ thông tin card hiện có, không tự xác nhận Try-On.
- Nút chi tiết dùng `product-detail-clothing.html?id=<stable-id>`, tái sử dụng layout hiện tại. ID resolve từ registry tĩnh trước localStorage. Không phải mở trang danh sách trước để lấy dữ liệu.
- ID sai có thông báo Không tìm thấy sản phẩm, không fallback vào sản phẩm mẫu.
- Chỉ bật Try-On khi `tryon === true` và group hợp lệ trong metadata nguồn. Metadata không rõ hoặc false thì không có nút. Không dựa vào ảnh, tên hay badge để quyết định hỗ trợ.
- Try-On URL có `product=<id>`, type clothing/jewelry và tab apparel/jewelry. Studio MVP nạp đúng sản phẩm trong selectedClothing/selectedJewelry; đây là luồng mô phỏng hiện có, không bổ sung AI thật.
- Wishlist và Giỏ hàng dùng capture handler riêng để không mở Product Detail.
- Không bịa mô tả/thuộc tính thiếu. Các Product Detail theo registry mới có tên/giá/ảnh thực từ card; mô tả thiếu có thông báo. Số tồn và lựa chọn biến thể mẫu không được dùng để mô tả sản phẩm mới.

## Kết quả thực tế

- 10/10 nhóm kiểm thử PASS, không có browser pageerror. JSON: `artifacts/product-cards/results.json`.
- 1440/768/390: kiểm tra cả 7 khu vực; thứ tự nhãn, số nút và hai chiều rộng bằng nhau.
- Kiểm tra có/không hỗ trợ Try-On trên kết quả tìm kiếm, và tìm kiếm/lọc/sort/phân trang sau render.
- Sáu URL chi tiết production, 3 apparel và 3 jewelry có ID khác nhau, mở đúng tên và ảnh sau khi xóa localStorage từng lần.
- Click Xem chi tiết trên card thật mở đúng tiêu đề; Wishlist giữ nguyên URL.
- Studio nhận đúng ID và tên cho cả hai nhóm.
- Build `python3 tools/build.py` thành công: 75 HTML screens trong dist, đã chứa toàn bộ thay đổi. Kiểm tra production preview tại `/dist/pages/...`.
- `git diff --check`: PASS.

Lệnh kiểm tra: chạy `python3 tools/serve.py --port 4189`, rồi `HUNA_TEST_DEPS=/private/tmp/huna-cms-test-tools/node_modules node tests/product-cards.cjs` (Playwright và Google Chrome).

## Giới hạn

Chưa deploy lên Cloudflare Pages. Production preview được kiểm tra bằng bundle dist trên static HTTP server. URL dùng file HTML thật + query ID, không cần SPA fallback. Những sản phẩm có metadata không rõ vẫn không hiển thị Try-On. Các chi tiết đầy đủ về chất liệu, biến thể, đánh giá và thuật toán AI thật cần dữ liệu/tích hợp riêng; task không tự bổ sung chúng.
