# HUNA Admin — Stitch references

Các file HTML trong thư mục này là bản export tham khảo từ Google Stitch cho hệ thống HUNA Admin/CMS. Nội dung gốc của từng bản export được giữ nguyên; các liên kết nội bộ dạng `../<folder>/<PascalCase>.html` trong HTML là liên kết tĩnh được sinh sẵn từ bản export Stitch (một số màn hình đích chưa nằm trong export hoặc dùng cấu trúc đường dẫn cũ).

Tổng cộng hiện có **51 file HTML** tham chiếu (**46 màn hình mới** làm tham chiếu chính + **5 bản cũ v1** được giữ nguyên với hậu tố `-v1.html`), phân loại vào **17 module nghiệp vụ** (`01` đến `17`).

## Cấu trúc thư mục chuẩn hóa

```text
stitch-admin-reference/
├── README.md
├── 01-authentication/
│   ├── forbidden-403.html
│   ├── forgot-password.html
│   ├── login-v1.html
│   └── login.html
├── 02-dashboard/
│   ├── dashboard-v1.html
│   └── dashboard.html
├── 03-products/
│   ├── product-attributes.html
│   ├── product-categories.html
│   ├── product-create-apparel.html
│   ├── product-create-jewelry.html
│   ├── product-edit-apparel.html
│   ├── product-edit-jewelry.html
│   ├── product-list-v1.html
│   └── product-list.html
├── 04-collections/
│   └── collection-list.html
├── 05-orders/
│   ├── order-detail.html
│   ├── order-list-v1.html
│   └── order-list.html
├── 06-customers/
│   ├── customer-detail-activity.html
│   ├── customer-detail-addresses.html
│   ├── customer-detail-orders.html
│   ├── customer-detail-tier-history.html
│   ├── customer-detail.html
│   └── customer-tier-settings.html
├── 07-promotions/
│   ├── promotion-create.html
│   ├── promotion-detail-usage-history.html
│   ├── promotion-detail.html
│   ├── promotion-edit.html
│   └── promotion-list.html
├── 08-virtual-try-on/
│   ├── try-on-overview-v1.html
│   └── try-on-overview.html
├── 09-personalization/
│   ├── personalization-settings.html
│   ├── personalization-test.html
│   └── personalization-user-behavior.html
├── 10-posts/
│   ├── post-editor.html
│   └── post-list.html
├── 11-pages/
│   ├── page-edit-about.html
│   ├── page-edit-contact.html
│   ├── page-edit-content.html
│   ├── page-edit-home.html
│   ├── page-edit-listing.html
│   ├── page-edit-try-on-guide.html
│   └── page-list.html
├── 12-media/
│   └── media-library.html
├── 13-appearance/
│   └── website-appearance.html
├── 14-contacts/
│   └── contact-list.html
├── 15-reports/
│   └── report-overview.html
├── 16-users-roles/
│   ├── admin-profile.html
│   ├── user-detail.html
│   └── user-list.html
└── 17-settings/
    └── settings-overview.html
```

## Danh sách module và màn hình hiện có

| # | Module | Màn hình chính (bản mới ưu tiên) | Bản cũ giữ lại | Chưa có trong export hiện tại |
| --- | --- | --- | --- | --- |
| 01 | `01-authentication/` | `login.html`, `forgot-password.html`, `forbidden-403.html` | `login-v1.html` | — |
| 02 | `02-dashboard/` | `dashboard.html` | `dashboard-v1.html` | — |
| 03 | `03-products/` | `product-list.html`, `product-create-apparel.html`, `product-create-jewelry.html`, `product-edit-apparel.html`, `product-edit-jewelry.html`, `product-categories.html`, `product-attributes.html` | `product-list-v1.html` | `product-detail.html`, `product-inventory.html` |
| 04 | `04-collections/` | `collection-list.html` | — | `collection-edit.html`, `collection-detail.html` |
| 05 | `05-orders/` | `order-list.html`, `order-detail.html` | `order-list-v1.html` | `order-create.html`, `order-edit.html` |
| 06 | `06-customers/` | `customer-detail.html`, `customer-detail-orders.html`, `customer-detail-addresses.html`, `customer-detail-activity.html`, `customer-detail-tier-history.html`, `customer-tier-settings.html` | — | `customer-list.html` |
| 07 | `07-promotions/` | `promotion-list.html`, `promotion-create.html`, `promotion-edit.html`, `promotion-detail.html`, `promotion-detail-usage-history.html` | — | — |
| 08 | `08-virtual-try-on/` | `try-on-overview.html` | `try-on-overview-v1.html` | `try-on-settings.html` |
| 09 | `09-personalization/` | `personalization-user-behavior.html`, `personalization-settings.html`, `personalization-test.html` | — | — |
| 10 | `10-posts/` | `post-list.html`, `post-editor.html` | — | — |
| 11 | `11-pages/` | `page-list.html`, `page-edit-home.html`, `page-edit-about.html`, `page-edit-try-on-guide.html`, `page-edit-listing.html`, `page-edit-contact.html`, `page-edit-content.html` | — | — |
| 12 | `12-media/` | `media-library.html` | — | — |
| 13 | `13-appearance/` | `website-appearance.html` | — | `menu-list.html`, `banner-list.html` |
| 14 | `14-contacts/` | `contact-list.html` | — | — |
| 15 | `15-reports/` | `report-overview.html` | — | — |
| 16 | `16-users-roles/` | `user-list.html`, `user-detail.html`, `admin-profile.html` | — | `user-create.html`, `role-list.html` |
| 17 | `17-settings/` | `settings-overview.html` | — | — |
| 18 | `18-data-structure/` | Chưa có thư mục (chưa có export) | — | `post-type-list.html`, `taxonomy-list.html`, `field-group-list.html` |

Ghi chú: Theo quy ước “chỉ tạo thư mục khi có màn hình tương ứng”, chưa tạo thư mục trống `18-data-structure/`.

## Đối chiếu thiết kế trùng lặp (bản cũ vs bản mới)

Có **5 màn hình** trùng lặp về chức năng giữa bộ export cũ (Phase 01) và bộ export mới (`stitch-admin-new/`). Bản mới có đầy đủ sidebar điều hướng 17 module, modal/tương tác mở rộng và tài nguyên nhúng chuẩn hóa nên được ưu tiên làm file chuẩn; bản cũ được giữ nguyên nội dung với hậu tố `-v1.html`:

| Chức năng | Bản mới (ưu tiên tham chiếu) | Bản cũ được giữ lại |
| --- | --- | --- |
| Đăng nhập quản trị | `01-authentication/login.html` | `01-authentication/login-v1.html` |
| Tổng quan Dashboard | `02-dashboard/dashboard.html` | `02-dashboard/dashboard-v1.html` |
| Danh sách sản phẩm | `03-products/product-list.html` | `03-products/product-list-v1.html` |
| Danh sách đơn hàng | `05-orders/order-list.html` | `05-orders/order-list-v1.html` |
| Tổng quan / Thống kê AI Virtual Try-on | `08-virtual-try-on/try-on-overview.html` | `08-virtual-try-on/try-on-overview-v1.html` |

## Mapping từ tên export sang đường dẫn chuẩn

### 1. Bộ export mới (`stitch-admin-new/`, 46 màn hình)

| Thư mục/file export gốc | Tiêu đề màn hình | Đường dẫn chuẩn hóa |
| --- | --- | --- |
| `stitch-admin-new/ng_nh_p_qu_n_tr_huna_admin/code.html` | Đăng nhập quản trị | `01-authentication/login.html` |
| `stitch-admin-new/qu_n_m_t_kh_u_qu_n_tr_huna_admin/code.html` | Quên mật khẩu quản trị | `01-authentication/forgot-password.html` |
| `stitch-admin-new/403_kh_ng_c_quy_n_truy_c_p_huna_admin/code.html` | 403 Không có quyền truy cập | `01-authentication/forbidden-403.html` |
| `stitch-admin-new/dashboard_huna_admin/code.html` | Dashboard | `02-dashboard/dashboard.html` |
| `stitch-admin-new/danh_s_ch_s_n_ph_m_huna_admin/code.html` | Danh sách sản phẩm | `03-products/product-list.html` |
| `stitch-admin-new/th_m_s_n_ph_m_huna_admin/code.html` | Thêm sản phẩm Trang phục | `03-products/product-create-apparel.html` |
| `stitch-admin-new/th_m_s_n_ph_m_trang_s_c_huna_admin/code.html` | Thêm sản phẩm Trang sức | `03-products/product-create-jewelry.html` |
| `stitch-admin-new/ch_nh_s_a_s_n_ph_m_huna_admin/code.html` | Chỉnh sửa sản phẩm (Trang phục) | `03-products/product-edit-apparel.html` |
| `stitch-admin-new/ch_nh_s_a_s_n_ph_m_trang_s_c_huna_admin/code.html` | Chỉnh sửa sản phẩm Trang sức | `03-products/product-edit-jewelry.html` |
| `stitch-admin-new/qu_n_l_danh_m_c_s_n_ph_m_huna_admin/code.html` | Quản lý danh mục sản phẩm | `03-products/product-categories.html` |
| `stitch-admin-new/qu_n_l_thu_c_t_nh_bi_n_th_huna_admin/code.html` | Quản lý thuộc tính & biến thể | `03-products/product-attributes.html` |
| `stitch-admin-new/qu_n_l_b_s_u_t_p_huna_admin/code.html` | Quản lý bộ sưu tập | `04-collections/collection-list.html` |
| `stitch-admin-new/danh_s_ch_n_h_ng_huna_admin/code.html` | Danh sách đơn hàng | `05-orders/order-list.html` |
| `stitch-admin-new/chi_ti_t_n_h_ng_huna_admin/code.html` | Chi tiết đơn hàng | `05-orders/order-detail.html` |
| `stitch-admin-new/h_s_kh_ch_h_ng_huna_admin/code.html` | Hồ sơ khách hàng (Tổng quan) | `06-customers/customer-detail.html` |
| `stitch-admin-new/h_s_kh_ch_h_ng_tab_n_h_ng/code.html` | Hồ sơ khách hàng – Tab Đơn hàng | `06-customers/customer-detail-orders.html` |
| `stitch-admin-new/h_s_kh_ch_h_ng_tab_a_ch/code.html` | Hồ sơ khách hàng – Tab Địa chỉ | `06-customers/customer-detail-addresses.html` |
| `stitch-admin-new/h_s_kh_ch_h_ng_tab_ho_t_ng_mua_s_m/code.html` | Hồ sơ khách hàng – Tab Hoạt động mua sắm | `06-customers/customer-detail-activity.html` |
| `stitch-admin-new/h_s_kh_ch_h_ng_tab_l_ch_s_ph_n_h_ng/code.html` | Hồ sơ khách hàng – Tab Lịch sử phân hạng | `06-customers/customer-detail-tier-history.html` |
| `stitch-admin-new/c_u_h_nh_h_ng_kh_ch_h_ng_huna_admin/code.html` | Cấu hình hạng khách hàng | `06-customers/customer-tier-settings.html` |
| `stitch-admin-new/qu_n_l_voucher_huna_admin/code.html` | Quản lý voucher | `07-promotions/promotion-list.html` |
| `stitch-admin-new/th_m_voucher_huna_admin/code.html` | Thêm voucher | `07-promotions/promotion-create.html` |
| `stitch-admin-new/ch_nh_s_a_voucher_huna_admin/code.html` | Chỉnh sửa voucher | `07-promotions/promotion-edit.html` |
| `stitch-admin-new/chi_ti_t_voucher_huna_admin/code.html` | Chi tiết voucher | `07-promotions/promotion-detail.html` |
| `stitch-admin-new/chi_ti_t_voucher_l_ch_s_s_d_ng_huna_admin/code.html` | Chi tiết voucher – Lịch sử sử dụng | `07-promotions/promotion-detail-usage-history.html` |
| `stitch-admin-new/th_ng_k_th_o_huna_admin/code.html` | Thống kê thử đồ ảo | `08-virtual-try-on/try-on-overview.html` |
| `stitch-admin-new/h_nh_vi_ng_i_d_ng_huna_admin/code.html` | Hành vi người dùng | `09-personalization/personalization-user-behavior.html` |
| `stitch-admin-new/c_u_h_nh_xu_t_huna_admin/code.html` | Cấu hình đề xuất | `09-personalization/personalization-settings.html` |
| `stitch-admin-new/ki_m_tra_xu_t_huna_admin/code.html` | Kiểm tra đề xuất | `09-personalization/personalization-test.html` |
| `stitch-admin-new/qu_n_l_b_i_vi_t_huna_admin/code.html` | Quản lý bài viết | `10-posts/post-list.html` |
| `stitch-admin-new/th_m_ch_nh_s_a_b_i_vi_t_huna_admin/code.html` | Thêm / Chỉnh sửa bài viết | `10-posts/post-editor.html` |
| `stitch-admin-new/qu_n_l_trang_n_i_dung_huna_admin/code.html` | Quản lý trang nội dung | `11-pages/page-list.html` |
| `stitch-admin-new/ch_nh_s_a_n_i_dung_trang_ch_huna_admin/code.html` | Chỉnh sửa nội dung Trang chủ | `11-pages/page-edit-home.html` |
| `stitch-admin-new/ch_nh_s_a_trang_v_ch_ng_t_i_huna_admin/code.html` | Chỉnh sửa trang Về chúng tôi | `11-pages/page-edit-about.html` |
| `stitch-admin-new/ch_nh_s_a_trang_h_ng_d_n_s_d_ng_huna_admin/code.html` | Chỉnh sửa trang Hướng dẫn sử dụng | `11-pages/page-edit-try-on-guide.html` |
| `stitch-admin-new/ch_nh_s_a_trang_danh_s_ch_huna_admin/code.html` | Chỉnh sửa trang danh sách | `11-pages/page-edit-listing.html` |
| `stitch-admin-new/ch_nh_s_a_trang_li_n_h_huna_admin/code.html` | Chỉnh sửa trang Liên hệ | `11-pages/page-edit-contact.html` |
| `stitch-admin-new/ch_nh_s_a_trang_n_i_dung_huna_admin/code.html` | Chỉnh sửa trang nội dung (Chính sách) | `11-pages/page-edit-content.html` |
| `stitch-admin-new/th_vi_n_media_huna_admin/code.html` | Thư viện Media | `12-media/media-library.html` |
| `stitch-admin-new/qu_n_l_giao_di_n_website_huna_admin/code.html` | Quản lý giao diện website | `13-appearance/website-appearance.html` |
| `stitch-admin-new/qu_n_l_li_n_h_huna_admin/code.html` | Quản lý liên hệ | `14-contacts/contact-list.html` |
| `stitch-admin-new/b_o_c_o_th_ng_k_huna_admin/code.html` | Báo cáo & Thống kê | `15-reports/report-overview.html` |
| `stitch-admin-new/qu_n_l_t_i_kho_n_admin_huna_admin/code.html` | Quản lý tài khoản Admin | `16-users-roles/user-list.html` |
| `stitch-admin-new/chi_ti_t_ng_i_d_ng_huna_admin/code.html` | Chi tiết người dùng | `16-users-roles/user-detail.html` |
| `stitch-admin-new/th_ng_tin_t_i_kho_n_qu_n_tr_huna_admin/code.html` | Thông tin tài khoản quản trị | `16-users-roles/admin-profile.html` |
| `stitch-admin-new/c_i_t_h_th_ng_huna_admin/code.html` | Cài đặt hệ thống | `17-settings/settings-overview.html` |

### 2. Bộ export cũ Phase 01 (5 màn hình được giữ nguyên với hậu tố `-v1`)

| Thư mục/file export gốc (cũ) | Đường dẫn trước đó | Đường dẫn bảo lưu hiện tại |
| --- | --- | --- |
| `ng_nh_p_qu_n_tr_huna_admin/code.html` | `01-authentication/login.html` | `01-authentication/login-v1.html` |
| `dashboard_huna_admin/code.html` | `02-dashboard/dashboard.html` | `02-dashboard/dashboard-v1.html` |
| `danh_s_ch_s_n_ph_m_huna_admin/code.html` | `03-products/product-list.html` | `03-products/product-list-v1.html` |
| `danh_s_ch_n_h_ng_huna_admin/code.html` | `05-orders/order-list.html` | `05-orders/order-list-v1.html` |
| `t_ng_quan_ai_virtual_try_on_huna_admin/code.html` | `08-virtual-try-on/try-on-overview.html` | `08-virtual-try-on/try-on-overview-v1.html` |

## Ghi chú về tài nguyên và liên kết

- Toàn bộ 51 file HTML nhúng CSS/JS trực tiếp (qua CDN Tailwind CSS, Google Fonts) và ảnh dạng `data:image/...` hoặc URL `https://lh3.googleusercontent.com/...`. Không có file ảnh, CSS hoặc JS cục bộ tách rời bị thất lạc khi di chuyển.
- Các liên kết điều hướng nội bộ kiểu `../product-list/DanhSachSanPham.html`, `../customer-list/...` trong thẻ `<a>` được giữ nguyên theo nguyên tắc bảo toàn file export; lưu ý thêm là trong module `06-customers/` hiện mới có màn hình chi tiết/hồ sơ và cấu hình hạng khách hàng, chưa có màn hình danh sách khách hàng (`customer-list.html`).

## Quy tắc đặt tên & bổ sung export

- Tên module bằng tiếng Anh, chữ thường, kebab-case và có số thứ tự hai chữ số từ `01`.
- Tên file mô tả rõ chức năng, dùng tiếng Anh, chữ thường, kebab-case; không dùng `code.html`.
- Dùng quy ước hậu tố: danh sách `module-list.html`, thêm `module-create.html`, sửa `module-edit.html`, chi tiết `module-detail.html`, cấu hình `module-settings.html`, tổng quan `module-overview.html`.
- Gom mọi màn hình cùng module vào một thư mục. Chỉ tạo module khi có màn hình tương ứng; không tạo sẵn thư mục trống.
- Không ghi đè file khi bổ sung bản mới trùng chức năng: ưu tiên bản mới ở tên chuẩn và lưu bản cũ với hậu tố `-v1`.
