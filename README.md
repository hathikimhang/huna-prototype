# Huna — Fashion & Jewelry Interactive Prototype

Prototype static từ Google Stitch, dùng cho usability testing trước giai đoạn WordPress. Không có backend, AI thật, email/OTP thật hoặc thanh toán thật. Đã giữ 74 màn hình gốc, CSS nhúng, Tailwind config, Be Vietnam Pro và màu thiết kế.

**Giới hạn cần xử lý để xem đầy đủ hình ảnh:** 70 URL ảnh gốc Googleusercontent chuyển hướng sang trang đăng nhập Google trong môi trường kiểm tra. Logo, banner, ảnh sản phẩm và ảnh Try-On có thể không hiển thị. Không có bản ảnh gốc trong ZIP để phục hồi; không thay bằng ảnh khác. Font và Tailwind đã lưu cục bộ. Xem `data/IMAGE_MAPPING.json` và `docs/MISSING_IMAGES.md`.

## Chạy local — một server, một port (4174)

Cả **Website khách hàng** và **HUNA Admin** (kèm CMS-01 Auth API) dùng chung một server local trên cổng `4174`:

```sh
npm start
```

Hoặc chạy thủ công:

```sh
python3 tools/build.py && node tools/admin-auth-server.cjs
```

URL truy cập đồng bộ trên mọi môi trường (không hardcode `localhost`, port hay domain trong source runtime):

| Môi trường | Website khách hàng (`/`) | HUNA Admin (`/admin/`) | URL Admin cũ (tương thích ngược) |
|---|---|---|---|
| **Local** (`npm start`, port `4174`) | `http://localhost:4174/` | `http://localhost:4174/admin/` | `http://localhost:4174/pages/09-admin/index.html` |
| **Cloudflare Preview** (nhánh phát triển) | `https://<preview-subdomain>.workers.dev/` | `https://<preview-subdomain>.workers.dev/admin/` | `https://<preview-subdomain>.workers.dev/pages/09-admin/index.html` |
| **Cloudflare Production** (nhánh `main`) | `https://<production-domain>/` | `https://<production-domain>/admin/` | `https://<production-domain>/pages/09-admin/index.html` |

- Truy cập `/admin` (không có dấu `/` cuối) sẽ tự động chuyển hướng sang `/admin/`.
- Refresh trang trên bất kỳ route hash nào của Admin (`/admin/#/dashboard`, `/admin/#/products`, ...) đều tải `dist/admin/index.html` (`200 OK`), không gây lỗi `404`.
- Nếu chưa đăng nhập, `/admin/` tự động điều hướng về `/admin/#/login`. Trên **Cloudflare Workers** (Production & Preview), Worker tại `worker/index.js` xử lý trực tiếp toàn bộ API xác thực `/api/admin/*` bằng cookie `HttpOnly` ký `HMAC-SHA256` và mã băm `scrypt` lưu trong **Cloudflare Secrets** (`HUNA_ADMIN_EMAIL`, `HUNA_ADMIN_PASSWORD_SCRYPT`, `HUNA_SESSION_SECRET`).

### Cấu hình Cloudflare Secrets cho Admin Authentication (Production / Preview)

Trên Cloudflare Dashboard → **Workers & Pages** → chọn Worker `huna-prototype` → **Settings** → **Variables and Secrets** → thêm các **Secret** (chọn loại *Secret*, không dùng Plaintext):

- `HUNA_ADMIN_EMAIL`: email đăng nhập quản trị (ví dụ `admin@huna.vn`)
- `HUNA_ADMIN_PASSWORD_SCRYPT`: mã băm `scrypt` định dạng `<salt-hex>:<hash-hex>` (không lưu mật khẩu thô)
- `HUNA_SESSION_SECRET`: chuỗi ngẫu nhiên 64 ký tự hex dùng để ký cookie phiên `HMAC-SHA256`
- *(Tùy chọn)* `HUNA_ADMIN_NAME` (mặc định `HUNA Administrator`) và `HUNA_ADMIN_ROLE` (mặc định `Quản trị viên`)

### Thiết lập tài khoản quản trị mặc định (Development)

Để các thành viên trong nhóm đăng nhập HUNA Admin kiểm thử UI, navigation, CRUD mock data, đồng bộ Website ↔ Admin và rà soát Data Mapping trước giai đoạn Database/Backend:

- **Họ tên mặc định:** `HUNA Administrator`
- **Email:** `admin@huna.vn`
- **Vai trò:** `Quản trị viên` (truy cập toàn bộ module Admin, trạng thái `Đang hoạt động`)
- **Mật khẩu:** chỉ lưu dưới dạng **scrypt hash** trong file `.env` local (không lưu mật khẩu thô, không hardcode trong HTML/JS và `.env` đã được chặn bởi `.gitignore`).

**Hướng dẫn thiết lập lần đầu cho thành viên mới:**

1. Sao chép `.env.example` thành `.env`:
   ```sh
   cp .env.example .env
   ```
2. Sinh hash scrypt cho mật khẩu test local (tối thiểu 8 ký tự gồm chữ và số) rồi dán vào dòng `HUNA_ADMIN_PASSWORD_SCRYPT=` trong `.env`:
   ```sh
   node -e "const c=require('crypto'),s=c.randomBytes(16).toString('hex');console.log(s+':'+c.scryptSync('<mat-khau-test>',s,64).toString('hex'))"
   ```
3. Khởi chạy toàn bộ Website & Admin bằng **một lệnh duy nhất**:
   ```sh
   npm start
   ```
   - Website: `http://localhost:4174/`
   - Admin: `http://localhost:4174/admin/`

> **Giới hạn phạm vi:** Tài khoản `.env` local chỉ dùng trên môi trường Development. Trên **Cloudflare Preview/Production**, Cloudflare Worker (`worker/index.js`) xử lý trực tiếp `/api/admin/*` bằng `HUNA_ADMIN_EMAIL`, `HUNA_ADMIN_PASSWORD_SCRYPT` và `HUNA_SESSION_SECRET` lưu trong **Cloudflare Runtime Secrets** (không tự động đăng nhập, không bỏ qua Route Guard). Biến môi trường truyền qua shell (ví dụ `HUNA_ADMIN_PORT=4180 npm start`) luôn ưu tiên ghi đè `.env`.

Nếu chỉ cần chạy bản tĩnh bằng Python (không kèm Auth API `/api/admin/*`):

```sh
npm run start:static
# hoặc: python3 tools/build.py && python3 tools/serve.py --port 4174
```

Dừng server bằng `Ctrl+C`. Dùng HTTP server, không mở trực tiếp `file://`. Sau khi chỉnh sửa source HTML/CSS/JS trong `website/`, `admin/` hoặc `shared/`, chạy lại `npm run build` (`python3 tools/build.py`) rồi **tải lại trình duyệt (reload)** — **không cần khởi động lại server** vì server đọc file mới nhất trực tiếp từ `dist/` ở mỗi request (nên hard-reload nếu trình duyệt giữ cache CSS/JS).

## Dữ liệu demo và reset

Mỗi trình duyệt có dữ liệu riêng trong `huna_proto_state_v1`. Giỏ, sản phẩm được chọn, wishlist, mock account, biến thể, lựa chọn Try-On và mock orders dùng chung giữa các trang. Hai máy không đồng bộ với nhau vì không có backend. Thay đổi ở tab khác được tải lại qua sự kiện `storage`.

Tại Homepage, nhấn biểu tượng Tài khoản → **Đặt lại dữ liệu mẫu** khi đang ở trạng thái Guest. Hoặc mở DevTools Console:

```js
HunaProto.reset();
location.reload();
```

Reset khôi phục 2 món trong giỏ, 2 món wishlist, Guest và xóa session OTP/order/login. Dùng `demo@huna.example`, số `0901234567` và mật khẩu thử `Demo@2026`. Mật khẩu không được lưu. Thông tin nhập ở checkout, profile và địa chỉ không được lưu dưới dạng dữ liệu cá nhân thật; đơn hàng/địa chỉ lưu bằng fixture Demo. Không nhập thông tin nhạy cảm.

## Các luồng trải nghiệm

1. Homepage → Trang phục/Trang sức → lọc, sắp xếp, phân trang → chi tiết sản phẩm → chọn biến thể/số lượng → thêm giỏ. Header có menu mở bằng hover/focus, search, tài khoản, wishlist và mini cart.
2. Wishlist → thêm giỏ vẫn giữ wishlist → xóa wishlist → tải lại kiểm tra. Mini cart mở/đóng, tăng/giảm/xóa; giỏ hàng đồng bộ sau khi chuyển trang.
3. Giỏ hàng → bỏ chọn ít nhất 1 món (có thể thử mã HUNA5) → Thanh toán → **Điền dữ liệu mẫu** → đồng ý điều khoản → Đặt hàng → Xem đơn hàng. Chỉ món được chọn được đặt; món chưa chọn còn trong giỏ. Guest không cần đăng nhập. Mọi phương thức thanh toán đều mô phỏng, không thu tiền.
4. Phòng thử đồ ảo mở thẳng Studio full design. Dùng ảnh mẫu hoặc upload ảnh JPG/PNG/WebP dưới 10MB → chọn Trang phục/Trang sức/Kết hợp, cascading selectors → Bắt đầu thử ảo → Processing → Result. Thử tab so sánh, mock Camera, mô phỏng lỗi, Retry, Reset và thêm giỏ. Ảnh upload chỉ ở bộ nhớ tab, không tải lên server. Hiển thị/tải ảnh kết quả gốc còn phụ thuộc asset Google đang thiếu.
5. Tài khoản → Đăng nhập hoặc Đăng ký. Đây là xác thực demo bằng kiểm tra định dạng, không xác minh tài khoản thật. `wrong@huna.vn` mô phỏng đăng nhập lỗi.
6. Quên mật khẩu → nhập email mẫu → Email OTP **123456** → mật khẩu mới → Thành công. **000000** mô phỏng mã hết hạn, mã khác mô phỏng không hợp lệ; trang có nút demo trạng thái. Resend tạo lại mã mẫu, không gửi email/SMS. Không có reset link qua email.
7. My Account → thông tin cá nhân, đơn hàng, chi tiết, địa chỉ thêm/sửa/xóa/mặc định, đổi mật khẩu, đăng xuất. Các thay đổi là dữ liệu mẫu.
8. Liên hệ → kiểm tra validation → gửi mô phỏng/switch mô phỏng lỗi. Popup newsletter được giữ tại `pages/01-home-brand/newsletter-popup.html`; mở trực tiếp để thử đăng ký và đóng bằng nút, nền hoặc Escape.

Các liên kết cần màn hình chưa có sẽ hiện toast thông báo. Chỉ bộ sưu tập Lumina và bài viết đúng nội dung có trang chi tiết trong export; các nội dung còn thiếu không trỏ nhầm sang trang khác. Design System và Archive vẫn giữ để đối chiếu; không có route chính đi vào Archive.

## Cấu trúc và bảo trì

- `website/`: Source Frontend Website Storefront tách riêng (`html/` gồm `index.html` và 8 nhóm màn hình `01-home-brand` đến `08-system-states`, `css/`, `js/core/`, `js/features/`, `js/i18n/`, `js/pages/`, `components/`, `assets/`).
- `admin/`: Source Frontend Admin/CMS tách riêng (`html/index.html` SPA shell hash routing, `css/admin.css`, `js/`, `components/`, `assets/`).
- `shared/`: Tài nguyên và thư viện dùng chung cho Website & Admin (`assets/images/`, `assets/fonts/`, `assets/icons/`, `assets/*-manifest.json`, `vendor/css/`, `vendor/js/`).
- `design-system/`: 7 màn hình tham chiếu Design System.
- `data/`: `collections.json` (runtime mock), Image Mapping, inventory, ví dụ thay ảnh và screen mapping.
- `routes.json`: route registry tập trung, ánh xạ route Stitch cũ, screen identifier và Admin hash routes sang URL runtime trong `dist/`.
- `workspace/`: Toàn bộ file phụ trợ ngoài runtime — `stitch-admin-reference/` (51 HTML export Google Stitch tham khảo cho Admin), `artifacts/`, `archive/` (2 frame cũ và ảnh reference), `backups/` (bao gồm `source-original.tar.gz` phục vụ `visual.cjs`). Không chạy lại script migration lịch sử `repair.py`, `connect_flows.py`, `tryon.py`.
- `tools/`: `build.py` (tổng hợp `website/`, `admin/`, `shared/` vào `dist/` giữ nguyên URL public), `serve.py` (phục vụ `dist/`), `admin-auth-server.cjs` (Auth API local phục vụ `dist/`), `check.cjs`, `prepare_baseline.py` và các công cụ bảo trì.
- `tests/`: Playwright checks, crawl, visual snapshots và reports. `docs/`: audit, reports, hướng dẫn, missing screens/images và lịch sử thay đổi.
- `dist/`: Build output tĩnh dùng để chạy local và deploy (Cloudflare Workers `wrangler.jsonc`, Netlify `netlify.toml`, Vercel `vercel.json`). Không chỉnh sửa trực tiếp file trong `dist/`.

## Chạy kiểm thử

Yêu cầu Node.js và Google Chrome cho các bài browser test; dependency chỉ dùng để kiểm thử:

```sh
npm install
python3 tools/build.py
python3 tools/serve.py --port 4175
```

Mở terminal thứ hai (có thể đổi cổng bằng biến môi trường `HUNA_BASE_URL` nếu cổng `4175` đang bị chiếm):

```sh
npm test
npm run test:visual
# Ví dụ dùng cổng khác:
# HUNA_BASE_URL=http://127.0.0.1:4185/ npm test
# HUNA_BASE_URL=http://127.0.0.1:4185/ npm run test:visual
```

Kiểm thử Admin CMS (tự khởi chạy `tools/admin-auth-server.cjs` trên cổng trống với tài khoản scrypt tạm thời, hoặc truyền `HUNA_ADMIN_BASE_URL`, `HUNA_ADMIN_EMAIL`, `HUNA_ADMIN_PASSWORD`):

```sh
node tests/cms/static-check.cjs
node tests/cms/admin-ui.cjs
node tests/cms/integration-ui.cjs
```

Chạy `npm run build` trước suite edge nếu đã chỉnh code; suite đó kiểm tra `/dist/`. Browser tests chặn request ảnh Google vì đã xác minh ảnh trả trang đăng nhập. Không dùng kết quả này để khẳng định ảnh hoạt động. Visual test tự dựng baseline từ backup (`workspace/backups/source-original.tar.gz`); so sánh 5 viewport desktop, không thay thế kiểm tra thủ công toàn bộ responsive states.

## Deploy static

Tạo bundle:

```sh
python3 tools/build.py
```

Upload **nội dung `dist/`** lên static hosting. Bundle có 72 màn hình (65 trang prototype và 7 trang Design System), ngoài `index.html`; không chứa Archive, backups, tests hay tools. Các file gốc ngoài `dist/` vẫn nguyên để làm việc. Không có backend runtime.

- **Cloudflare Workers (Production & Preview):** cấu hình trong `wrangler.jsonc` (`main: "worker/index.js"`, `assets.directory: "./dist"`, `assets.binding: "ASSETS"`, `assets.run_worker_first: ["/api/admin/*", "/admin", "/pages/09-admin"]`). Website phục vụ tại `/`, Admin phục vụ tại `/admin/` và API xác thực chạy tại `/api/admin/*` trên cùng domain.
  - **Root directory:** `/`
  - **Build command:** `npm run build`
  - **Deploy command (Production):** `npx wrangler deploy`
  - **Preview command (non-production branches):** `npx wrangler preview`
  - **Runtime Secrets (bắt buộc trên Cloudflare Dashboard → Settings → Variables and Secrets, chọn loại Secret):** `HUNA_ADMIN_EMAIL`, `HUNA_ADMIN_PASSWORD_SCRYPT`, `HUNA_SESSION_SECRET`. Nếu giao diện Dashboard vẫn báo `Variables cannot be added to a Worker that only has static assets`, hãy đảm bảo bản deploy Production mới nhất đã chạy `npx wrangler deploy` từ nhánh `main` chứa `wrangler.jsonc` có `"main": "worker/index.js"` (không dùng Upload static files) rồi tải lại trang Dashboard, hoặc đặt trực tiếp qua CLI `npx wrangler secret put <TEN_BIEN>`.
- **Netlify:** build command `python3 tools/build.py`, publish `dist`. Đã có `netlify.toml`; cũng có thể kéo thả `dist/`.
- **Vercel:** preset Other, build command như trên, Output Directory `dist`. Đã có `vercel.json`.
- **GitHub Pages:** publish nội dung `dist/` vào nhánh/thư mục Pages hoặc upload artifact bằng workflow; có `.nojekyll`. URL có prefix tên repository được hỗ trợ. Không cần SPA rewrite vì mỗi màn hình là file HTML thật.

Chưa publish lên tài khoản hosting nào. Khi có bộ ảnh gốc, tạo mapping theo Image ID rồi dùng `tools/image_assets.py apply` để tự cập nhật mọi tham chiếu; hướng dẫn đầy đủ trong `IMAGE_ASSETS.md`. Chạy lại asset/visual/browser tests sau import.

## Image Asset Management

Inventory 70 URL: `data/IMAGE_ASSET_INVENTORY.csv`; browser evidence: `data/IMAGE_MAPPING.json`; danh sách thiếu: `docs/MISSING_IMAGES.md`. Hướng dẫn cập nhật bằng Image ID: `docs/IMAGE_ASSETS.md`. Báo cáo: `docs/IMAGE_ASSET_TEST_REPORT.md`.


Interaction audit and new flows: `docs/INTERACTION_AUDIT.md`, `docs/SCREEN_INVENTORY.md`, `docs/USER_FLOW_TEST_REPORT.md`. Payment simulator supports success/failed/pending and retry without duplicate orders. Guest lookup uses mock Email OTP 123456. Default Try-On is MVP. These audit reports record untested scope explicitly.


## Quy ước phát triển

Xem `docs/CODING_CONVENTIONS.md` về cấu trúc source, Design Token, HTML/CSS/JavaScript và cách thêm màn hình/component. `.editorconfig` và `.prettierrc.json` thống nhất UTF-8, LF và 2 spaces. Prettier chưa được cài trong toolchain; có thể thêm bằng `npm install --save-dev prettier` rồi dùng `npm run format:check` hoặc `npm run format`.
