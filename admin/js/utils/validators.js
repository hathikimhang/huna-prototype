/* HUNA Admin — Hàm tiện ích kiểm tra dữ liệu đầu vào */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
  const isStrongPassword = v => {
    const s = String(v || '');
    return s.length >= 8 && /[A-Za-z]/.test(s) && /[0-9]/.test(s) && !/^\s+$/.test(s);
  };
  const isUrl = v => /^(https?:\/\/\S+|\/\S*)$/i.test(String(v || '').trim());

  const clearErrors = form => {
    if (!form) return;
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('small[id^="error-"], .admin-field-error').forEach(el => {
      el.textContent = '';
    });
  };

  const markErrors = (form, errors) => {
    if (!form || !errors) return;
    for (const [key, message] of Object.entries(errors)) {
      const input = form.elements.namedItem(key);
      if (input && input.setAttribute) {
        input.setAttribute('aria-invalid', 'true');
      }
      const errEl = form.querySelector('#error-' + key) || document.getElementById('error-' + key);
      if (errEl) errEl.textContent = message;
    }
    form.querySelector('[aria-invalid="true"]')?.focus();
  };

  A.validators = { isEmail, isStrongPassword, isUrl, clearErrors, markErrors };
})(window.HunaAdmin);
