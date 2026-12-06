(function () {
  const formatVND = (n) => n.toLocaleString('vi-VN') + 'đ';
  let order = null;
  try {
    const raw = sessionStorage.getItem('mira_latest_order');
    if (raw) order = JSON.parse(raw);
  } catch (e) {}

  if (order) {
    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el && text !== undefined && text !== null) el.textContent = text;
    };
    setText('confirm-order-code', '#' + (order.orderCode || 'KM-20261204-892'));
    setText('confirm-order-date', order.orderDate || '04/12/2026');
    setText('confirm-order-total-top', formatVND(order.total ?? 0));
    setText('confirm-order-total-bottom', formatVND(order.total ?? 0));
    setText('confirm-subtotal', formatVND(order.subtotal ?? 0));
    setText('confirm-shipping-method', order.shippingLabel || 'Giao hàng tiêu chuẩn');
    setText('confirm-shipping-fee', formatVND(order.shippingFee ?? 0));
    setText('confirm-payment-method', order.paymentLabel || 'Thanh toán khi nhận hàng (COD)');
    setText('confirm-payment-status', order.paymentStatus || 'Thanh toán khi nhận hàng (Chưa thanh toán)');
    setText('confirm-fullname', order.fullname);
    setText('confirm-phone', order.phone);
    setText('confirm-email', order.email);
    setText('confirm-address', order.fullAddress);
    setText('confirm-shipping-detail', order.shippingLabel);
    setText('confirm-shipping-eta', order.shippingEta);
    setText('confirm-note', order.note);

    if (order.discount && order.discount > 0) {
      const row = document.getElementById('confirm-discount-row');
      if (row) {
        row.classList.remove('hidden');
        row.classList.add('flex');
      }
      setText('confirm-discount', '-' + formatVND(order.discount));
    }
  }

  const viewOrderBtn = document.getElementById('view-order-btn');
  if (viewOrderBtn) {
    viewOrderBtn.addEventListener('click', () => {
      let isLoggedIn = false;
      try {
        isLoggedIn = sessionStorage.getItem('mira_logged_in') === 'true';
      } catch (e) {}
      window.location.href = isLoggedIn
        ? '../../pages/06-my-account/account-order-detail.html'
        : '../../pages/04-shopping-checkout/guest-order-detail.html';
    });
  }
})();
