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

  const form = document.getElementById('reset-form');
  const pwd = document.getElementById('reset-password');
  const confirmPwd = document.getElementById('reset-confirm');
  const confirmErr = document.getElementById('reset-confirm-err');
  const submitBtn = document.getElementById('reset-submit-btn');
  const submitLabel = document.getElementById('reset-submit-label');
  const strengthLabel = document.getElementById('strength-label');
  const expiredBanner = document.getElementById('session-expired-banner');
  const bars = [
    document.getElementById('str-bar-1'),
    document.getElementById('str-bar-2'),
    document.getElementById('str-bar-3'),
    document.getElementById('str-bar-4'),
  ];
  if (!form || !pwd || !confirmPwd || !submitBtn) return;

  try {
    if (sessionStorage.getItem('huna_otp_verified') === 'expired' && expiredBanner) {
      expiredBanner.classList.remove('hidden');
      expiredBanner.classList.add('flex');
    }
  } catch (e) {}

  let isSubmitting = false;

  function evaluatePassword() {
    const val = pwd.value;
    const checks = {
      length: val.length >= 8,
      upper: /[A-Z]/.test(val),
      lower: /[a-z]/.test(val),
      digit: /[0-9]/.test(val),
    };

    let score = 0;
    Object.keys(checks).forEach((key) => {
      if (checks[key]) score += 1;
      const item = document.querySelector('[data-rule="' + key + '"]');
      if (!item) return;
      const icon = item.querySelector('.material-symbols-outlined');
      if (checks[key]) {
        item.classList.remove('text-light-on-surface-variant');
        item.classList.add('text-light-on-surface', 'font-medium');
        if (icon) {
          icon.textContent = 'check_circle';
          icon.classList.remove('text-light-outline-variant');
          icon.classList.add('text-light-primary-container');
        }
      } else {
        item.classList.add('text-light-on-surface-variant');
        item.classList.remove('text-light-on-surface', 'font-medium');
        if (icon) {
          icon.textContent = 'radio_button_unchecked';
          icon.classList.add('text-light-outline-variant');
          icon.classList.remove('text-light-primary-container');
        }
      }
    });

    const labels = ['Chưa nhập', 'Yếu', 'Trung bình', 'Khá', 'Mạnh'];
    const activeIdx = val.length === 0 ? 0 : score;
    if (strengthLabel) {
      strengthLabel.textContent = labels[activeIdx];
      strengthLabel.classList.remove('text-light-on-surface-variant', 'text-red-700', 'text-light-primary-container');
      if (activeIdx === 0) strengthLabel.classList.add('text-light-on-surface-variant');
      else if (activeIdx <= 2) strengthLabel.classList.add('text-red-700');
      else strengthLabel.classList.add('text-light-primary-container');
    }

    bars.forEach((bar, i) => {
      if (!bar) return;
      bar.classList.remove('bg-light-outline-variant', 'bg-red-700', 'bg-light-primary', 'bg-light-primary-container');
      if (val.length === 0 || i >= score) {
        bar.classList.add('bg-light-outline-variant');
      } else if (score <= 2) {
        bar.classList.add('bg-red-700');
      } else if (score === 3) {
        bar.classList.add('bg-light-primary');
      } else {
        bar.classList.add('bg-light-primary-container');
      }
    });

    return HunaValidation.isStrongPassword(val);
  }

  function validateForm(showMismatch) {
    const pwdOk = evaluatePassword();
    const hasConfirm = confirmPwd.value.length > 0;
    const matchOk = pwdOk && confirmPwd.value === pwd.value;

    if (showMismatch || hasConfirm) {
      const mismatch = hasConfirm && confirmPwd.value !== pwd.value;
      confirmErr.classList.toggle('hidden', !mismatch);
      confirmPwd.classList.toggle('border-red-700', mismatch);
      confirmPwd.classList.toggle('border-light-outline-variant', !mismatch);
    }

    submitBtn.disabled = !(pwdOk && matchOk) || isSubmitting;
    return pwdOk && matchOk;
  }

  validateForm(false);
  pwd.addEventListener('input', () => validateForm(false));
  confirmPwd.addEventListener('input', () => validateForm(true));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm(true)) return;
    if (sessionStorage.getItem('huna_otp_verified') !== 'true') { HunaProto.toast('Vui lòng xác thực Email OTP mẫu trước.', 'warning'); return; }

    isSubmitting = true;
    submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Đang cập nhật...';

    try {
      sessionStorage.removeItem('huna_otp_verified');
      sessionStorage.removeItem('huna_reset_email');
    } catch (errStorage) {}

    setTimeout(() => {
      window.location.href = '../../pages/05-authentication/reset-password-success.html';
    }, 450);
  });
})();
