(function () {
  const form = document.getElementById('profile-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameOk = document.getElementById('prof-name').value.trim().length >= 2;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(document.getElementById('prof-email').value.trim());
    const phoneOk = /^0\d{9}$/.test(document.getElementById('prof-phone').value.replace(/\s+/g, ''));
    document.getElementById('prof-name-err').classList.toggle('hidden', nameOk);
    document.getElementById('prof-email-err').classList.toggle('hidden', emailOk);
    document.getElementById('prof-phone-err').classList.toggle('hidden', phoneOk);
    if (!nameOk || !emailOk || !phoneOk) return;
    const okBox = document.getElementById('profile-success');
    if (okBox) { okBox.classList.remove('hidden'); okBox.classList.add('flex'); }
  });
})();
