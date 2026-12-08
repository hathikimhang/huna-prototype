(function () {
  const WARDS_BY_PROVINCE = {
    hcm: ['Phường Bến Nghé', 'Phường Bến Thành', 'Phường Thảo Điền', 'Phường Võ Thị Sáu'],
    hn: ['Phường Tràng Tiền', 'Phường Hàng Bông', 'Phường Kim Mã', 'Phường Dịch Vọng'],
    dn: ['Phường Hải Châu I', 'Phường Thạch Thang', 'Phường Mỹ An', 'Phường An Hải Bắc'],
    ct: ['Phường Tân An', 'Phường Xuân Khánh', 'Phường An Hòa', 'Phường Hưng Lợi'],
  };

  const PROVINCE_LABELS = {
    hcm: 'TP. Hồ Chí Minh',
    hn: 'Hà Nội',
    dn: 'Đà Nẵng',
    ct: 'Cần Thơ',
  };

  const ORDER_ITEMS = HunaProto.selectedItems().map(p => ({...p}));
  const SUBTOTAL = ORDER_ITEMS.reduce((sum,p) => sum+p.priceNum*p.qty,0);
  let appliedCoupon = HunaProto.getState().cartCoupon || '';
  let discountAmount = appliedCoupon === 'HUNA5' ? Math.round(SUBTOTAL*0.05) : 0;
  let isSubmitting = false;

  const form = document.getElementById('checkout-form');
  const fullnameInput = document.getElementById('shipping-fullname');
  const phoneInput = document.getElementById('shipping-phone');
  const emailInput = document.getElementById('shipping-email');
  const provinceSelect = document.getElementById('shipping-province');
  const wardSelect = document.getElementById('shipping-ward');
  const addressInput = document.getElementById('shipping-address');
  const noteInput = document.getElementById('shipping-note');
  const autofillBtn = document.getElementById('demo-autofill-btn');

  const shippingPlaceholder = document.getElementById('shipping-method-placeholder');
  const shippingOptions = document.getElementById('shipping-method-options');
  const standardFeeLabel = document.getElementById('standard-fee-label');
  const summaryShipping = document.getElementById('summary-shipping');
  const summaryDiscountRow = document.getElementById('summary-discount-row');
  const summaryDiscount = document.getElementById('summary-discount');
  const appliedCouponCode = document.getElementById('applied-coupon-code');
  const summaryTotal = document.getElementById('summary-total');

  const couponInput = document.getElementById('checkout-coupon-input');
  const applyCouponBtn = document.getElementById('apply-coupon-btn');
  const couponFeedback = document.getElementById('coupon-feedback');
  const termsCheckbox = document.getElementById('terms-checkbox');
  const placeOrderBtn = document.getElementById('place-order-btn');
  const placeOrderLabel = document.getElementById('place-order-label');

  const formatVND = (n) => n.toLocaleString('vi-VN') + 'đ';

  function isAddressComplete() {
    return Boolean(provinceSelect.value && wardSelect.value && addressInput.value.trim().length >= 4);
  }

  function getSelectedShipping() {
    if (!isAddressComplete()) return null;
    const checked = document.querySelector('input[name="shippingMethod"]:checked');
    if (!checked) return null;
    const baseFee = parseInt(checked.dataset.fee || '30000', 10);
    const fee = checked.value === 'standard' && provinceSelect.value !== 'hcm' ? 40000 : baseFee;
    return {
      value: checked.value,
      label: checked.dataset.label || 'Giao hàng tiêu chuẩn',
      eta: checked.dataset.eta || '2–3 ngày làm việc',
      fee,
    };
  }

  function updateShippingAndSummary() {
    const ready = isAddressComplete();
    if (shippingPlaceholder && shippingOptions) {
      shippingPlaceholder.classList.toggle('hidden', ready);
      shippingOptions.classList.toggle('hidden', !ready);
      shippingOptions.classList.toggle('flex', ready);
    }

    if (standardFeeLabel) {
      standardFeeLabel.textContent = provinceSelect.value === 'hcm' ? '30.000đ' : '40.000đ';
    }

    const shipping = getSelectedShipping();
    if (summaryShipping) {
      if (shipping) {
        summaryShipping.textContent = formatVND(shipping.fee);
        summaryShipping.classList.remove('text-light-on-surface-variant');
        summaryShipping.classList.add('text-light-on-surface', 'font-semibold');
      } else {
        summaryShipping.textContent = 'Chưa xác định';
        summaryShipping.classList.add('text-light-on-surface-variant');
        summaryShipping.classList.remove('text-light-on-surface', 'font-semibold');
      }
    }

    if (summaryDiscountRow) { summaryDiscountRow.classList.toggle('hidden', !discountAmount); summaryDiscountRow.classList.toggle('flex', !!discountAmount); }
    if (summaryDiscount) summaryDiscount.textContent = '-' + formatVND(discountAmount);
    if (appliedCouponCode) appliedCouponCode.textContent = appliedCoupon;
    const total = Math.max(0, SUBTOTAL - discountAmount + (shipping ? shipping.fee : 0));
    if (summaryTotal) summaryTotal.textContent = formatVND(total);
  }

  function populateWards(provinceKey) {
    wardSelect.innerHTML = '<option value="">Chọn Phường/Xã</option>';
    const wards = WARDS_BY_PROVINCE[provinceKey] || [];
    wards.forEach((w) => {
      const opt = document.createElement('option');
      opt.value = w;
      opt.textContent = w;
      wardSelect.appendChild(opt);
    });
    wardSelect.disabled = wards.length === 0;
    updateShippingAndSummary();
  }

  provinceSelect.addEventListener('change', () => {
    populateWards(provinceSelect.value);
    setFieldError('province', false);
  });
  wardSelect.addEventListener('change', () => {
    updateShippingAndSummary();
    setFieldError('ward', false);
  });
  phoneInput.addEventListener('blur', () => { phoneInput.value = HunaValidation.normalizePhone(phoneInput.value) || phoneInput.value; validateForm(); });
  phoneInput.addEventListener('input', () => validateForm());
  addressInput.addEventListener('input', () => {
    updateShippingAndSummary();
    if (addressInput.value.trim().length >= 4) setFieldError('address', false);
  });

  document.querySelectorAll('input[name="shippingMethod"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      document.querySelectorAll('input[name="shippingMethod"]').forEach((r) => {
        const card = r.closest('label');
        if (!card) return;
        card.classList.toggle('border-light-primary', r.checked);
        card.classList.toggle('bg-light-surface-container-low', r.checked);
        card.classList.toggle('border-light-outline-variant', !r.checked);
        card.classList.toggle('bg-light-background', !r.checked);
      });
      updateShippingAndSummary();
    });
  });

  document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      document.querySelectorAll('.payment-option').forEach((card) => {
        const r = card.querySelector('input[type="radio"]');
        const desc = card.querySelector('.payment-desc');
        const selected = r && r.checked;
        card.classList.toggle('border-light-primary', selected);
        card.classList.toggle('bg-light-surface-container-low', selected);
        card.classList.toggle('border-light-outline-variant', !selected);
        card.classList.toggle('bg-light-background', !selected);
        if (desc) desc.classList.toggle('hidden', !selected);
      });
    });
  });

  if (applyCouponBtn && couponInput && couponFeedback) {
    applyCouponBtn.addEventListener('click', () => {
      const code = couponInput.value.trim().toUpperCase();
      couponFeedback.classList.remove('hidden', 'text-light-error', 'text-light-primary-container');
      if (code === 'HUNA10') {
        discountAmount = Math.round(SUBTOTAL * 0.1);
        appliedCoupon = 'HUNA10';
        couponFeedback.textContent = 'Áp dụng mã HUNA10 thành công (-10%).';
        couponFeedback.classList.add('text-light-primary-container');
      } else if (code === 'HUNA200') {
        discountAmount = 200000;
        appliedCoupon = 'HUNA200';
        couponFeedback.textContent = 'Áp dụng mã HUNA200 thành công (-200.000đ).';
        couponFeedback.classList.add('text-light-primary-container');
      } else {
        discountAmount = 0;
        appliedCoupon = '';
        couponFeedback.textContent = 'Mã giảm giá không hợp lệ. Thử HUNA10 hoặc HUNA200.';
        couponFeedback.classList.add('text-light-error');
      }
      if (summaryDiscountRow && summaryDiscount && appliedCouponCode) {
        summaryDiscountRow.classList.toggle('hidden', discountAmount === 0);
        summaryDiscountRow.classList.toggle('flex', discountAmount > 0);
        appliedCouponCode.textContent = appliedCoupon;
        summaryDiscount.textContent = '-' + formatVND(discountAmount);
      }
      updateShippingAndSummary();
    });
  }

  function setFieldError(key, hasError) {
    const err = document.getElementById('error-' + key);
    const inputMap = {
      fullname: fullnameInput,
      phone: phoneInput,
      email: emailInput,
      province: provinceSelect,
      ward: wardSelect,
      address: addressInput,
      terms: termsCheckbox,
    };
    const field = inputMap[key];
    if (err) err.classList.toggle('hidden', !hasError);
    if (field && field.type !== 'checkbox') {
      field.classList.toggle('border-light-error', hasError);
      field.classList.toggle('border-light-outline-variant', !hasError);
    }
  }

  function validateForm() {
    let valid = true;
    const nameOk = fullnameInput.value.trim().length >= 2;
    setFieldError('fullname', !nameOk);
    if (!nameOk) valid = false;

    const phoneOk = HunaValidation.isValidPhone(phoneInput.value);
    setFieldError('phone', !phoneOk);
    if (!phoneOk) valid = false;

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim());
    setFieldError('email', !emailOk);
    if (!emailOk) valid = false;

    const provinceOk = Boolean(provinceSelect.value);
    setFieldError('province', !provinceOk);
    if (!provinceOk) valid = false;

    const wardOk = Boolean(wardSelect.value);
    setFieldError('ward', !wardOk);
    if (!wardOk) valid = false;

    const addrOk = addressInput.value.trim().length >= 4;
    setFieldError('address', !addrOk);
    if (!addrOk) valid = false;

    const termsOk = termsCheckbox.checked;
    setFieldError('terms', !termsOk);
    if (!termsOk) valid = false;

    return valid;
  }

  const activeProfile = HunaAuth.current();
  if (activeProfile) {
    fullnameInput.value = activeProfile.name || '';
    phoneInput.value = activeProfile.phone || '';
    emailInput.value = activeProfile.email || '';
  }
  if (autofillBtn) {
    autofillBtn.addEventListener('click', () => {
      const profile = HunaAuth.current();
      fullnameInput.value = profile?.name || 'Nguyễn Minh Anh';
      phoneInput.value = profile?.phone || '0901234567';
      emailInput.value = profile?.email || 'demo@huna.example';
      provinceSelect.value = 'hcm';
      populateWards('hcm');
      wardSelect.value = 'Phường Bến Nghé';
      addressInput.value = '502 Nguyễn Huệ';
      termsCheckbox.checked = true;
      ['fullname', 'phone', 'email', 'province', 'ward', 'address', 'terms'].forEach((k) => setFieldError(k, false));
      updateShippingAndSummary();
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm() || !ORDER_ITEMS.length) return;

    const shipping = getSelectedShipping();
    const paymentRadio = document.querySelector('input[name="paymentMethod"]:checked');
    const paymentValue = paymentRadio ? paymentRadio.value : 'cod';
    const paymentLabel = paymentRadio ? paymentRadio.dataset.label : 'Thanh toán khi nhận hàng (COD)';
    const total = Math.max(0, SUBTOTAL - discountAmount + (shipping ? shipping.fee : 0));

    const orderPayload = {
      orderCode: 'HN-' + Date.now().toString(36).toUpperCase(),
      items: ORDER_ITEMS,
      orderDate: new Date().toLocaleDateString('vi-VN'),
      fullname: fullnameInput.value.trim(),
      phone: HunaValidation.normalizePhone(phoneInput.value),
      email: emailInput.value.trim(),
      fullAddress: [addressInput.value.trim(), wardSelect.value, provinceSelect.value].filter(Boolean).join(', '),
      note: 'Đơn hàng mô phỏng — không thanh toán thật',
      shippingLabel: shipping ? shipping.label : 'Giao hàng tiêu chuẩn',
      shippingEta: shipping ? shipping.eta : '2–3 ngày làm việc',
      shippingFee: shipping ? shipping.fee : 30000,
      paymentValue,
      paymentLabel,
      paymentStatus: paymentValue === 'cod' ? 'Chưa thanh toán — COD' : 'Đang chờ xác nhận',
      subtotal: SUBTOTAL,
      discount: discountAmount,
      coupon: appliedCoupon,
      total,
    };

    try {
      sessionStorage.setItem('mira_latest_order', JSON.stringify(orderPayload));
      const state = HunaProto.getState();
      state.lastOrder = orderPayload;
      state.orders = [...(state.orders || []), orderPayload];
      state.cart = state.cart.filter(p => p.selected === false);
      HunaProto.saveState(state);
    } catch (err) {}

    isSubmitting = true;
    placeOrderBtn.disabled = true;
    if (placeOrderLabel) placeOrderLabel.textContent = 'Đang xử lý đơn hàng...';

    setTimeout(() => {
      window.location.href = paymentValue === 'cod' ? '../../pages/04-shopping-checkout/order-success.html' : '../../pages/04-shopping-checkout/payment-result.html?order=' + encodeURIComponent(orderPayload.orderCode);
    }, 700);
  });

  updateShippingAndSummary();
  validateForm();
})();
