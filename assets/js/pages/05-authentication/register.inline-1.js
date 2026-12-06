(function () {
  document.querySelectorAll('.toggle-password').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const icon = btn.querySelector('.material-symbols-outlined');
      if (!input) return;
      const isPwd = input.type === 'password';
      input.type = isPwd ? 'text' : 'password';
      if (icon) icon.textContent = isPwd ? 'visibility_off' : 'visibility';
    });
  });

  const form = document.getElementById('register-form');
  const fullname = document.getElementById('reg-fullname');
  const email = document.getElementById('reg-email');
  const password = document.getElementById('reg-password');
  const confirmPwd = document.getElementById('reg-confirm');
  const terms = document.getElementById('reg-terms');
  const errBanner = document.getElementById('register-error-banner');
  const successBanner = document.getElementById('register-success-banner');
  const submitBtn = document.getElementById('reg-submit-btn');
  const submitLabel = document.getElementById('reg-submit-label');
  const phone = document.getElementById('reg-phone');
  const phoneError = document.getElementById('reg-phone-err');
  const passwordError = document.getElementById('reg-password-err');
  const confirmError = document.getElementById('reg-confirm-err');

  function validateRealtime() {
    const phoneOk = !phone.value.trim() || HunaValidation.isValidPhone(phone.value);
    const passwordOk = HunaValidation.isStrongPassword(password.value);
    const confirmOk = confirmPwd.value === password.value;
    phoneError?.classList.toggle('hidden', phoneOk);
    passwordError?.classList.toggle('hidden', passwordOk);
    confirmError?.classList.toggle('hidden', confirmOk);
    submitBtn.disabled = !(fullname.value.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) && phoneOk && passwordOk && confirmOk && terms.checked);
    return { phoneOk, passwordOk, confirmOk };
  }
  [fullname, email, phone, password, confirmPwd, terms].forEach((field) => field.addEventListener('input', validateRealtime));
  terms.addEventListener('change', validateRealtime);
  validateRealtime();
  phone.addEventListener('blur', () => { if (phone.value.trim()) phone.value = HunaValidation.normalizePhone(phone.value) || phone.value; });

  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameOk = fullname.value.trim().length >= 2;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    const pwdOk = HunaValidation.isStrongPassword(password.value);
    const phoneOk = !phone.value.trim() || HunaValidation.isValidPhone(phone.value);
    const matchOk = pwdOk && confirmPwd.value === password.value;
    const termsOk = terms.checked;

    document.getElementById('reg-fullname-err').classList.toggle('hidden', nameOk);
    document.getElementById('reg-email-err').classList.toggle('hidden', emailOk);
    phoneError?.classList.toggle('hidden', phoneOk);
    document.getElementById('reg-password-err').classList.toggle('hidden', pwdOk);
    document.getElementById('reg-confirm-err').classList.toggle('hidden', matchOk);
    document.getElementById('reg-terms-err').classList.toggle('hidden', termsOk);
    if (errBanner) errBanner.classList.add('hidden');
    if (!nameOk || !emailOk || !phoneOk || !pwdOk || !matchOk || !termsOk) return;

    if (email.value.trim().toLowerCase() === 'existing@huna.vn') {
      if (errBanner) { errBanner.classList.remove('hidden'); errBanner.classList.add('flex'); }
      return;
    }

    submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Đang tạo tài khoản...';
    if (successBanner) { successBanner.classList.remove('hidden'); successBanner.classList.add('flex'); }
    HunaAuth.saveProfile(email.value.trim(), { name: fullname.value.trim(), email: email.value.trim(), phone: phone.value.trim() ? HunaValidation.normalizePhone(phone.value) : '' });
    HunaProto.getState().registrationComplete = true; HunaProto.saveState(HunaProto.getState());
    setTimeout(() => { window.location.href = '../../pages/05-authentication/login.html'; }, 900);
  });
})();
