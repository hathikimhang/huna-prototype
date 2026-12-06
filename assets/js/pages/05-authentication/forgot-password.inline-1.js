(function () {
  const form = document.getElementById('forgot-form');
  const email = document.getElementById('forgot-email');
  const err = document.getElementById('forgot-email-err');
  const submitBtn = document.getElementById('forgot-submit-btn');
  const submitLabel = document.getElementById('forgot-submit-label');
  if (!form || !email || !submitBtn) return;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let isSubmitting = false;

  function validateEmail(showError) {
    const val = email.value.trim();
    const isEmpty = val.length === 0;
    const isValid = !isEmpty && emailRegex.test(val);
    submitBtn.disabled = !isValid || isSubmitting;

    if (showError) {
      if (isEmpty) {
        err.textContent = 'Vui lòng nhập địa chỉ Email.';
      } else if (!isValid) {
        err.textContent = 'Địa chỉ Email không đúng định dạng. Vui lòng kiểm tra lại.';
      }
      err.classList.toggle('hidden', isValid);
      email.classList.toggle('border-red-700', !isValid);
      email.classList.toggle('border-light-outline-variant', isValid);
    } else if (isValid) {
      err.classList.add('hidden');
      email.classList.remove('border-red-700');
      email.classList.add('border-light-outline-variant');
    }
    return isValid;
  }

  email.addEventListener('input', () => validateEmail(false));
  email.addEventListener('blur', () => {
    if (email.value.trim().length > 0) validateEmail(true);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const ok = validateEmail(true);
    if (!ok) return;

    isSubmitting = true;
    submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Đang gửi mã...';

    const trimmed = email.value.trim();
    try {
      sessionStorage.setItem('huna_reset_email', 'demo@huna.example'); sessionStorage.setItem('huna_otp_expires', String(Date.now()+120000));
      sessionStorage.removeItem('huna_otp_verified');
    } catch (errStorage) {}

    setTimeout(() => {
      window.location.href = '../../pages/05-authentication/email-otp.html';
    }, 450);
  });
})();
