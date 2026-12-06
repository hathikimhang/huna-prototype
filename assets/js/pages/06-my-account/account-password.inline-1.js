(function () {
  const form = document.getElementById('chg-pwd-form');
  if (!form) return;
  const current = document.getElementById('chg-current');
  const next = document.getElementById('chg-new');
  const confirm = document.getElementById('chg-confirm');
  const currentErr = document.getElementById('chg-current-err');
  const nextErr = document.getElementById('chg-new-err');
  const confirmErr = document.getElementById('chg-confirm-err');
  const submit = form.querySelector('button[type="submit"]');
  function validate() {
    const curOk = current.value.length >= 6;
    const newOk = HunaValidation.isStrongPassword(next.value);
    const confOk = newOk && confirm.value === next.value;
    currentErr.classList.toggle('hidden', curOk || !current.value);
    nextErr.textContent = 'Mật khẩu phải có tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường và chữ số.';
    nextErr.classList.toggle('hidden', newOk || !next.value);
    confirmErr.classList.toggle('hidden', confOk || !confirm.value);
    submit.disabled = !(curOk && newOk && confOk);
    return curOk && newOk && confOk;
  }
  [current, next, confirm].forEach((field) => field.addEventListener('input', validate));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;
    const okBox = document.getElementById('chg-pwd-success');
    if (okBox) { okBox.classList.remove('hidden'); okBox.classList.add('flex'); }
    form.reset();
    submit.disabled = true;
  });
})();
