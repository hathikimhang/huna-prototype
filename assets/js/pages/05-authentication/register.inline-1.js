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

  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameOk = fullname.value.trim().length >= 2;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    const pwdOk = password.value.length >= 8;
    const matchOk = pwdOk && confirmPwd.value === password.value;
    const termsOk = terms.checked;

    document.getElementById('reg-fullname-err').classList.toggle('hidden', nameOk);
    document.getElementById('reg-email-err').classList.toggle('hidden', emailOk);
    document.getElementById('reg-password-err').classList.toggle('hidden', pwdOk);
    document.getElementById('reg-confirm-err').classList.toggle('hidden', matchOk);
    document.getElementById('reg-terms-err').classList.toggle('hidden', termsOk);
    if (errBanner) errBanner.classList.add('hidden');
    if (!nameOk || !emailOk || !pwdOk || !matchOk || !termsOk) return;

    if (email.value.trim().toLowerCase() === 'existing@huna.vn') {
      if (errBanner) { errBanner.classList.remove('hidden'); errBanner.classList.add('flex'); }
      return;
    }

    submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Đang tạo tài khoản...';
    if (successBanner) { successBanner.classList.remove('hidden'); successBanner.classList.add('flex'); }
    HunaProto.getState().registrationComplete = true; HunaProto.saveState(HunaProto.getState());
    setTimeout(() => { window.location.href = '../../pages/05-authentication/login.html'; }, 900);
  });
})();
