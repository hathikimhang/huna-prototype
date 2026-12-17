/* Quản lý thông tin cá nhân và địa chỉ nhận hàng mặc định của khách hàng */
(function () {
  const form = document.getElementById('profile-form');
  if (!form) return;

  const nameField = document.getElementById('prof-name');
  const emailField = document.getElementById('prof-email');
  const phoneField = document.getElementById('prof-phone');
  const provinceField = document.getElementById('prof-province');
  const wardField = document.getElementById('prof-ward');
  const addressField = document.getElementById('prof-address');
  const okBox = document.getElementById('profile-success');

  const fieldMap = {
    name: nameField,
    email: emailField,
    phone: phoneField,
    province: provinceField,
    ward: wardField,
    address: addressField,
  };

  function setError(key, hasError) {
    const errEl = document.getElementById('prof-' + key + '-err');
    const input = fieldMap[key];
    if (errEl) errEl.classList.toggle('hidden', !hasError);
    if (input) {
      input.classList.toggle('border-light-error', hasError);
      input.classList.toggle('border-light-outline-variant', !hasError);
      window.HunaAddress?.syncComboDisplay?.(input);
    }
  }

  function hydrateFromAccount() {
    const session = window.HunaAuth?.current?.() || null;
    if (!session) {
      nameField.value = '';
      emailField.value = '';
      phoneField.value = '';
      window.HunaAddress.populateProvinces(provinceField, '');
      window.HunaAddress.populateWards(wardField, '', '');
      addressField.value = '';
      return;
    }
    const storedProfile = window.HunaAuth.getProfile?.(session.userId) || null;
    const info = window.HunaAddress.extractShippingFromProfile(storedProfile, session);
    nameField.value = info.name || '';
    emailField.value = info.email || '';
    phoneField.value = info.phone || '';
    window.HunaAddress.populateProvinces(provinceField, info.provinceCode || '');
    window.HunaAddress.populateWards(wardField, provinceField.value, info.wardCode || '');
    addressField.value = info.address || '';
  }

  function validateAddressGroup() {
    const province = provinceField.value.trim();
    const ward = wardField.value.trim();
    const address = addressField.value.trim();
    const hasAnyAddress = Boolean(province || ward || address);

    if (!hasAnyAddress) {
      setError('province', false);
      setError('ward', false);
      setError('address', false);
      return true;
    }

    const provinceOk = Boolean(province);
    const wardOk = Boolean(ward && window.HunaAddress.isValidWard(province, ward));
    const addressOk = address.length >= 4;
    setError('province', !provinceOk);
    setError('ward', !wardOk);
    setError('address', !addressOk);
    return provinceOk && wardOk && addressOk;
  }

  function hideSuccess() {
    if (okBox) {
      okBox.classList.add('hidden');
      okBox.classList.remove('flex');
    }
  }

  provinceField.addEventListener('change', () => {
    hideSuccess();
    const currentWard = wardField.value;
    window.HunaAddress.populateWards(wardField, provinceField.value, currentWard);
    validateAddressGroup();
  });

  wardField.addEventListener('change', () => {
    hideSuccess();
    validateAddressGroup();
  });

  addressField.addEventListener('input', () => {
    hideSuccess();
    validateAddressGroup();
  });

  nameField.addEventListener('input', () => {
    hideSuccess();
    setError('name', nameField.value.trim().length < 2);
  });

  emailField.addEventListener('input', () => {
    hideSuccess();
    setError('email', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim()));
  });

  phoneField.addEventListener('input', () => {
    hideSuccess();
    setError('phone', !HunaValidation.isValidPhone(phoneField.value));
  });

  phoneField.addEventListener('blur', () => {
    phoneField.value = HunaValidation.normalizePhone(phoneField.value) || phoneField.value;
    setError('phone', !HunaValidation.isValidPhone(phoneField.value));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const session = window.HunaAuth?.current?.();
    if (!session) return;

    const nameOk = nameField.value.trim().length >= 2;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim());
    const phoneOk = HunaValidation.isValidPhone(phoneField.value);
    const addressOk = validateAddressGroup();

    setError('name', !nameOk);
    setError('email', !emailOk);
    setError('phone', !phoneOk);
    if (!nameOk || !emailOk || !phoneOk || !addressOk) return;

    const normalizedPhone = HunaValidation.normalizePhone(phoneField.value);
    phoneField.value = normalizedPhone;
    const provinceCode = provinceField.value.trim();
    const wardCode = provinceCode ? wardField.value.trim() : '';
    const address = addressField.value.trim();

    const profile = window.HunaAuth.saveProfile(session.userId, {
      name: nameField.value.trim(),
      email: emailField.value.trim(),
      phone: normalizedPhone,
      provinceCode,
      wardCode,
      address,
    });

    const state = HunaProto.getState();
    state.user = { ...state.user, ...profile, loggedIn: true };
    HunaProto.saveState(state);

    if (okBox) {
      okBox.classList.remove('hidden');
      okBox.classList.add('flex');
    }
  });

  // Tải dữ liệu 34 tỉnh/thành phố 2025 một lần duy nhất rồi kích hoạt Dropdown tìm kiếm tiếng Việt
  window.HunaAddress.loadData().then(() => {
    window.HunaAddress.enhanceSearchableSelect(provinceField, {
      placeholder: 'Chọn Tỉnh/Thành phố',
      searchPlaceholder: 'Tìm Tỉnh/Thành phố…',
    });
    window.HunaAddress.enhanceSearchableSelect(wardField, {
      placeholder: 'Chọn Phường/Xã',
      searchPlaceholder: 'Tìm Phường/Xã/Đặc khu…',
    });
    hydrateFromAccount();
  });
})();
