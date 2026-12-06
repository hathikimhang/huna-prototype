# Image Assets — audit và khôi phục ảnh gốc

Phạm vi lần xử lý này chỉ gồm asset, inventory, công cụ import và kiểm thử. Không sửa routing, interaction, HTML layout, CSS, object-fit, tỷ lệ hoặc kích thước container. 83 file HTML/JS/CSS/entry đã chụp SHA-256 trước xử lý trong `tests/image-assets-before.json` để đối chiếu.

## Kết quả hiện tại

- 70 URL ảnh duy nhất; 70 phản hồi GET kết thúc ở Google sign-in, HTTP 200 nhưng `text/html`.
- 0 ảnh tải local thành công; 0/70 ảnh decode/hiển thị được trong Chrome thực tế.
- 74 màn hình có tham chiếu ảnh bị ảnh hưởng, bao gồm khả năng dùng ảnh từ engine chung. Điều này không có nghĩa mọi ảnh đều được render ngay ở trạng thái mặc định.
- Không dùng cookie/phiên Google của người dùng, không đăng nhập, không vượt xác thực, không dùng ảnh thay thế.
- Có file `10.03_archive_huna_logo_upload_reference/screen.png` nhưng đây là ảnh chụp tài liệu tham chiếu, không được website dùng như logo/banner. Không cắt hoặc dùng nó thay ảnh gốc.

Xem `MISSING_IMAGES.md` để có danh sách 74 màn hình và từng ảnh thiếu. Các con số trên được xác minh lại trong `IMAGE_ASSET_TEST_REPORT.md`.

## Inventory và mapping

`IMAGE_ASSET_INVENTORY.csv` có đúng 12 cột yêu cầu, UTF-8 BOM để mở bằng Excel, một dòng cho mỗi URL nguyên gốc. Giữ toàn bộ HTML dùng ảnh, tên màn hình, section, dòng code, mô tả và số lần tham chiếu. Shared JS chỉ được đếm theo số literal trong file, không nhân giả lên 74 lần. Các màn hình tiêu thụ shared JS vẫn được liệt kê đầy đủ.

`IMAGE_MAPPING.json` là registry theo Image ID ổn định `IMG-<SHA256 URL, 12 ký tự>`. Mỗi entry giữ:

- URL gốc, local path đề xuất và local path thực tế nếu được cung cấp.
- Mọi usage HTML/JS/CSS, line, section, mô tả/alt và consumer screens.
- `http`: status, Content-Type, final URL, redirect chain, số byte và phân loại.
- `browser`: thực tế load/decode, naturalWidth/naturalHeight, rendered dimensions và response/request failure; không chặn request ảnh trong bài kiểm tra này.
- `audit.dynamic_bindings`: `src=${...}`, `.src = ...`, dữ liệu catalog và upload/blob; các biểu thức không bị biến thành URL giả.
- `audit.export_metadata`: tên ảnh cũ trong Stitch metadata, được giữ làm gợi ý. Metadata không được tính như request ảnh đang chạy.

Không thấy `srcset` hoặc CSS background URL ảnh trong source hiện tại; công cụ vẫn hỗ trợ và đã có fixture test riêng cho cả hai. Gradient, inline SVG icon và font không phải URL ảnh cần thay. Audit quét inline/shared JavaScript; bỏ qua `dist/`, backup, test artifacts và dependency để không nhân đôi thống kê.

## Thư mục local

```text
assets/images/
  brand/
  banners/
  products/clothing/
  products/jewelry/
  collections/
  blog/
  virtual-tryon/
  illustrations/
```

Hiện chỉ có `.gitkeep`, không có file ảnh giả. Một URL có thể được dùng ở nhiều ngữ cảnh; registry giữ mọi usage nhưng chỉ đề xuất một file local, tránh nhân bản ảnh. Tên file đề xuất chưa chứng minh định dạng/nhận dạng ảnh; import kiểm tra bytes thực tế và dùng phần mở rộng đúng MIME.

## Khi nhận ảnh gốc

Đặt ảnh gốc vào thư mục riêng, ví dụ `originals/`. Không đặt ảnh có nội dung khác vào một Image ID chỉ vì gần giống tên. Tạo JSON theo `image-replacements.example.json`, chỉ giữ các ID đã có ảnh:

```json
{
  "IMG-ID-TRONG-INVENTORY": "originals/ten-anh-goc.jpg"
}
```

Đường dẫn ảnh tương đối được tính từ thư mục chứa JSON. Chỉ map một lần cho mỗi ảnh; không sửa từng màn hình.

Preview kế hoạch, chưa ghi source:

```sh
python3 tools/image_assets.py apply --replacements supplied-images.json
```

Áp dụng sau khi đã map đúng ảnh:

```sh
python3 tools/image_assets.py apply --replacements supplied-images.json --write
```

Importer dùng Playwright/Chrome để decode và render bytes trước khi ghi, từ chối HTML giả đuôi PNG hoặc ảnh hỏng; sao chép bytes nguyên vẹn, không resize/crop/encode lại. Tự cập nhật img, srcset, favicon, gallery, CSS URL và URL literal trong JS bằng đường dẫn tương đối phù hợp static hosting. Shared JS vẫn theo cách giải quyết URL của prototype hiện tại. Chỉ sửa đúng URL, không thay kích thước/class/style hay event handler. Sao lưu mọi source sắp thay và mapping vào `backups/images-before-apply-*`.

Sau import, trạng thái vẫn là `pending_site_verification`: decode file đầu vào chưa đủ để kết luận trang web đã hiển thị đúng. Reset demo data để xóa URL cũ trong LocalStorage, chạy server ở 4175 và kiểm tra lại:

```sh
python3 tools/serve.py --port 4175
```

Ở terminal khác:

```sh
node tests/image-assets-browser.cjs
python3 tools/image_assets.py finalize
npm test
npm run test:visual
python3 tools/build.py
```

Browser asset check xác minh cả URL gốc và URL local nếu có. Chỉ khi file local thực sự hiển thị qua HTTP mới đánh dấu ảnh đã khôi phục. Kiểm tra thêm màn hình sử dụng trong inventory để xác nhận đúng nội dung ảnh. 33 checks cũ chặn ảnh Google vì nguồn lỗi; không dùng chúng để xác nhận ảnh hoạt động. Visual regression sau khi phục hồi ảnh cần được duyệt lại vì baseline hiện tại không có ảnh Google.

## Audit lại

```sh
python3 tools/image_assets.py audit --fetch --download
node tests/image-assets-browser.cjs
python3 tools/image_assets.py finalize
```

GET chỉ dùng truy cập công khai, không nhận thông tin đăng nhập. Chỉ lưu response có Content-Type ảnh và magic bytes phù hợp; vẫn chưa báo thành công trước browser check. Audit giữ ID/URL gốc cho ảnh đã import, thay vì tạo ID mới theo local path. `finalize` tạo lại CSV và MISSING từ evidence đã ghi, không request mạng và không sửa source website.

Không chạy các migration cũ `repair.py`, `connect_flows.py`, `tryon.py` hoặc `assets.py` để xử lý mapping mới.

## Kiểm thử riêng công cụ import

```sh
python3 tests/test_image_mapping.py
```

Test sử dụng project tạm và file tham chiếu chỉ làm fixture; không đưa ảnh fixture vào prototype. Bao phủ src/srcset/CSS/JS/favicon, hai màn hình dùng chung, dry run, backup, copy byte nguyên vẹn, idempotency, giữ ID khi audit lại, từ chối HTML và ảnh corrupt. Không làm thay đổi 33 regression checks đã có.
