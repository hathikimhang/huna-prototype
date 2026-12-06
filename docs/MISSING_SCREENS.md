# Màn hình và tài nguyên còn thiếu

Không tạo màn hình mới hoặc điều hướng sang nội dung khác để che lỗi 404. Các control cần đích chưa có vẫn giữ hình thức thiết kế và hiện toast “Chức năng này chưa có màn hình trong bản export”.

## Đã xác minh có trong source

74 HTML gồm storefront, shopping, Try-On full/MVP, auth, account, chính sách, contact, 404, Design System và hai Archive landing Try-On. Đường dẫn cũ khác tên thư mục không đồng nghĩa với thiếu màn hình; 40 aliases được ánh xạ trong `routes.json`. Studio mặc định mở trực tiếp, không sử dụng Archive landing.

## Nội dung chi tiết chưa được export

- Bộ sưu tập: chỉ có chi tiết **Lumina**. Summer, Studio, Atelier, Pearl, Heritage, Unisex và Evening không có nội dung chi tiết tương ứng. Không mở Lumina thay cho chúng.
- Tạp chí: chỉ có trang **Tuyệt Tác Vàng Khối 2025**. Các bài khác trong listing/Homepage chưa có trang nội dung phù hợp. Không mở bài vàng khối thay cho bài khác.
- Product detail dùng template đã có và truyền đúng ID/tên/giá/ảnh/biến thể mock. Source không có các bộ ảnh gallery và dữ liệu mô tả/thông số riêng cho mọi sản phẩm hoặc trang sức; phần nội dung chuyên sâu vẫn chỉ có mẫu blazer. Cần export bổ sung để hoàn thiện nội dung từng sản phẩm; không coi đây là toàn bộ catalog thật.
- Tuyển dụng, đối tác, hợp tác thương hiệu, truyền thông, sitemap và chính sách bảo hành riêng chưa có frame. URL mạng xã hội chính thức cũng chưa được cung cấp.
- Không có các trang quản trị/backend; giai đoạn này không bổ sung.

## Asset gốc không truy cập được

70 URL ảnh Googleusercontent được request thực tế nhưng trả HTML trang đăng nhập Google, không phải image. Bản tải sai đã bị xóa; các URL gốc được giữ nguyên. Có cả logo, favicon, banner, ảnh sản phẩm và mock Try-On. Favicon đã tìm được đúng URL theo kích thước trong trang Brand Identity, nhưng các URL này cũng bị chặn.

Cần bộ ảnh gốc từ Stitch/chủ dự án, giữ đúng quyền sử dụng và nội dung. Không dùng ảnh thay thế. Chi tiết: `assets/asset-manifest.json`.

Tailwind runtime, Quicksand và Material Symbols đã lưu từ URL gốc, kiểm tra đúng loại tài nguyên trong `assets/vendor/`. Có thể chạy layout/interaction không cần tải các dependency này từ CDN, nhưng **chưa thể xem đầy đủ hình ảnh/offline prototype**.

## Control thiếu đích hiện tại

| Key | Số tham chiếu | Ví dụ label/file |
|---|---:|---|
| `advertise` | 30 | Hợp tác thương hiệu — `pages/01-home-brand/home.html` |
| `affiliate` | 30 | Chương trình đối tác — `pages/01-home-brand/home.html` |
| `careers` | 30 | Tuyển dụng — `pages/01-home-brand/home.html` |
| `collection-atelier` | 5 | KHÁM PHÁ NGAY — `pages/01-home-brand/home.html` |
| `collection-evening` | 1 | Dạ Tiệc Champagne
            
            
              Khám phá ngay — `pages/02-product-catalog/collection-list.html` |
| `collection-heritage` | 1 | Di Sản Vàng 18K
            
            
              Khám phá ngay — `pages/02-product-catalog/collection-list.html` |
| `collection-pearl` | 1 | Ngọc Trai &amp; Lụa
            
            
              Khám phá ngay — `pages/02-product-catalog/collection-list.html` |
| `collection-studio` | 5 | KHÁM PHÁ NGAY — `pages/01-home-brand/home.html` |
| `collection-summer` | 5 | KHÁM PHÁ NGAY — `pages/01-home-brand/home.html` |
| `collection-unisex` | 1 | Tối Giản Unisex
            
            
              Khám phá ngay — `pages/02-product-catalog/collection-list.html` |
| `facebook` | 31 | Link ảnh — `pages/01-home-brand/home.html` |
| `instagram` | 31 | Link ảnh — `pages/01-home-brand/home.html` |
| `media` | 30 | Liên hệ truyền thông — `pages/01-home-brand/home.html` |
| `pinterest` | 31 | Link ảnh — `pages/01-home-brand/home.html` |
| `press` | 30 | Thông cáo báo chí — `pages/01-home-brand/home.html` |
| `services` | 30 | Chính sách bảo hành — `pages/01-home-brand/home.html` |
| `sitemap` | 30 | Sơ đồ trang — `pages/01-home-brand/home.html` |
| `x` | 30 | Link ảnh — `pages/01-home-brand/home.html` |
