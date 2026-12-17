# HUNA Admin — Stitch references

Các HTML trong thư mục này là bản export tham khảo từ Google Stitch. Nội dung export được giữ nguyên; liên kết nội bộ cũ có thể trỏ đến những màn hình chưa được export.

## Module và màn hình hiện có

| # | Module | Màn hình đã có | Chưa có trong export hiện tại |
| --- | --- | --- | --- |
| 01 | `01-authentication/` | `login.html` | `authentication-create.html`, `authentication-edit.html`, `authentication-detail.html`, `authentication-settings.html` |
| 02 | `02-dashboard/` | `dashboard.html` | `dashboard-list.html`, `dashboard-create.html`, `dashboard-edit.html`, `dashboard-detail.html`, `dashboard-settings.html` |
| 03 | `03-products/` | `product-list.html` | `product-create.html`, `product-edit.html`, `product-detail.html`, `product-categories.html`, `product-attributes.html`, `product-inventory.html` |
| 04 | `04-collections/` | Chưa có | `collection-list.html`, `collection-create.html`, `collection-edit.html`, `collection-detail.html`, `collection-settings.html` |
| 05 | `05-orders/` | `order-list.html` | `order-create.html`, `order-edit.html`, `order-detail.html`, `order-settings.html` |
| 06 | `06-customers/` | Chưa có | `customer-list.html`, `customer-create.html`, `customer-edit.html`, `customer-detail.html`, `customer-settings.html` |
| 07 | `07-promotions/` | Chưa có | `promotion-list.html`, `promotion-create.html`, `promotion-edit.html`, `promotion-detail.html`, `promotion-settings.html` |
| 08 | `08-virtual-try-on/` | `try-on-overview.html` | `try-on-list.html`, `try-on-create.html`, `try-on-edit.html`, `try-on-detail.html`, `try-on-settings.html` |
| 09 | `09-personalization/` | Chưa có | `personalization-list.html`, `personalization-create.html`, `personalization-edit.html`, `personalization-detail.html`, `personalization-settings.html` |
| 10 | `10-posts/` | Chưa có | `post-list.html`, `post-create.html`, `post-edit.html`, `post-detail.html`, `post-settings.html` |
| 11 | `11-pages/` | Chưa có | `page-list.html`, `page-create.html`, `page-edit.html`, `page-detail.html`, `page-settings.html` |
| 12 | `12-media/` | Chưa có | `media-list.html`, `media-create.html`, `media-edit.html`, `media-detail.html`, `media-settings.html` |
| 13 | `13-appearance/` | Chưa có | `menu-list.html`, `menu-create.html`, `menu-edit.html`, `menu-locations.html`, `site-identity.html`, `admin-branding.html`, `banner-list.html`, `appearance-settings.html` |
| 14 | `14-contacts/` | Chưa có | `contact-list.html`, `contact-create.html`, `contact-edit.html`, `contact-detail.html`, `contact-settings.html` |
| 15 | `15-reports/` | Chưa có | `report-list.html`, `report-create.html`, `report-edit.html`, `report-detail.html`, `report-settings.html` |
| 16 | `16-users-roles/` | Chưa có | `user-list.html`, `user-create.html`, `user-edit.html`, `user-detail.html`, `role-list.html`, `role-create.html`, `role-edit.html` |
| 17 | `17-settings/` | Chưa có | `settings-overview.html` |
| 18 | `18-data-structure/` | Chưa có | `post-type-list.html`, `post-type-create.html`, `post-type-edit.html`, `taxonomy-list.html`, `taxonomy-create.html`, `taxonomy-edit.html`, `field-group-list.html`, `field-group-create.html`, `field-group-edit.html` |

“Chưa có” chỉ cho biết file HTML đó chưa nằm trong các export đã sắp xếp ở đây; đây là danh sách gợi ý theo quy ước, không phải màn hình đã được thiết kế.

## Mapping từ tên export cũ

| Thư mục/file cũ | Đường dẫn mới |
| --- | --- |
| `ng_nh_p_qu_n_tr_huna_admin/code.html` | `01-authentication/login.html` |
| `dashboard_huna_admin/code.html` | `02-dashboard/dashboard.html` |
| `danh_s_ch_s_n_ph_m_huna_admin/code.html` | `03-products/product-list.html` |
| `danh_s_ch_n_h_ng_huna_admin/code.html` | `05-orders/order-list.html` |
| `t_ng_quan_ai_virtual_try_on_huna_admin/code.html` | `08-virtual-try-on/try-on-overview.html` |

## Quy tắc đặt tên

- Tên module bằng tiếng Anh, chữ thường, kebab-case và có số thứ tự hai chữ số từ `01`.
- Tên file mô tả rõ chức năng, dùng tiếng Anh, chữ thường, kebab-case; không dùng `code.html`.
- Dùng quy ước hậu tố: danh sách `module-list.html`, thêm `module-create.html`, sửa `module-edit.html`, chi tiết `module-detail.html`, cấu hình `module-settings.html`, tổng quan `module-overview.html`.
- Gom mọi màn hình cùng module vào một thư mục. Chỉ tạo module khi có màn hình tương ứng; không tạo sẵn thư mục trống.

## Bổ sung export Stitch

1. Xác định chức năng bằng cách đọc tiêu đề, heading và nội dung màn hình; không dựa riêng vào tên export tự sinh.
2. Chọn module có số thứ tự phù hợp trong bảng trên; nếu module chưa có, tạo thư mục khi đã có màn hình.
3. Đổi tên file theo chức năng và quy ước hậu tố, ví dụ `product-create.html` hoặc `try-on-settings.html`.
4. Nếu một module đã có file cùng tên, không ghi đè: so sánh nội dung và chọn tên mô tả riêng như `product-list-variants.html`.
5. Giữ nguyên nội dung và tài nguyên export. Khi di chuyển cả một nhóm có asset đi kèm, giữ asset trong cùng module và cập nhật đường dẫn tương đối trong bản HTML nếu vị trí tương đối đổi.
6. Cập nhật bảng “Màn hình hiện có” và “Mapping từ tên export cũ”; không tạo màn hình HTML bằng cách suy đoán thiết kế.
