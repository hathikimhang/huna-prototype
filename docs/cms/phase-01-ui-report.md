# HUNA — Phase 01 Admin UI

Ngày kiểm tra: 14/12/2026 (Asia/Ho_Chi_Minh).
Branch tại thời điểm bắt đầu: `feature/cms-data-structure`. Working tree ban đầu sạch. Không tạo/chuyển branch, commit, push, pull, merge, reset, stash hay rebase.

## Kết quả triển khai và cách mở

Admin chạy cùng ứng dụng static hiện tại tại `pages/09-admin/index.html#/login`.

```sh
python3 tools/serve.py --port 4175
```

Mở `http://127.0.0.1:4175/pages/09-admin/index.html#/login`.
Tài khoản **demo**: `admin@huna.example` / `HunaDemo@2026`. Đây là phiên UI giả lập, không có xác thực hoặc phân quyền bảo mật thật. Mật khẩu không lưu trong localStorage/sessionStorage. Phiên demo kết thúc theo tab; checkbox ghi nhớ dài hạn của Stitch được thay bằng thông tin phiên tab.

Đã triển khai 23 màn hình/route gốc, 16 route tạo mới, 17 route chi tiết và 17 route chỉnh sửa theo schema. Đơn hàng không tạo/xóa tại Admin; tồn kho không xóa. Dialog xác nhận xóa/khôi phục dữ liệu, thông báo, chi tiết phiên Try-On; dropdown tài khoản, sidebar desktop/mobile, trạng thái Loading/Empty/Error/Success đều có tương tác.

## Audit repository

- Source thực tế là HTML/CSS/JavaScript static, Python static server và Python build copy assets; không có React/Vue/Next, bundler ứng dụng, API backend hoặc schema/migration database trong repository được cung cấp. Điều này khác mô tả bối cảnh có Backend; không suy đoán endpoint hoặc tự bổ sung Backend.
- Storefront dùng Tailwind runtime đã vendor, Be Vietnam Pro, Material Symbols, các trang HTML riêng và `routes.json`; engine dữ liệu dùng `HunaProto` và `huna_proto_state_v1`.
- Quy ước tham khảo: `docs/CODING_CONVENTIONS.md`, cấu trúc `pages/`, `assets/js/`, `assets/css/`, `data/`, `tools/build.py`, `tests/`.
- Giữ framework hiện tại. Admin dùng JS chia theo trách nhiệm, shared layout/components và hash routing trên một HTML entry để deep link chạy được trên static hosting và dưới subdirectory.
- Route Admin đăng ký riêng trong `routes.json.admin`, giữ nguyên toàn bộ `screens` và `aliases` Storefront. Không thêm script/CSS Admin vào trang khách hàng.
- `tools/build.py` hiện có tự đưa `pages/09-admin/`, CSS/JS/font Admin vào `dist/`; không cần sửa pipeline. Reference, docs, test và artifact không bị đưa vào bundle.

## Tài nguyên Stitch ban đầu

`stitch-admin-reference/` chưa tồn tại khi bắt đầu. Đã sao chép nguyên 5 file người dùng cung cấp từ Downloads vào thư mục này. Không sửa/xóa file nguồn tại Downloads hay bản sao reference. Hash SHA-256 và danh sách tài nguyên: `stitch-inventory.json`; kết quả xác minh hash: `../../artifacts/cms-phase-01/admin-static-check.json`.

| Bản export gốc | Màn hình | Route triển khai |
| --- | --- | --- |
| `dashboard_huna_admin/code.html` | Dashboard | `#/dashboard` |
| `ng_nh_p_qu_n_tr_huna_admin/code.html` | Đăng nhập quản trị | `#/login` |
| `danh_s_ch_s_n_ph_m_huna_admin/code.html` | Danh sách sản phẩm | `#/products` |
| `danh_s_ch_n_h_ng_huna_admin/code.html` | Danh sách đơn hàng | `#/orders` |
| `t_ng_quan_ai_virtual_try_on_huna_admin/code.html` | Tổng quan AI Virtual Try-On | `#/tryon` |

Đã đọc cả 5 HTML, Tailwind config, inline styles/scripts, link, img và các trạng thái ẩn. Không có file ảnh, screenshot, SVG hay tài nguyên nhị phân cục bộ khác trong bộ export người dùng cung cấp. Có 7 URL ảnh duy nhất, Google Fonts, Material Symbols và Tailwind CDN. Kiểm tra thực tế cả 7 URL ảnh trả `text/html`, không phải ảnh; chi tiết từng URL tại `design-assets.json`.

Màu tham chiếu: primary `#C68E9B`, primary-dark `#965E6E`, background `#FAF6F2`, surface `#FFFFFF`, text `#382C32`, border `#E8E0E3`. Giữ sidebar 260px, header 64px, grid KPI, card/table, màu trạng thái, typography Quicksand/Source Code Pro, spacing và cấu trúc của Stitch. Dùng font có giấy phép OFL lưu cục bộ, Material Symbols có sẵn. Avatar và ảnh sản phẩm dùng placeholder rõ ràng khi ảnh gốc không khả dụng; không thay bằng ảnh sản phẩm khác. Nền login giữ bố cục/overlay, chưa có ảnh hero gốc hoạt động.

Dashboard, Try-On và login được trích thành các template nội dung, loại bỏ script cũ và liên kết chết. Layout/components/controllers dùng chung do source hiện tại quản lý. Không dùng iframe hoặc nạp nguyên trang export như một ứng dụng riêng.

### Khoảng trống phát hiện

- Các link điều hướng Stitch trỏ tên export cũ hoặc `#`; chưa có route cho create/edit/detail.
- Script export chủ yếu mở sidebar/dropdown và hiện feedback đăng nhập; không xác thực, CRUD, tìm kiếm, lọc, phân trang hay lưu cấu hình thực sự.
- Chưa có form sản phẩm/biến thể, taxonomy/terms, CPT, Field Group, cấu hình Try-On, inventory và customer/content management.
- Chưa có validation, conditional fields, xác nhận xóa, ràng buộc tham chiếu, xử lý lưu lỗi, Empty/Error/Loading, phục hồi dữ liệu lỗi hoặc adapter.
- Các KPI/biểu đồ, bảng và tên khách hàng trong export là số viết cứng, chưa liên kết cùng nguồn dữ liệu.
- Sidebar export còn nhắc WordPress/WooCommerce. Triển khai hiện tại là CMS tự code; không cài WordPress, WooCommerce hoặc ACF plugin.
- Navigation gốc còn placeholder cho đánh giá, cá nhân hóa, thư viện media tổng quát, giao diện Website, liên hệ, người dùng/phân quyền và cài đặt hệ thống. Không có thiết kế màn hình tương ứng. Chưa đưa các link chết này vào menu Admin; các mục ngoài phạm vi nghiệp vụ trọng tâm cần BA chốt trước khi bổ sung. Khuyến mãi được bổ sung vì là quick action trên Dashboard.

## Các màn hình bổ sung và routes

Mọi hash dưới đây theo sau `pages/09-admin/index.html`.

| Route gốc | Màn hình | Create / Edit / Delete |
| --- | --- | --- |
| `#/forgot-password` | Hướng dẫn khôi phục truy cập demo | Không gửi email |
| `#/cpt` | Loại nội dung tự định nghĩa | Có |
| `#/taxonomies` | Taxonomy | Có |
| `#/terms` | Terms và term cha | Có |
| `#/categories` | Danh mục sản phẩm | Có |
| `#/audiences` | Đối tượng sản phẩm | Có |
| `#/collections` | Bộ sưu tập, ngày áp dụng | Có |
| `#/attributes` | Thuộc tính, giá trị và cờ dùng cho biến thể | Có |
| `#/variations` | Biến thể sản phẩm, tối đa hai thuộc tính | Có |
| `#/field-groups` | Nhóm trường tùy chỉnh theo CPT | Có |
| `#/fields` | Định nghĩa trường và điều kiện hiển thị | Có |
| `#/tryon-config` | Cấu hình riêng Trang phục/Trang sức | Lưu cấu hình |
| `#/tryon-assets` | Tài nguyên AI, loại tài nguyên, điểm neo | Có |
| `#/inventory` | Kho, hiện có, giữ chỗ, lý do điều chỉnh | Tạo/sửa, không xóa |
| `#/customers` | Khách thành viên/VIP/guest | Có |
| `#/content` | Nội dung theo CPT, draft/published/archive | Có |
| `#/promotions` | Mã giảm giá | Có |
| `#/analytics` | Try-On Analytics theo ngày/nhóm/phương thức | Lọc, xuất CSV |

Năm route từ Stitch đã triển khai: `#/login`, `#/dashboard`, `#/products`, `#/orders`, `#/tryon`.

Các entity có danh sách: `products`, `cpt`, `taxonomies`, `terms`, `categories`, `audiences`, `collections`, `attributes`, `variations`, `field-groups`, `fields`, `tryon-assets`, `orders`, `inventory`, `customers`, `content`, `promotions`.

Route động dùng cùng quy ước:

- `#/<entity>/new`: tạo mới, trừ `orders`.
- `#/<entity>/<id>`: chi tiết.
- `#/<entity>/<id>/edit`: chỉnh sửa.
- Route không tồn tại hiển thị 404 trong layout. ID không tồn tại có trạng thái lỗi và nút quay lại/retry. Route được bảo vệ bằng phiên demo và giữ nguyên các URL Storefront.

## Logic frontend đã triển khai

- Mock tập trung: `assets/js/admin/mock-data.js`. Admin không đọc/ghi dữ liệu `HunaProto`. Storage riêng `huna_admin_phase01_v1`, phiên riêng `huna_admin_demo_session_v1`.
- `schema.js`: field contracts, columns, options, relationships, route/menu metadata và conditional fields. `components.js`: layout, header/sidebar, controls, table cell, form field, badge/state. `app.js`: routing và controller nghiệp vụ.
- `service.js`: Promise adapter với `snapshot()`, `save(entity,row)`, `remove(entity,ids)`, `saveConfig(config)`, `reset()`. Có độ trễ mô phỏng, lỗi đọc/ghi/storage, chế độ lỗi tải, validate trước khi lưu, đồng bộ tab qua storage event. API thật chỉ cần thay adapter, giữ schema/view contract.
- Mỗi danh sách: tìm kiếm tên/mã/quan hệ, lọc tab trạng thái nếu có, sort theo cột, chọn trang hiện tại/chọn từng dòng, xóa nhiều mục được phép, pagination 6/12/24, xuất CSV theo tập kết quả đã lọc. CSV escape nội dung bắt đầu bằng ký tự công thức.
- Validation required/email/URL/pattern/range; SKU, slug và mã giảm giá duy nhất trong entity. Không xóa bản ghi đang được tham chiếu. Chặn parent tự tham chiếu/vòng lặp, term cha sai taxonomy hoặc taxonomy không phân cấp, ngày kết thúc trước ngày bắt đầu.
- Biến thể: liên kết sản phẩm/thuộc tính, giá trị thuộc danh sách, không trùng tổ hợp, thuộc tính bổ sung khác thuộc tính chính. Không tắt thuộc tính hoặc bỏ giá trị đang được dùng.
- Tồn kho: giữ chỗ không vượt hiện có, biến thể thuộc đúng sản phẩm, bắt buộc lý do. Điều chỉnh kho đồng bộ số hiện có của biến thể/sản phẩm trong Admin. Nếu đã quản lý qua kho/biến thể thì không sửa số tồn tổng độc lập trong form sản phẩm/biến thể.
- Field Groups là mô hình tự code: text/number/select/image URL/boolean, required, điều kiện `kind`, `upload`, `camera`. Nhóm áp dụng CPT slug `product` được render thực tế trong form/chi tiết sản phẩm; các CPT khác được áp dụng động khi chọn loại nội dung trên form Content. Khi đổi CPT/điều kiện, các trường không áp dụng được ẩn và không lưu giá trị đang ẩn. Điều kiện nhiều nhóm AND/OR chưa mở rộng; cần BA review.
- Try-On: cấu hình Trang phục và Trang sức độc lập; Upload Image và Live Camera bật/tắt riêng. Khi tắt nhóm, controls phụ disable và giữ cấu hình. Nhóm đang bật phải có ít nhất một phương thức. Giới hạn ảnh 1–20 MB.
- Asset: loại tài nguyên khớp nhóm sản phẩm, Trang phục không dùng 3D Anchor, Trang sức không dùng Garment Mask, nhóm khớp sản phẩm, điểm neo trang sức có điều kiện. Ảnh cục bộ xem trước trong tab, kiểm tra MIME/dung lượng 10 MB; không tải lên server, không lưu binary. URL tài nguyên là tham chiếu mock, không chứng nhận file đã được kiểm định AI.
- Đơn hàng: Chờ xác nhận → Đang xử lý → Đang giao → Hoàn thành; chỉ hủy trước khi giao. Không tạo đơn giả vào Storefront, không thu tiền/gửi vận chuyển/hoàn tiền thật.
- Dashboard tính KPI, biểu đồ theo ngày và phương thức từ mock; ngày tham chiếu demo 14/12/2026. Analytics tính tổng/tỷ lệ/thời gian trung bình theo bộ lọc, xử lý khoảng ngày sai và kết quả rỗng. Không hiển thị doanh thu theo danh mục hoặc xếp hạng bán chạy giả khi chưa có order line data.
- Có toast thành công/lỗi, trạng thái loading thật trong adapter, Empty/Search no results, retry, khôi phục dữ liệu lỗi. Bộ chọn trạng thái trên danh sách cho phép review Loading/Empty/Error mà không phá dữ liệu.
- Nội dung người dùng được escape trước khi render; dialog dùng native `<dialog>`; label, error liên kết bằng aria, focus ring, Escape, keyboard tab navigation, mobile sidebar focus trap/inert và bảng cuộn ngang.

## Kiểm thử thực tế

Lệnh tái chạy:

```sh
python3 tools/build.py
node tests/cms/static-check.cjs
# Cần Playwright và Chrome. Phiên làm việc này cài dependency trong thư mục tạm:
HUNA_TEST_DEPS=/private/tmp/huna-cms-test-tools/node_modules node tests/cms/admin-ui.cjs
HUNA_TEST_DEPS=/private/tmp/huna-cms-test-tools/node_modules node tests/cms/integration-ui.cjs
HUNA_TEST_DEPS=/private/tmp/huna-cms-test-tools/node_modules node tests/flows.cjs
HUNA_TEST_DEPS=/private/tmp/huna-cms-test-tools/node_modules node tests/components.cjs
HUNA_TEST_DEPS=/private/tmp/huna-cms-test-tools/node_modules node tests/edge-cases.cjs
```

Không thay `package.json`, không cài dependency vào source. `HUNA_TEST_DEPS` có thể trỏ đến nơi cài các devDependencies trên máy người kiểm thử.

| Kiểm tra | Kết quả thực tế |
| --- | --- |
| Build | PASS — 75 HTML screens được build, gồm Admin entry |
| Admin static | PASS — 7 JS files parse; 18 asset references và bundle; 5 bản Stitch giữ nguyên hash; 23 base routes |
| Admin browser | PASS — 58/58 checks; toàn bộ routes, forms, CRUD, validation, trạng thái, responsive, console |
| Admin integration | PASS — 7/7 checks; CPT fields, 2-axis variations, cross-tab, storage failure, empty data, dist, screenshots |
| Admin console/assets | 0 page errors, 0 console errors, 0 HTTP asset errors trong suite Admin chính |
| Storefront flow regression | PASS — 13/13 checks (12 luồng và kiểm tra runtime errors) |
| Storefront component regression | 9/11 PASS; 2 FAIL: gallery selector và đăng ký/nút disable |
| Storefront edge regression | 7/9 PASS; 2 FAIL: logout selector/state và gallery selector |
| Storefront source integrity | PASS — 495 tracked files giống HEAD từng byte |
| Original external images | 7/7 URL trả HTML; chưa có ảnh gốc sử dụng được |
| Legacy static checker | FAIL do 909 đường dẫn URL root bị resolve như filesystem root; normalize root cho 0 missing |
| `git diff --check` | PASS |


Các artifact: `../../artifacts/cms-phase-01/`; JSON chi tiết Admin: `../../tests/cms/results.json`. Screenshot full-page của Dashboard, Products, Orders, Try-On và Config ở 1440/768/390px. Ngoài kiểm tra tràn ngang toàn bộ route gốc, còn kiểm tra form sản phẩm/field/asset/inventory/order trên cả ba viewport.

**Giới hạn test Storefront:** Bộ test cũ đang có lỗi tại gallery `.gallery-thumb`, đăng ký khi nút bị disable và logout selector/state. `tests/flows.cjs` vẫn chạy thành công toàn bộ. Không sửa các trang khách hàng để đáp ứng selector cũ. Đối chiếu bytes của 495 file tracked thuộc Storefront (`pages`, `assets`, `data`, `design-system`, `index.html`) với HEAD: không thay đổi file nào; bằng chứng `storefront-source-integrity.json`. Không khẳng định toàn bộ suite cũ đã xanh.

`node tools/check.cjs` chạy được và parse 80 scripts, nhưng báo 909 missing vì dùng `path.resolve(dirname, '/assets/...')` như đường dẫn filesystem gốc. Chuẩn hóa URL bắt đầu `/` theo repository root cho **0 tài nguyên thực sự thiếu**, xem `legacy-static-check.json` và `normalized-missing-assets.json`. Giữ nguyên checker cũ; vì vậy `npm test` tổng hợp vẫn bị chặn ở checker này. Kiểm thử Admin dùng static checker riêng và browser thực tế. Visual baseline cũ so với export lịch sử không được dùng làm bằng chứng regression; screenshot Admin là review artifacts, chưa phải pixel-diff với thiết kế nguồn vì không có ảnh reference được cung cấp.

## Nghiệp vụ và trường dữ liệu cần BA review

1. CPT: danh sách CPT chính thức, slug bất biến/reserved, fields hỗ trợ, ai được sửa cấu trúc. Hiện mặc định `product`, `post`, `page` là fixture tự code.
2. Taxonomy/terms/category/audience/collection: taxonomy nghiệp vụ chính thức, quan hệ với CPT, phân cấp, đa chọn hay đơn chọn, scope uniqueness slug. Màn Category và taxonomy term hiện là hai entity mock; chưa có quy tắc ánh xạ chính thức để hợp nhất.
3. Sản phẩm: SKU format, giá thường/khuyến mãi/thuế/tiền tệ, nhiều category/audience/collection, lifecycle publish, ảnh đại diện/gallery, rich text, trạng thái lưu trữ và quy tắc đổi nhóm khi đã có asset.
4. Biến thể: số trục thuộc tính tối đa (UI hiện tối đa hai), cách tạo tổ hợp hàng loạt, ảnh/giá theo biến thể, SKU uniqueness xuyên sản phẩm/biến thể hay riêng entity. Hiện uniqueness SKU theo entity.
5. Kho: tính hiện có/available/reserved, multiwarehouse, reservation expiry, hàng lỗi/trả, ledger/audit trail. Hiện đồng bộ totals cơ bản trong mock, chưa có lịch sử giao dịch kho. Không thể thay thế reservation nguyên tử trên backend.
6. Field Groups: AND/OR/nhiều location rules, repeater/relationship/media array, options và slug field, version/migration định nghĩa, cách giữ hay bỏ giá trị khi đổi điều kiện/CPT. UI hiện hỗ trợ một điều kiện trên mỗi field.
7. Try-On: nhóm trang phục/loại trang sức, điểm neo chuẩn, yêu cầu định dạng ảnh/3D, quy trình approval tài nguyên, kích thước thực tế, mode camera tương thích và nhóm nào cho phép mode nào. Công tắc chỉ là cấu hình demo.
8. Đơn hàng: transition chính thức, hủy/đổi/trả/hoàn tiền, guest identification, payment reconciliation, cấu trúc order lines/shipping/tax/coupon. Tổng tiền và trạng thái thanh toán đang là dữ liệu UI, chưa reconcile giao dịch.
9. Khách hàng: trạng thái, consent, guest merge, retention/xóa dữ liệu, masking và quyền xem thông tin. Fixture dùng domain `.example`.
10. Content: preview thực tế, lịch xuất bản, revision, media và sanitizer backend. Nút lưu Published hiện chỉ thay trạng thái Admin mẫu.
11. Analytics: ngày reference, timezone, định nghĩa conversion, doanh thu attributed Try-On, mẫu số success rate, loại trừ retry/test traffic và retention phiên ẩn danh.
12. Menu ngoài trọng tâm chưa có thiết kế màn hình: reviews, personalization, media chung, appearance, contacts, RBAC, system settings. Cần xác nhận phạm vi UI tiếp theo thay vì đưa link placeholder vào trải nghiệm.

## Backend cần tích hợp ở giai đoạn sau

- Authentication/session/authorization/RBAC thật cho mọi endpoint; phiên demo hiện không phải biện pháp bảo mật.
- API CRUD/filter/sort/pagination và chuẩn lỗi validation; IDs/version/concurrency; audit log và quyền thay đổi cấu trúc.
- Hợp đồng dữ liệu CPT/taxonomy/category/field groups, serialization custom values; constraints và referential integrity do Backend đảm bảo.
- API sản phẩm/biến thể/kho, transactions reservation và cập nhật totals, order lines, tính giá/thuế và payment/shipping integrations.
- Media storage/upload URL, quét file và kiểm định asset, endpoint nhận cấu hình Try-On, version/approval. Không thay thuật toán AI trong phase này.
- Metrics/analytics API, range aggregation và privacy consent; backend phục vụ order-line revenue attribution.
- Quy trình publish Admin → Storefront, cache invalidation và preview. Phase này cố ý chưa nối dữ liệu Admin sang Website khách hàng.
- Không thêm API/backend, không đổi database schema, không migration, không sửa AI trong phase này.

## Danh sách file thay đổi

- `artifacts/cms-phase-01/admin-static-check.json`
- `artifacts/cms-phase-01/dashboard-1440.png`
- `artifacts/cms-phase-01/dashboard-390.png`
- `artifacts/cms-phase-01/dashboard-768.png`
- `artifacts/cms-phase-01/legacy-static-check.json`
- `artifacts/cms-phase-01/login-1440.png`
- `artifacts/cms-phase-01/login-390.png`
- `artifacts/cms-phase-01/login-768.png`
- `artifacts/cms-phase-01/normalized-missing-assets.json`
- `artifacts/cms-phase-01/orders-1440.png`
- `artifacts/cms-phase-01/orders-390.png`
- `artifacts/cms-phase-01/orders-768.png`
- `artifacts/cms-phase-01/products-1440.png`
- `artifacts/cms-phase-01/products-390.png`
- `artifacts/cms-phase-01/products-768.png`
- `artifacts/cms-phase-01/products-export.csv`
- `artifacts/cms-phase-01/storefront-component-results.json`
- `artifacts/cms-phase-01/storefront-edge-results.json`
- `artifacts/cms-phase-01/storefront-flow-results.json`
- `artifacts/cms-phase-01/storefront-homepage.png`
- `artifacts/cms-phase-01/storefront-source-integrity.json`
- `artifacts/cms-phase-01/tryon-1440.png`
- `artifacts/cms-phase-01/tryon-390.png`
- `artifacts/cms-phase-01/tryon-768.png`
- `artifacts/cms-phase-01/tryon-config-1440.png`
- `artifacts/cms-phase-01/tryon-config-390.png`
- `artifacts/cms-phase-01/tryon-config-768.png`
- `assets/css/admin/admin.css`
- `assets/fonts/ADMIN-QUICKSAND-OFL.txt`
- `assets/fonts/ADMIN-SOURCE-CODE-PRO-OFL.txt`
- `assets/fonts/admin-quicksand-300.ttf`
- `assets/fonts/admin-quicksand-400.ttf`
- `assets/fonts/admin-quicksand-500.ttf`
- `assets/fonts/admin-quicksand-600.ttf`
- `assets/fonts/admin-quicksand-700.ttf`
- `assets/fonts/admin-source-code-pro-400.ttf`
- `assets/fonts/admin-source-code-pro-500.ttf`
- `assets/fonts/admin-source-code-pro-600.ttf`
- `assets/js/admin/app.js`
- `assets/js/admin/components.js`
- `assets/js/admin/mock-data.js`
- `assets/js/admin/schema.js`
- `assets/js/admin/service.js`
- `assets/js/admin/stitch-templates.js`
- `assets/js/admin/tokens.js`
- `docs/cms/design-assets.json`
- `docs/cms/phase-01-ui-report.md`
- `docs/cms/stitch-inventory.json`
- `pages/09-admin/index.html`
- `routes.json`
- `stitch-admin-reference/danh_s_ch_n_h_ng_huna_admin/code.html`
- `stitch-admin-reference/danh_s_ch_s_n_ph_m_huna_admin/code.html`
- `stitch-admin-reference/dashboard_huna_admin/code.html`
- `stitch-admin-reference/ng_nh_p_qu_n_tr_huna_admin/code.html`
- `stitch-admin-reference/t_ng_quan_ai_virtual_try_on_huna_admin/code.html`
- `tests/cms/admin-ui.cjs`
- `tests/cms/integration-results.json`
- `tests/cms/integration-ui.cjs`
- `tests/cms/results.json`
- `tests/cms/static-check.cjs`

Các output legacy được chạy trong phiên đã sao lưu vào artifacts; các file kết quả/screenshot tracked cũ được trả lại đúng nội dung ban đầu. `dist/` là build output đang bị gitignore. Không sửa Storefront, dependencies manifest, backend, database hoặc thuật toán AI.
