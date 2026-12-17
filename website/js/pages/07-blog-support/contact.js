(function () {
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const phoneInput = document.getElementById('contact-phone');
  const subjectSelect = document.getElementById('contact-subject');
  const messageInput = document.getElementById('contact-message');
  const privacyCheckbox = document.getElementById('contact-privacy');
  const submitBtn = document.getElementById('contact-submit-btn');
  const submitSpinner = document.getElementById('submit-spinner');
  const submitLabel = document.getElementById('submit-label');
  const successBox = document.getElementById('contact-success-box');
  const errorBanner = document.getElementById('contact-error-banner');
  const resetBtn = document.getElementById('contact-reset-btn');
  const simulateErrorToggle = document.getElementById('simulate-error-toggle');

  function setFieldError(inputEl, errorId, message) {
    const errEl = document.getElementById(errorId);
    if (message) {
      errEl.textContent = message;
      errEl.classList.remove('hidden');
      if (inputEl && inputEl.type !== 'checkbox') {
        inputEl.classList.remove('border-light-outline-variant');
        inputEl.classList.add('border-light-error');
      }
      return false;
    } else {
      errEl.textContent = '';
      errEl.classList.add('hidden');
      if (inputEl && inputEl.type !== 'checkbox') {
        inputEl.classList.remove('border-light-error');
        inputEl.classList.add('border-light-outline-variant');
      }
      return true;
    }
  }

  function validateName() {
    const val = nameInput.value.trim();
    if (!val) return setFieldError(nameInput, 'error-name', 'Vui lòng nhập họ và tên của bạn.');
    return setFieldError(nameInput, 'error-name', '');
  }

  function validateEmail() {
    const val = emailInput.value.trim();
    if (!val) return setFieldError(emailInput, 'error-email', 'Vui lòng nhập địa chỉ email.');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(val)) return setFieldError(emailInput, 'error-email', 'Định dạng email chưa hợp lệ.');
    return setFieldError(emailInput, 'error-email', '');
  }

  function validatePhone() {
    const val = phoneInput.value.trim();
    if (!val) return setFieldError(phoneInput, 'error-phone', '');
    const digits = val.replace(/[\s.-]/g, '');
    if (!/^(0|\+84)\d{8,10}$/.test(digits)) {
      return setFieldError(phoneInput, 'error-phone', 'Số điện thoại không hợp lệ (ví dụ: 0901 234 567).');
    }
    return setFieldError(phoneInput, 'error-phone', '');
  }

  function validateSubject() {
    if (!subjectSelect.value) return setFieldError(subjectSelect, 'error-subject', 'Vui lòng chọn chủ đề liên hệ.');
    return setFieldError(subjectSelect, 'error-subject', '');
  }

  function validateMessage() {
    const val = messageInput.value.trim();
    if (!val) return setFieldError(messageInput, 'error-message', 'Vui lòng nhập nội dung liên hệ.');
    return setFieldError(messageInput, 'error-message', '');
  }

  function validatePrivacy() {
    if (!privacyCheckbox.checked) {
      return setFieldError(privacyCheckbox, 'error-privacy', 'Bạn cần đồng ý với Chính sách bảo mật trước khi gửi.');
    }
    return setFieldError(privacyCheckbox, 'error-privacy', '');
  }

  // Kiểm tra hợp lệ dữ liệu theo thời gian thực
  nameInput.addEventListener('blur', validateName);
  nameInput.addEventListener('input', () => { if (!document.getElementById('error-name').classList.contains('hidden')) validateName(); });
  emailInput.addEventListener('blur', validateEmail);
  emailInput.addEventListener('input', () => { if (!document.getElementById('error-email').classList.contains('hidden')) validateEmail(); });
  phoneInput.addEventListener('blur', validatePhone);
  phoneInput.addEventListener('input', () => { if (!document.getElementById('error-phone').classList.contains('hidden')) validatePhone(); });
  subjectSelect.addEventListener('change', validateSubject);
  messageInput.addEventListener('blur', validateMessage);
  messageInput.addEventListener('input', () => { if (!document.getElementById('error-message').classList.contains('hidden')) validateMessage(); });
  privacyCheckbox.addEventListener('change', validatePrivacy);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorBanner.classList.add('hidden');
    errorBanner.classList.remove('flex');

    const isValid = [
      validateName(),
      validateEmail(),
      validatePhone(),
      validateSubject(),
      validateMessage(),
      validatePrivacy()
    ].every(Boolean);

    if (!isValid) return;

    // Trạng thái đang gửi biểu mẫu
    submitBtn.disabled = true;
    submitSpinner.classList.remove('hidden');
    submitLabel.textContent = 'Đang gửi...';

    setTimeout(function () {
      submitBtn.disabled = false;
      submitSpinner.classList.add('hidden');
      submitLabel.textContent = 'Gửi liên hệ';

      if (simulateErrorToggle.checked) {
        errorBanner.classList.remove('hidden');
        errorBanner.classList.add('flex');
      } else {
        form.classList.add('hidden');
        successBox.classList.remove('hidden');
        successBox.classList.add('flex');
      }
    }, 900);
  });

  resetBtn.addEventListener('click', function () {
    form.reset();
    successBox.classList.add('hidden');
    successBox.classList.remove('flex');
    form.classList.remove('hidden');
  });
})();
