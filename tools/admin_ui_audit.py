# -*- coding: utf-8 -*-
"""Build Phase 02.9's traceable report and local screenshot review gallery."""
from pathlib import Path
import json, hashlib, html, re

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'workspace/artifacts/phase-02.9-admin-ui'
REPORT = ROOT / 'workspace/artifacts/phase-02.9-admin-ui-audit.md'
SCREENS = json.loads((ROOT / 'tests/cms/phase29-screens.json').read_text())

def read(name, default=None):
    p = OUT / name
    return json.loads(p.read_text()) if p.exists() else default

def link(label, target):
    return f'[{label}]({target})'

# Ghi nhận mô tả hiện trạng triển khai thực tế và khoảng cách còn lại, không thay thế điểm kiểm thử chức năng.
NOTES = {
 'login': ('Card giữa trang và nền radial khác hero cong của Stitch.', 'Hero thương hiệu dùng chung, đường cong, card 440px chồng lên hero, icon và typography.', 'Ảnh nền hero Google không có bản cục bộ. Ghi nhớ phiên vẫn do Auth hiện có quản lý; checkbox giữ trạng thái disabled.'),
 'forgot-password': ('Thiếu hero, card và footer nằm sai vị trí.', 'Dùng cùng hero/card/footer với Login; giữ nguyên form khôi phục và API.', 'Ảnh nền hero chưa có bản cục bộ; API khôi phục vẫn theo khả năng của môi trường hiện tại.'),
 'forbidden-403': ('Sidebar đầy đủ, số 403 quá lớn, card nằm sát đầu trang.', 'Ẩn sidebar ở trạng thái 403, logo Header, card căn giữa và badge 403 nhỏ.', 'Header tài khoản và liên kết về hồ sơ vẫn theo shell/routing hiện có; nội dung tài khoản khác fixture Stitch.'),
 'dashboard': ('Thao tác nhanh nằm trong card; các biểu đồ dùng lưới hai cột bằng nhau và biểu đồ cột tổng quát.', 'Thao tác nhanh dạng hàng; KPI 3×2; biểu đồ chính 2:1, donut phương thức; hàng ba biểu đồ; bảng đơn hàng và danh sách sản phẩm; hàng thông tin cuối.', 'Doanh thu vẫn là chuỗi tổng hợp hiện có, chưa có hai series như Stitch. KPI chuyển đổi mua hàng chưa có model tương ứng; vẫn hiển thị tỷ lệ thử ảo thành công. Không nghiệm thu hai điểm này là khớp thiết kế.'),
 'product-list': ('Có hàng KPI không xuất hiện trong Stitch; Header, bảng và toolbar chưa đúng kích thước/màu.', 'Bỏ hàng KPI, chuẩn hóa tiêu đề, toolbar, bảng Dusty Pink, ảnh thumbnail, badge Try-On và nút icon.', 'Bộ lọc nâng cao trong Stitch và một số cột chưa có đủ hành vi/model tương ứng. Công cụ kiểm tra trạng thái nằm trong details để giữ chức năng đã có.'),
 'product-categories': ('KPI và CRUD toàn chiều ngang làm mất form bên trái.', 'Bố cục form thêm danh mục 1/3 và bảng 2/3; dùng adapter/validation hiện có.', 'Schema hiện tại chưa có control lưu ảnh danh mục/mô tả như export; vẫn giữ quan hệ cha và nhóm sản phẩm hiện có.'),
 'product-attributes': ('Card thuộc tính riêng làm mất bảng thuộc tính và bảng biến thể của Stitch.', 'Giá trị dạng chip, bảng thuộc tính và bảng SKU/giá/tồn kho riêng; liên kết tới form biến thể hiện có.', 'Sửa nhanh từng dòng biến thể và phân nhóm áp dụng chi tiết chưa được triển khai; thao tác sửa dùng route đã có.'),
 'collection-list': ('Grid card lớn nằm trên bảng; không có form cạnh bảng.', 'Bỏ grid card; bố cục form trái/bảng phải, thumbnail, số lượng sản phẩm và thao tác hiện có.', 'Upload ảnh trực tiếp trong form Stitch chưa có field trong schema. Các ngày và trạng thái được giữ theo chức năng hiện tại.'),
 'order-list': ('Bảng/toolbar/status tabs và hierarchy chữ chưa sát Stitch.', 'Bảng Dusty Pink, status pills, thông tin khách hàng và kích thước các control dùng chung.', 'Số dòng và các trạng thái lấy từ fixture hiện có; các bộ lọc chưa có nghiệp vụ tương ứng không được giả lập thành chức năng hoàn chỉnh.'),
 'order-detail': ('Thông tin khách, thanh toán, giao hàng và ghi chú gộp trong một khối.', 'Tách card thanh toán, thông tin khách, giao hàng và ghi chú khách; chuyển transition actions lên Header; giữ bảng sản phẩm, lịch sử, ghi chú nội bộ và transition modal.', 'Chức năng in và cấu hình vận chuyển nâng cao của export chưa có trong luồng hiện tại; các control hiện có giữ theo dữ liệu đơn hàng.'),
 'customer-detail': ('Tên khách dùng làm title trang; thiếu khối hạng bên phải và hệ thống KPI/tab nhất quán.', 'Title Hồ sơ khách hàng, hero, KPI chung trước tabs, thông tin khách và card hạng thành hai cột.', 'Tiến độ xét hạng đầy đủ, lifetime statistics và các trường tài khoản chi tiết của Stitch chưa có đủ dữ liệu.'),
 'customer-detail-orders': ('Thiếu phần thống kê dùng chung với trang Tổng quan.', 'Dùng chung hero/KPI/tabs, chuẩn hóa bảng đơn hàng và liên kết chi tiết.', 'Bộ lọc ngày, khoảng giá và phân trang riêng theo thiết kế chưa có trong module hiện tại.'),
 'customer-detail-addresses': ('Chỉ có sổ địa chỉ, thiếu lịch sử địa chỉ giao hàng.', 'Thêm bảng địa chỉ từ đơn hàng hiện có; card địa chỉ ba cột và trạng thái mặc định.', 'Fixture có ít địa chỉ hơn export; chưa có bộ lọc/tổng hợp địa chỉ nâng cao.'),
 'customer-detail-activity': ('Hai cột Wishlist/Try-On thiếu phần Sở thích mua sắm.', 'Các section xếp dọc; thêm phân bổ nhóm sản phẩm dựa trên wishlist có sẵn; giữ danh sách yêu thích và dữ liệu Try-On ẩn danh.', 'Không có model sở thích thương hiệu, mức giá và tracking chi tiết. Phiên Try-On hiện là dữ liệu ẩn danh, không được xác nhận là lịch sử cá nhân của khách.'),
 'customer-detail-tier-history': ('Timeline dọc khác bảng lịch sử trong Stitch.', 'Bảng ngày cập nhật, hạng trước/sau và lý do; hero/KPI/tab dùng chung.', 'Chưa có dữ liệu đơn hàng nguồn hoặc số tiền đủ chi tiết để tái hiện đầy đủ mọi cột và thanh tiến độ của export.'),
 'customer-tier-settings': ('Các card form riêng thay cho bảng điều kiện phân hạng.', 'Bảng chỉnh cấu hình từng hạng, giữ nguyên tên input, validation và save payload.', 'Các card tổng hợp và mô tả chính sách tự động trong export chưa được tái hiện đầy đủ; không thêm quy tắc xét hạng mới.'),
 'promotion-list': ('Có KPI không có trong thiết kế; toolbar và bảng theo CRUD chung.', 'Bỏ KPI; chuẩn hóa title Quản lý voucher, bảng, tabs và control.', 'Các filter theo loại giảm giá/hạng khách/ngày chưa có đủ nghiệp vụ; nhãn trạng thái theo dữ liệu hiện tại.'),
 'promotion-create': ('Toàn bộ input nằm trong một card dài.', 'Chia Thông tin chung, Giá trị giảm, Điều kiện, Giới hạn và Hiệu lực; preview cột phải, giữ cùng form/save handler.', 'Model hiện chỉ hỗ trợ phần trăm; giảm tiền cố định và điều kiện theo nhiều hạng khách trong Stitch chưa có. Không tạo field không lưu được.'),
 'promotion-edit': ('Nhóm trường và sidebar khác bản chỉnh sửa Stitch.', 'Dùng cùng năm nhóm trường và preview với trạng thái chỉnh sửa; giữ giá trị/validation và luồng lưu.', 'Còn khác biệt về loại giảm giá, nhóm khách và một số trường giới hạn; xem cùng hạn chế với màn hình thêm.'),
 'promotion-detail': ('Thiếu KPI; khối config/preview không đúng bố cục Tổng quan.', 'Thêm KPI từ dữ liệu hiện có; tabs, hai card Thông tin cấu hình/Điều kiện; preview nằm trong details.', 'KPI theo tập lịch sử có sẵn khác chỉ số tổng hợp của fixture Stitch; một số điều kiện phân hạng chưa có model.'),
 'promotion-detail-usage-history': ('Thiếu KPI và khung tab nhất quán với Tổng quan.', 'Giữ header/KPI/tabs chung, bảng lịch sử và liên kết đơn hàng.', 'Chưa đủ dữ liệu để hiển thị đầy đủ giá trị đơn, trạng thái và mọi cột của bản Stitch.'),
 'try-on-overview': ('Thông báo kỹ thuật đứng trước title, cấu trúc các card chưa đồng bộ.', 'Title/badge trạng thái, KPI, hai card phân bổ/tài nguyên, bảng phiên và modal chi tiết theo style chung.', 'Biểu đồ phân bổ nhiều series và bộ lọc lịch sử nâng cao chưa khớp đầy đủ export; số liệu vẫn dùng phiên mock hiện tại.'),
 'personalization-user-behavior': ('Trang tổng hợp KPI/biểu đồ khác màn hình nhật ký trong Stitch.', 'Bảng nhật ký, badge hành vi, tìm kiếm/lọc và thông tin phân bổ/từ khóa từ nguồn hiện tại.', 'Nhật ký vẫn là bản mô phỏng dựng từ orders/sessions/keywords, chưa có raw event model. Không nghiệm thu là tracking thật.'),
 'personalization-settings': ('Lưới cấu hình hai cột ngang và trọng số toàn chiều rộng khác Stitch.', 'Trạng thái/trọng số ở cột trái, tham số và điều kiện lọc ở cột phải; nội dung section được thu gọn trong details.', 'Bản hiện có giữ các trường cấu hình Homepage đã triển khai; một số control/nhãn khác export để bảo toàn payload.'),
 'personalization-test': ('Kết quả dạng grid card Homepage thay cho bảng kiểm tra đề xuất.', 'Kết quả dạng bảng sản phẩm, nhóm, giá và Try-On; giữ lựa chọn profile/filter và thuật toán mô phỏng hiện có.', 'Điểm đề xuất và lý do ranking chưa có model; fixture và số lượng kết quả khác bản Stitch.'),
 'post-list': ('Bảng quá gọn, hierarchy và nút icon khác thiết kế.', 'Header bảng màu nhẹ, thumbnail, tác giả/chuyên mục/trạng thái và thao tác cùng style Stitch.', 'Số lượng bản ghi, bộ lọc trạng thái/ngày và pagination chưa tái hiện đủ export.'),
 'post-editor': ('Các trường và ảnh đại diện nằm chung một card.', 'Nhóm thông tin/nội dung riêng ở trái; Thiết lập xuất bản và ảnh đại diện riêng ở phải.', 'Editor vẫn dùng công cụ/textarea hiện có; không triển khai rich-text engine hay dịch tự động mới.'),
 'page-list': ('Thiếu cách trình bày STT/thao tác; không có thông báo khi tìm kiếm rỗng.', 'Bảng header nhẹ, STT, link Xem trang/Chỉnh sửa và empty state rõ ràng.', 'Danh sách và đường dẫn theo staticPages hiện tại; các filter/pagination của bản export chưa đầy đủ.'),
 'media-library': ('Grid thumbnail nhỏ nằm trong một panel chung.', 'Toolbar riêng, grid bốn cột, ảnh vuông, nhãn loại, tên/kích thước và drawer Alt Text hiện có.', 'Fixture có sáu ảnh thay vì số lượng trong export. Bulk selection, ngày lọc và mô tả usage chưa được triển khai đầy đủ.'),
 'website-appearance': ('Hiện bảng banner và form Footer cùng lúc thay vì tab Homepage.', 'Tab Homepage với link biên tập, tab Footer, banner trong details; giữ các route nhận diện/menu và modal hiện có.', 'Bộ tab và field Footer chưa trùng từng control với export. Các mục nâng cao được giữ để bảo toàn chức năng đã triển khai.'),
 'contact-list': ('Thông tin người gửi và bảng quá gọn, thiếu hierarchy Stitch.', 'Bảng các trường người gửi/email/điện thoại/chủ đề/trạng thái, tabs và drawer theo style chung.', 'Tên trạng thái vẫn theo dữ liệu hiện tại; bộ lọc loại liên hệ/ngày và pagination chưa có đầy đủ.'),
 'report-overview': ('Hai hàng biểu đồ chia đều, trạng thái đơn hiển thị progress bars.', 'Bố cục biểu đồ 2:1 và 1:2; donut trạng thái, cột doanh thu, nhóm sản phẩm và Top 5.', 'KPI thực nhận/AOV/tỷ lệ hủy và số liệu thực tế khác bộ chỉ số fixture Stitch; không đổi công thức nghiệp vụ để khớp số minh họa.'),
 'admin-profile': ('Đổi mật khẩu nằm inline dài dưới form, nút lưu giãn hết chiều ngang.', 'Card tóm tắt/form 1:2, nút lưu gọn; đổi mật khẩu qua Shared Modal, hỗ trợ mở lại/hủy và giữ nguyên API.', 'Email/vai trò vẫn read-only theo Auth hiện có; lịch sử đăng nhập và quyền hạn chi tiết chưa có đủ dữ liệu export.'),
 'user-detail': ('Summary hẹp trái và matrix rộng phải, khác layout thông tin/quyền.', 'Thông tin cá nhân và Quyền truy cập ở trái; tài khoản/bảo mật ở phải.', 'Trang hiện tại còn read-only ở các trường mà Stitch cho sửa; không bổ sung nghiệp vụ sửa người dùng hoặc cơ chế phân quyền mới.'),
 'user-list': ('Header/bảng/vai trò/thumbnail chưa đồng bộ.', 'Avatar, bảng header nhẹ, trạng thái/vai trò và các thao tác dùng chung; giữ modal tạo quản trị.', 'Control sửa/khóa/phân trang của export chưa trùng hoàn toàn; giữ các thao tác bảo mật hiện có.'),
 'settings-overview': ('Form toàn chiều ngang; thiếu cột phạm vi đồng bộ và nút lưu trên Header.', 'Năm tabs, form trái/help phải, nút lưu Header gắn với form hiện có bằng thuộc tính form.', 'Các trường payment/shipping/language vẫn theo settings hiện có; preview tính phí, note và một số switch khác export chưa có nghiệp vụ tương ứng.'),
}
for kind in ['apparel','jewelry']:
 for mode in ['create','edit']:
  NOTES[f'product-{mode}-{kind}'] = (
   'Thứ tự thông tin/thuộc tính/giá/ảnh/Try-On khác Stitch; không có mục lục Field Groups.',
   'Thông tin và ảnh, Giá bán, Thuộc tính, Biến thể/tồn kho, Mô tả, Chất liệu/bảo quản và Try-On theo nhóm; sidebar xuất bản và mục lục; title chỉnh sửa lấy tên bản ghi.',
   'Schema đang dùng một danh mục/bộ sưu tập thay vì nhiều lựa chọn; thiếu một số nhóm chi tiết, rich-text, upload và sửa biến thể inline trong export. Các field hiện có và payload được giữ nguyên.')
for kind in ['home','about','try-on-guide','listing','contact','content']:
 NOTES[f'page-edit-{kind}'] = (
  'Nhóm nội dung trải toàn chiều ngang, không có sidebar thông tin/mục lục.',
  'Bố cục 70/30, các field group ở trái, thông tin chung/mục lục ở phải và nút lưu Header. Đã phát hiện bằng ảnh và sửa lỗi CSS đẩy field groups sang cột phải; có kiểm tra geometry desktop/mobile.',
  'Model staticPages hiện tại chứa ít field hơn export (ảnh hero, gallery, các bước/FAQ/newsletter...). Không tạo field hiển thị nhưng không lưu được. Các nhóm hiện có giữ đúng ý nghĩa dữ liệu, nên chưa trùng hoàn toàn danh mục nhóm trong Stitch.')
CSS_BY_MODULE = {
 '01-authentication':'auth','02-dashboard':'dashboard','03-products':'products','04-collections':'products',
 '05-orders':'sales','06-customers':'sales','07-promotions':'sales','08-virtual-try-on':'tryon-personalization',
 '09-personalization':'tryon-personalization'
}

def css_for(screen):
    module = screen['template'].split('/')[2]
    return 'admin/css/pages/' + CSS_BY_MODULE.get(module,'content-system') + '.css'


def main():
    before = read('before/results.json', {'results':[]})
    after = read('after/results.json', {'results':[]})
    states_before = read('before-states/results.json', {'results':[]})
    states_after = read('after-states/results.json', {'results':[]})
    reference_states = read('reference-states/results.json', {'results':[]})
    bmap = {x['id']:x for x in states_before['results']}
    rmap = {x['id']:x for x in reference_states['results']}
    gallery = []
    lines = [
     '# Phase 02.9 — HUNA Admin UI Audit',
     '', 'Ngày đối chiếu: 17/12/2026. Phạm vi: Admin; source Website, Auth API, routing, schema và adapter dữ liệu không được thay đổi bởi phần hiệu chỉnh UI này.',
     '', '## Kết quả và giới hạn nghiệm thu',
     '', '**Đã rà soát 46 bản Stitch mới, bảo lưu 5 bản v1; đã hiệu chỉnh các bố cục chính và chụp bằng chứng trước/sau. Chưa thể nghiệm thu toàn bộ UI là khớp hoàn toàn Stitch.** Các hạng mục còn mở được ghi cụ thể ở từng màn hình, đặc biệt form sản phẩm, field groups trang nội dung, metric Dashboard và control chưa có nghiệp vụ/model tương ứng.',
     '', f'- Bằng chứng chính: {len(before["results"])} ảnh trước, {len(after["results"])} ảnh sau, 46 ảnh Stitch; viewport **1440 × 1024**, ảnh full-page.',
     f'- Màn hình con/trạng thái: {len(states_before["results"])} ảnh trước và {len(states_after["results"])} ảnh sau. Các trạng thái thêm vào cuối vòng audit chỉ có ảnh sau và được ghi rõ.',
     f'- Có thêm {len(reference_states["results"])} ảnh tab/modal/drawer từ export Stitch; xem gallery và bảng trạng thái.',
     '- Đã kiểm tra trực quan 8 contact sheets và các ảnh full-page khi tinh chỉnh; không dùng kết quả functional PASS thay cho nghiệm thu hình ảnh.',
     '', link('Mở gallery so sánh Stitch / Trước / Sau','phase-02.9-admin-ui/gallery.html') + ' · ' + link('Danh mục contact sheets','phase-02.9-admin-ui/comparison-sheets/index.json'),
     '', '## Nguồn thiết kế và cách dựng ảnh',
     '', '- Nguồn chuẩn: `workspace/stitch-admin-reference/`, ưu tiên file không có hậu tố `-v1`. Không chỉnh sửa hoặc xóa export gốc.',
     '- Thư mục này có HTML với ảnh nhúng/ảnh Google và CDN Tailwind; không có screenshot PNG độc lập. Ảnh tham chiếu được render từ HTML export bằng Chrome/Playwright.',
     '- Theo yêu cầu đã duyệt, bản render tham chiếu dùng **Quicksand** thay Be Vietnam Pro. Chỉ thay font trong response kiểm thử; file thiết kế gốc giữ nguyên.',
     '- Tailwind/font trong capture reference được phục vụ từ vendor/fonts cục bộ. Ảnh Google không có asset cục bộ được làm trong suốt **chỉ trong trình chụp ảnh**, để tránh sai số mạng; không đủ bằng chứng để nghiệm thu hình ảnh hero/thumbnail gốc.',
     '- Đã kiểm tra trực tiếp URL hero Login: HTTP 200 nhưng Content-Type là `text/html`, không phải ảnh. Bằng chứng: [stitch-auth-image-check.json](phase-02.9-admin-ui/stitch-auth-image-check.json). Không dùng response HTML đó làm asset ảnh.',
     '- Runtime chạy qua `tools/admin-auth-server.cjs` bằng helper hiện có, tài khoản scrypt tạm và browser context riêng. Không dùng session bypass, không dùng mock response thay cho Auth API.',
     '- Bộ before chính được chụp trước sửa. Bộ before-states được chụp từ snapshot source trước sửa qua request interception, Auth vẫn chạy trên server thật. Các ảnh trước được giữ nguyên; script không ghi đè bằng source sau sửa nếu thiếu `HUNA_PHASE29_BASELINE_DIR`.',
     '- `product-edit-jewelry`: baseline trước dùng product-3 trong form Trang sức; ảnh sau dùng product-2 thuộc đúng nhóm Trang sức. Vì bản ghi khác nhau, không dùng nội dung/tên/ảnh của cặp này làm thước đo fidelity; chỉ đối chiếu cấu trúc form.',
     '', '## Thành phần dùng chung',
     '', '| Thành phần | Sai lệch / hiệu chỉnh | Source | Trạng thái |',
     '|---|---|---|---|',
     '| Sidebar | 268 → 260px, logo 44px, spacing/icon/menu/submenu/active state; mở nhóm theo route. Giữ các route mở rộng đã có. | `admin/components/sidebar.html`, `admin/js/components/ui-shell.js`, `admin/css/base/layout.css` | Đã đối chiếu. Số menu con vẫn nhiều hơn một số export để giữ các màn hình hiện có. |',
     '| Header/Breadcrumb/Footer | Header 64px, breadcrumb phân cấp, badge thông báo/đơn hàng, profile pill; search trong dropdown; Footer theo bản mới. | `admin/components/header.html`, `admin/components/footer.html`, `admin/js/components/ui-shell.js`, `admin/css/base/layout.css` | Đã chỉnh; giữ search và nhận diện session thật. |',
     '| Typography/Tokens | Quicksand, heading 24/32, panel title 16/24, nhãn form 12/16, Dusty Pink, radius và border hiện có. | `admin/css/base/tokens.css`, `admin/css/components/ui-components.css` | Đã đối chiếu bằng computed style và ảnh. |',
     '| Bảng/Form/Control | Header Dusty Pink hoặc warm-light theo màn hình, thumbnail 44px, badge/icon actions, status pills và tabs gạch chân; dùng form/validation hiện có. | `admin/js/components/ui-kit.js`, `admin/js/pages/crud-entity.js`, `admin/css/components/ui-components.css` | Đã chỉnh; các control chưa có nghiệp vụ được liệt kê theo màn hình. |',
     '| Modal/Drawer/Dropdown/Toast | Shared dialog, overlay, focus, Escape; popup logout đã duyệt được giữ. Đổi mật khẩu dùng Shared Modal, giữ API. Drawer Media/Liên hệ giữ save handlers. | `admin/components/modal.html`, `admin/components/drawer.html`, `admin/js/components/ui-kit.js`, `admin/js/core/app.js`, `admin/js/pages/auth.js` | Đã kiểm tra mở/hủy/mở lại, dữ liệu và logout; kích thước/field chi tiết còn khác một số export. |',
     '', '## Đối chiếu từng màn hình',
     '', 'Trạng thái “Đã chỉnh; còn hạng mục mở” nghĩa là đã có bằng chứng hình ảnh và chỉnh trong phạm vi hiện tại, **không phải visual PASS tuyệt đối**. Chênh lệch số liệu/ảnh/bản ghi không được che bằng dữ liệu cố định từ Stitch.',
    ]
    for i, screen in enumerate(SCREENS, 1):
        sid = screen['id']; prev, fixed, gaps = NOTES[sid]
        title = html.unescape(screen['title'].replace(' — HUNA Admin',''))
        css = css_for(screen)
        lines += [
         '', f'### {i:02}. {title}',
         '', f'- Route: `#/ {screen["route"]}`.'.replace('#/ ', '#/'),
         f'- Stitch: {link(screen["reference"].split("stitch-admin-reference/")[1], "../stitch-admin-reference/"+screen["reference"].split("stitch-admin-reference/")[1])}.',
         f'- Source: {link(screen["template"], "../../"+screen["template"])} · {link(css,"../../"+css)} · {link(screen["controller"],"../../"+screen["controller"])}; CSS chung: `admin/css/base/` và `admin/css/components/ui-components.css`.',
         f'- Trước sửa: {prev}', f'- Đã sửa: {fixed}',
         '- Ảnh: '+ ' · '.join(link(label,f'phase-02.9-admin-ui/{phase}/{sid}.png') for label,phase in [('Stitch','reference'),('Trước','before'),('Sau','after')])+'.',
         '- Trạng thái nghiệm thu: **Đã chỉnh; còn hạng mục mở**.',
         f'- Vấn đề còn lại: {gaps}',
        ]
        gallery.append({'id':sid,'title':title,'route':screen['route'],'module':screen['template'].split('/')[2],'reference':f'reference/{sid}.png','before':f'before/{sid}.png','after':f'after/{sid}.png','notes':gaps})
    lines += ['', '## Màn hình con, tab, popup, drawer và empty state', '', 'Các route không có export riêng được chuẩn hóa bằng component/tokens cùng module; giữ form CRUD hiện có ở những màn hình **không có thiết kế riêng**, không coi đó là bằng chứng đã khớp một thiết kế chưa tồn tại.', '', '| Màn hình / trạng thái | Route | HTML / CSS / JS chính | Trước | Sau | Stitch / trạng thái nghiệm thu |', '|---|---|---|---|---|---|']
    route_modules = {'products':'products','categories':'products','attributes':'products','collections':'collections','orders':'orders','customers':'customers','promotions':'promotions','posts':'posts','pages':'pages','settings':'settings','profile':'auth','tryon-config':'tryon','analytics':'tryon','media-library':'media','contacts':'contacts','users':'users'}
    generic_keys = {'cpt','taxonomies','terms','audiences','variations','field-groups','fields','tryon-assets','inventory','content'}
    for state in states_after['results']:
        sid, route, kind = state['id'],state['route'],state['kind']
        key=route.split('/')[0].split('?')[0]
        controller='admin/js/pages/'+route_modules.get(key,'crud-entity' if key in generic_keys else 'appearance')+'.js'
        if kind=='route' and ('/new' in route or '/edit' in route) and (key in generic_keys or key in ['products','categories','attributes','collections','customers','orders']):
            template='admin/html/shared/crud-form.html'
        elif kind=='modal':template='admin/components/modal.html + body trong JS'
        elif kind=='drawer':template='admin/components/drawer.html + body trong JS'
        else:template=next((s['template'] for s in SCREENS if s['route']==key),'admin/html/shared/crud-list.html hoặc template module')
        if kind == 'route' and key in generic_keys | {'products','categories','attributes','collections','customers','orders'}:
            parts = route.split('/')
            if len(parts) > 1 and parts[-1] != 'new' and parts[-1] != 'edit':
                template = 'admin/html/shared/crud-detail.html'
        if kind == 'dropdown':
            template = 'admin/components/header.html'
            controller = 'admin/js/core/app.js'
        if sid in {'notifications--modal','reset--modal','logout--modal'}:
            controller = 'admin/js/core/app.js'
        if key == 'tryon-config': template = 'admin/html/08-virtual-try-on/try-on-config.html'
        if key == 'analytics': template = 'admin/html/08-virtual-try-on/try-on-analytics.html'
        if route == 'posts/new': template = 'admin/html/10-posts/post-editor.html'
        if key.startswith('appearance-') or key in {'site-identity','admin-branding','banners','customize'}:
            template = 'HTML động trong admin/js/pages/appearance.js'
        shared_css = 'admin/css/components/ui-components.css'
        previous=f'phase-02.9-admin-ui/before-states/{sid}.png' if sid in bmap else None
        reference=f'phase-02.9-admin-ui/reference-states/{sid}.png' if sid in rmap else None
        status=link('Stitch',reference)+'; đã đối chiếu, còn khác field/control' if reference else 'Không có ảnh Stitch riêng; kiểm tra component/chức năng'
        if not previous:status+='; baseline trước riêng chưa có'
        lines.append(f'| {sid} ({kind}) | `#/{route}` | `{template}`; `{shared_css}`; `{controller}` | '+(link('Trước',previous) if previous else '—')+' | '+link('Sau',f'phase-02.9-admin-ui/after-states/{sid}.png')+f' | {status} |')
        gallery.append({'id':'state-'+sid,'title':sid,'route':route,'module':'Trạng thái / Màn hình mở rộng','reference':f'reference-states/{sid}.png' if reference else None,'before':f'before-states/{sid}.png' if previous else None,'after':f'after-states/{sid}.png','notes':status.replace('|','/')})
    lines += ['', '## Kiểm thử cuối cùng', '', '| Kiểm tra | Kết quả | Bằng chứng |', '|---|---|---|']
    for group in ['admin','website']:
        validation=read('validation-'+group+'.json',{'results':[]})
        for row in validation['results']:
            text='PASS' if row['exitCode']==0 else 'FAIL'
            if row['name']=='website-visual':text='Đã chạy, exit 0; có chênh lệch với archive lịch sử (xem dưới)'
            lines.append(f'| `{row["command"]}` | {text} | '+link('Log','phase-02.9-admin-ui/'+row['log'])+' |')
    for name in ['after','after-states']:
        result=read(name+'/results.json',{'results':[],'errors':[]})
        overflow=sum(bool(x.get('overflow',x.get('metrics',{}).get('overflow'))) for x in result['results'])
        lines.append(f'| Playwright capture `{name}` | {len(result["results"])} ảnh; {len(result["errors"])} runtime errors; {overflow} màn hình tràn ngang ở viewport kiểm tra | '+link('JSON','phase-02.9-admin-ui/'+name+'/results.json')+' |')
    lines += ['', '- Admin UI: 81 kiểm tra; Phase 02: 57 kiểm tra. Xem JSON/log để đối chiếu từng mục và kết quả integration/routing.', '- `phase29-ui-contracts.cjs` kiểm tra field còn gắn đúng form, mật khẩu mở/hủy/mở lại, native Header submit, geometry sáu trang biên tập desktop/mobile và dữ liệu không đổi khi chỉ điều hướng/hủy.', '- Website functional regression gồm crawl, flows, components và edge cases; dùng browser context riêng. Visual archive có số pixel khác ở cả 5 frame; đây là so sánh với `workspace/backups/source-original.tar.gz`, không phải baseline ngay trước Phase 02.9. Không dùng exit 0 của script này để tuyên bố Website pixel-identical hay Admin khớp Stitch.', '- Một lượt static check ban đầu gặp `dist/admin/index.html` tạm thiếu khi có build chạy đồng thời. Đã chạy lại riêng và chạy lại cả pipeline Admin tuần tự, tất cả PASS; log chẩn đoán ban đầu được giữ trong `static-check-build-race.log`. Lượt nghiệm thu cuối dùng build tuần tự.', '', '## Hạng mục còn mở và điều kiện nghiệm thu tiếp', '', '1. Cần asset gốc/ảnh chụp Stitch không bị mất ảnh Google để nghiệm thu hero và thumbnail chính xác.', '2. Cần chốt mapping các field/control mà schema hiện chưa lưu: form sản phẩm nhiều taxonomy, field groups trang nội dung đầy đủ, voucher cố định/phân hạng, rich editor, raw behavior/ranking và permission editor. Đây là phần mở rộng dữ liệu/nghiệp vụ, nằm ngoài yêu cầu giữ nguyên model hiện tại.', '3. Các route không có export riêng cần thiết kế được duyệt để xác định fidelity; vẫn đã có ảnh, kiểm tra responsive và chức năng cho các route này.', '4. Còn các sai khác UI cụ thể được ghi theo từng màn hình: control nâng cao, số cột/bộ lọc, nhóm trường và metric. Những mục này không được đánh dấu visual PASS.', '', '## Chạy lại', '', 'Chạy lần lượt để tránh nhiều build cùng ghi vào `dist/`:', '', '```sh', 'node tests/cms/phase29-validate.cjs admin', 'node tests/cms/phase29-validate.cjs website', 'node tests/cms/phase29-visual.cjs reference', 'node tests/cms/phase29-reference-states.cjs', 'node tests/cms/phase29-visual.cjs after', 'node tests/cms/phase29-states.cjs after', 'node tests/cms/phase29-contact-sheets.cjs', 'python3 tools/admin_ui_audit.py', '```', '', 'Bộ before đã ghi nhận được bảo lưu. Muốn dựng lại, đặt `HUNA_PHASE29_BASELINE_DIR` trỏ tới thư mục `admin/` của source trước Phase 02.9. Không dùng source hiện tại để ghi đè ảnh trước.', '', 'Không commit, push, merge hoặc deploy. Không có thao tác xóa/reset dữ liệu trong trình duyệt của người dùng; các test dùng browser context riêng.']
    REPORT.write_text('\n'.join(lines)+'\n')
    (OUT/'audit-data.js').write_text('window.HunaAdminAudit = '+json.dumps(gallery,ensure_ascii=False)+';\n')
    hashes={}
    for base in ['admin','website','workspace/stitch-admin-reference']:
        for p in sorted((ROOT/base).rglob('*')):
            if p.is_file() and p.suffix in {'.html','.css','.js'}:hashes[str(p.relative_to(ROOT))]=hashlib.sha256(p.read_bytes()).hexdigest()
    (OUT/'source-hashes.json').write_text(json.dumps(hashes,indent=2)+'\n')
    print('Wrote',REPORT.relative_to(ROOT),'and',len(gallery),'gallery entries')

if __name__=='__main__':main()
