/* Hàm kiểm tra dữ liệu đầu vào dùng chung cho các biểu mẫu Prototype. */
(() => {
  const normalizePhone = (value) => {
    const compact = String(value || '').replace(/[\s().-]/g, '');
    if (/^0\d{9}$/.test(compact)) return compact;
    if (/^\+84[1-9]\d{8}$/.test(compact)) return `0${compact.slice(3)}`;
    return null;
  };
  const isStrongPassword = (value) => value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value);
  window.HunaValidation = { normalizePhone, isValidPhone: (value) => normalizePhone(value) !== null, isStrongPassword };
})();
