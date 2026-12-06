(function () {
  const tabs = document.querySelectorAll('.order-tab');
  const cards = document.querySelectorAll('.order-card');
  const emptyBox = document.getElementById('orders-empty-state');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      tabs.forEach((t) => {
        const active = t === tab;
        t.className = active
          ? 'order-tab px-unit-md py-unit-xs rounded-xs bg-light-on-surface text-light-on-primary-container font-body text-label-md font-semibold'
          : 'order-tab px-unit-md py-unit-xs rounded-xs border border-light-outline-variant bg-light-background text-light-on-surface-variant hover:text-light-on-surface font-body text-label-md font-semibold';
      });
      let visible = 0;
      cards.forEach((c) => {
        const show = filter === 'all' || c.dataset.status === filter;
        c.classList.toggle('hidden', !show);
        if (show) visible++;
      });
      if (emptyBox) {
        emptyBox.classList.toggle('hidden', visible > 0);
        emptyBox.classList.toggle('flex', visible === 0);
      }
    });
  });
})();
