# Interaction Audit

## Phạm vi và bằng chứng

Đã mở 67 trang prototype bằng Chrome/Playwright ở localhost. Inventory ghi 3472 control DOM (bao gồm control ẩn và header/footer lặp lại), không phải 3472 thao tác đã kiểm thử. File `tests/full-interaction-inventory.json` ghi từng control, visibility, disabled, href và runtime errors. Các thao tác thực thi có bằng chứng riêng trong test results.

## Lỗi đã sửa

- Navigation Try-On mặc định chuyển MVP; Full Design được giữ làm screen tham chiếu.
- Điều kiện pathname Account còn dùng tên Stitch: sửa nhận diện order list/detail và logout.
- Guest Account thêm recovery đăng nhập/lookup.
- Collection Card thiếu đích: nối template Collection Detail theo ID; giữ tên/ảnh card.
- Collection product title không điều hướng: nối detail đúng product mock và CTA Studio selection.
- MoMo/VNPAY thiếu kết quả: thêm simulator success/failed/pending; retry không tạo đơn mới.
- COD ghi rõ chưa thanh toán.
- Guest Order Lookup thêm Email OTP mock và invalid-code state; session truy cập gắn đúng mã đơn.
- Order Success chọn đúng Customer/Guest Detail, truyền mã đơn.
- Mini Cart Checkout chọn các món trong mini cart.
- Shell trang mới kế thừa script Policy gây null listeners: loại script riêng Policy, giữ shared scripts.

## UI states bổ sung

Payment success, failed, pending, retry; Guest Lookup invalid information/invalid OTP; Account Unauthorized và recovery; order not found.

## Ngoài phạm vi/cần xem xét

Social destinations, careers, press, affiliate, advertise và media chưa có nội dung nghiệp vụ được cung cấp: giữ thông báo rõ ràng, không tạo nội dung giả. Sơ đồ trang và bảo hành còn cần xử lý nội dung riêng; chưa đánh dấu hoàn tất.

## Giới hạn nghiệm thu

Chưa chứng minh mọi control trong inventory đều hoạt động. Hover/focus/disabled của mọi phần tử, toàn bộ slider, blog theo article ID, mọi filter combination, Out-of-stock và Camera permission matrix chưa có đủ bằng chứng. Không tuyên bố website đã đạt nghiệm thu toàn diện. Giới hạn ảnh giữ theo audit trước; không tải hoặc thay ảnh.
