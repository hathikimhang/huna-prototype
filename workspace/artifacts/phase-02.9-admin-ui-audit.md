# Phase 02.9 — HUNA Admin UI Audit

Ngày đối chiếu: 17/12/2026. Phạm vi: Admin; source Website, Auth API, routing, schema và adapter dữ liệu không được thay đổi bởi phần hiệu chỉnh UI này.

## Kết quả và giới hạn nghiệm thu

**Đã rà soát 46 bản Stitch mới, bảo lưu 5 bản v1; đã hiệu chỉnh các bố cục chính và chụp bằng chứng trước/sau. Chưa thể nghiệm thu toàn bộ UI là khớp hoàn toàn Stitch.** Các hạng mục còn mở được ghi cụ thể ở từng màn hình, đặc biệt form sản phẩm, field groups trang nội dung, metric Dashboard và control chưa có nghiệp vụ/model tương ứng.

- Bằng chứng chính: 46 ảnh trước, 46 ảnh sau, 46 ảnh Stitch; viewport **1440 × 1024**, ảnh full-page.
- Màn hình con/trạng thái: 99 ảnh trước và 106 ảnh sau. Các trạng thái thêm vào cuối vòng audit chỉ có ảnh sau và được ghi rõ.
- Có thêm 10 ảnh tab/modal/drawer từ export Stitch; xem gallery và bảng trạng thái.
- Đã kiểm tra trực quan 8 contact sheets và các ảnh full-page khi tinh chỉnh; không dùng kết quả functional PASS thay cho nghiệm thu hình ảnh.

[Mở gallery so sánh Stitch / Trước / Sau](phase-02.9-admin-ui/gallery.html) · [Danh mục contact sheets](phase-02.9-admin-ui/comparison-sheets/index.json)

## Nguồn thiết kế và cách dựng ảnh

- Nguồn chuẩn: `workspace/stitch-admin-reference/`, ưu tiên file không có hậu tố `-v1`. Không chỉnh sửa hoặc xóa export gốc.
- Thư mục này có HTML với ảnh nhúng/ảnh Google và CDN Tailwind; không có screenshot PNG độc lập. Ảnh tham chiếu được render từ HTML export bằng Chrome/Playwright.
- Theo yêu cầu đã duyệt, bản render tham chiếu dùng **Quicksand** thay Be Vietnam Pro. Chỉ thay font trong response kiểm thử; file thiết kế gốc giữ nguyên.
- Tailwind/font trong capture reference được phục vụ từ vendor/fonts cục bộ. Ảnh Google không có asset cục bộ được làm trong suốt **chỉ trong trình chụp ảnh**, để tránh sai số mạng; không đủ bằng chứng để nghiệm thu hình ảnh hero/thumbnail gốc.
- Đã kiểm tra trực tiếp URL hero Login: HTTP 200 nhưng Content-Type là `text/html`, không phải ảnh. Bằng chứng: [stitch-auth-image-check.json](phase-02.9-admin-ui/stitch-auth-image-check.json). Không dùng response HTML đó làm asset ảnh.
- Runtime chạy qua `tools/admin-auth-server.cjs` bằng helper hiện có, tài khoản scrypt tạm và browser context riêng. Không dùng session bypass, không dùng mock response thay cho Auth API.
- Bộ before chính được chụp trước sửa. Bộ before-states được chụp từ snapshot source trước sửa qua request interception, Auth vẫn chạy trên server thật. Các ảnh trước được giữ nguyên; script không ghi đè bằng source sau sửa nếu thiếu `HUNA_PHASE29_BASELINE_DIR`.
- `product-edit-jewelry`: baseline trước dùng product-3 trong form Trang sức; ảnh sau dùng product-2 thuộc đúng nhóm Trang sức. Vì bản ghi khác nhau, không dùng nội dung/tên/ảnh của cặp này làm thước đo fidelity; chỉ đối chiếu cấu trúc form.

## Thành phần dùng chung

| Thành phần | Sai lệch / hiệu chỉnh | Source | Trạng thái |
|---|---|---|---|
| Sidebar | 268 → 260px, logo 44px, spacing/icon/menu/submenu/active state; mở nhóm theo route. Giữ các route mở rộng đã có. | `admin/components/sidebar.html`, `admin/js/components/ui-shell.js`, `admin/css/base/layout.css` | Đã đối chiếu. Số menu con vẫn nhiều hơn một số export để giữ các màn hình hiện có. |
| Header/Breadcrumb/Footer | Header 64px, breadcrumb phân cấp, badge thông báo/đơn hàng, profile pill; search trong dropdown; Footer theo bản mới. | `admin/components/header.html`, `admin/components/footer.html`, `admin/js/components/ui-shell.js`, `admin/css/base/layout.css` | Đã chỉnh; giữ search và nhận diện session thật. |
| Typography/Tokens | Quicksand, heading 24/32, panel title 16/24, nhãn form 12/16, Dusty Pink, radius và border hiện có. | `admin/css/base/tokens.css`, `admin/css/components/ui-components.css` | Đã đối chiếu bằng computed style và ảnh. |
| Bảng/Form/Control | Header Dusty Pink hoặc warm-light theo màn hình, thumbnail 44px, badge/icon actions, status pills và tabs gạch chân; dùng form/validation hiện có. | `admin/js/components/ui-kit.js`, `admin/js/pages/crud-entity.js`, `admin/css/components/ui-components.css` | Đã chỉnh; các control chưa có nghiệp vụ được liệt kê theo màn hình. |
| Modal/Drawer/Dropdown/Toast | Shared dialog, overlay, focus, Escape; popup logout đã duyệt được giữ. Đổi mật khẩu dùng Shared Modal, giữ API. Drawer Media/Liên hệ giữ save handlers. | `admin/components/modal.html`, `admin/components/drawer.html`, `admin/js/components/ui-kit.js`, `admin/js/core/app.js`, `admin/js/pages/auth.js` | Đã kiểm tra mở/hủy/mở lại, dữ liệu và logout; kích thước/field chi tiết còn khác một số export. |

## Đối chiếu từng màn hình

Trạng thái “Đã chỉnh; còn hạng mục mở” nghĩa là đã có bằng chứng hình ảnh và chỉnh trong phạm vi hiện tại, **không phải visual PASS tuyệt đối**. Chênh lệch số liệu/ảnh/bản ghi không được che bằng dữ liệu cố định từ Stitch.

### 01. 403 Không có quyền truy cập

- Route: `#/forbidden`.
- Stitch: [01-authentication/forbidden-403.html](../stitch-admin-reference/01-authentication/forbidden-403.html).
- Source: [admin/html/01-authentication/forbidden-403.html](../../admin/html/01-authentication/forbidden-403.html) · [admin/css/pages/auth.css](../../admin/css/pages/auth.css) · [admin/js/pages/auth.js](../../admin/js/pages/auth.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Sidebar đầy đủ, số 403 quá lớn, card nằm sát đầu trang.
- Đã sửa: Ẩn sidebar ở trạng thái 403, logo Header, card căn giữa và badge 403 nhỏ.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/forbidden-403.png) · [Trước](phase-02.9-admin-ui/before/forbidden-403.png) · [Sau](phase-02.9-admin-ui/after/forbidden-403.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Header tài khoản và liên kết về hồ sơ vẫn theo shell/routing hiện có; nội dung tài khoản khác fixture Stitch.

### 02. Quên mật khẩu quản trị

- Route: `#/forgot-password`.
- Stitch: [01-authentication/forgot-password.html](../stitch-admin-reference/01-authentication/forgot-password.html).
- Source: [admin/html/01-authentication/forgot-password.html](../../admin/html/01-authentication/forgot-password.html) · [admin/css/pages/auth.css](../../admin/css/pages/auth.css) · [admin/js/pages/auth.js](../../admin/js/pages/auth.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thiếu hero, card và footer nằm sai vị trí.
- Đã sửa: Dùng cùng hero/card/footer với Login; giữ nguyên form khôi phục và API.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/forgot-password.png) · [Trước](phase-02.9-admin-ui/before/forgot-password.png) · [Sau](phase-02.9-admin-ui/after/forgot-password.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Ảnh nền hero chưa có bản cục bộ; API khôi phục vẫn theo khả năng của môi trường hiện tại.

### 03. Đăng nhập quản trị

- Route: `#/login`.
- Stitch: [01-authentication/login.html](../stitch-admin-reference/01-authentication/login.html).
- Source: [admin/html/01-authentication/login.html](../../admin/html/01-authentication/login.html) · [admin/css/pages/auth.css](../../admin/css/pages/auth.css) · [admin/js/pages/auth.js](../../admin/js/pages/auth.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Card giữa trang và nền radial khác hero cong của Stitch.
- Đã sửa: Hero thương hiệu dùng chung, đường cong, card 440px chồng lên hero, icon và typography.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/login.png) · [Trước](phase-02.9-admin-ui/before/login.png) · [Sau](phase-02.9-admin-ui/after/login.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Ảnh nền hero Google không có bản cục bộ. Ghi nhớ phiên vẫn do Auth hiện có quản lý; checkbox giữ trạng thái disabled.

### 04. Dashboard

- Route: `#/dashboard`.
- Stitch: [02-dashboard/dashboard.html](../stitch-admin-reference/02-dashboard/dashboard.html).
- Source: [admin/html/02-dashboard/dashboard.html](../../admin/html/02-dashboard/dashboard.html) · [admin/css/pages/dashboard.css](../../admin/css/pages/dashboard.css) · [admin/js/pages/dashboard.js](../../admin/js/pages/dashboard.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thao tác nhanh nằm trong card; các biểu đồ dùng lưới hai cột bằng nhau và biểu đồ cột tổng quát.
- Đã sửa: Thao tác nhanh dạng hàng; KPI 3×2; biểu đồ chính 2:1, donut phương thức; hàng ba biểu đồ; bảng đơn hàng và danh sách sản phẩm; hàng thông tin cuối.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/dashboard.png) · [Trước](phase-02.9-admin-ui/before/dashboard.png) · [Sau](phase-02.9-admin-ui/after/dashboard.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Doanh thu vẫn là chuỗi tổng hợp hiện có, chưa có hai series như Stitch. KPI chuyển đổi mua hàng chưa có model tương ứng; vẫn hiển thị tỷ lệ thử ảo thành công. Không nghiệm thu hai điểm này là khớp thiết kế.

### 05. Quản lý thuộc tính & biến thể

- Route: `#/attributes`.
- Stitch: [03-products/product-attributes.html](../stitch-admin-reference/03-products/product-attributes.html).
- Source: [admin/html/03-products/product-attributes.html](../../admin/html/03-products/product-attributes.html) · [admin/css/pages/products.css](../../admin/css/pages/products.css) · [admin/js/pages/products.js](../../admin/js/pages/products.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Card thuộc tính riêng làm mất bảng thuộc tính và bảng biến thể của Stitch.
- Đã sửa: Giá trị dạng chip, bảng thuộc tính và bảng SKU/giá/tồn kho riêng; liên kết tới form biến thể hiện có.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/product-attributes.png) · [Trước](phase-02.9-admin-ui/before/product-attributes.png) · [Sau](phase-02.9-admin-ui/after/product-attributes.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Sửa nhanh từng dòng biến thể và phân nhóm áp dụng chi tiết chưa được triển khai; thao tác sửa dùng route đã có.

### 06. Quản lý danh mục sản phẩm

- Route: `#/categories`.
- Stitch: [03-products/product-categories.html](../stitch-admin-reference/03-products/product-categories.html).
- Source: [admin/html/03-products/product-categories.html](../../admin/html/03-products/product-categories.html) · [admin/css/pages/products.css](../../admin/css/pages/products.css) · [admin/js/pages/products.js](../../admin/js/pages/products.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: KPI và CRUD toàn chiều ngang làm mất form bên trái.
- Đã sửa: Bố cục form thêm danh mục 1/3 và bảng 2/3; dùng adapter/validation hiện có.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/product-categories.png) · [Trước](phase-02.9-admin-ui/before/product-categories.png) · [Sau](phase-02.9-admin-ui/after/product-categories.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Schema hiện tại chưa có control lưu ảnh danh mục/mô tả như export; vẫn giữ quan hệ cha và nhóm sản phẩm hiện có.

### 07. Thêm sản phẩm

- Route: `#/products/new-apparel`.
- Stitch: [03-products/product-create-apparel.html](../stitch-admin-reference/03-products/product-create-apparel.html).
- Source: [admin/html/03-products/product-create-apparel.html](../../admin/html/03-products/product-create-apparel.html) · [admin/css/pages/products.css](../../admin/css/pages/products.css) · [admin/js/pages/products.js](../../admin/js/pages/products.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thứ tự thông tin/thuộc tính/giá/ảnh/Try-On khác Stitch; không có mục lục Field Groups.
- Đã sửa: Thông tin và ảnh, Giá bán, Thuộc tính, Biến thể/tồn kho, Mô tả, Chất liệu/bảo quản và Try-On theo nhóm; sidebar xuất bản và mục lục; title chỉnh sửa lấy tên bản ghi.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/product-create-apparel.png) · [Trước](phase-02.9-admin-ui/before/product-create-apparel.png) · [Sau](phase-02.9-admin-ui/after/product-create-apparel.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Schema đang dùng một danh mục/bộ sưu tập thay vì nhiều lựa chọn; thiếu một số nhóm chi tiết, rich-text, upload và sửa biến thể inline trong export. Các field hiện có và payload được giữ nguyên.

### 08. Thêm sản phẩm Trang sức

- Route: `#/products/new-jewelry`.
- Stitch: [03-products/product-create-jewelry.html](../stitch-admin-reference/03-products/product-create-jewelry.html).
- Source: [admin/html/03-products/product-create-jewelry.html](../../admin/html/03-products/product-create-jewelry.html) · [admin/css/pages/products.css](../../admin/css/pages/products.css) · [admin/js/pages/products.js](../../admin/js/pages/products.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thứ tự thông tin/thuộc tính/giá/ảnh/Try-On khác Stitch; không có mục lục Field Groups.
- Đã sửa: Thông tin và ảnh, Giá bán, Thuộc tính, Biến thể/tồn kho, Mô tả, Chất liệu/bảo quản và Try-On theo nhóm; sidebar xuất bản và mục lục; title chỉnh sửa lấy tên bản ghi.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/product-create-jewelry.png) · [Trước](phase-02.9-admin-ui/before/product-create-jewelry.png) · [Sau](phase-02.9-admin-ui/after/product-create-jewelry.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Schema đang dùng một danh mục/bộ sưu tập thay vì nhiều lựa chọn; thiếu một số nhóm chi tiết, rich-text, upload và sửa biến thể inline trong export. Các field hiện có và payload được giữ nguyên.

### 09. Chỉnh sửa sản phẩm

- Route: `#/products/product-1/edit-apparel`.
- Stitch: [03-products/product-edit-apparel.html](../stitch-admin-reference/03-products/product-edit-apparel.html).
- Source: [admin/html/03-products/product-edit-apparel.html](../../admin/html/03-products/product-edit-apparel.html) · [admin/css/pages/products.css](../../admin/css/pages/products.css) · [admin/js/pages/products.js](../../admin/js/pages/products.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thứ tự thông tin/thuộc tính/giá/ảnh/Try-On khác Stitch; không có mục lục Field Groups.
- Đã sửa: Thông tin và ảnh, Giá bán, Thuộc tính, Biến thể/tồn kho, Mô tả, Chất liệu/bảo quản và Try-On theo nhóm; sidebar xuất bản và mục lục; title chỉnh sửa lấy tên bản ghi.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/product-edit-apparel.png) · [Trước](phase-02.9-admin-ui/before/product-edit-apparel.png) · [Sau](phase-02.9-admin-ui/after/product-edit-apparel.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Schema đang dùng một danh mục/bộ sưu tập thay vì nhiều lựa chọn; thiếu một số nhóm chi tiết, rich-text, upload và sửa biến thể inline trong export. Các field hiện có và payload được giữ nguyên.

### 10. Chỉnh sửa sản phẩm Trang sức

- Route: `#/products/product-2/edit-jewelry`.
- Stitch: [03-products/product-edit-jewelry.html](../stitch-admin-reference/03-products/product-edit-jewelry.html).
- Source: [admin/html/03-products/product-edit-jewelry.html](../../admin/html/03-products/product-edit-jewelry.html) · [admin/css/pages/products.css](../../admin/css/pages/products.css) · [admin/js/pages/products.js](../../admin/js/pages/products.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thứ tự thông tin/thuộc tính/giá/ảnh/Try-On khác Stitch; không có mục lục Field Groups.
- Đã sửa: Thông tin và ảnh, Giá bán, Thuộc tính, Biến thể/tồn kho, Mô tả, Chất liệu/bảo quản và Try-On theo nhóm; sidebar xuất bản và mục lục; title chỉnh sửa lấy tên bản ghi.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/product-edit-jewelry.png) · [Trước](phase-02.9-admin-ui/before/product-edit-jewelry.png) · [Sau](phase-02.9-admin-ui/after/product-edit-jewelry.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Schema đang dùng một danh mục/bộ sưu tập thay vì nhiều lựa chọn; thiếu một số nhóm chi tiết, rich-text, upload và sửa biến thể inline trong export. Các field hiện có và payload được giữ nguyên.

### 11. Danh sách sản phẩm

- Route: `#/products`.
- Stitch: [03-products/product-list.html](../stitch-admin-reference/03-products/product-list.html).
- Source: [admin/html/03-products/product-list.html](../../admin/html/03-products/product-list.html) · [admin/css/pages/products.css](../../admin/css/pages/products.css) · [admin/js/pages/products.js](../../admin/js/pages/products.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Có hàng KPI không xuất hiện trong Stitch; Header, bảng và toolbar chưa đúng kích thước/màu.
- Đã sửa: Bỏ hàng KPI, chuẩn hóa tiêu đề, toolbar, bảng Dusty Pink, ảnh thumbnail, badge Try-On và nút icon.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/product-list.png) · [Trước](phase-02.9-admin-ui/before/product-list.png) · [Sau](phase-02.9-admin-ui/after/product-list.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Bộ lọc nâng cao trong Stitch và một số cột chưa có đủ hành vi/model tương ứng. Công cụ kiểm tra trạng thái nằm trong details để giữ chức năng đã có.

### 12. Quản lý bộ sưu tập

- Route: `#/collections`.
- Stitch: [04-collections/collection-list.html](../stitch-admin-reference/04-collections/collection-list.html).
- Source: [admin/html/04-collections/collection-list.html](../../admin/html/04-collections/collection-list.html) · [admin/css/pages/products.css](../../admin/css/pages/products.css) · [admin/js/pages/collections.js](../../admin/js/pages/collections.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Grid card lớn nằm trên bảng; không có form cạnh bảng.
- Đã sửa: Bỏ grid card; bố cục form trái/bảng phải, thumbnail, số lượng sản phẩm và thao tác hiện có.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/collection-list.png) · [Trước](phase-02.9-admin-ui/before/collection-list.png) · [Sau](phase-02.9-admin-ui/after/collection-list.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Upload ảnh trực tiếp trong form Stitch chưa có field trong schema. Các ngày và trạng thái được giữ theo chức năng hiện tại.

### 13. Chi tiết đơn hàng

- Route: `#/orders/order-1`.
- Stitch: [05-orders/order-detail.html](../stitch-admin-reference/05-orders/order-detail.html).
- Source: [admin/html/05-orders/order-detail.html](../../admin/html/05-orders/order-detail.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/orders.js](../../admin/js/pages/orders.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thông tin khách, thanh toán, giao hàng và ghi chú gộp trong một khối.
- Đã sửa: Tách card thanh toán, thông tin khách, giao hàng và ghi chú khách; chuyển transition actions lên Header; giữ bảng sản phẩm, lịch sử, ghi chú nội bộ và transition modal.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/order-detail.png) · [Trước](phase-02.9-admin-ui/before/order-detail.png) · [Sau](phase-02.9-admin-ui/after/order-detail.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Chức năng in và cấu hình vận chuyển nâng cao của export chưa có trong luồng hiện tại; các control hiện có giữ theo dữ liệu đơn hàng.

### 14. Danh sách đơn hàng

- Route: `#/orders`.
- Stitch: [05-orders/order-list.html](../stitch-admin-reference/05-orders/order-list.html).
- Source: [admin/html/05-orders/order-list.html](../../admin/html/05-orders/order-list.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/orders.js](../../admin/js/pages/orders.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Bảng/toolbar/status tabs và hierarchy chữ chưa sát Stitch.
- Đã sửa: Bảng Dusty Pink, status pills, thông tin khách hàng và kích thước các control dùng chung.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/order-list.png) · [Trước](phase-02.9-admin-ui/before/order-list.png) · [Sau](phase-02.9-admin-ui/after/order-list.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Số dòng và các trạng thái lấy từ fixture hiện có; các bộ lọc chưa có nghiệp vụ tương ứng không được giả lập thành chức năng hoàn chỉnh.

### 15. Hồ sơ khách hàng – Tab Hoạt động mua sắm

- Route: `#/customers/customer-1/activity`.
- Stitch: [06-customers/customer-detail-activity.html](../stitch-admin-reference/06-customers/customer-detail-activity.html).
- Source: [admin/html/06-customers/customer-detail-activity.html](../../admin/html/06-customers/customer-detail-activity.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/customers.js](../../admin/js/pages/customers.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Hai cột Wishlist/Try-On thiếu phần Sở thích mua sắm.
- Đã sửa: Các section xếp dọc; thêm phân bổ nhóm sản phẩm dựa trên wishlist có sẵn; giữ danh sách yêu thích và dữ liệu Try-On ẩn danh.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/customer-detail-activity.png) · [Trước](phase-02.9-admin-ui/before/customer-detail-activity.png) · [Sau](phase-02.9-admin-ui/after/customer-detail-activity.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Không có model sở thích thương hiệu, mức giá và tracking chi tiết. Phiên Try-On hiện là dữ liệu ẩn danh, không được xác nhận là lịch sử cá nhân của khách.

### 16. Hồ sơ khách hàng – Tab Địa chỉ

- Route: `#/customers/customer-1/addresses`.
- Stitch: [06-customers/customer-detail-addresses.html](../stitch-admin-reference/06-customers/customer-detail-addresses.html).
- Source: [admin/html/06-customers/customer-detail-addresses.html](../../admin/html/06-customers/customer-detail-addresses.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/customers.js](../../admin/js/pages/customers.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Chỉ có sổ địa chỉ, thiếu lịch sử địa chỉ giao hàng.
- Đã sửa: Thêm bảng địa chỉ từ đơn hàng hiện có; card địa chỉ ba cột và trạng thái mặc định.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/customer-detail-addresses.png) · [Trước](phase-02.9-admin-ui/before/customer-detail-addresses.png) · [Sau](phase-02.9-admin-ui/after/customer-detail-addresses.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Fixture có ít địa chỉ hơn export; chưa có bộ lọc/tổng hợp địa chỉ nâng cao.

### 17. Hồ sơ khách hàng – Tab Đơn hàng

- Route: `#/customers/customer-1/orders`.
- Stitch: [06-customers/customer-detail-orders.html](../stitch-admin-reference/06-customers/customer-detail-orders.html).
- Source: [admin/html/06-customers/customer-detail-orders.html](../../admin/html/06-customers/customer-detail-orders.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/customers.js](../../admin/js/pages/customers.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thiếu phần thống kê dùng chung với trang Tổng quan.
- Đã sửa: Dùng chung hero/KPI/tabs, chuẩn hóa bảng đơn hàng và liên kết chi tiết.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/customer-detail-orders.png) · [Trước](phase-02.9-admin-ui/before/customer-detail-orders.png) · [Sau](phase-02.9-admin-ui/after/customer-detail-orders.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Bộ lọc ngày, khoảng giá và phân trang riêng theo thiết kế chưa có trong module hiện tại.

### 18. Hồ sơ khách hàng – Tab Lịch sử phân hạng

- Route: `#/customers/customer-1/tier-history`.
- Stitch: [06-customers/customer-detail-tier-history.html](../stitch-admin-reference/06-customers/customer-detail-tier-history.html).
- Source: [admin/html/06-customers/customer-detail-tier-history.html](../../admin/html/06-customers/customer-detail-tier-history.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/customers.js](../../admin/js/pages/customers.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Timeline dọc khác bảng lịch sử trong Stitch.
- Đã sửa: Bảng ngày cập nhật, hạng trước/sau và lý do; hero/KPI/tab dùng chung.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/customer-detail-tier-history.png) · [Trước](phase-02.9-admin-ui/before/customer-detail-tier-history.png) · [Sau](phase-02.9-admin-ui/after/customer-detail-tier-history.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Chưa có dữ liệu đơn hàng nguồn hoặc số tiền đủ chi tiết để tái hiện đầy đủ mọi cột và thanh tiến độ của export.

### 19. Hồ sơ khách hàng

- Route: `#/customers/customer-1`.
- Stitch: [06-customers/customer-detail.html](../stitch-admin-reference/06-customers/customer-detail.html).
- Source: [admin/html/06-customers/customer-detail.html](../../admin/html/06-customers/customer-detail.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/customers.js](../../admin/js/pages/customers.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Tên khách dùng làm title trang; thiếu khối hạng bên phải và hệ thống KPI/tab nhất quán.
- Đã sửa: Title Hồ sơ khách hàng, hero, KPI chung trước tabs, thông tin khách và card hạng thành hai cột.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/customer-detail.png) · [Trước](phase-02.9-admin-ui/before/customer-detail.png) · [Sau](phase-02.9-admin-ui/after/customer-detail.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Tiến độ xét hạng đầy đủ, lifetime statistics và các trường tài khoản chi tiết của Stitch chưa có đủ dữ liệu.

### 20. Cấu hình hạng khách hàng

- Route: `#/customer-tiers`.
- Stitch: [06-customers/customer-tier-settings.html](../stitch-admin-reference/06-customers/customer-tier-settings.html).
- Source: [admin/html/06-customers/customer-tier-settings.html](../../admin/html/06-customers/customer-tier-settings.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/customers.js](../../admin/js/pages/customers.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Các card form riêng thay cho bảng điều kiện phân hạng.
- Đã sửa: Bảng chỉnh cấu hình từng hạng, giữ nguyên tên input, validation và save payload.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/customer-tier-settings.png) · [Trước](phase-02.9-admin-ui/before/customer-tier-settings.png) · [Sau](phase-02.9-admin-ui/after/customer-tier-settings.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Các card tổng hợp và mô tả chính sách tự động trong export chưa được tái hiện đầy đủ; không thêm quy tắc xét hạng mới.

### 21. Thêm voucher

- Route: `#/promotions/new`.
- Stitch: [07-promotions/promotion-create.html](../stitch-admin-reference/07-promotions/promotion-create.html).
- Source: [admin/html/07-promotions/promotion-create.html](../../admin/html/07-promotions/promotion-create.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/promotions.js](../../admin/js/pages/promotions.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Toàn bộ input nằm trong một card dài.
- Đã sửa: Chia Thông tin chung, Giá trị giảm, Điều kiện, Giới hạn và Hiệu lực; preview cột phải, giữ cùng form/save handler.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/promotion-create.png) · [Trước](phase-02.9-admin-ui/before/promotion-create.png) · [Sau](phase-02.9-admin-ui/after/promotion-create.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Model hiện chỉ hỗ trợ phần trăm; giảm tiền cố định và điều kiện theo nhiều hạng khách trong Stitch chưa có. Không tạo field không lưu được.

### 22. Chi tiết voucher – Lịch sử sử dụng

- Route: `#/promotions/promo-1/usage`.
- Stitch: [07-promotions/promotion-detail-usage-history.html](../stitch-admin-reference/07-promotions/promotion-detail-usage-history.html).
- Source: [admin/html/07-promotions/promotion-detail-usage-history.html](../../admin/html/07-promotions/promotion-detail-usage-history.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/promotions.js](../../admin/js/pages/promotions.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thiếu KPI và khung tab nhất quán với Tổng quan.
- Đã sửa: Giữ header/KPI/tabs chung, bảng lịch sử và liên kết đơn hàng.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/promotion-detail-usage-history.png) · [Trước](phase-02.9-admin-ui/before/promotion-detail-usage-history.png) · [Sau](phase-02.9-admin-ui/after/promotion-detail-usage-history.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Chưa đủ dữ liệu để hiển thị đầy đủ giá trị đơn, trạng thái và mọi cột của bản Stitch.

### 23. Chi tiết voucher

- Route: `#/promotions/promo-1`.
- Stitch: [07-promotions/promotion-detail.html](../stitch-admin-reference/07-promotions/promotion-detail.html).
- Source: [admin/html/07-promotions/promotion-detail.html](../../admin/html/07-promotions/promotion-detail.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/promotions.js](../../admin/js/pages/promotions.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thiếu KPI; khối config/preview không đúng bố cục Tổng quan.
- Đã sửa: Thêm KPI từ dữ liệu hiện có; tabs, hai card Thông tin cấu hình/Điều kiện; preview nằm trong details.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/promotion-detail.png) · [Trước](phase-02.9-admin-ui/before/promotion-detail.png) · [Sau](phase-02.9-admin-ui/after/promotion-detail.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: KPI theo tập lịch sử có sẵn khác chỉ số tổng hợp của fixture Stitch; một số điều kiện phân hạng chưa có model.

### 24. Chỉnh sửa voucher

- Route: `#/promotions/promo-1/edit`.
- Stitch: [07-promotions/promotion-edit.html](../stitch-admin-reference/07-promotions/promotion-edit.html).
- Source: [admin/html/07-promotions/promotion-edit.html](../../admin/html/07-promotions/promotion-edit.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/promotions.js](../../admin/js/pages/promotions.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Nhóm trường và sidebar khác bản chỉnh sửa Stitch.
- Đã sửa: Dùng cùng năm nhóm trường và preview với trạng thái chỉnh sửa; giữ giá trị/validation và luồng lưu.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/promotion-edit.png) · [Trước](phase-02.9-admin-ui/before/promotion-edit.png) · [Sau](phase-02.9-admin-ui/after/promotion-edit.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Còn khác biệt về loại giảm giá, nhóm khách và một số trường giới hạn; xem cùng hạn chế với màn hình thêm.

### 25. Quản lý voucher

- Route: `#/promotions`.
- Stitch: [07-promotions/promotion-list.html](../stitch-admin-reference/07-promotions/promotion-list.html).
- Source: [admin/html/07-promotions/promotion-list.html](../../admin/html/07-promotions/promotion-list.html) · [admin/css/pages/sales.css](../../admin/css/pages/sales.css) · [admin/js/pages/promotions.js](../../admin/js/pages/promotions.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Có KPI không có trong thiết kế; toolbar và bảng theo CRUD chung.
- Đã sửa: Bỏ KPI; chuẩn hóa title Quản lý voucher, bảng, tabs và control.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/promotion-list.png) · [Trước](phase-02.9-admin-ui/before/promotion-list.png) · [Sau](phase-02.9-admin-ui/after/promotion-list.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Các filter theo loại giảm giá/hạng khách/ngày chưa có đủ nghiệp vụ; nhãn trạng thái theo dữ liệu hiện tại.

### 26. Thống kê thử đồ ảo

- Route: `#/tryon`.
- Stitch: [08-virtual-try-on/try-on-overview.html](../stitch-admin-reference/08-virtual-try-on/try-on-overview.html).
- Source: [admin/html/08-virtual-try-on/try-on-overview.html](../../admin/html/08-virtual-try-on/try-on-overview.html) · [admin/css/pages/tryon-personalization.css](../../admin/css/pages/tryon-personalization.css) · [admin/js/pages/tryon.js](../../admin/js/pages/tryon.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thông báo kỹ thuật đứng trước title, cấu trúc các card chưa đồng bộ.
- Đã sửa: Title/badge trạng thái, KPI, hai card phân bổ/tài nguyên, bảng phiên và modal chi tiết theo style chung.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/try-on-overview.png) · [Trước](phase-02.9-admin-ui/before/try-on-overview.png) · [Sau](phase-02.9-admin-ui/after/try-on-overview.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Biểu đồ phân bổ nhiều series và bộ lọc lịch sử nâng cao chưa khớp đầy đủ export; số liệu vẫn dùng phiên mock hiện tại.

### 27. Cấu hình đề xuất

- Route: `#/personalization-settings`.
- Stitch: [09-personalization/personalization-settings.html](../stitch-admin-reference/09-personalization/personalization-settings.html).
- Source: [admin/html/09-personalization/personalization-settings.html](../../admin/html/09-personalization/personalization-settings.html) · [admin/css/pages/tryon-personalization.css](../../admin/css/pages/tryon-personalization.css) · [admin/js/pages/personalization.js](../../admin/js/pages/personalization.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Lưới cấu hình hai cột ngang và trọng số toàn chiều rộng khác Stitch.
- Đã sửa: Trạng thái/trọng số ở cột trái, tham số và điều kiện lọc ở cột phải; nội dung section được thu gọn trong details.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/personalization-settings.png) · [Trước](phase-02.9-admin-ui/before/personalization-settings.png) · [Sau](phase-02.9-admin-ui/after/personalization-settings.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Bản hiện có giữ các trường cấu hình Homepage đã triển khai; một số control/nhãn khác export để bảo toàn payload.

### 28. Kiểm tra đề xuất

- Route: `#/personalization-test`.
- Stitch: [09-personalization/personalization-test.html](../stitch-admin-reference/09-personalization/personalization-test.html).
- Source: [admin/html/09-personalization/personalization-test.html](../../admin/html/09-personalization/personalization-test.html) · [admin/css/pages/tryon-personalization.css](../../admin/css/pages/tryon-personalization.css) · [admin/js/pages/personalization.js](../../admin/js/pages/personalization.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Kết quả dạng grid card Homepage thay cho bảng kiểm tra đề xuất.
- Đã sửa: Kết quả dạng bảng sản phẩm, nhóm, giá và Try-On; giữ lựa chọn profile/filter và thuật toán mô phỏng hiện có.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/personalization-test.png) · [Trước](phase-02.9-admin-ui/before/personalization-test.png) · [Sau](phase-02.9-admin-ui/after/personalization-test.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Điểm đề xuất và lý do ranking chưa có model; fixture và số lượng kết quả khác bản Stitch.

### 29. Hành vi người dùng

- Route: `#/personalization-behavior`.
- Stitch: [09-personalization/personalization-user-behavior.html](../stitch-admin-reference/09-personalization/personalization-user-behavior.html).
- Source: [admin/html/09-personalization/personalization-user-behavior.html](../../admin/html/09-personalization/personalization-user-behavior.html) · [admin/css/pages/tryon-personalization.css](../../admin/css/pages/tryon-personalization.css) · [admin/js/pages/personalization.js](../../admin/js/pages/personalization.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Trang tổng hợp KPI/biểu đồ khác màn hình nhật ký trong Stitch.
- Đã sửa: Bảng nhật ký, badge hành vi, tìm kiếm/lọc và thông tin phân bổ/từ khóa từ nguồn hiện tại.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/personalization-user-behavior.png) · [Trước](phase-02.9-admin-ui/before/personalization-user-behavior.png) · [Sau](phase-02.9-admin-ui/after/personalization-user-behavior.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Nhật ký vẫn là bản mô phỏng dựng từ orders/sessions/keywords, chưa có raw event model. Không nghiệm thu là tracking thật.

### 30. Thêm / Chỉnh sửa bài viết

- Route: `#/posts/post-1/edit`.
- Stitch: [10-posts/post-editor.html](../stitch-admin-reference/10-posts/post-editor.html).
- Source: [admin/html/10-posts/post-editor.html](../../admin/html/10-posts/post-editor.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/posts.js](../../admin/js/pages/posts.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Các trường và ảnh đại diện nằm chung một card.
- Đã sửa: Nhóm thông tin/nội dung riêng ở trái; Thiết lập xuất bản và ảnh đại diện riêng ở phải.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/post-editor.png) · [Trước](phase-02.9-admin-ui/before/post-editor.png) · [Sau](phase-02.9-admin-ui/after/post-editor.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Editor vẫn dùng công cụ/textarea hiện có; không triển khai rich-text engine hay dịch tự động mới.

### 31. Quản lý bài viết

- Route: `#/posts`.
- Stitch: [10-posts/post-list.html](../stitch-admin-reference/10-posts/post-list.html).
- Source: [admin/html/10-posts/post-list.html](../../admin/html/10-posts/post-list.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/posts.js](../../admin/js/pages/posts.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Bảng quá gọn, hierarchy và nút icon khác thiết kế.
- Đã sửa: Header bảng màu nhẹ, thumbnail, tác giả/chuyên mục/trạng thái và thao tác cùng style Stitch.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/post-list.png) · [Trước](phase-02.9-admin-ui/before/post-list.png) · [Sau](phase-02.9-admin-ui/after/post-list.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Số lượng bản ghi, bộ lọc trạng thái/ngày và pagination chưa tái hiện đủ export.

### 32. Chỉnh sửa trang Về chúng tôi

- Route: `#/pages/about/edit`.
- Stitch: [11-pages/page-edit-about.html](../stitch-admin-reference/11-pages/page-edit-about.html).
- Source: [admin/html/11-pages/page-edit-about.html](../../admin/html/11-pages/page-edit-about.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/pages.js](../../admin/js/pages/pages.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Nhóm nội dung trải toàn chiều ngang, không có sidebar thông tin/mục lục.
- Đã sửa: Bố cục 70/30, các field group ở trái, thông tin chung/mục lục ở phải và nút lưu Header. Đã phát hiện bằng ảnh và sửa lỗi CSS đẩy field groups sang cột phải; có kiểm tra geometry desktop/mobile.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/page-edit-about.png) · [Trước](phase-02.9-admin-ui/before/page-edit-about.png) · [Sau](phase-02.9-admin-ui/after/page-edit-about.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Model staticPages hiện tại chứa ít field hơn export (ảnh hero, gallery, các bước/FAQ/newsletter...). Không tạo field hiển thị nhưng không lưu được. Các nhóm hiện có giữ đúng ý nghĩa dữ liệu, nên chưa trùng hoàn toàn danh mục nhóm trong Stitch.

### 33. Chỉnh sửa trang Liên hệ

- Route: `#/pages/contact/edit`.
- Stitch: [11-pages/page-edit-contact.html](../stitch-admin-reference/11-pages/page-edit-contact.html).
- Source: [admin/html/11-pages/page-edit-contact.html](../../admin/html/11-pages/page-edit-contact.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/pages.js](../../admin/js/pages/pages.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Nhóm nội dung trải toàn chiều ngang, không có sidebar thông tin/mục lục.
- Đã sửa: Bố cục 70/30, các field group ở trái, thông tin chung/mục lục ở phải và nút lưu Header. Đã phát hiện bằng ảnh và sửa lỗi CSS đẩy field groups sang cột phải; có kiểm tra geometry desktop/mobile.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/page-edit-contact.png) · [Trước](phase-02.9-admin-ui/before/page-edit-contact.png) · [Sau](phase-02.9-admin-ui/after/page-edit-contact.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Model staticPages hiện tại chứa ít field hơn export (ảnh hero, gallery, các bước/FAQ/newsletter...). Không tạo field hiển thị nhưng không lưu được. Các nhóm hiện có giữ đúng ý nghĩa dữ liệu, nên chưa trùng hoàn toàn danh mục nhóm trong Stitch.

### 34. Chỉnh sửa trang nội dung

- Route: `#/pages/policy/edit`.
- Stitch: [11-pages/page-edit-content.html](../stitch-admin-reference/11-pages/page-edit-content.html).
- Source: [admin/html/11-pages/page-edit-content.html](../../admin/html/11-pages/page-edit-content.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/pages.js](../../admin/js/pages/pages.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Nhóm nội dung trải toàn chiều ngang, không có sidebar thông tin/mục lục.
- Đã sửa: Bố cục 70/30, các field group ở trái, thông tin chung/mục lục ở phải và nút lưu Header. Đã phát hiện bằng ảnh và sửa lỗi CSS đẩy field groups sang cột phải; có kiểm tra geometry desktop/mobile.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/page-edit-content.png) · [Trước](phase-02.9-admin-ui/before/page-edit-content.png) · [Sau](phase-02.9-admin-ui/after/page-edit-content.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Model staticPages hiện tại chứa ít field hơn export (ảnh hero, gallery, các bước/FAQ/newsletter...). Không tạo field hiển thị nhưng không lưu được. Các nhóm hiện có giữ đúng ý nghĩa dữ liệu, nên chưa trùng hoàn toàn danh mục nhóm trong Stitch.

### 35. Chỉnh sửa nội dung Trang chủ

- Route: `#/pages/home/edit`.
- Stitch: [11-pages/page-edit-home.html](../stitch-admin-reference/11-pages/page-edit-home.html).
- Source: [admin/html/11-pages/page-edit-home.html](../../admin/html/11-pages/page-edit-home.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/pages.js](../../admin/js/pages/pages.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Nhóm nội dung trải toàn chiều ngang, không có sidebar thông tin/mục lục.
- Đã sửa: Bố cục 70/30, các field group ở trái, thông tin chung/mục lục ở phải và nút lưu Header. Đã phát hiện bằng ảnh và sửa lỗi CSS đẩy field groups sang cột phải; có kiểm tra geometry desktop/mobile.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/page-edit-home.png) · [Trước](phase-02.9-admin-ui/before/page-edit-home.png) · [Sau](phase-02.9-admin-ui/after/page-edit-home.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Model staticPages hiện tại chứa ít field hơn export (ảnh hero, gallery, các bước/FAQ/newsletter...). Không tạo field hiển thị nhưng không lưu được. Các nhóm hiện có giữ đúng ý nghĩa dữ liệu, nên chưa trùng hoàn toàn danh mục nhóm trong Stitch.

### 36. Chỉnh sửa trang danh sách

- Route: `#/pages/listing/edit`.
- Stitch: [11-pages/page-edit-listing.html](../stitch-admin-reference/11-pages/page-edit-listing.html).
- Source: [admin/html/11-pages/page-edit-listing.html](../../admin/html/11-pages/page-edit-listing.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/pages.js](../../admin/js/pages/pages.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Nhóm nội dung trải toàn chiều ngang, không có sidebar thông tin/mục lục.
- Đã sửa: Bố cục 70/30, các field group ở trái, thông tin chung/mục lục ở phải và nút lưu Header. Đã phát hiện bằng ảnh và sửa lỗi CSS đẩy field groups sang cột phải; có kiểm tra geometry desktop/mobile.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/page-edit-listing.png) · [Trước](phase-02.9-admin-ui/before/page-edit-listing.png) · [Sau](phase-02.9-admin-ui/after/page-edit-listing.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Model staticPages hiện tại chứa ít field hơn export (ảnh hero, gallery, các bước/FAQ/newsletter...). Không tạo field hiển thị nhưng không lưu được. Các nhóm hiện có giữ đúng ý nghĩa dữ liệu, nên chưa trùng hoàn toàn danh mục nhóm trong Stitch.

### 37. Chỉnh sửa trang Hướng dẫn sử dụng

- Route: `#/pages/try-on-guide/edit`.
- Stitch: [11-pages/page-edit-try-on-guide.html](../stitch-admin-reference/11-pages/page-edit-try-on-guide.html).
- Source: [admin/html/11-pages/page-edit-try-on-guide.html](../../admin/html/11-pages/page-edit-try-on-guide.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/pages.js](../../admin/js/pages/pages.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Nhóm nội dung trải toàn chiều ngang, không có sidebar thông tin/mục lục.
- Đã sửa: Bố cục 70/30, các field group ở trái, thông tin chung/mục lục ở phải và nút lưu Header. Đã phát hiện bằng ảnh và sửa lỗi CSS đẩy field groups sang cột phải; có kiểm tra geometry desktop/mobile.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/page-edit-try-on-guide.png) · [Trước](phase-02.9-admin-ui/before/page-edit-try-on-guide.png) · [Sau](phase-02.9-admin-ui/after/page-edit-try-on-guide.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Model staticPages hiện tại chứa ít field hơn export (ảnh hero, gallery, các bước/FAQ/newsletter...). Không tạo field hiển thị nhưng không lưu được. Các nhóm hiện có giữ đúng ý nghĩa dữ liệu, nên chưa trùng hoàn toàn danh mục nhóm trong Stitch.

### 38. Quản lý trang nội dung

- Route: `#/pages`.
- Stitch: [11-pages/page-list.html](../stitch-admin-reference/11-pages/page-list.html).
- Source: [admin/html/11-pages/page-list.html](../../admin/html/11-pages/page-list.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/pages.js](../../admin/js/pages/pages.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thiếu cách trình bày STT/thao tác; không có thông báo khi tìm kiếm rỗng.
- Đã sửa: Bảng header nhẹ, STT, link Xem trang/Chỉnh sửa và empty state rõ ràng.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/page-list.png) · [Trước](phase-02.9-admin-ui/before/page-list.png) · [Sau](phase-02.9-admin-ui/after/page-list.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Danh sách và đường dẫn theo staticPages hiện tại; các filter/pagination của bản export chưa đầy đủ.

### 39. Thư viện Media

- Route: `#/media-library`.
- Stitch: [12-media/media-library.html](../stitch-admin-reference/12-media/media-library.html).
- Source: [admin/html/12-media/media-library.html](../../admin/html/12-media/media-library.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/media.js](../../admin/js/pages/media.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Grid thumbnail nhỏ nằm trong một panel chung.
- Đã sửa: Toolbar riêng, grid bốn cột, ảnh vuông, nhãn loại, tên/kích thước và drawer Alt Text hiện có.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/media-library.png) · [Trước](phase-02.9-admin-ui/before/media-library.png) · [Sau](phase-02.9-admin-ui/after/media-library.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Fixture có sáu ảnh thay vì số lượng trong export. Bulk selection, ngày lọc và mô tả usage chưa được triển khai đầy đủ.

### 40. Quản lý giao diện website (Đã tinh gọn Navigation)

- Cập nhật Navigation mới: Loại bỏ 3 submenu trùng lặp với module **Trang nội dung** (`Banner & Footer` `#/website-appearance`, `Danh sách Banner` `#/banners`, `Tùy chỉnh giao diện` `#/customize`). Module **Giao diện** chỉ giữ 3 submenu: **Menu điều hướng** (`#/appearance-menus`), **Nhận diện Website** (`#/site-identity`), **Nhận diện Admin** (`#/admin-branding`).
- Route cũ: `#/website-appearance` và `#/banners` tự chuyển hướng về `#/pages` (Trang nội dung); `#/customize` tự chuyển hướng về `#/appearance-menus`.
- Stitch tham chiếu lịch sử: [13-appearance/website-appearance.html](../stitch-admin-reference/13-appearance/website-appearance.html).
- Source: [admin/components/sidebar.html](../../admin/components/sidebar.html) · [admin/js/pages/appearance.js](../../admin/js/pages/appearance.js) · [admin/js/components/ui-shell.js](../../admin/js/components/ui-shell.js).
- Ảnh lịch sử Phase 02.9: [Stitch](phase-02.9-admin-ui/reference/website-appearance.png) · [Trước](phase-02.9-admin-ui/before/website-appearance.png) · [Sau](phase-02.9-admin-ui/after/website-appearance.png).
- Trạng thái nghiệm thu: **Đã tinh gọn theo kiến trúc thông tin thống nhất**.

### 41. Quản lý liên hệ

- Route: `#/contacts`.
- Stitch: [14-contacts/contact-list.html](../stitch-admin-reference/14-contacts/contact-list.html).
- Source: [admin/html/14-contacts/contact-list.html](../../admin/html/14-contacts/contact-list.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/contacts.js](../../admin/js/pages/contacts.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Thông tin người gửi và bảng quá gọn, thiếu hierarchy Stitch.
- Đã sửa: Bảng các trường người gửi/email/điện thoại/chủ đề/trạng thái, tabs và drawer theo style chung.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/contact-list.png) · [Trước](phase-02.9-admin-ui/before/contact-list.png) · [Sau](phase-02.9-admin-ui/after/contact-list.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Tên trạng thái vẫn theo dữ liệu hiện tại; bộ lọc loại liên hệ/ngày và pagination chưa có đầy đủ.

### 42. Báo cáo & Thống kê

- Route: `#/reports`.
- Stitch: [15-reports/report-overview.html](../stitch-admin-reference/15-reports/report-overview.html).
- Source: [admin/html/15-reports/report-overview.html](../../admin/html/15-reports/report-overview.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/reports.js](../../admin/js/pages/reports.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Hai hàng biểu đồ chia đều, trạng thái đơn hiển thị progress bars.
- Đã sửa: Bố cục biểu đồ 2:1 và 1:2; donut trạng thái, cột doanh thu, nhóm sản phẩm và Top 5.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/report-overview.png) · [Trước](phase-02.9-admin-ui/before/report-overview.png) · [Sau](phase-02.9-admin-ui/after/report-overview.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: KPI thực nhận/AOV/tỷ lệ hủy và số liệu thực tế khác bộ chỉ số fixture Stitch; không đổi công thức nghiệp vụ để khớp số minh họa.

### 43. Thông tin tài khoản quản trị

- Route: `#/profile`.
- Stitch: [16-users-roles/admin-profile.html](../stitch-admin-reference/16-users-roles/admin-profile.html).
- Source: [admin/html/16-users-roles/admin-profile.html](../../admin/html/16-users-roles/admin-profile.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/users.js](../../admin/js/pages/users.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Đổi mật khẩu nằm inline dài dưới form, nút lưu giãn hết chiều ngang.
- Đã sửa: Card tóm tắt/form 1:2, nút lưu gọn; đổi mật khẩu qua Shared Modal, hỗ trợ mở lại/hủy và giữ nguyên API.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/admin-profile.png) · [Trước](phase-02.9-admin-ui/before/admin-profile.png) · [Sau](phase-02.9-admin-ui/after/admin-profile.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Email/vai trò vẫn read-only theo Auth hiện có; lịch sử đăng nhập và quyền hạn chi tiết chưa có đủ dữ liệu export.

### 44. Chi tiết người dùng

- Route: `#/users/admin-1`.
- Stitch: [16-users-roles/user-detail.html](../stitch-admin-reference/16-users-roles/user-detail.html).
- Source: [admin/html/16-users-roles/user-detail.html](../../admin/html/16-users-roles/user-detail.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/users.js](../../admin/js/pages/users.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Summary hẹp trái và matrix rộng phải, khác layout thông tin/quyền.
- Đã sửa: Thông tin cá nhân và Quyền truy cập ở trái; tài khoản/bảo mật ở phải.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/user-detail.png) · [Trước](phase-02.9-admin-ui/before/user-detail.png) · [Sau](phase-02.9-admin-ui/after/user-detail.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Trang hiện tại còn read-only ở các trường mà Stitch cho sửa; không bổ sung nghiệp vụ sửa người dùng hoặc cơ chế phân quyền mới.

### 45. Quản lý tài khoản Admin

- Route: `#/users`.
- Stitch: [16-users-roles/user-list.html](../stitch-admin-reference/16-users-roles/user-list.html).
- Source: [admin/html/16-users-roles/user-list.html](../../admin/html/16-users-roles/user-list.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/users.js](../../admin/js/pages/users.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Header/bảng/vai trò/thumbnail chưa đồng bộ.
- Đã sửa: Avatar, bảng header nhẹ, trạng thái/vai trò và các thao tác dùng chung; giữ modal tạo quản trị.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/user-list.png) · [Trước](phase-02.9-admin-ui/before/user-list.png) · [Sau](phase-02.9-admin-ui/after/user-list.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Control sửa/khóa/phân trang của export chưa trùng hoàn toàn; giữ các thao tác bảo mật hiện có.

### 46. Cài đặt hệ thống

- Route: `#/settings`.
- Stitch: [17-settings/settings-overview.html](../stitch-admin-reference/17-settings/settings-overview.html).
- Source: [admin/html/17-settings/settings-overview.html](../../admin/html/17-settings/settings-overview.html) · [admin/css/pages/content-system.css](../../admin/css/pages/content-system.css) · [admin/js/pages/settings.js](../../admin/js/pages/settings.js); CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.
- Trước sửa: Form toàn chiều ngang; thiếu cột phạm vi đồng bộ và nút lưu trên Header.
- Đã sửa: Năm tabs, form trái/help phải, nút lưu Header gắn với form hiện có bằng thuộc tính form.
- Ảnh: [Stitch](phase-02.9-admin-ui/reference/settings-overview.png) · [Trước](phase-02.9-admin-ui/before/settings-overview.png) · [Sau](phase-02.9-admin-ui/after/settings-overview.png).
- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.
- Vấn đề còn lại: Các trường payment/shipping/language vẫn theo settings hiện có; preview tính phí, note và một số switch khác export chưa có nghiệp vụ tương ứng.

## Màn hình con, tab, popup, drawer và empty state

Các route không có export riêng được chuẩn hóa bằng component/tokens cùng module; giữ form CRUD hiện có ở những màn hình **không có thiết kế riêng**, không coi đó là bằng chứng đã khớp một thiết kế chưa tồn tại.

| Màn hình / trạng thái | Route | HTML / CSS / JS chính | Trước | Sau | Stitch / trạng thái nghiệm thu |
|---|---|---|---|---|---|
| products--new (route) | `#/products/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/products--new.png) | [Sau](phase-02.9-admin-ui/after-states/products--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| products--product-1 (route) | `#/products/product-1` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/products--product-1.png) | [Sau](phase-02.9-admin-ui/after-states/products--product-1.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| products--product-1--edit (route) | `#/products/product-1/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/products--product-1--edit.png) | [Sau](phase-02.9-admin-ui/after-states/products--product-1--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| products--empty (empty) | `#/products` | `admin/html/03-products/product-list.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/products--empty.png) | [Sau](phase-02.9-admin-ui/after-states/products--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| cpt (route) | `#/cpt` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/cpt.png) | [Sau](phase-02.9-admin-ui/after-states/cpt.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| cpt--new (route) | `#/cpt/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/cpt--new.png) | [Sau](phase-02.9-admin-ui/after-states/cpt--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| cpt--cpt-product (route) | `#/cpt/cpt-product` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/cpt--cpt-product.png) | [Sau](phase-02.9-admin-ui/after-states/cpt--cpt-product.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| cpt--cpt-product--edit (route) | `#/cpt/cpt-product/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/cpt--cpt-product--edit.png) | [Sau](phase-02.9-admin-ui/after-states/cpt--cpt-product--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| cpt--empty (empty) | `#/cpt` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/cpt--empty.png) | [Sau](phase-02.9-admin-ui/after-states/cpt--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| taxonomies (route) | `#/taxonomies` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/taxonomies.png) | [Sau](phase-02.9-admin-ui/after-states/taxonomies.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| taxonomies--new (route) | `#/taxonomies/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/taxonomies--new.png) | [Sau](phase-02.9-admin-ui/after-states/taxonomies--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| taxonomies--tax-category (route) | `#/taxonomies/tax-category` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/taxonomies--tax-category.png) | [Sau](phase-02.9-admin-ui/after-states/taxonomies--tax-category.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| taxonomies--tax-category--edit (route) | `#/taxonomies/tax-category/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/taxonomies--tax-category--edit.png) | [Sau](phase-02.9-admin-ui/after-states/taxonomies--tax-category--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| taxonomies--empty (empty) | `#/taxonomies` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/taxonomies--empty.png) | [Sau](phase-02.9-admin-ui/after-states/taxonomies--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| terms (route) | `#/terms` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/terms.png) | [Sau](phase-02.9-admin-ui/after-states/terms.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| terms--new (route) | `#/terms/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/terms--new.png) | [Sau](phase-02.9-admin-ui/after-states/terms--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| terms--term-dress (route) | `#/terms/term-dress` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/terms--term-dress.png) | [Sau](phase-02.9-admin-ui/after-states/terms--term-dress.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| terms--term-dress--edit (route) | `#/terms/term-dress/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/terms--term-dress--edit.png) | [Sau](phase-02.9-admin-ui/after-states/terms--term-dress--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| terms--empty (empty) | `#/terms` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/terms--empty.png) | [Sau](phase-02.9-admin-ui/after-states/terms--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| categories--new (route) | `#/categories/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/categories--new.png) | [Sau](phase-02.9-admin-ui/after-states/categories--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| categories--cat-dress (route) | `#/categories/cat-dress` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/categories--cat-dress.png) | [Sau](phase-02.9-admin-ui/after-states/categories--cat-dress.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| categories--cat-dress--edit (route) | `#/categories/cat-dress/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/categories--cat-dress--edit.png) | [Sau](phase-02.9-admin-ui/after-states/categories--cat-dress--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| categories--empty (empty) | `#/categories` | `admin/html/03-products/product-categories.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/categories--empty.png) | [Sau](phase-02.9-admin-ui/after-states/categories--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| audiences (route) | `#/audiences` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/audiences.png) | [Sau](phase-02.9-admin-ui/after-states/audiences.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| audiences--new (route) | `#/audiences/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/audiences--new.png) | [Sau](phase-02.9-admin-ui/after-states/audiences--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| audiences--aud-women (route) | `#/audiences/aud-women` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/audiences--aud-women.png) | [Sau](phase-02.9-admin-ui/after-states/audiences--aud-women.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| audiences--aud-women--edit (route) | `#/audiences/aud-women/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/audiences--aud-women--edit.png) | [Sau](phase-02.9-admin-ui/after-states/audiences--aud-women--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| audiences--empty (empty) | `#/audiences` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/audiences--empty.png) | [Sau](phase-02.9-admin-ui/after-states/audiences--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| collections--new (route) | `#/collections/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/collections.js` | [Trước](phase-02.9-admin-ui/before-states/collections--new.png) | [Sau](phase-02.9-admin-ui/after-states/collections--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| collections--col-blush (route) | `#/collections/col-blush` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/collections.js` | [Trước](phase-02.9-admin-ui/before-states/collections--col-blush.png) | [Sau](phase-02.9-admin-ui/after-states/collections--col-blush.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| collections--col-blush--edit (route) | `#/collections/col-blush/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/collections.js` | [Trước](phase-02.9-admin-ui/before-states/collections--col-blush--edit.png) | [Sau](phase-02.9-admin-ui/after-states/collections--col-blush--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| collections--empty (empty) | `#/collections` | `admin/html/04-collections/collection-list.html`; `admin/css/components/ui-components.css`; `admin/js/pages/collections.js` | [Trước](phase-02.9-admin-ui/before-states/collections--empty.png) | [Sau](phase-02.9-admin-ui/after-states/collections--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| attributes--new (route) | `#/attributes/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/attributes--new.png) | [Sau](phase-02.9-admin-ui/after-states/attributes--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| attributes--attr-size (route) | `#/attributes/attr-size` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/attributes--attr-size.png) | [Sau](phase-02.9-admin-ui/after-states/attributes--attr-size.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| attributes--attr-size--edit (route) | `#/attributes/attr-size/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/attributes--attr-size--edit.png) | [Sau](phase-02.9-admin-ui/after-states/attributes--attr-size--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| attributes--empty (empty) | `#/attributes` | `admin/html/03-products/product-attributes.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/attributes--empty.png) | [Sau](phase-02.9-admin-ui/after-states/attributes--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| variations (route) | `#/variations` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/variations.png) | [Sau](phase-02.9-admin-ui/after-states/variations.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| variations--new (route) | `#/variations/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/variations--new.png) | [Sau](phase-02.9-admin-ui/after-states/variations--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| variations--var-1 (route) | `#/variations/var-1` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/variations--var-1.png) | [Sau](phase-02.9-admin-ui/after-states/variations--var-1.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| variations--var-1--edit (route) | `#/variations/var-1/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/variations--var-1--edit.png) | [Sau](phase-02.9-admin-ui/after-states/variations--var-1--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| variations--empty (empty) | `#/variations` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/variations--empty.png) | [Sau](phase-02.9-admin-ui/after-states/variations--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| field-groups (route) | `#/field-groups` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/field-groups.png) | [Sau](phase-02.9-admin-ui/after-states/field-groups.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| field-groups--new (route) | `#/field-groups/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/field-groups--new.png) | [Sau](phase-02.9-admin-ui/after-states/field-groups--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| field-groups--group-tryon (route) | `#/field-groups/group-tryon` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/field-groups--group-tryon.png) | [Sau](phase-02.9-admin-ui/after-states/field-groups--group-tryon.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| field-groups--group-tryon--edit (route) | `#/field-groups/group-tryon/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/field-groups--group-tryon--edit.png) | [Sau](phase-02.9-admin-ui/after-states/field-groups--group-tryon--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| field-groups--empty (empty) | `#/field-groups` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/field-groups--empty.png) | [Sau](phase-02.9-admin-ui/after-states/field-groups--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| fields (route) | `#/fields` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/fields.png) | [Sau](phase-02.9-admin-ui/after-states/fields.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| fields--new (route) | `#/fields/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/fields--new.png) | [Sau](phase-02.9-admin-ui/after-states/fields--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| fields--field-anchor (route) | `#/fields/field-anchor` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/fields--field-anchor.png) | [Sau](phase-02.9-admin-ui/after-states/fields--field-anchor.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| fields--field-anchor--edit (route) | `#/fields/field-anchor/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/fields--field-anchor--edit.png) | [Sau](phase-02.9-admin-ui/after-states/fields--field-anchor--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| fields--empty (empty) | `#/fields` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/fields--empty.png) | [Sau](phase-02.9-admin-ui/after-states/fields--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| tryon-assets (route) | `#/tryon-assets` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/tryon-assets.png) | [Sau](phase-02.9-admin-ui/after-states/tryon-assets.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| tryon-assets--new (route) | `#/tryon-assets/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/tryon-assets--new.png) | [Sau](phase-02.9-admin-ui/after-states/tryon-assets--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| tryon-assets--asset-1 (route) | `#/tryon-assets/asset-1` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/tryon-assets--asset-1.png) | [Sau](phase-02.9-admin-ui/after-states/tryon-assets--asset-1.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| tryon-assets--asset-1--edit (route) | `#/tryon-assets/asset-1/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/tryon-assets--asset-1--edit.png) | [Sau](phase-02.9-admin-ui/after-states/tryon-assets--asset-1--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| tryon-assets--empty (empty) | `#/tryon-assets` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/tryon-assets--empty.png) | [Sau](phase-02.9-admin-ui/after-states/tryon-assets--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| orders--order-1--edit (route) | `#/orders/order-1/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/orders.js` | [Trước](phase-02.9-admin-ui/before-states/orders--order-1--edit.png) | [Sau](phase-02.9-admin-ui/after-states/orders--order-1--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| orders--empty (empty) | `#/orders` | `admin/html/05-orders/order-list.html`; `admin/css/components/ui-components.css`; `admin/js/pages/orders.js` | [Trước](phase-02.9-admin-ui/before-states/orders--empty.png) | [Sau](phase-02.9-admin-ui/after-states/orders--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| inventory (route) | `#/inventory` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/inventory.png) | [Sau](phase-02.9-admin-ui/after-states/inventory.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| inventory--new (route) | `#/inventory/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/inventory--new.png) | [Sau](phase-02.9-admin-ui/after-states/inventory--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| inventory--inv-1 (route) | `#/inventory/inv-1` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/inventory--inv-1.png) | [Sau](phase-02.9-admin-ui/after-states/inventory--inv-1.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| inventory--inv-1--edit (route) | `#/inventory/inv-1/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/inventory--inv-1--edit.png) | [Sau](phase-02.9-admin-ui/after-states/inventory--inv-1--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| inventory--empty (empty) | `#/inventory` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/inventory--empty.png) | [Sau](phase-02.9-admin-ui/after-states/inventory--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| customers (route) | `#/customers` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/customers.js` | [Trước](phase-02.9-admin-ui/before-states/customers.png) | [Sau](phase-02.9-admin-ui/after-states/customers.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| customers--new (route) | `#/customers/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/customers.js` | [Trước](phase-02.9-admin-ui/before-states/customers--new.png) | [Sau](phase-02.9-admin-ui/after-states/customers--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| customers--customer-1--edit (route) | `#/customers/customer-1/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/customers.js` | [Trước](phase-02.9-admin-ui/before-states/customers--customer-1--edit.png) | [Sau](phase-02.9-admin-ui/after-states/customers--customer-1--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| customers--empty (empty) | `#/customers` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/customers.js` | [Trước](phase-02.9-admin-ui/before-states/customers--empty.png) | [Sau](phase-02.9-admin-ui/after-states/customers--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| content (route) | `#/content` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/content.png) | [Sau](phase-02.9-admin-ui/after-states/content.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| content--new (route) | `#/content/new` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/content--new.png) | [Sau](phase-02.9-admin-ui/after-states/content--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| content--post-1 (route) | `#/content/post-1` | `admin/html/shared/crud-detail.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/content--post-1.png) | [Sau](phase-02.9-admin-ui/after-states/content--post-1.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| content--post-1--edit (route) | `#/content/post-1/edit` | `admin/html/shared/crud-form.html`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/content--post-1--edit.png) | [Sau](phase-02.9-admin-ui/after-states/content--post-1--edit.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| content--empty (empty) | `#/content` | `admin/html/shared/crud-list.html hoặc template module`; `admin/css/components/ui-components.css`; `admin/js/pages/crud-entity.js` | [Trước](phase-02.9-admin-ui/before-states/content--empty.png) | [Sau](phase-02.9-admin-ui/after-states/content--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| promotions--empty (empty) | `#/promotions` | `admin/html/07-promotions/promotion-list.html`; `admin/css/components/ui-components.css`; `admin/js/pages/promotions.js` | [Trước](phase-02.9-admin-ui/before-states/promotions--empty.png) | [Sau](phase-02.9-admin-ui/after-states/promotions--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| tryon-config (route) | `#/tryon-config` | `admin/html/08-virtual-try-on/try-on-config.html`; `admin/css/components/ui-components.css`; `admin/js/pages/tryon.js` | [Trước](phase-02.9-admin-ui/before-states/tryon-config.png) | [Sau](phase-02.9-admin-ui/after-states/tryon-config.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| analytics (route) | `#/analytics` | `admin/html/08-virtual-try-on/try-on-analytics.html`; `admin/css/components/ui-components.css`; `admin/js/pages/tryon.js` | [Trước](phase-02.9-admin-ui/before-states/analytics.png) | [Sau](phase-02.9-admin-ui/after-states/analytics.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| appearance-menus (route) | `#/appearance-menus` | `HTML động trong admin/js/pages/appearance.js`; `admin/css/components/ui-components.css`; `admin/js/pages/appearance.js` | [Trước](phase-02.9-admin-ui/before-states/appearance-menus.png) | [Sau](phase-02.9-admin-ui/after-states/appearance-menus.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| appearance-menu-create (route) | `#/appearance-menu-create` | `HTML động trong admin/js/pages/appearance.js`; `admin/css/components/ui-components.css`; `admin/js/pages/appearance.js` | [Trước](phase-02.9-admin-ui/before-states/appearance-menu-create.png) | [Sau](phase-02.9-admin-ui/after-states/appearance-menu-create.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| appearance-locations (route) | `#/appearance-locations` | `HTML động trong admin/js/pages/appearance.js`; `admin/css/components/ui-components.css`; `admin/js/pages/appearance.js` | [Trước](phase-02.9-admin-ui/before-states/appearance-locations.png) | [Sau](phase-02.9-admin-ui/after-states/appearance-locations.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| site-identity (route) | `#/site-identity` | `HTML động trong admin/js/pages/appearance.js`; `admin/css/components/ui-components.css`; `admin/js/pages/appearance.js` | [Trước](phase-02.9-admin-ui/before-states/site-identity.png) | [Sau](phase-02.9-admin-ui/after-states/site-identity.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| admin-branding (route) | `#/admin-branding` | `HTML động trong admin/js/pages/appearance.js`; `admin/css/components/ui-components.css`; `admin/js/pages/appearance.js` | [Trước](phase-02.9-admin-ui/before-states/admin-branding.png) | [Sau](phase-02.9-admin-ui/after-states/admin-branding.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| banners (route cũ — chuyển hướng) | `#/banners` → `#/pages` | Chuyển hướng về Trang nội dung trong `admin/js/pages/appearance.js` | [Trước](phase-02.9-admin-ui/before-states/banners.png) | [Sau](phase-02.9-admin-ui/after-states/banners.png) | Đã loại bỏ khỏi Sidebar Giao diện để tránh trùng lặp Trang nội dung |
| customize (route cũ — chuyển hướng) | `#/customize` → `#/appearance-menus` | Chuyển hướng về Menu điều hướng trong `admin/js/pages/appearance.js` | [Trước](phase-02.9-admin-ui/before-states/customize.png) | [Sau](phase-02.9-admin-ui/after-states/customize.png) | Đã loại bỏ khỏi Sidebar Giao diện |
| posts--new (route) | `#/posts/new` | `admin/html/10-posts/post-editor.html`; `admin/css/components/ui-components.css`; `admin/js/pages/posts.js` | [Trước](phase-02.9-admin-ui/before-states/posts--new.png) | [Sau](phase-02.9-admin-ui/after-states/posts--new.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| settings--general (tab) | `#/settings` | `admin/html/17-settings/settings-overview.html`; `admin/css/components/ui-components.css`; `admin/js/pages/settings.js` | [Trước](phase-02.9-admin-ui/before-states/settings--general.png) | [Sau](phase-02.9-admin-ui/after-states/settings--general.png) | [Stitch](phase-02.9-admin-ui/reference-states/settings--general.png); đã đối chiếu, còn khác field/control |
| settings--payment (tab) | `#/settings` | `admin/html/17-settings/settings-overview.html`; `admin/css/components/ui-components.css`; `admin/js/pages/settings.js` | [Trước](phase-02.9-admin-ui/before-states/settings--payment.png) | [Sau](phase-02.9-admin-ui/after-states/settings--payment.png) | [Stitch](phase-02.9-admin-ui/reference-states/settings--payment.png); đã đối chiếu, còn khác field/control |
| settings--shipping (tab) | `#/settings` | `admin/html/17-settings/settings-overview.html`; `admin/css/components/ui-components.css`; `admin/js/pages/settings.js` | [Trước](phase-02.9-admin-ui/before-states/settings--shipping.png) | [Sau](phase-02.9-admin-ui/after-states/settings--shipping.png) | [Stitch](phase-02.9-admin-ui/reference-states/settings--shipping.png); đã đối chiếu, còn khác field/control |
| settings--returns (tab) | `#/settings` | `admin/html/17-settings/settings-overview.html`; `admin/css/components/ui-components.css`; `admin/js/pages/settings.js` | [Trước](phase-02.9-admin-ui/before-states/settings--returns.png) | [Sau](phase-02.9-admin-ui/after-states/settings--returns.png) | [Stitch](phase-02.9-admin-ui/reference-states/settings--returns.png); đã đối chiếu, còn khác field/control |
| settings--language (tab) | `#/settings` | `admin/html/17-settings/settings-overview.html`; `admin/css/components/ui-components.css`; `admin/js/pages/settings.js` | [Trước](phase-02.9-admin-ui/before-states/settings--language.png) | [Sau](phase-02.9-admin-ui/after-states/settings--language.png) | [Stitch](phase-02.9-admin-ui/reference-states/settings--language.png); đã đối chiếu, còn khác field/control |
| profile--password (modal) | `#/profile?tab=password` | `admin/components/modal.html + body trong JS`; `admin/css/components/ui-components.css`; `admin/js/pages/auth.js` | [Trước](phase-02.9-admin-ui/before-states/profile--password.png) | [Sau](phase-02.9-admin-ui/after-states/profile--password.png) | [Stitch](phase-02.9-admin-ui/reference-states/profile--password.png); đã đối chiếu, còn khác field/control |
| media--drawer (drawer) | `#/media-library` | `admin/components/drawer.html + body trong JS`; `admin/css/components/ui-components.css`; `admin/js/pages/media.js` | [Trước](phase-02.9-admin-ui/before-states/media--drawer.png) | [Sau](phase-02.9-admin-ui/after-states/media--drawer.png) | [Stitch](phase-02.9-admin-ui/reference-states/media--drawer.png); đã đối chiếu, còn khác field/control |
| contacts--drawer (drawer) | `#/contacts` | `admin/components/drawer.html + body trong JS`; `admin/css/components/ui-components.css`; `admin/js/pages/contacts.js` | [Trước](phase-02.9-admin-ui/before-states/contacts--drawer.png) | [Sau](phase-02.9-admin-ui/after-states/contacts--drawer.png) | [Stitch](phase-02.9-admin-ui/reference-states/contacts--drawer.png); đã đối chiếu, còn khác field/control |
| users--create-modal (modal) | `#/users` | `admin/components/modal.html + body trong JS`; `admin/css/components/ui-components.css`; `admin/js/pages/users.js` | [Trước](phase-02.9-admin-ui/before-states/users--create-modal.png) | [Sau](phase-02.9-admin-ui/after-states/users--create-modal.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| customer--lock-modal (modal) | `#/customers/customer-1` | `admin/components/modal.html + body trong JS`; `admin/css/components/ui-components.css`; `admin/js/pages/customers.js` | [Trước](phase-02.9-admin-ui/before-states/customer--lock-modal.png) | [Sau](phase-02.9-admin-ui/after-states/customer--lock-modal.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| notifications--modal (modal) | `#/dashboard` | `admin/components/modal.html + body trong JS`; `admin/css/components/ui-components.css`; `admin/js/core/app.js` | [Trước](phase-02.9-admin-ui/before-states/notifications--modal.png) | [Sau](phase-02.9-admin-ui/after-states/notifications--modal.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| reset--modal (modal) | `#/dashboard` | `admin/components/modal.html + body trong JS`; `admin/css/components/ui-components.css`; `admin/js/core/app.js` | [Trước](phase-02.9-admin-ui/before-states/reset--modal.png) | [Sau](phase-02.9-admin-ui/after-states/reset--modal.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| account--dropdown (dropdown) | `#/dashboard` | `admin/components/header.html`; `admin/css/components/ui-components.css`; `admin/js/core/app.js` | [Trước](phase-02.9-admin-ui/before-states/account--dropdown.png) | [Sau](phase-02.9-admin-ui/after-states/account--dropdown.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| logout--modal (modal) | `#/dashboard` | `admin/components/modal.html + body trong JS`; `admin/css/components/ui-components.css`; `admin/js/core/app.js` | [Trước](phase-02.9-admin-ui/before-states/logout--modal.png) | [Sau](phase-02.9-admin-ui/after-states/logout--modal.png) | [Stitch](phase-02.9-admin-ui/reference-states/logout--modal.png); đã đối chiếu, còn khác field/control |
| products--loading (loading) | `#/products` | `admin/html/03-products/product-list.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/products--loading.png) | [Sau](phase-02.9-admin-ui/after-states/products--loading.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| products--error (error) | `#/products` | `admin/html/03-products/product-list.html`; `admin/css/components/ui-components.css`; `admin/js/pages/products.js` | [Trước](phase-02.9-admin-ui/before-states/products--error.png) | [Sau](phase-02.9-admin-ui/after-states/products--error.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng |
| posts--empty (empty) | `#/posts` | `admin/html/10-posts/post-list.html`; `admin/css/components/ui-components.css`; `admin/js/pages/posts.js` | — | [Sau](phase-02.9-admin-ui/after-states/posts--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng; baseline trước riêng chưa có |
| pages--empty (empty) | `#/pages` | `admin/html/11-pages/page-list.html`; `admin/css/components/ui-components.css`; `admin/js/pages/pages.js` | — | [Sau](phase-02.9-admin-ui/after-states/pages--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng; baseline trước riêng chưa có |
| users--empty (empty) | `#/users` | `admin/html/16-users-roles/user-list.html`; `admin/css/components/ui-components.css`; `admin/js/pages/users.js` | — | [Sau](phase-02.9-admin-ui/after-states/users--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng; baseline trước riêng chưa có |
| contacts--empty (empty) | `#/contacts` | `admin/html/14-contacts/contact-list.html`; `admin/css/components/ui-components.css`; `admin/js/pages/contacts.js` | — | [Sau](phase-02.9-admin-ui/after-states/contacts--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng; baseline trước riêng chưa có |
| media-library--empty (empty) | `#/media-library` | `admin/html/12-media/media-library.html`; `admin/css/components/ui-components.css`; `admin/js/pages/media.js` | — | [Sau](phase-02.9-admin-ui/after-states/media-library--empty.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng; baseline trước riêng chưa có |
| appearance--footer (tab) | `#/website-appearance` | `admin/html/13-appearance/website-appearance.html`; `admin/css/components/ui-components.css`; `admin/js/pages/appearance.js` | — | [Sau](phase-02.9-admin-ui/after-states/appearance--footer.png) | [Stitch](phase-02.9-admin-ui/reference-states/appearance--footer.png); đã đối chiếu, còn khác field/control; baseline trước riêng chưa có |
| appearance--banners (tab) | `#/website-appearance` | `admin/html/13-appearance/website-appearance.html`; `admin/css/components/ui-components.css`; `admin/js/pages/appearance.js` | — | [Sau](phase-02.9-admin-ui/after-states/appearance--banners.png) | Không có ảnh Stitch riêng; kiểm tra component/chức năng; baseline trước riêng chưa có |

## Kiểm thử cuối cùng

| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| `npm run build` | PASS | [Log](phase-02.9-admin-ui/build.log) |
| `node tests/cms/static-check.cjs` | PASS | [Log](phase-02.9-admin-ui/static-check.log) |
| `node tests/cms/admin-ui.cjs` | PASS | [Log](phase-02.9-admin-ui/admin-ui.log) |
| `node tests/cms/phase02-screens.cjs` | PASS | [Log](phase-02.9-admin-ui/phase02-screens.log) |
| `node tests/cms/integration-ui.cjs` | PASS | [Log](phase-02.9-admin-ui/integration-ui.log) |
| `node tests/cms/logout-confirmation.cjs` | PASS | [Log](phase-02.9-admin-ui/logout-confirmation.log) |
| `node tests/cms/phase29-ui-contracts.cjs` | PASS | [Log](phase-02.9-admin-ui/ui-contracts.log) |
| `node tests/cms/url-standardization.cjs` | PASS | [Log](phase-02.9-admin-ui/url-standardization.log) |
| `npm test` | PASS | [Log](phase-02.9-admin-ui/website-regression.log) |
| `npm run test:visual` | Đã chạy, exit 0; có chênh lệch với archive lịch sử (xem dưới) | [Log](phase-02.9-admin-ui/website-visual.log) |
| Playwright capture `after` | 46 ảnh; 0 runtime errors; 0 màn hình tràn ngang ở viewport kiểm tra | [JSON](phase-02.9-admin-ui/after/results.json) |
| Playwright capture `after-states` | 106 ảnh; 0 runtime errors; 0 màn hình tràn ngang ở viewport kiểm tra | [JSON](phase-02.9-admin-ui/after-states/results.json) |

- Admin UI: 81 kiểm tra; Phase 02: 57 kiểm tra. Xem JSON/log để đối chiếu từng mục và kết quả integration/routing.
- `phase29-ui-contracts.cjs` kiểm tra field còn gắn đúng form, mật khẩu mở/hủy/mở lại, native Header submit, geometry sáu trang biên tập desktop/mobile và dữ liệu không đổi khi chỉ điều hướng/hủy.
- Website functional regression gồm crawl, flows, components và edge cases; dùng browser context riêng. Visual archive có số pixel khác ở cả 5 frame; đây là so sánh với `workspace/backups/source-original.tar.gz`, không phải baseline ngay trước Phase 02.9. Không dùng exit 0 của script này để tuyên bố Website pixel-identical hay Admin khớp Stitch.
- Một lượt static check ban đầu gặp `dist/admin/index.html` tạm thiếu khi có build chạy đồng thời. Đã chạy lại riêng và chạy lại cả pipeline Admin tuần tự, tất cả PASS; log chẩn đoán ban đầu được giữ trong `static-check-build-race.log`. Lượt nghiệm thu cuối dùng build tuần tự.

## Hạng mục còn mở và điều kiện nghiệm thu tiếp

1. Cần asset gốc/ảnh chụp Stitch không bị mất ảnh Google để nghiệm thu hero và thumbnail chính xác.
2. Cần chốt mapping các field/control mà schema hiện chưa lưu: form sản phẩm nhiều taxonomy, field groups trang nội dung đầy đủ, voucher cố định/phân hạng, rich editor, raw behavior/ranking và permission editor. Đây là phần mở rộng dữ liệu/nghiệp vụ, nằm ngoài yêu cầu giữ nguyên model hiện tại.
3. Các route không có export riêng cần thiết kế được duyệt để xác định fidelity; vẫn đã có ảnh, kiểm tra responsive và chức năng cho các route này.
4. Còn các sai khác UI cụ thể được ghi theo từng màn hình: control nâng cao, số cột/bộ lọc, nhóm trường và metric. Những mục này không được đánh dấu visual PASS.

## Chạy lại

Chạy lần lượt để tránh nhiều build cùng ghi vào `dist/`:

```sh
node tests/cms/phase29-validate.cjs admin
node tests/cms/phase29-validate.cjs website
node tests/cms/phase29-visual.cjs reference
node tests/cms/phase29-reference-states.cjs
node tests/cms/phase29-visual.cjs after
node tests/cms/phase29-states.cjs after
node tests/cms/phase29-contact-sheets.cjs
python3 tools/admin_ui_audit.py
```

Bộ before đã ghi nhận được bảo lưu. Muốn dựng lại, đặt `HUNA_PHASE29_BASELINE_DIR` trỏ tới thư mục `admin/` của source trước Phase 02.9. Không dùng source hiện tại để ghi đè ảnh trước.

Không commit, push, merge hoặc deploy. Không có thao tác xóa/reset dữ liệu trong trình duyệt của người dùng; các test dùng browser context riêng.

---

## 6. Phụ lục cập nhật tinh gọn UI & Navigation sau Phase 02.9

1. **Đồng bộ button Header HUNA Admin**: Toàn bộ button trên Header (`sidebar`, `Tìm kiếm`, `Xem website`, `Thông báo`, `Dropdown tài khoản`) thống nhất `border-radius: 8px`, `height: 40px`, `border: 1px solid var(--admin-border)` qua token `--admin-header-btn-height` / `--admin-header-btn-radius` và class `.admin-header-btn`, giữ nguyên avatar tròn `50%` và notification badge tròn `999px`.
2. **Tinh gọn Dashboard**: Loại bỏ hoàn toàn nhóm Quick Actions (`.dashboard-quick-actions`) khỏi `admin/html/02-dashboard/dashboard.html` và `admin/css/pages/dashboard.css`.
3. **Loại bỏ menu “Mô hình CMS” khỏi Sidebar**: Xóa nhóm menu `Mô hình CMS` và 7 submenu kỹ thuật khỏi `admin/components/sidebar.html`, đồng thời giữ nguyên toàn bộ schema/service/mock data nội bộ đang được `Sản phẩm`, `Bài viết`, `Dashboard` sử dụng.
4. **Tinh gọn module Thử đồ ảo**:
   - **Sidebar**: Chuyển `Thử đồ ảo` thành menu cấp 1 điều hướng trực tiếp tới `#/tryon-config` (loại bỏ 4 submenu và icon expand/collapse); chuyển `Thống kê Try-On` sang nhóm **Báo cáo & Thống kê** dưới tên **Báo cáo thử đồ ảo** (`#/analytics`, cùng `Báo cáo bán hàng` `#/reports`).
   - **Loại bỏ màn hình Tổng quan Try-On độc lập**: Route `#/tryon` điều hướng/render trực tiếp màn hình **Cấu hình thử đồ ảo**; các chỉ số tổng quan lượt thử ảo giữ tập trung tại **Dashboard**; trạng thái `AI Service: Đang hoạt động` giữ tại màn hình Cấu hình thử đồ ảo.
   - **Tái tổ chức Cấu hình thử đồ ảo theo 5 nhóm**: *Cấu hình chung* (bật/tắt toàn hệ thống, Trang phục, Trang sức), *Phương thức thử ảo* (Upload Image, Live Camera độc lập theo nhóm), *Cấu hình hình ảnh* (định dạng hỗ trợ, dung lượng tối đa), *Thông báo hệ thống* (thông báo tạm ngưng/bảo trì), *Quyền riêng tư* (chính sách xử lý & lưu trữ ảnh người dùng); ghi nhận quy tắc ưu tiên **Global Configuration > Product-level Configuration**.
   - **Tài nguyên Try-On**: Loại bỏ khỏi Navigation Sidebar; tài nguyên theo sản phẩm quản lý trong màn hình thêm/sửa sản phẩm và tệp ảnh quản lý qua Thư viện Media; giữ nguyên schema/mock data `tryon-assets` nội bộ phục vụ tham chiếu kỹ thuật.
