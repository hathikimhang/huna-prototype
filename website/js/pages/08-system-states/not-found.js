(function () {
  const form = document.getElementById('not-found-search-form');
  const input = document.getElementById('not-found-search-input');
  const hint = document.getElementById('not-found-search-hint');

  input.addEventListener('input', () => {
    if (input.value.trim()) hint.classList.add('hidden');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) {
      hint.classList.remove('hidden');
      input.focus();
      return;
    }
    window.location.href = '../../pages/02-product-catalog/search-results.html?q=' + encodeURIComponent(q);
  });
})();
