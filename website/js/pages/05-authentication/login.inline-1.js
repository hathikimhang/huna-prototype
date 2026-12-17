(function () {
  document.querySelectorAll('.toggle-password').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const icon = btn.querySelector('.material-symbols-outlined');
      if (!input) return;
      const isPwd = input.type === 'password';
      input.type = isPwd ? 'text' : 'password';
      if (icon) icon.textContent = isPwd ? 'visibility_off' : 'visibility';
      btn.setAttribute('aria-label', isPwd ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu');
    });
  });

  const form = document.getElementById('login-form');
  const email = document.getElementById('login-email');
  const password = document.getElementById('login-password');
  const emailErr = document.getElementById('login-email-err');
  const pwdErr = document.getElementById('login-password-err');
  const errBanner = document.getElementById('login-error-banner');
  const submitBtn = document.getElementById('login-submit-btn');
  const submitLabel = document.getElementById('login-submit-label');

  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    const pwdOk = password.value.length >= 6;
    emailErr.classList.toggle('hidden', emailOk);
    pwdErr.classList.toggle('hidden', pwdOk);
    email.classList.toggle('border-light-error', !emailOk);
    password.classList.toggle('border-light-error', !pwdOk);
    if (errBanner) errBanner.classList.add('hidden');
    if (!emailOk || !pwdOk) return;

    if (email.value.trim().toLowerCase() === 'wrong@huna.vn') {
      if (errBanner) {
        errBanner.classList.remove('hidden');
        errBanner.classList.add('flex');
      }
      return;
    }

    submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Đang đăng nhập...';
    try {
      const state = HunaProto.getState();
      const profile = HunaAuth.getProfile(email.value.trim());
      const session = HunaAuth.login({ userId: email.value.trim(), email: email.value.trim(), name: profile?.name || '', phone: profile?.phone || '' });
      state.user = { ...state.user, loggedIn: true, userId: session.userId, name: session.name, email: session.email };
      HunaProto.saveState(state);
    } catch (err) {}
    setTimeout(() => {
      window.location.href = '../../pages/06-my-account/account-overview.html';
    }, 600);
  });
})();
