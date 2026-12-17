/* Xử lý thanh toán và đồng bộ địa chỉ nhận hàng dùng chung với tài khoản khách hàng */
(function () {
  const AddressService = window.HunaAddress;
  const ORDER_ITEMS = HunaProto.selectedItems().map(p => ({...p}));
  const SUBTOTAL = ORDER_ITEMS.reduce((sum,p) => sum+p.priceNum*p.qty,0);
  let appliedCoupon = HunaProto.getState().cartCoupon || '';
  let discountAmount = appliedCoupon === 'HUNA5' ? Math.round(SUBTOTAL*0.05) : 0;
  let isSubmitting = false;

  const form = document.getElementById('checkout-form');
  const shippingInfoHeading = document.getElementById('shipping-info-heading');
  const shippingInfoDesc = document.getElementById('shipping-info-desc');
  const fullnameInput = document.getElementById('shipping-fullname');
  const phoneInput = document.getElementById('shipping-phone');
  const emailInput = document.getElementById('shipping-email');
  const provinceSelect = document.getElementById('shipping-province');
  const wardSelect = document.getElementById('shipping-ward');
  const addressInput = document.getElementById('shipping-address');
  const noteInput = document.getElementById('shipping-note');

  const dirtyFields = new Set();
  let lastAppliedUserId = null;
  let hasAttemptedSubmit = false;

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
    const fee = checked.value === 'standard' && provinceSelect.value !== '79' ? 40000 : baseFee;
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
      standardFeeLabel.textContent = provinceSelect.value === '79' ? '30.000đ' : '40.000đ';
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

  function populateWards(provinceKey, selectedWard = '') {
    AddressService.populateWards(wardSelect, provinceKey, selectedWard);
    updateShippingAndSummary();
  }

  // Đánh dấu trường đã được khách hàng chỉnh sửa để không bị ghi đè khi giao diện cập nhật
  fullnameInput.addEventListener('input', () => {
    dirtyFields.add('fullname');
    if (hasAttemptedSubmit || fullnameInput.value.trim().length >= 2) validateField('fullname');
  });
  fullnameInput.addEventListener('blur', () => {
    if (dirtyFields.has('fullname') || hasAttemptedSubmit) validateField('fullname');
  });

  phoneInput.addEventListener('input', () => {
    dirtyFields.add('phone');
    if (hasAttemptedSubmit || phoneInput.value.trim().length > 0) validateField('phone');
  });
  phoneInput.addEventListener('blur', () => {
    phoneInput.value = HunaValidation.normalizePhone(phoneInput.value) || phoneInput.value;
    if (dirtyFields.has('phone') || hasAttemptedSubmit) validateField('phone');
  });

  emailInput.addEventListener('input', () => {
    dirtyFields.add('email');
    if (hasAttemptedSubmit || emailInput.value.trim().length > 0) validateField('email');
  });
  emailInput.addEventListener('blur', () => {
    if (dirtyFields.has('email') || hasAttemptedSubmit) validateField('email');
  });

  provinceSelect.addEventListener('change', () => {
    dirtyFields.add('province');
    dirtyFields.add('ward');
    populateWards(provinceSelect.value);
    setFieldError('province', !provinceSelect.value);
    if (!provinceSelect.value) setFieldError('ward', false);
  });

  wardSelect.addEventListener('change', () => {
    dirtyFields.add('ward');
    updateShippingAndSummary();
    setFieldError('ward', !wardSelect.value);
  });

  addressInput.addEventListener('input', () => {
    dirtyFields.add('address');
    updateShippingAndSummary();
    if (hasAttemptedSubmit || addressInput.value.trim().length >= 4) validateField('address');
  });
  addressInput.addEventListener('blur', () => {
    if (dirtyFields.has('address') || hasAttemptedSubmit) validateField('address');
  });

  termsCheckbox.addEventListener('change', () => {
    if (hasAttemptedSubmit || termsCheckbox.checked) validateField('terms');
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
      AddressService.syncComboDisplay?.(field);
    }
  }

  function validateField(key) {
    let ok = true;
    if (key === 'fullname') ok = fullnameInput.value.trim().length >= 2;
    else if (key === 'phone') ok = HunaValidation.isValidPhone(phoneInput.value);
    else if (key === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim());
    else if (key === 'province') ok = Boolean(provinceSelect.value);
    else if (key === 'ward') ok = Boolean(wardSelect.value);
    else if (key === 'address') ok = addressInput.value.trim().length >= 4;
    else if (key === 'terms') ok = termsCheckbox.checked;
    setFieldError(key, !ok);
    return ok;
  }

  function validateForm() {
    const keys = ['fullname', 'phone', 'email', 'province', 'ward', 'address', 'terms'];
    let valid = true;
    keys.forEach((k) => {
      if (!validateField(k)) valid = false;
    });
    return valid;
  }

  // Trích xuất thông tin nhận hàng và địa chỉ mặc định từ dịch vụ dùng chung (không dùng dữ liệu hardcode)
  function getAccountShippingInfo(session) {
    if (!session) return null;
    const storedProfile = window.HunaAuth?.getProfile?.(session.userId) || null;
    return AddressService.extractShippingFromProfile(storedProfile, session);
  }

  function clearShippingForm() {
    fullnameInput.value = '';
    phoneInput.value = '';
    emailInput.value = '';
    provinceSelect.value = '';
    populateWards('');
    addressInput.value = '';
    if (noteInput) noteInput.value = '';
    ['fullname', 'phone', 'email', 'province', 'ward', 'address', 'terms'].forEach((k) => setFieldError(k, false));
  }

  // Cập nhật tiêu đề, mô tả và tự động điền thông tin theo trạng thái đăng nhập thực tế
  function syncShippingWithAuth(session) {
    const nextUserId = session?.userId || null;
    const authChanged = nextUserId !== lastAppliedUserId;

    if (shippingInfoHeading) shippingInfoHeading.textContent = 'Thông tin nhận hàng';
    if (shippingInfoDesc) {
      shippingInfoDesc.textContent = session
        ? 'Kiểm tra và cập nhật thông tin nhận hàng của bạn.'
        : 'Đặt hàng nhanh không cần tài khoản.';
    }

    if (!session) {
      // Khách hàng chưa đăng nhập hoặc vừa đăng xuất: đảm bảo form trống hoàn toàn, không giữ dữ liệu tài khoản cũ
      if (authChanged || lastAppliedUserId !== null) {
        dirtyFields.clear();
        clearShippingForm();
      } else if (!dirtyFields.size) {
        populateWards('');
      }
      lastAppliedUserId = null;
      updateShippingAndSummary();
      return;
    }

    // Chuyển sang tài khoản khác: xóa dữ liệu tài khoản cũ trước khi điền tài khoản mới
    if (authChanged && lastAppliedUserId !== null) {
      dirtyFields.clear();
      clearShippingForm();
    }

    const info = getAccountShippingInfo(session);
    if (info) {
      if (!dirtyFields.has('fullname') && info.name) fullnameInput.value = info.name;
      if (!dirtyFields.has('phone') && info.phone) phoneInput.value = info.phone;
      if (!dirtyFields.has('email') && info.email) emailInput.value = info.email;
      if (!dirtyFields.has('province')) {
        provinceSelect.value = info.provinceCode || '';
        AddressService.syncComboDisplay(provinceSelect);
        populateWards(provinceSelect.value, dirtyFields.has('ward') ? wardSelect.value : (info.wardCode || ''));
      } else if (!dirtyFields.has('ward') && provinceSelect.value && info.wardCode) {
        wardSelect.value = AddressService.isValidWard(provinceSelect.value, info.wardCode) ? info.wardCode : '';
        AddressService.syncComboDisplay(wardSelect);
      }
      if (!dirtyFields.has('address') && info.address) addressInput.value = info.address;
    }

    lastAppliedUserId = nextUserId;
    updateShippingAndSummary();
  }

  // Tải dữ liệu 34 tỉnh/thành phố 2025 một lần rồi khởi tạo Dropdown tìm kiếm và đồng bộ theo phiên đăng nhập
  AddressService.loadData().then(() => {
    AddressService.populateProvinces(provinceSelect, '');
    AddressService.enhanceSearchableSelect(provinceSelect, {
      placeholder: 'Chọn Tỉnh/Thành phố',
      searchPlaceholder: 'Tìm Tỉnh/Thành phố…',
    });
    AddressService.enhanceSearchableSelect(wardSelect, {
      placeholder: 'Chọn Phường/Xã',
      searchPlaceholder: 'Tìm Phường/Xã/Đặc khu…',
    });
    syncShippingWithAuth(window.HunaAuth?.current?.() || null);
  });
  window.addEventListener('huna:auth', (event) => {
    AddressService.loadData().then(() => syncShippingWithAuth(event.detail || null));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    hasAttemptedSubmit = true;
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
      provinceCode: provinceSelect.value,
      wardCode: wardSelect.value,
      fullAddress: AddressService.formatFullAddress({
        address: addressInput.value.trim(),
        wardCode: wardSelect.value,
        provinceCode: provinceSelect.value,
      }),
      note: noteInput ? noteInput.value.trim() : '',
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
})();
