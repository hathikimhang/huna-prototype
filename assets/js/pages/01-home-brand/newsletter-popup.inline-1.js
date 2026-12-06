(function () {
  const overlay = document.getElementById('newsletter-overlay');
  const wrapper = document.getElementById('newsletter-popup-wrapper');
  const closeBtn = document.getElementById('newsletter-close-btn');
  const form = document.getElementById('newsletter-form');
  const emailInput = document.getElementById('newsletter-email');
  const consentCheckbox = document.getElementById('newsletter-consent');
  const submitBtn = document.getElementById('newsletter-submit-btn');
  const errorMsg = document.getElementById('newsletter-error');
  const successBox = document.getElementById('newsletter-success');
  if (!form || !emailInput || !consentCheckbox || !submitBtn) return;

  const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  function updateButtonState() {
    const ready = isValidEmail(emailInput.value) && consentCheckbox.checked;
    submitBtn.disabled = !ready;
    submitBtn.classList.toggle('opacity-50', !ready);
    submitBtn.classList.toggle('cursor-not-allowed', !ready);
    submitBtn.classList.toggle('hover:bg-light-primary-container', ready);
  }

  function validateEmailField(showError) {
    const val = emailInput.value.trim();
    const invalid = val.length > 0 && !isValidEmail(val);
    if (errorMsg) errorMsg.classList.toggle('hidden', !(showError && invalid));
    emailInput.classList.toggle('border-light-error', showError && invalid);
    emailInput.classList.toggle('border-light-outline-variant', !(showError && invalid));
  }

  emailInput.addEventListener('input', () => {
    validateEmailField(false);
    updateButtonState();
  });
  emailInput.addEventListener('blur', () => validateEmailField(true));
  consentCheckbox.addEventListener('change', updateButtonState);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!isValidEmail(emailInput.value)) {
      validateEmailField(true);
      return;
    }
    if (!consentCheckbox.checked) return;
    form.classList.add('hidden');
    if (successBox) {
      successBox.classList.remove('hidden');
      successBox.classList.add('flex');
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (overlay) overlay.classList.add('hidden');
      if (wrapper) wrapper.classList.add('hidden');
    });
  }

  updateButtonState();
})();
