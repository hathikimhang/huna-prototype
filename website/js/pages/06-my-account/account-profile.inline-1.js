(function () {
  const form = document.getElementById('profile-form');
  if (!form) return;
  const phoneField = document.getElementById('prof-phone');
  const phoneError = document.getElementById('prof-phone-err');
  const submit = form.querySelector('button[type=submit]');
  const currentProfile = HunaAuth.current();
  if (currentProfile) {
    document.getElementById('prof-name').value = currentProfile.name || '';
    document.getElementById('prof-email').value = currentProfile.email || '';
    phoneField.value = currentProfile.phone || '';
  } else {
    document.getElementById('prof-name').value = '';
    document.getElementById('prof-email').value = '';
    phoneField.value = '';
  }
  const validatePhone = () => { const ok = HunaValidation.isValidPhone(phoneField.value); phoneError.classList.toggle('hidden', ok); if (submit) submit.disabled = !ok; return ok; };
  phoneField.addEventListener('input', validatePhone);
  phoneField.addEventListener('blur', () => { phoneField.value = HunaValidation.normalizePhone(phoneField.value) || phoneField.value; validatePhone(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameOk = document.getElementById('prof-name').value.trim().length >= 2;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(document.getElementById('prof-email').value.trim());
    const phoneOk = validatePhone();
    document.getElementById('prof-name-err').classList.toggle('hidden', nameOk);
    document.getElementById('prof-email-err').classList.toggle('hidden', emailOk);
    document.getElementById('prof-phone-err').classList.toggle('hidden', phoneOk);
    if (!nameOk || !emailOk || !phoneOk) return;
    const profile = HunaAuth.saveProfile(HunaAuth.current().userId, { name: document.getElementById('prof-name').value, email: document.getElementById('prof-email').value, phone: HunaValidation.normalizePhone(phoneField.value) });
    const state = HunaProto.getState();
    state.user = { ...state.user, ...profile, loggedIn: true };
    HunaProto.saveState(state);
    const okBox = document.getElementById('profile-success');
    if (okBox) { okBox.classList.remove('hidden'); okBox.classList.add('flex'); }
  });
})();
