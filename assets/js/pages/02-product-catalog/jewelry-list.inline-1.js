(function () {
  const sidebar = document.getElementById('filter-sidebar');
  const grid = document.getElementById('product-grid');
  const resultsCount = document.getElementById('results-count');
  const activeBar = document.getElementById('active-filters-bar');
  const activeChips = document.getElementById('active-filter-chips');
  const clearBtns = [document.getElementById('clear-all-filters-btn'), document.getElementById('active-clear-all-btn')];
  const sortSelect = document.getElementById('sort-select');
  const minInput = document.getElementById('price-min-input');
  const maxInput = document.getElementById('price-max-input');
  const minLabel = document.getElementById('price-min-label');
  const maxLabel = document.getElementById('price-max-label');
  const rangeTrack = document.getElementById('price-range-track');
  if (!sidebar || !grid) return;

  const cards = Array.from(grid.querySelectorAll('article'));
  const MIN_LIMIT = 1500000;
  const MAX_LIMIT = 6000000;
  const formatVnd = (n) => Number(n).toLocaleString('vi-VN') + '₫';

  const cardMeta = cards.map((card, idx) => {
    const text = (card.textContent || '').toLowerCase();
    const catLine = (card.querySelector('span.uppercase.tracking-wider')?.textContent || '').toUpperCase();
    const priceEl = Array.from(card.querySelectorAll('.tabular-nums')).find((el) => el.textContent.includes('₫'));
    const price = priceEl ? parseInt(priceEl.textContent.replace(/[^\d]/g, ''), 10) : 3000000;

    let category = 'Nhẫn';
    if (catLine.includes('VÒNG TAY')) category = 'Vòng tay';
    else if (catLine.includes('DÂY CHUYỀN')) category = 'Dây chuyền';
    else if (catLine.includes('BÔNG TAI')) category = 'Bông tai';

    const colors = [];
    if (text.includes('vàng hồng') || text.includes('rose')) colors.push('Rose Gold');
    if (text.includes('champagne')) colors.push('Vàng Champagne');
    if (text.includes('bạc') || text.includes('bạch kim')) colors.push('Bạc');
    if (text.includes('vàng') || !colors.length) colors.push('Vàng kim');

    let material = 'Vàng';
    if (text.includes('bạc')) material = 'Bạc 925';
    else if (text.includes('thép')) material = 'Thép không gỉ';
    else if (text.includes('hợp kim')) material = 'Hợp kim';

    let stone = 'Không đính đá';
    if (text.includes('ngọc trai')) stone = 'Ngọc trai';
    else if (text.includes('kim cương') || text.includes('zircon')) stone = 'Zircon';
    else if (text.includes('đá tự nhiên') || text.includes('đá quý')) stone = 'Đá tự nhiên';

    const tryon = (card.textContent || '').includes('Thử trang sức ảo');
    return { card, idx, price, category, colors, material, stone, tryon, instock: true };
  });

  sidebar.querySelectorAll('.filter-accordion-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      const body = btn.nextElementSibling;
      const chevron = btn.querySelector('.filter-chevron');
      if (body) body.classList.toggle('hidden', expanded);
      if (chevron) chevron.classList.toggle('rotate-180', !expanded);
    });
  });

  function updateSliderUI() {
    if (!minInput || !maxInput) return;
    let minVal = parseInt(minInput.value, 10);
    let maxVal = parseInt(maxInput.value, 10);
    if (minVal > maxVal - 200000) {
      minVal = maxVal - 200000;
      minInput.value = String(minVal);
    }
    if (minLabel) minLabel.textContent = formatVnd(minVal);
    if (maxLabel) maxLabel.textContent = formatVnd(maxVal);
    if (rangeTrack) {
      const leftPct = ((minVal - MIN_LIMIT) / (MAX_LIMIT - MIN_LIMIT)) * 100;
      const rightPct = 100 - ((maxVal - MIN_LIMIT) / (MAX_LIMIT - MIN_LIMIT)) * 100;
      rangeTrack.style.left = leftPct + '%';
      rangeTrack.style.right = rightPct + '%';
    }
  }

  function applyFilters() {
    const checked = (name) => Array.from(sidebar.querySelectorAll(`input[name="${name}"]:checked`)).map((el) => el.value);
    const categories = checked('category');
    const colors = checked('color');
    const materials = checked('material');
    const stones = checked('stone');
    const sizes = checked('size');
    const tryonOnly = checked('tryon').length > 0;
    const instockOnly = checked('instock').length > 0;
    const minPrice = minInput ? parseInt(minInput.value, 10) : MIN_LIMIT;
    const maxPrice = maxInput ? parseInt(maxInput.value, 10) : MAX_LIMIT;
    const priceChanged = minPrice > MIN_LIMIT || maxPrice < MAX_LIMIT;

    const counts = {
      category: categories.length,
      price: priceChanged ? 1 : 0,
      color: colors.length,
      material: materials.length,
      stone: stones.length,
      size: sizes.length,
      tryon: tryonOnly ? 1 : 0,
      instock: instockOnly ? 1 : 0,
    };
    Object.entries(counts).forEach(([group, count]) => {
      const el = sidebar.querySelector(`[data-filter-group="${group}"] .filter-group-count`);
      if (el) {
        el.textContent = `(${count})`;
        el.classList.toggle('hidden', count === 0);
      }
    });

    let visibleCount = 0;
    cardMeta.forEach((m) => {
      const okCat = !categories.length || categories.includes(m.category);
      const okPrice = m.price >= minPrice && m.price <= maxPrice;
      const okColor = !colors.length || colors.some((c) => m.colors.includes(c));
      const okMat = !materials.length || materials.includes(m.material);
      const okStone = !stones.length || stones.includes(m.stone);
      const okTryon = !tryonOnly || m.tryon;
      const okStock = !instockOnly || m.instock;
      const show = okCat && okPrice && okColor && okMat && okStone && okTryon && okStock;
      m.card.classList.toggle('hidden', !show);
      if (show) visibleCount += 1;
    });

    const hasAny = categories.length || priceChanged || colors.length || materials.length || stones.length || sizes.length || tryonOnly || instockOnly;
    if (resultsCount) {
      resultsCount.textContent = !hasAny
        ? 'Hiển thị 1–12 trên 23 sản phẩm'
        : `Hiển thị ${visibleCount} sản phẩm phù hợp`;
    }

    if (activeBar && activeChips) {
      activeChips.innerHTML = '';
      const chips = [];
      ['category', 'color', 'material', 'stone', 'size', 'tryon', 'instock'].forEach((name) => {
        checked(name).forEach((val) => chips.push({ name, val, label: val }));
      });
      if (priceChanged) {
        chips.push({ name: 'price', val: 'price', label: `${formatVnd(minPrice)} – ${formatVnd(maxPrice)}` });
      }
      activeBar.classList.toggle('hidden', chips.length === 0);
      activeBar.classList.toggle('flex', chips.length > 0);
      chips.forEach((chip) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'inline-flex items-center gap-unit-xs px-unit-sm py-unit-xs bg-light-surface-container-low border border-light-outline-variant rounded-xs font-body text-body-sm text-light-on-surface hover:border-light-primary transition-colors duration-state-change';
        btn.innerHTML = `<span>${chip.label}</span><span class="material-symbols-outlined text-body-md text-light-on-surface-variant" aria-hidden="true">close</span>`;
        btn.addEventListener('click', () => {
          if (chip.name === 'price') {
            if (minInput) minInput.value = String(MIN_LIMIT);
            if (maxInput) maxInput.value = String(MAX_LIMIT);
            updateSliderUI();
          } else {
            const box = sidebar.querySelector(`input[name="${chip.name}"][value="${chip.val}"]`);
            if (box) box.checked = false;
          }
          applyFilters();
        });
        activeChips.appendChild(btn);
      });
    }
  }

  sidebar.querySelectorAll('input[type="checkbox"]').forEach((cb) => cb.addEventListener('change', applyFilters));
  if (minInput) minInput.addEventListener('input', () => { updateSliderUI(); applyFilters(); });
  if (maxInput) maxInput.addEventListener('input', () => { updateSliderUI(); applyFilters(); });

  clearBtns.forEach((btn) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      sidebar.querySelectorAll('input[type="checkbox"]').forEach((cb) => { cb.checked = false; });
      if (minInput) minInput.value = String(MIN_LIMIT);
      if (maxInput) maxInput.value = String(MAX_LIMIT);
      updateSliderUI();
      applyFilters();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      const mode = sortSelect.value;
      const sorted = [...cardMeta].sort((a, b) => {
        if (mode === 'price-asc') return a.price - b.price;
        if (mode === 'price-desc') return b.price - a.price;
        if (mode === 'tryon') return Number(b.tryon) - Number(a.tryon) || a.idx - b.idx;
        return a.idx - b.idx;
      });
      sorted.forEach((m) => grid.appendChild(m.card));
    });
  }

  updateSliderUI();
  applyFilters();
})();
