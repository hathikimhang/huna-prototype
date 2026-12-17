# HUNA — Tài liệu bàn giao cho Antigravity

Ngày tổng hợp: 16/12/2026 (Asia/Ho_Chi_Minh).

## 1. Mục đích và cách đọc

Tổng hợp các hạng mục người dùng đã yêu cầu trong hội thoại, kết quả từng được báo cáo và những điểm cần tiếp tục triển khai. Đây là tài liệu bàn giao, không phải biên bản xác nhận toàn bộ chức năng đã hoàn thành.

**Source đang mở có khác biệt so với kết quả từng được báo trong hội thoại.** Luôn kiểm tra file thực tế trước khi sửa. Không lấy một báo cáo PASS cũ làm bằng chứng cho trạng thái hiện tại.

Quy ước:

- **YÊU CẦU:** nghiệp vụ/thiết kế người dùng đã giao.
- **ĐÃ BÁO CÁO:** kết quả trong hội thoại; cần đối chiếu source nếu tiếp tục triển khai.
- **CẦN XÁC MINH:** chưa đủ bằng chứng hoàn thành hoặc source hiện tại khác báo cáo.

## 2. Repository và nguyên tắc làm việc

- Repository hiện tại: `/Users/hathikimhang/Documents/GitHub/huna-prototype`.
- Dự án website tĩnh HTML/CSS/JavaScript, không phải ứng dụng React/Vue.
- Không tạo project/repository mới.
- Git do người dùng quản lý: không commit, push, pull, checkout/chuyển branch, merge, reset, stash hoặc rebase.
- Không ghi đè thay đổi sẵn có của người dùng.
- Không sửa hình sản phẩm, giá, logo, favicon, banner hoặc nội dung ngoài phạm vi task được giao.
- Không tạo dữ liệu giả, link giả, placeholder để che lỗi.
- Không đưa fixture kiểm thử vào production.
- Không suy diễn thanh toán hoặc AI đã tích hợp Backend chỉ vì UI có nút.
- Báo cáo bằng tiếng Việt; phân biệt PASS / FAIL / BLOCKED / NOT RUN.

## 3. Cách chạy và các điểm vào source

Theo `package.json` hiện tại:

```sh
npm start
npm run build
npm test
npm run test:visual
```

- `npm start`: `python3 tools/serve.py`, mặc định `http://127.0.0.1:4173/`.
- Có thể chọn port: `python3 tools/serve.py --port 4199`.
- `npm run build`: `python3 tools/build.py`, tạo `dist/`.
- Server phục vụ root repo; kiểm tra build qua HTTP tại `/dist/`, không mở bằng `file://`.
- Không giả định có `npm run dev`.
- Số màn hình trong các build đã báo: **75**. Đây không đồng nghĩa chỉ có 75 file HTML trong mọi thư mục.
- Kiểm tra `package.json` trước khi chạy lại vì source có thể thay đổi.

Các file/thư mục nên đọc:

| Vị trí | Vai trò |
|---|---|
| `pages/01-home-brand/` | Home, giới thiệu và các trạng thái liên quan |
| `pages/02-product-catalog/` | Trang phục, Trang sức, danh mục, bộ sưu tập, tìm kiếm, Product Detail |
| `pages/03-virtual-tryon/` | Giao diện thử ảo và hướng dẫn |
| `pages/04-shopping-checkout/` | Wishlist, Cart, Mini Cart, Checkout, đơn hàng |
| `pages/05-authentication/` | Xác thực Storefront |
| `pages/06-my-account/` | Tài khoản |
| `pages/07-blog-support/` | Blog, liên hệ, chính sách |
| `pages/08-system-states/` | Trạng thái hệ thống |
| `assets/js/prototype-engine.js` | Catalog, state dùng chung, cart, wishlist |
| `assets/js/interactions.js` | Liên kết tương tác với state và render nhiều màn hình |
| `assets/js/shop-navigation.js` | Điều hướng/listing; cần đọc để xác định luồng thực tế |
| `assets/js/completion.js` | Bổ sung/chuẩn hóa UI; từng liên quan Collection Card |
| `assets/js/hero-slider.js` | Slider Hero |
| `assets/js/ui-feedback.js` | Header, hamburger và UI dùng chung |
| `assets/css/components/ui-feedback.css` | Style Header và component dùng chung |
| `assets/js/pages/` | Script riêng từng trang, có thể render lại DOM |
| `assets/js/router.js` | Mapping route |
| `tools/build.py` | Build production |

## 4. Product Card và Product Detail

**YÊU CẦU cuối cùng** (thay thế yêu cầu cũ đặt Detail lên trên):

- Với sản phẩm hỗ trợ Try-On: nút Try-On ở trên, Xem chi tiết ở dưới.
- Không hỗ trợ/chưa rõ metadata: chỉ Xem chi tiết, không nút disabled hoặc khoảng trống giữ chỗ.
- Nhãn Try-On đúng loại: “Thử trang phục ảo” / “Thử trang sức ảo”, giữ Sparkles.
- Hai nút pill `border-radius:9999px`, `width:100%`, `height:52px`, `min-height:52px`, `box-sizing:border-box`, `padding:0 16px`, flex căn giữa; gap 12px.
- Try-On nền hồng Huna/chữ trắng; Detail nền sáng/viền hồng/chữ tối.
- Áp dụng Home, Trang phục/Trang sức và danh mục, bộ sưu tập, related products, search khi dùng Product Card.
- **Ngoại lệ mới nhất: Wishlist là list row, không dùng bộ hai nút này.**
- Detail luôn có ID/slug riêng và hiển thị đúng dữ liệu; không dẫn nhiều sản phẩm về dữ liệu blazer mẫu.
- Reuse Product Detail template; URL trực tiếp phải hoạt động trên website tĩnh/Cloudflare Pages.
- Không bịa mô tả/thông số còn thiếu.
- Try-On dựa trên metadata xác nhận, không suy từ ảnh/tên danh mục; giữ đúng product ID và loại thử.
- Wishlist/Cart/Try-On click không được vô tình kích hoạt Detail.

**ĐÃ BÁO CÁO:** các Product Card Trang phục/Trang sức giữ Detail 52px, Try-On theo điều kiện; từng đo trình duyệt. Có yêu cầu kiểm tra 3 ID Trang phục + 3 ID Trang sức, sau filter/search/pagination và 1440/768/390px.

**CẦN XÁC MINH:** lần đọc source khi tạo tài liệu chưa thấy `renderCardActions`/`.huna-card-actions` trong `interactions.js`, khác source mô tả ở các lượt trước. Truy tìm renderer thực tế và các script ghi đè trước khi triển khai tiếp.

## 5. Wishlist — regression cần đặc biệt bảo vệ

**YÊU CẦU:** giữ list row gốc: X xóa → ảnh → danh mục/tên/giá/giá cũ/badge nếu có/tồn kho → CTA bên phải Desktop; phân cách mảnh.

- Còn hàng, không cần biến thể: “THÊM VÀO GIỎ HÀNG”.
- Cần size/màu/biến thể: “CHỌN TÙY CHỌN”, mở đúng sản phẩm.
- Hết hàng: “HẾT HÀNG”, disabled.
- Không thêm Try-On/Detail vào hàng Wishlist; giữ link ảnh/tên nếu có.
- Không áp dụng flex/grid của Product Card lên Wishlist, Cart, Mini Cart, Checkout.
- Sửa tại logic/selector, không dùng `display:none` để che nút JS thêm sai.

**ĐÃ BÁO CÁO:** nguyên nhân trước đây là `renderWishlist()` gọi `renderCardActions(row,p)`, đưa `.huna-product-card` và action container vào hàng. Đã báo sửa trong `interactions.js`, tái dùng template CTA và loại trừ Wishlist khỏi xử lý Product Card.

Đã báo browser PASS ở 1440/768/390px, thêm giỏ, đóng Mini Cart, xóa, reload, empty, hết hàng (fixture localStorage tạm); build 75 màn hình. Bằng chứng này thuộc lượt sửa trước, cần kiểm tra lại trên source hiện tại.

## 6. Pagination và Collection CTA

**YÊU CẦU Pagination:** tất cả listing Trang phục/Trang sức/danh mục dùng chung cơ chế phải phân trang dữ liệu thật; số trang tính sau filter/search; Previous/Next disabled ở biên; reset trang khi đổi filter/search/category; giữ filter/sort khi đổi trang. Không trùng/bỏ sót sản phẩm, không chỉ đổi số active.

Kiểm tra empty, một trang, nhiều trang, trang cuối thiếu số lượng, DOM render lại; 1→2→1, Previous/Next, filter/sort tại 1440/768/390px. **CẦN XÁC MINH:** hội thoại chưa có báo cáo đầy đủ hoàn thành Pagination.

**YÊU CẦU Collection:** mọi card có “Khám phá ngay”, nút hồng pill đồng nhất, mở đúng collection bằng ID/slug/URL thật. Nếu thiếu URL/trang chi tiết thì báo rõ, không gán một collection mẫu.

Lỗi bố cục đã báo: wrapper bị `position:relative` ghi đè, nội dung xuống ngoài ảnh và `overflow:hidden` cắt CTA.

**ĐÃ BÁO CÁO:** sửa `completion.js`, gom title + CTA vào một wrapper dưới trái, flex column, gap 12px, padding an toàn Desktop tối thiểu 24px; không định vị riêng title và CTA. Đã báo đạt 4 card Home + 8 card collection list ở 1440/768/390px, gồm Atelier, Ngọc Trai & Lụa, Di Sản Vàng 18K, Tối Giản Unisex, Dạ Tiệc Champagne; build 75. Lượt đó **chưa test click lại**, chỉ giữ URL. Cần click ít nhất 3 collection khác nhau để xác nhận dữ liệu đích.

## 7. Hero Home và Sticky Header

**YÊU CẦU Hero mới nhất:** bỏ hai nút Previous/Next; tự trượt ảnh phải sang trái; interval cuối cùng người dùng chọn là **2500ms** (đã từng lần lượt yêu cầu 3000, 1500 rồi 2500).

- Loop cuối về đầu, giữ ảnh/nội dung/CTA/kích thước.
- Hover Desktop tạm dừng; rời chuột chạy lại.
- Tab ẩn tạm dừng, tôn trọng reduced motion, tránh trùng timer/listener.
- Nếu còn dots, thao tác phải đúng và reset chu kỳ.
- Không ảnh hưởng slider sản phẩm/bộ sưu tập.

**CẦN XÁC MINH/CHÊNH LỆCH:** `assets/js/hero-slider.js` hiện đọc được `setInterval(advance,3000)`, chưa khớp 2500ms. Cần xác minh autoplay thực tế, không chỉ đọc hằng số.

**YÊU CẦU Sticky:** toàn bộ Storefront chỉ một Header chính cố định `top:0`, announcement không cần sticky; nền rõ, z-index đủ, không nhảy layout; dropdown/hamburger/search hoạt động; anchor không bị che.

**YÊU CẦU Header/logo mới nhất:** đúng asset `assets/images/brand/huna-logo-pink.png`, không sửa file ảnh hoặc dùng scale. Giữ thứ tự Logo → Menu → Language → Search → Account → Wishlist → Cart; không đổi nội dung/menu font.

**ĐÃ BÁO CÁO ở lượt trước:** sửa `ui-feedback.css` và `ui-feedback.js`, kết quả đo:

| Viewport | Header/logo bình thường | Sticky Header/logo |
|---|---|---|
| 1440/1280 | 96px / 68px | 80px / 58px |
| 768 | 76px / 52px | 76px / 52px |
| 390/375 | 76px / 48px | 76px / 48px |

Đã báo giảm gap tại 1280px để hết overflow, kiểm tra hamburger và Language Switcher, build 75.

**CẦN XÁC MINH/CHÊNH LỆCH:** lúc tạo tài liệu chưa thấy biến `--header-height`/`--logo-height` và class sticky `huna-header-fixed` mô tả ở lượt đó trong các file tương ứng. Không coi kích thước bảng trên là số đo của source hiện tại.

## 8. Checkout — Phương thức thanh toán

**YÊU CẦU:** `pages/04-shopping-checkout/checkout.html` dùng logo MoMo/VNPay đúng thương hiệu, asset nội bộ; COD dùng Banknote/Cash. Người dùng từng cung cấp `MoMo.svg`, `vnpay.svg`, `dollar.png` trong Downloads; kiểm tra file tồn tại trước khi dùng.

Bố cục mỗi hàng ba vùng: icon cố định 28–36px → cùng một text container chứa title và description ngay dưới (gap 6–8px) → radio bên phải. Cả icon/radio căn giữa theo toàn hàng, không margin-left cố định, logo giữ tỷ lệ và màu.

Giữ chọn cả hàng/radio, selected/unselected, checkout/tổng tiền/phí ship/đặt hàng và trạng thái tích hợp Backend. Kiểm tra local + dist, nested paths, Desktop/Tablet/Mobile. **CẦN XÁC MINH:** chưa có biên bản hoàn thành riêng cho yêu cầu này trong nội dung tổng hợp.

## 9. Audit hình ảnh toàn website

**YÊU CẦU:** rà soát khoảng 75 màn hình, cả img/srcset/data-src/lazy load/CSS backgrounds/ảnh render động trong slider, tab, pagination, modal.

Kiểm tra HTTP 403/404, path/case, file tồn tại, kích thước/ẩn CSS, build copy; xác nhận `complete`/`naturalWidth` khi phù hợp. Ưu tiên đúng ảnh gốc nội bộ; không thay ảnh khác hoặc placeholder. Khôi phục từ dist chỉ khi xác định đúng asset. Thiếu ảnh gốc phải liệt kê.

Báo cáo yêu cầu tại `docs/testing/IMAGE-ASSETS-AUDIT.md` gồm số trang/ảnh, URL và nguyên nhân lỗi, sửa đổi, phục hồi, thiếu/blocked, local/build/Cloudflare; không báo Cloudflare PASS nếu chưa truy cập được.

**CẦN XÁC MINH:** chưa thấy file báo cáo đúng đường dẫn này lúc tổng hợp. Các tài liệu audit ảnh khác có sẵn bên dưới có thể cung cấp đầu mối, không mặc định thay thế yêu cầu này.

## 10. VI/EN và các yêu cầu nằm trong attachment

Có hai lần người dùng gửi yêu cầu “TRIỂN KHAI ĐA NGÔN NGỮ VI/EN (GIAI ĐOẠN 1)” bằng file `Pasted text.txt`. Nội dung đầy đủ không được trích trong tài liệu này; cần đọc file gốc nếu còn truy cập được:

- `/Users/hathikimhang/.codex/attachments/b05e4673-05e5-444c-ab2a-4f0f3a433ca2/Pasted text.txt`
- `/Users/hathikimhang/.codex/attachments/01e19314-2cd8-4acd-9d87-9a0871e8733c/Pasted text.txt`

**CẦN XÁC MINH:** source hiện tại không có `assets/js/i18n/`, dù các lượt trước từng nhắc thư mục này. Không tự dựng lại yêu cầu chi tiết từ tên attachment.

Tương tự có attachment CMS-01 Authentication tại `/Users/hathikimhang/.codex/attachments/24e502b8-8299-46a4-b4d0-5c7cf6740712/Pasted text.txt`; cần đọc trước khi tiếp tục module đó.

## 11. CMS/Admin Phase 01 và Stitch (yêu cầu lịch sử)

Các yêu cầu sau đã được giao trước đây; **chưa xác nhận đã triển khai trong source hiện tại**. Không đưa vào task Storefront nếu người dùng chưa yêu cầu tiếp tục CMS.

- Audit source/framework/routing/components/design system và toàn bộ export Stitch; làm UI + frontend logic, mock Admin riêng, service adapter; không Backend API mới/schema/migration/AI algorithm/WordPress/WooCommerce/ACF plugin thực.
- Phạm vi: Dashboard, Products, CPT, Taxonomy/Terms, Product Category, Audience, Collection, Attributes/Variations, Field Groups, Try-On Configuration/Assets, Orders, Inventory, Customers, Content, Try-On Analytics.
- CRUD/search/filter/pagination/validation/conditional logic; phân biệt thử trang phục/trang sức; Upload Image và Live Camera bật/tắt độc lập.
- Báo cáo `docs/cms/phase-01-ui-report.md`, audit màn hình thiếu, route/file/test thực tế, BA review và tích hợp Backend tiếp theo.
- Branch `feature/cms-data-structure` là bối cảnh người dùng từng nêu; không tự chuyển branch.

Chuẩn hóa `stitch-admin-reference/`: đọc nội dung HTML để phân loại, tên English/lowercase/kebab-case, module đánh số. Chỉ tạo module có màn hình, không xóa asset gốc, không overwrite tên trùng, cập nhật relative paths, giữ UI/HTML/CSS/JS ngoài path cần thiết; đếm file trước/sau và README mapping cũ→mới.

Danh mục chuẩn: 01-authentication, 02-dashboard, 03-products, 04-collections, 05-orders, 06-customers, 07-promotions, 08-virtual-try-on, 09-personalization, 10-posts, 11-pages, 12-media, 13-appearance, 14-contacts, 15-reports, 16-users-roles, 17-settings, 18-data-structure.

Mapping bắt buộc: login.html, dashboard.html, product-list.html, order-list.html, try-on-overview.html trong module tương ứng; bỏ tên chung `code.html`. Tên màn hình bổ sung: module-list/create/edit/detail/settings/overview.html.

Appearance theo WordPress Classic Menus: https://wordpress.org/documentation/article/appearance-menus-screen/

- Sidebar: Menus, Site Identity, Admin Branding, Banner, Customize; bỏ Header/Footer manager riêng.
- Edit Menus: selector/create, cột trái accordion Pages/Posts/Post Categories/Products/Product Categories/Collections/Custom Links (recent/all/search/select all/add), cột phải tên menu và cấu trúc kéo thả reorder/nesting, expand chỉnh label/URL/title/new tab/CSS/move/remove/cancel, bulk selection, auto-add pages, location checkboxes, save/delete.
- Manage Locations: Header Primary/Mobile, Footer Khám phá HUNA/Hỗ trợ khách hàng/Chính sách; dropdown menu, edit/create links, save, một menu dùng nhiều location.
- Site Identity: tên/tagline, Header/Footer/Mobile logo, favicon; media select/upload/replace/remove/preview/save.
- Admin Branding: login/sidebar expanded/sidebar collapsed logo, admin favicon, dùng chung website identity.
- Quicksand, primary #C68E9B, dark #965E6E, secondary #E8D1D5, background #FAF6F2, text #382C32; giữ Global Layout và logo.

## 12. Tài liệu sẵn có nên tham khảo

- `docs/SCREEN_INVENTORY.md`, `docs/ROUTE_MAPPING.md`, `docs/MISSING_SCREENS.md`.
- `docs/SOURCE_AUDIT.md`, `docs/INTERACTION_AUDIT.md`, `docs/CODING_CONVENTIONS.md`.
- `docs/TEST_REPORT.md`, `docs/USER_FLOW_TEST_REPORT.md`.
- `docs/IMAGE_ASSETS.md`, `docs/MISSING_IMAGES.md`, `docs/IMAGE_ASSET_TEST_REPORT.md`.
- `docs/CHANGED_FILES.md`, `docs/09.00_huna_design_system.md`.

Các tài liệu trên có thể phản ánh snapshot cũ; đối chiếu ngày/nội dung với source.

## 13. Thứ tự tiếp nhận đề xuất

1. Đọc tài liệu này và yêu cầu mới nhất của người dùng; kiểm tra `git status`, branch và file thực tế bằng thao tác chỉ đọc.
2. Làm rõ chênh lệch snapshot: Header/logo, Wishlist/Product Card, Hero 2500ms, i18n và CMS; không tự rollback hoặc khôi phục toàn bộ file.
3. Với task được giao, tìm cả shared script và page script render lại DOM; tránh selector rộng làm hỏng Wishlist/Cart/Checkout.
4. Kiểm tra source và build bằng HTTP, Desktop 1440/1280, Tablet 768, Mobile 390/375 khi liên quan Header; các task khác dùng viewport được yêu cầu.
5. Chạy `npm run build`, kiểm tra production preview, ghi kết quả có bằng chứng và phần chưa test. Không suy diễn Cloudflare online từ local dist.
6. Cập nhật tài liệu bàn giao sau mỗi hạng mục để phân biệt yêu cầu, implementation hiện có và kiểm thử mới.

## 14. Phạm vi lượt tạo tài liệu này

Chỉ tạo file Markdown này; không sửa UI/JS/CSS hoặc dữ liệu. Đã đọc cấu trúc, package scripts và một số điểm vào source để ghi nhận chênh lệch. Không chạy lại browser test hoặc production build trong lượt bàn giao; kết quả build/test nêu trên là lịch sử được đánh dấu rõ.
