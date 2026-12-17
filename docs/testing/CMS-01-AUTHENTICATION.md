# CMS-01 — Authentication

## Phạm vi thực hiện

Đã thay đăng nhập demo hardcode bằng đăng nhập email/mật khẩu qua API cục bộ; kiểm tra phiên phía server, thu hồi phiên khi logout, validation email/mật khẩu ở client và server, rate limit đăng nhập (5 lần/15 phút theo IP). Mật khẩu cấu hình bằng scrypt hash từ biến môi trường. Session được giữ trong bộ nhớ server và gửi qua cookie HttpOnly, SameSite=Strict. Admin UI hiện tại được giữ nguyên. Các tính năng chưa có hạ tầng trả 503/501 rõ ràng, không giả lập thành công.

**CMS-01 chưa hoàn tất để triển khai production.** Server xác thực cục bộ chưa có database tài khoản/session bền vững, email service, Google OAuth, reset token; `dist/` là bundle tĩnh và không thể tự bảo vệ HTML/API trên Cloudflare Pages. Chỉ chạy Admin qua `tools/admin-auth-server.cjs` khi thử nghiệm; `tools/serve.py` không thực thi API. Account locked/inactive, role Admin/Customer, session revocation nhiều thiết bị và backend CRUD authorization cần kho tài khoản và API thật.

## File

- `tools/admin-auth-server.cjs` — API và static localhost server.
- `assets/js/admin/app.js` — validation, login, session guard, logout, quên mật khẩu.
- `assets/js/admin/stitch-templates.js` — bỏ credential demo hiển thị sẵn.
- `.env.example` — tên biến cấu hình.
- `docs/testing/CMS-01-AUTHENTICATION.md` — báo cáo này.

## API

| API | Trạng thái |
| --- | --- |
| `POST /api/admin/login` | Hoạt động với tài khoản Admin cấu hình qua env |
| `GET /api/admin/session` | Hoạt động; kiểm tra cookie phía server |
| `POST /api/admin/logout` | Hoạt động; thu hồi session hiện tại |
| `POST /api/admin/forgot-password` | 503, chờ email + database |
| `POST /api/admin/reset-password` | 503, chờ token store + database |
| `POST /api/admin/change-password` | 501, chờ account store |
| `POST /api/admin/google` | 503, chờ Google OAuth config + backend verification |

## Cấu hình và chạy localhost

`HUNA_ADMIN_EMAIL` và `HUNA_ADMIN_PASSWORD_SCRYPT` là bắt buộc để đăng nhập. Tạo salt ngẫu nhiên và hash bằng `crypto.scryptSync(password, salt, 64)`; đặt `HUNA_ADMIN_PASSWORD_SCRYPT=salt:hexhash` trong môi trường, không trong source. Chạy `node tools/admin-auth-server.cjs`; mở `http://127.0.0.1:4174/pages/09-admin/index.html`. `.env.example` liệt kê biến cần thiết; server hiện đọc biến môi trường hệ điều hành, không tự tải `.env`.

## Kết quả test

| Test case | Expected | Actual | Status |
| --- | --- | --- | --- |
| 01 | Admin hợp lệ đăng nhập | API trả 200, tạo session | Pass |
| 02–08 | Validation input email/mật khẩu | Có validation ở client/server; chưa chạy đủ từng trường hợp trên browser | Not Run |
| 09 | Sai credential báo lỗi chung | API trả 401 thông báo chung | Pass |
| 10–11 | Locked/inactive và Customer bị chặn | Chưa có account/role store | Blocked |
| 12 | URL Admin chưa đăng nhập bị chặn | Hash route được client guard; HTML shell vẫn public | Fail |
| 13 | API Admin chưa đăng nhập bị chặn | `/api/admin/session` trả 401; chưa có CMS CRUD API thật | Blocked |
| 14–16 | Google OAuth | Chưa cấu hình/tích hợp | Blocked |
| 17–21 | Forgot/reset password | Endpoint 503; chưa gửi email hay tạo token | Blocked |
| 22–23 | Change password | Endpoint 501; chưa có account store | Blocked |
| 24 | Session hết hạn | TTL 8 giờ trong server; chưa mô phỏng hết hạn | Not Run |
| 25–27 | Logout và token cũ bị từ chối | API logout 200, cookie cũ gọi session trả 401 | Pass |
| 28 | Storefront auth regression | Source Storefront auth không sửa; chưa chạy regression | Not Run |

API smoke test thực tế: anonymous 401, email viết hoa đăng nhập thành công 200, session hợp lệ 200, logout 200, dùng lại cookie 401, sai mật khẩu 401. Chưa chạy kiểm tra browser Console hoặc các luồng browser đầy đủ.

## Build và tồn đọng

`npm run build`: thành công, 75 màn hình. `node --check assets/js/admin/app.js`: đạt. Cần thêm database Admin và role/status, session store bền vững, email service + token reset một lần, Google OAuth backend verification, và protected CMS API; chọn môi trường triển khai backend trước khi coi CMS-01 hoàn thành.

## BA kiểm thử thủ công sau khi có hạ tầng

Thử các trường hợp 02–08, 10–24 và 28 trên môi trường có account thật; kiểm tra thông báo lỗi, thời hạn session, link reset, role Customer, tài khoản bị khóa và Google consent hủy giữa chừng.
