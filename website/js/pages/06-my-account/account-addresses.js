(function () {
  const form = document.getElementById('new-address-form');
  const toggleBtn = document.getElementById('toggle-new-address-btn');
  const cancelBtn = document.getElementById('cancel-new-address-btn');
  const list = document.getElementById('address-cards-list');
  if (toggleBtn && form) toggleBtn.addEventListener('click', () => { form.classList.toggle('hidden'); form.classList.toggle('flex'); });
  if (cancelBtn && form) cancelBtn.addEventListener('click', () => { form.classList.add('hidden'); form.classList.remove('flex'); });
  if (list) {
    list.addEventListener('click', (e) => {
      const card = e.target.closest('.address-card');
      if (!card) return;
      if (e.target.closest('.delete-addr-btn')) card.remove();
    });
  }
  const phoneField = document.getElementById('addr-phone');
  const phoneError = document.getElementById('addr-phone-err');
  const validatePhone = () => { const ok = HunaValidation.isValidPhone(phoneField.value); phoneError.classList.toggle('hidden', ok); return ok; };
  phoneField?.addEventListener('input', validatePhone);
  phoneField?.addEventListener('blur', () => { phoneField.value = HunaValidation.normalizePhone(phoneField.value) || phoneField.value; validatePhone(); });
  if (form && list) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('addr-name').value.trim();
      const phone = document.getElementById('addr-phone').value.trim();
      const prov = document.getElementById('addr-province').value;
      const ward = document.getElementById('addr-ward').value;
      const street = document.getElementById('addr-street').value.trim();
      if (!name || !HunaValidation.isValidPhone(phone) || !prov || !ward || !street) { validatePhone(); return; }
      document.getElementById('addr-phone').value = HunaValidation.normalizePhone(phone);
      const el = document.createElement('article');
      el.className = 'address-card p-unit-lg border border-light-outline-variant bg-light-background rounded-xs flex flex-col justify-between gap-unit-md';
      el.innerHTML = `<div class="flex flex-col gap-unit-xs"><span class="font-body text-title-sm font-semibold text-light-on-surface">${name}</span><span class="font-body text-body-sm text-light-on-surface-variant tabular-nums">${phone}</span><p class="font-body text-body-sm text-light-on-surface-variant">${street}, ${ward}, ${prov}</p></div><div class="flex items-center gap-unit-md pt-unit-xs border-t border-light-outline-variant"><button type="button" class="delete-addr-btn font-body text-label-md font-semibold text-light-error hover:underline">Xóa</button></div>`;
      list.appendChild(el);
      form.reset();
      form.classList.add('hidden');
    });
  }
})();
