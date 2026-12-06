(function () {
  var selectAllCheckbox = document.getElementById('select-all-checkbox');
  var removeSelectedBtn = document.getElementById('remove-selected-btn');
  var cartItemsList = document.getElementById('cart-items-list');
  var filledLayout = document.getElementById('cart-filled-layout');
  var emptyState = document.getElementById('cart-empty-state');
  var totalCartItemsLabel = document.getElementById('total-cart-items-label');
  var headerCartCount = document.getElementById('header-cart-count');
  var summarySelectedCount = document.getElementById('summary-selected-count');
  var summarySubtotal = document.getElementById('summary-subtotal');
  var summaryDiscountRow = document.getElementById('summary-discount-row');
  var summaryCouponCode = document.getElementById('summary-coupon-code');
  var summaryDiscountAmount = document.getElementById('summary-discount-amount');
  var summaryTotal = document.getElementById('summary-total');
  var checkoutBtn = document.getElementById('checkout-btn');
  var checkoutBtnLabel = document.getElementById('checkout-btn-label');
  var checkoutStatusMsg = document.getElementById('checkout-status-msg');
  var couponForm = document.getElementById('coupon-form');
  var couponInput = document.getElementById('coupon-input');
  var couponFeedback = document.getElementById('coupon-feedback');

  var activeCoupon = HunaProto.getState().cartCoupon || '';
  var activeDiscountRate = activeCoupon === 'HUNA5' ? 0.05 : 0;

  function formatVND(amount) {
    return amount.toLocaleString('vi-VN') + 'đ';
  }

  function updateCartState() {
    HunaProto.getState().cartCoupon = activeCoupon; HunaProto.saveState(HunaProto.getState());
    var rows = Array.prototype.slice.call(cartItemsList.querySelectorAll('.cart-item-row'));
    if (rows.length === 0) {
      filledLayout.classList.add('hidden');
      emptyState.classList.remove('hidden');
      emptyState.classList.add('flex');
      headerCartCount.textContent = '0';
      return;
    }

    var checkedRows = 0;
    var totalQty = 0;
    var selectedQty = 0;
    var subtotal = 0;

    rows.forEach(function (row) {
      var cb = row.querySelector('.cart-item-checkbox');
      var qty = parseInt(row.querySelector('.qty-value').textContent, 10) || 1;
      var unitPrice = parseInt(row.getAttribute('data-unit-price'), 10) || 0;
      var lineTotal = unitPrice * qty;

      row.querySelector('.item-subtotal').textContent = formatVND(lineTotal);
      var decBtn = row.querySelector('.qty-dec');
      if (decBtn) decBtn.disabled = qty <= 1;

      totalQty += qty;

      if (cb && cb.checked) {
        checkedRows += 1;
        selectedQty += qty;
        subtotal += lineTotal;
        row.classList.add('bg-light-surface-container-low/40');
      } else {
        row.classList.remove('bg-light-surface-container-low/40');
      }
    });

    totalCartItemsLabel.textContent = String(rows.length);
    headerCartCount.textContent = String(totalQty);

    if (checkedRows === 0) {
      selectAllCheckbox.checked = false;
      selectAllCheckbox.indeterminate = false;
    } else if (checkedRows === rows.length) {
      selectAllCheckbox.checked = true;
      selectAllCheckbox.indeterminate = false;
    } else {
      selectAllCheckbox.checked = false;
      selectAllCheckbox.indeterminate = true;
    }

    removeSelectedBtn.disabled = checkedRows === 0;
    checkoutBtn.disabled = checkedRows === 0;

    var discountAmount = activeDiscountRate > 0 ? Math.round(subtotal * activeDiscountRate) : 0;
    var finalTotal = Math.max(0, subtotal - discountAmount);

    summarySelectedCount.textContent = selectedQty + ' sản phẩm';
    summarySubtotal.textContent = formatVND(subtotal);

    if (activeDiscountRate > 0 && subtotal > 0) {
      summaryDiscountRow.classList.remove('hidden');
      summaryDiscountRow.classList.add('flex');
      summaryCouponCode.textContent = activeCoupon;
      summaryDiscountAmount.textContent = '-' + formatVND(discountAmount);
    } else {
      summaryDiscountRow.classList.add('hidden');
      summaryDiscountRow.classList.remove('flex');
    }

    summaryTotal.textContent = formatVND(finalTotal);
  }

  selectAllCheckbox.addEventListener('change', function () {
    var isChecked = selectAllCheckbox.checked;
    var checkboxes = cartItemsList.querySelectorAll('.cart-item-checkbox');
    checkboxes.forEach(function (cb) {
      cb.checked = isChecked;
    });
    updateCartState();
  });

  cartItemsList.addEventListener('change', function (e) {
    if (e.target.classList.contains('cart-item-checkbox')) {
      updateCartState();
    }
  });

  cartItemsList.addEventListener('click', function (e) {
    var incBtn = e.target.closest('.qty-inc');
    var decBtn = e.target.closest('.qty-dec');
    var removeBtn = e.target.closest('.item-remove');

    if (incBtn) {
      var row = incBtn.closest('.cart-item-row');
      var qtyEl = row.querySelector('.qty-value');
      qtyEl.textContent = String((parseInt(qtyEl.textContent, 10) || 1) + 1);
      updateCartState();
    } else if (decBtn) {
      var row = decBtn.closest('.cart-item-row');
      var qtyEl = row.querySelector('.qty-value');
      var current = parseInt(qtyEl.textContent, 10) || 1;
      if (current > 1) {
        qtyEl.textContent = String(current - 1);
        updateCartState();
      }
    } else if (removeBtn) {
      var row = removeBtn.closest('.cart-item-row');
      row.remove();
      updateCartState();
    }
  });

  removeSelectedBtn.addEventListener('click', function () {
    var rows = Array.prototype.slice.call(cartItemsList.querySelectorAll('.cart-item-row'));
    rows.forEach(function (row) {
      var cb = row.querySelector('.cart-item-checkbox');
      if (cb && cb.checked) row.remove();
    });
    updateCartState();
  });

  couponForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var code = (couponInput.value || '').trim().toUpperCase();
    couponFeedback.classList.remove('hidden', 'text-light-error', 'text-light-primary-container');
    if (code === 'HUNA5' || code === 'HUNA5') {
      activeDiscountRate = 0.05;
      activeCoupon = code;
      couponFeedback.textContent = 'Đã áp dụng mã ' + code + ' (giảm 5%).';
      couponFeedback.classList.add('text-light-primary-container');
      updateCartState();
    } else if (code === '') {
      activeDiscountRate = 0;
      activeCoupon = '';
      couponFeedback.textContent = 'Vui lòng nhập mã giảm giá.';
      couponFeedback.classList.add('text-light-error');
      updateCartState();
    } else {
      activeDiscountRate = 0;
      activeCoupon = '';
      couponFeedback.textContent = 'Mã giảm giá không hợp lệ. Thử mã HUNA5.';
      couponFeedback.classList.add('text-light-error');
      updateCartState();
    }
  });

  checkoutBtn.addEventListener('click', function () {
    if (checkoutBtn.disabled) return;
    checkoutBtn.disabled = true;
    checkoutBtnLabel.textContent = 'Đang chuyển...';
    checkoutStatusMsg.classList.remove('hidden');
    checkoutStatusMsg.textContent = 'Đang chuẩn bị đơn hàng với các sản phẩm đã chọn.';
    setTimeout(function () {
      checkoutBtn.disabled = false;
      checkoutBtnLabel.textContent = 'Thanh toán';
    }, 900);
  });

  updateCartState();
})();
