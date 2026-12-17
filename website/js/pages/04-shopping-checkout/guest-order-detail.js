(function () {
  const STATUS_MAP = {
    pending:   { label: 'Chờ xác nhận',  step: 0, payLabel: 'Chưa thanh toán', cancelled: false },
    confirmed: { label: 'Đã xác nhận',   step: 1, payLabel: 'Đang chờ xác nhận thanh toán', cancelled: false },
    shipping:  { label: 'Đang giao hàng',step: 2, payLabel: 'Đã thanh toán', cancelled: false },
    completed: { label: 'Hoàn thành',    step: 3, payLabel: 'Đã thanh toán', cancelled: false },
    cancelled: { label: 'Đã hủy',        step: -1, payLabel: 'Đã hoàn tiền', cancelled: true }
  };

  const orderBadge = document.getElementById('order-status-badge');
  const payBadge = document.getElementById('payment-status-badge');
  const payStatusText = document.getElementById('guest-payment-status');
  const progressGrid = document.getElementById('progress-steps-grid');
  const cancelledNotice = document.getElementById('order-cancelled-notice');
  const simBtns = document.querySelectorAll('.status-sim-btn');

  function applyStatus(key) {
    const cfg = STATUS_MAP[key] || STATUS_MAP.pending;
    orderBadge.textContent = cfg.label;
    payBadge.textContent = cfg.payLabel;
    payStatusText.textContent = cfg.payLabel;

    simBtns.forEach((b) => {
      const active = b.dataset.status === key;
      b.classList.toggle('bg-light-primary', active);
      b.classList.toggle('text-light-on-primary', active);
      b.classList.toggle('font-semibold', active);
      b.classList.toggle('border', !active);
      b.classList.toggle('border-light-outline-variant', !active);
    });

    if (cfg.cancelled) {
      progressGrid.classList.add('hidden');
      cancelledNotice.classList.remove('hidden');
      cancelledNotice.classList.add('flex');
      orderBadge.className = 'inline-flex items-center gap-unit-xs px-unit-md py-unit-xs rounded-full bg-light-error-container text-light-on-error-container border border-light-error font-body text-label-md font-semibold';
      return;
    }

    progressGrid.classList.remove('hidden');
    cancelledNotice.classList.add('hidden');
    cancelledNotice.classList.remove('flex');
    orderBadge.className = 'inline-flex items-center gap-unit-xs px-unit-md py-unit-xs rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-primary font-body text-label-md font-semibold';

    document.querySelectorAll('.progress-step').forEach((el) => {
      const idx = Number(el.dataset.step);
      const circle = el.querySelector('.step-circle');
      const line = el.querySelector('.step-line');
      const title = el.querySelector('.step-title');

      if (idx <= cfg.step) {
        circle.className = 'step-circle inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary shrink-0';
        if (line) line.className = 'hidden sm:block flex-1 h-0.5 bg-light-primary step-line';
        if (title) title.className = 'font-body text-title-sm font-semibold text-light-on-surface step-title';
      } else {
        circle.className = 'step-circle inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant shrink-0';
        if (line) line.className = 'hidden sm:block flex-1 h-0.5 bg-light-outline-variant step-line';
        if (title) title.className = 'font-body text-title-sm font-medium text-light-on-surface-variant step-title';
      }
    });
  }

  simBtns.forEach((btn) => btn.addEventListener('click', () => applyStatus(btn.dataset.status)));

  // Khôi phục dữ liệu từ sessionStorage khi đi từ trang Thanh toán / Đặt hàng thành công
  try {
    const raw = sessionStorage.getItem('mira_latest_order');
    if (raw) {
      const o = JSON.parse(raw);
      const fmt = (n) => Number(n || 0).toLocaleString('vi-VN') + 'đ';
      if (o.orderCode) document.getElementById('guest-order-code').textContent = 'Đơn hàng #' + o.orderCode;
      if (o.orderDate) document.getElementById('guest-order-datetime').textContent = 'Đặt lúc: ' + o.orderDate + ' • 14:35';
      if (o.fullname) document.getElementById('guest-fullname').textContent = o.fullname;
      if (o.phone) document.getElementById('guest-phone').textContent = o.phone;
      if (o.email) document.getElementById('guest-email').textContent = o.email;
      if (o.fullAddress) document.getElementById('guest-address').textContent = o.fullAddress;
      if (o.shippingLabel) document.getElementById('guest-shipping-method').textContent = o.shippingLabel;
      if (o.note) document.getElementById('guest-note').textContent = o.note;
      if (o.subtotal) document.getElementById('guest-subtotal').textContent = fmt(o.subtotal);
      if (o.shippingFee) document.getElementById('guest-shipping-fee').textContent = fmt(o.shippingFee);
      if (o.total) document.getElementById('guest-order-total').textContent = fmt(o.total);
      if (o.paymentLabel) document.getElementById('guest-payment-method').textContent = o.paymentLabel;
      if (o.discount && o.discount > 0) {
        const dr = document.getElementById('guest-discount-row');
        dr.classList.remove('hidden');
        dr.classList.add('flex');
        document.getElementById('guest-discount-amount').textContent = '-' + fmt(o.discount);
      }
    }
  } catch (e) {}
})();
