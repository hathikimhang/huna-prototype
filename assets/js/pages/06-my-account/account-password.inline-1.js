(function () {
  const form = document.getElementById('chg-pwd-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const curOk = document.getElementById('chg-current').value.length >= 6;
    const newVal = document.getElementById('chg-new').value;
    const newOk = newVal.length >= 8;
    const confOk = newOk && document.getElementById('chg-confirm').value === newVal;
    document.getElementById('chg-current-err').classList.toggle('hidden', curOk);
    document.getElementById('chg-new-err').classList.toggle('hidden', newOk);
    document.getElementById('chg-confirm-err').classList.toggle('hidden', confOk);
    if (!curOk || !newOk || !confOk) return;
    const okBox = document.getElementById('chg-pwd-success');
    if (okBox) { okBox.classList.remove('hidden'); okBox.classList.add('flex'); }
    form.reset();
  });
})();
