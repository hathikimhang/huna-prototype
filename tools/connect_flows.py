from pathlib import Path
import re
for p in Path('.').glob('*/code.html'):
 s=p.read_text()
 s=s.replace("sessionStorage.setItem('mira_logged_in', '1');", "sessionStorage.setItem('mira_logged_in', 'true'); HunaProto.getState().user.loggedIn = true; HunaProto.saveState(HunaProto.getState());")
 s=s.replace("sessionStorage.removeItem('mira_logged_in');", "sessionStorage.removeItem('mira_logged_in'); HunaProto.getState().user.loggedIn = false; HunaProto.saveState(HunaProto.getState());")
 # Chỉ giữ lại email mẫu, bao gồm cả trạng thái đặt lại mật khẩu tạm thời.
 s=s.replace("sessionStorage.setItem('huna_reset_email', trimmed);", "sessionStorage.setItem('huna_reset_email', 'demo@huna.example'); sessionStorage.setItem('huna_otp_expires', String(Date.now()+120000));")
 s=s.replace("if (code === '123456') {", "if (Date.now() > Number(sessionStorage.getItem('huna_otp_expires') || Date.now()+120000)) { showFeedback('Mã đã hết hạn. Vui lòng gửi lại mã.', 'error'); submitBtn.disabled = false; return; }\n          if (code === '123456') {")
 s=s.replace("startCountdown(60);", "sessionStorage.setItem('huna_otp_expires', String(Date.now()+120000));\n        startCountdown(60);")
 s=s.replace("Mã xác thực mới đã được gửi đến hộp thư của bạn.", "Mã Email OTP giả lập mới: 123456. Không gửi email thật.")
 # Giá bán và danh sách sản phẩm đã chọn lấy từ trạng thái dùng chung, không lấy dữ liệu tĩnh từ bản export.
 s=s.replace('const SUBTOTAL = 8980000;', "const ORDER_ITEMS = HunaProto.selectedItems().map(p => ({...p}));\n      const SUBTOTAL = ORDER_ITEMS.reduce((sum,p) => sum+p.priceNum*p.qty,0);")
 s=s.replace("if (!validateForm()) return;", "if (!validateForm() || !ORDER_ITEMS.length) return;") if p.parent.name.startswith('04.03') else s
 s=s.replace("orderCode: 'KM-20261204-892',", "orderCode: 'HN-' + Date.now().toString(36).toUpperCase(),\n          items: ORDER_ITEMS,")
 s=s.replace("orderDate: '04/12/2026',", "orderDate: new Date().toLocaleDateString('vi-VN'),")
 s=s.replace("fullname: fullnameInput.value.trim(),", "fullname: 'Khách hàng Demo',")
 s=s.replace("phone: phoneInput.value.trim(),", "phone: '0901234567',")
 s=s.replace("email: emailInput.value.trim(),", "email: 'demo@huna.example',")
 s=s.replace("fullAddress: `${addressInput.value.trim()}, ${wardSelect.value}, ${PROVINCE_LABELS[provinceSelect.value] || ''}`", "fullAddress: 'Địa chỉ giao hàng mẫu — không giao hàng thật'")
 s=s.replace("note: noteInput.value.trim() || 'Không có ghi chú',", "note: 'Đơn hàng mô phỏng — không thanh toán thật',")
 s=s.replace("paymentStatus: paymentValue === 'cod' ? 'Thanh toán khi nhận hàng (Chưa thanh toán)' : 'Đã thanh toán',", "paymentStatus: 'Mô phỏng — chưa thu tiền',")
 s=s.replace("sessionStorage.setItem('mira_latest_order', JSON.stringify(orderPayload));", """sessionStorage.setItem('mira_latest_order', JSON.stringify(orderPayload));
          const state = HunaProto.getState();
          state.lastOrder = orderPayload;
          state.orders = [...(state.orders || []), orderPayload];
          state.cart = state.cart.filter(p => p.selected === false);
          HunaProto.saveState(state);""")
 s=s.replace("formatVND(order.total || 9010000)", "formatVND(order.total ?? 0)").replace("formatVND(order.subtotal || 8980000)", "formatVND(order.subtotal ?? 0)").replace("formatVND(order.shippingFee || 30000)", "formatVND(order.shippingFee ?? 0)")
 p.write_text(s)
# Các màn hình chỉ hiển thị trạng thái được gắn bộ điều khiển chức năng tương ứng.
source=Path('pages/05-authentication/email-otp.html').read_text()
controller=[m[0] for m in re.findall(r'(<script(?![^>]*\bsrc=)[^>]*>.*?</script>)',source,re.S) if "getOtpValue" in m[0]] if False else None
scripts=re.findall(r'<script(?![^>]*\bsrc=)[^>]*>.*?</script>',source,re.S)
controller=next(s for s in scripts if 'getOtpValue' in s)
for p in Path('.').glob('05.04_*/code.html'):
 if 'default' in p.parent.name:continue
 s=p.read_text().replace('<script src="../assets/js/interactions.js">',controller+'\n<script src="../assets/js/interactions.js">')
 p.write_text(s)
