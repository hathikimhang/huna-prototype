(function () {
  const boxes = Array.from(document.querySelectorAll('.otp-box'));
  const form = document.getElementById('otp-form');
  const submitBtn = document.getElementById('otp-submit-btn');
  const submitLabel = document.getElementById('otp-submit-label');
  const feedback = document.getElementById('otp-feedback');
  const resendBtn = document.getElementById('resend-otp-btn');
  const countdownEl = document.getElementById('resend-countdown');
  const maskedEmailEl = document.getElementById('masked-email');

  function maskEmail(email) {
    const parts = email.split('@');
    if (parts.length !== 2) return 'mi***@huna.vn';
    const name = parts[0];
    const visible = name.slice(0, Math.min(2, name.length));
    return visible + '***@' + parts[1];
  }

  try {
    const storedEmail = sessionStorage.getItem('huna_reset_email');
    if (storedEmail && maskedEmailEl) {
      maskedEmailEl.textContent = maskEmail(storedEmail);
    }
  } catch (e) {}

  let isVerifying = false;
  let attempts = 0;
  let countdown = 59;
  let timerId = null;

  function startCountdown(seconds) {
    if (timerId) clearInterval(timerId);
    countdown = seconds;
    updateCountdownUI();
    if (seconds <= 0) return;
    timerId = setInterval(() => {
      countdown -= 1;
      updateCountdownUI();
      if (countdown <= 0) {
        clearInterval(timerId);
        timerId = null;
      }
    }, 1000);
  }

  function updateCountdownUI() {
    if (countdown > 0) {
      resendBtn.disabled = true;
      countdownEl.textContent = '(' + countdown + 's)';
      countdownEl.classList.remove('hidden');
    } else {
      resendBtn.disabled = false;
      countdownEl.textContent = '';
      countdownEl.classList.add('hidden');
    }
  }

  function getOtpValue() {
    return boxes.map((b) => b.value).join('');
  }

  function setBoxStyle(mode) {
    boxes.forEach((b) => {
      b.classList.remove('border-red-700', 'border-light-primary', 'border-light-outline-variant', 'bg-light-surface-container-low');
      if (mode === 'error') {
        b.classList.add('border-red-700');
      } else if (b.value) {
        b.classList.add('border-light-primary', 'bg-light-surface-container-low');
      } else {
        b.classList.add('border-light-outline-variant');
      }
    });
  }

  function showFeedback(message, type) {
    if (!message) {
      feedback.classList.add('hidden');
      feedback.textContent = '';
      return;
    }
    feedback.textContent = message;
    feedback.classList.remove('hidden', 'text-red-700', 'text-light-primary-container');
    feedback.classList.add(type === 'success' ? 'text-light-primary-container' : 'text-red-700');
  }

  function syncSubmitState() {
    const val = getOtpValue();
    submitBtn.disabled = val.length !== 6 || isVerifying;
    setBoxStyle('normal');
  }

  boxes.forEach((box, idx) => {
    box.addEventListener('input', (e) => {
      const digits = e.target.value.replace(/\D/g, '');
      box.value = digits.slice(-1);
      showFeedback('');
      if (box.value && idx < boxes.length - 1) {
        boxes[idx + 1].focus();
      }
      syncSubmitState();
    });

    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && idx > 0) {
        boxes[idx - 1].value = '';
        boxes[idx - 1].focus();
        syncSubmitState();
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        boxes[idx - 1].focus();
      } else if (e.key === 'ArrowRight' && idx < boxes.length - 1) {
        boxes[idx + 1].focus();
      }
    });

    box.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 6);
      if (!pasted) return;
      pasted.split('').forEach((ch, i) => {
        if (boxes[i]) boxes[i].value = ch;
      });
      showFeedback('');
      syncSubmitState();
      const nextIdx = Math.min(pasted.length, boxes.length - 1);
      boxes[nextIdx].focus();
    });
  });

  resendBtn.addEventListener('click', () => {
    if (resendBtn.disabled) return;
    boxes.forEach((b) => { b.value = ''; });
    attempts = 0;
    syncSubmitState();
    showFeedback('Mã Email OTP giả lập mới: 123456. Không gửi email thật.', 'success');
    sessionStorage.setItem('huna_otp_expires', String(Date.now()+120000));
    startCountdown(60);
    boxes[0].focus();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isVerifying) return;
    const code = getOtpValue();
    if (code.length !== 6) return;

    isVerifying = true;
    submitBtn.disabled = true;
    submitLabel.textContent = 'Đang xác thực...';

    setTimeout(() => {
      isVerifying = false;
      submitLabel.textContent = 'Xác nhận';

      if (Date.now() > Number(sessionStorage.getItem('huna_otp_expires') || Date.now()+120000)) { showFeedback('Mã đã hết hạn. Vui lòng gửi lại mã.', 'error'); submitBtn.disabled = false; return; }
      if (code === '123456') {
        try {
          sessionStorage.setItem('huna_otp_verified', 'true');
        } catch (errStorage) {}
        window.location.href = '../../pages/05-authentication/reset-password.html';
        return;
      }

      attempts += 1;
      setBoxStyle('error');
      if (attempts >= 5) {
        showFeedback('Bạn đã thực hiện quá nhiều lần xác thực. Vui lòng thử lại sau.', 'error');
        submitBtn.disabled = true;
        return;
      }

      if (code === '000000') {
        showFeedback('Mã xác thực đã hết hạn. Vui lòng yêu cầu mã mới.', 'error');
        startCountdown(0);
      } else {
        showFeedback('Mã xác thực không chính xác. Vui lòng thử lại.', 'error');
      }
      submitBtn.disabled = false;
    }, 400);
  });

  document.querySelectorAll('[data-demo-state]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const state = btn.getAttribute('data-demo-state');
      attempts = 0;
      if (state === 'default') {
        boxes.forEach((b) => { b.value = ''; });
        showFeedback('');
        syncSubmitState();
        startCountdown(59);
      } else if (state === 'filled') {
        '123456'.split('').forEach((ch, i) => { boxes[i].value = ch; });
        showFeedback('');
        syncSubmitState();
      } else if (state === 'invalid') {
        '482910'.split('').forEach((ch, i) => { boxes[i].value = ch; });
        setBoxStyle('error');
        showFeedback('Mã xác thực không chính xác. Vui lòng thử lại.', 'error');
        submitBtn.disabled = false;
      } else if (state === 'expired') {
        '000000'.split('').forEach((ch, i) => { boxes[i].value = ch; });
        setBoxStyle('error');
        showFeedback('Mã xác thực đã hết hạn. Vui lòng yêu cầu mã mới.', 'error');
        startCountdown(0);
        submitBtn.disabled = false;
      } else if (state === 'resend') {
        boxes.forEach((b) => { b.value = ''; });
        syncSubmitState();
        showFeedback('Mã Email OTP giả lập mới: 123456. Không gửi email thật.', 'success');
        sessionStorage.setItem('huna_otp_expires', String(Date.now()+120000));
    startCountdown(60);
      }
    });
  });

  startCountdown(59);
})();
