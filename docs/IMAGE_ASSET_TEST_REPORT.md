# Image Asset Test Report — 06/12/2026

## Kết luận

Chưa khôi phục được ảnh gốc nào. **70 URL duy nhất đều trả Google sign-in HTML**, không phải ảnh: HTTP GET cuối 200, Content-Type text/html; redirect chain và URL cuối được ghi riêng cho từng ảnh. **0/70** decode hoặc hiển thị được trong Chrome mới, không chặn request, không dùng phiên đăng nhập của người dùng.

## Thống kê

| Chỉ số | Kết quả |
|---|---:|
| URL ảnh duy nhất | 70 |
| Ảnh tải local thành công | 0 |
| Ảnh thực sự hiển thị trong browser | 0 |
| URL trả Google sign-in HTML | 70 |
| Lỗi HTTP/network/non-image khác | 0 |
| Màn hình có tham chiếu bị ảnh hưởng | 74 |
| Tham chiếu literal trong source | 1010 |
| Dynamic image bindings được ghi riêng | 57 |
| Regression checks đạt | 33 |
| Regression checks đã chạy | 33 |
| Màn hình crawl | 74 |
| Lỗi runtime trong crawl | 0 |
| File nội bộ thiếu trong crawl | 0 |
| Viewport visual regression | 5 |
| Pixel khác so với baseline Stitch trong lượt này | 0 |
| File HTML/JS/CSS/entry giữ nguyên SHA-256 | 83 |

## Image audit thực tế

Đã quét 74 HTML, inline/shared JS và CSS. Có 496 img-src, 220 favicon refs, 20 gallery attributes và 274 JS URL literals: tổng 1.010 tham chiếu, deduplicate còn 70 URL. Không có srcset hoặc URL ảnh CSS background trong source hiện tại; khả năng xử lý hai loại này được kiểm thử bằng fixture riêng. Font/inline SVG/gradient và Stitch metadata không bị tính thành URL ảnh. 57 binding động được giữ trong registry, không tạo URL giả từ `${...}` hoặc ảnh upload.

Mỗi URL được GET công khai, phân biệt Google sign-in HTML với HTTP/network/non-image errors. Browser check tạo img thật, chờ decode và đo naturalWidth/naturalHeight lẫn kích thước render. Placeholder/alt có kích thước nhưng naturalWidth=0 vẫn là thất bại. Không báo thành công dựa trên HTTP 200, phần mở rộng hoặc Content-Type đơn lẻ.

## Hồi quy

`npm test` đã chạy lại nguyên bộ 33 checks cũ (13 flow, 11 component, 9 edge; gồm hai checks tổng hợp runtime) và crawl toàn bộ 74 HTML. **33/33 đạt**, 0 runtime error, 0 file nội bộ thiếu. Không sửa các test cũ để làm chúng đạt.

`npm run test:visual`: cả 5 viewport desktop 1440×1000 so với HTML backup Stitch đều **0 pixel khác** trong lượt này. Ảnh Google bị chặn cùng cách ở cả hai capture của bộ test cũ, nên kết quả này chỉ xác nhận layout/font/màu và phần giao diện render được; không xác nhận ảnh đã hoạt động. Asset check riêng không chặn ảnh và vẫn báo 0/70.

Đối chiếu `tests/image-assets-preservation.json`: **83/83 file runtime giữ nguyên SHA-256** so với trước xử lý ảnh. Không đổi routing, handler, state logic, CSS, object-fit hoặc container. Các thay đổi giới hạn ở tài liệu, registry, thư mục assets trống và công cụ/test quản lý ảnh mới.

## Công cụ mapping

`python3 tests/test_image_mapping.py` chạy trên project tạm, không thay ảnh trong prototype. Kiểm thử import ảnh gốc được chỉ định bằng ID, decode/render qua Chrome, dry-run, cập nhật src/srcset/favicon/CSS/JS trên nhiều màn hình, sao lưu, copy bytes nguyên vẹn, idempotency, giữ Image ID sau audit lại, từ chối HTML/ảnh hỏng và phân loại riêng lỗi 404/network/non-image với Google sign-in. Kết quả xem log `tests/image-mapping-tool-test.log`.

Sau khi import, tool giữ trạng thái pending_site_verification cho đến khi URL local được browser xác nhận. Có hướng dẫn reset mock data để xóa URL cũ trong LocalStorage và chạy lại hồi quy. Không thêm hook vào engine hoặc thay đổi các interaction đã đạt.

## Bàn giao

- `IMAGE_ASSET_INVENTORY.csv`: đủ 12 cột, 70 dòng URL duy nhất, giữ mọi màn hình sử dụng.
- `IMAGE_MAPPING.json`: tất cả usage, status/content-type/redirect, browser evidence và local path đề xuất.
- `MISSING_IMAGES.md`: 70 ảnh thiếu và danh sách 74 màn hình bị ảnh hưởng.
- `IMAGE_ASSETS.md`, `image-replacements.example.json`: quy trình cung cấp và import ảnh gốc bằng ID.
- `assets/images/`: đủ 8 nhóm thư mục; không có placeholder hay ảnh ngẫu nhiên.
- `dist/`: build lại với cùng 74 màn hình và cấu trúc thư mục ảnh.

Cần ảnh gốc hoặc URL công khai hợp lệ từ chủ dự án để phục hồi hình ảnh. Không tìm cách vượt xác thực Google. Chưa kiểm tra visual toàn bộ responsive states hoặc hosting thật.
