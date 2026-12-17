# AGENTS.md — Quy ước phát triển dự án HUNA

Tài liệu này quy định các nguyên tắc bắt buộc áp dụng lâu dài cho mọi tác vụ phát triển trên kho mã nguồn **HUNA (`huna-prototype`)**.

## 1. Quy ước chú thích mã nguồn (Code Comments)

- **Bắt buộc sử dụng tiếng Việt có dấu** cho 100% chú thích mã nguồn do dự án HUNA phát triển (`//`, `/* ... */`, `/** ... */`, `<!-- ... -->`, `#`, `--`).
- Viết ngắn gọn, rõ ràng, đúng chính tả và đúng ngữ cảnh nghiệp vụ; giải thích mục đích, chức năng hoặc quy tắc xử lý, không dịch máy từng từ.
- Giữ nguyên tên biến, tên hàm, tên class, tên file và các thuật ngữ kỹ thuật phổ biến (`API`, `CRUD`, `JSON`, `DOM`, `SKU`, `ID`, `Virtual Try-On`, `Breadcrumb`, `Sidebar`, `Drawer`, `Modal`).
- Không dùng emoji trong chú thích mã nguồn và không thêm chú thích dư thừa cho các đoạn code đã rõ nghĩa.
- **Ngoại lệ giữ nguyên**: chỉ thị kỹ thuật (`<!-- @include ... -->`, `@param`, `@returns`, `@type`, `eslint-disable`, `@ts-ignore`, `@license`, `#!`, `# -*- coding: utf-8 -*-`), thông tin bản quyền/giấy phép và mã nguồn thư viện bên thứ ba (`shared/vendor/`, `node_modules/`, `dist/`).
- **Áp dụng lâu dài**:
  - Mọi đoạn code mới phải viết chú thích bằng tiếng Việt.
  - Khi chỉnh sửa code cũ, đồng thời chuẩn hóa chú thích tiếng Anh trong phạm vi chỉnh sửa.
  - Không tự ý chuyển lại chú thích sang tiếng Anh ở các Phase tiếp theo.

## 2. Cấu trúc dự án & Phạm vi an toàn

- **Tách biệt Website và Admin**: `website/` (Storefront), `admin/` (HUNA Admin CMS tự phát triển), `shared/` (tài nguyên dùng chung), `tools/`, `tests/`, `docs/`, `workspace/`, `dist/` (build output — không sửa trực tiếp).
- **Quy tắc Git**: Không tự động `commit`, `push`, `pull`, `merge`, `reset` hoặc chuyển nhánh Git khi chưa có yêu cầu trực tiếp từ người dùng.
- **Bảo mật**: Không lưu mật khẩu thô hoặc bí mật vào mã nguồn hay `localStorage`; cấu hình xác thực cục bộ qua tệp `.env` (đã nằm trong `.gitignore`).
- **Kiểm chứng sau chỉnh sửa**: Luôn chạy `npm run build`, `node tools/check.cjs`, `node tests/cms/static-check.cjs` và các bộ kiểm thử hồi quy liên quan sau khi thay đổi mã nguồn.

## 3. Quy ước Border Radius toàn hệ thống (Design System)

- **Giá trị tiêu chuẩn**: `border-radius: 10px` được quản lý tập trung qua Design Token `--radius-default: 10px;` trên cả **Website Storefront** (`website/css/base/tokens.css`, `website/js/core/tailwind-config.js`) và **HUNA Admin CMS** (`admin/css/base/tokens.css`).
- **Phạm vi áp dụng**: Toàn bộ button thông thường (Primary, Secondary, Outline, Icon Button), input/select/textarea/search box, card (sản phẩm, bộ sưu tập, bài viết, thống kê), panel, modal/dialog, dropdown/popover, tooltip, alert/toast, khung tải lên/xem trước ảnh, Rich Text Editor, Media Picker, tab và navigation item có nền/viền. Không dùng kiểu pill (`999px` / `rounded-full`) cho button thông thường.
- **Ngoại lệ giữ nguyên hình dạng đặc thù**: Avatar hình tròn, Radio Button, Checkbox, Toggle Switch, Notification Badge dạng số, chấm trạng thái, Pagination dạng tròn trên Website, nút điều hướng slider dạng tròn, icon/hình ảnh đồ họa có hình dạng riêng, cùng các thành phần vốn không bo góc (`0px`).
- **Áp dụng lâu dài**: Mọi component mới bắt buộc sử dụng Design Token `--radius-default` (hoặc token dẫn xuất từ nó), không hardcode giá trị `border-radius` khác ngoài các ngoại lệ đã quy định.
