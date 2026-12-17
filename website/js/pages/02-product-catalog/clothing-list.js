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
  const MAX_LIMIT = 5500000;

  const formatVnd = (n) => Number(n).toLocaleString('vi-VN') + '₫';

  const cardMeta = cards.map((card, idx) => {
    const text = card.textContent || '';
    const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
    const catLine = (card.querySelector('span.uppercase.tracking-wider')?.textContent || '').toUpperCase();
    const priceEl = Array.from(card.querySelectorAll('.tabular-nums')).find((el) => el.textContent.includes('₫'));
    const price = priceEl ? parseInt(priceEl.textContent.replace(/[^\d]/g, ''), 10) : 2500000;

    const genders = [];
    if (catLine.includes('UNISEX') || catLine.includes('NAM & NỮ')) genders.push('Nam', 'Nữ', 'Unisex');
    else if (catLine.includes('NAM')) genders.push('Nam');
    else if (catLine.includes('NỮ')) genders.push('Nữ');

    let category = 'Áo';
    if (catLine.includes('QUẦN')) category = 'Quần';
    else if (catLine.includes('ĐẦM') || catLine.includes('VÁY')) category = 'Váy/Đầm';
    else if (catLine.includes('KHOÁC') || catLine.includes('BLAZER')) category = 'Áo khoác';
    else if (catLine.includes('BỘ PHỐI') || title.includes('suit')) category = 'Set';

    let material = 'Cotton';
    if (text.toLowerCase().includes('linen')) material = 'Linen';
    else if (text.toLowerCase().includes('lụa') || text.toLowerCase().includes('satin')) material = 'Lụa';
    else if (text.toLowerCase().includes('denim')) material = 'Denim';
    else if (text.toLowerCase().includes('polyester')) material = 'Polyester';

    const colors = [];
    if (text.toLowerCase().includes('trắng') || text.toLowerCase().includes('ngà')) colors.push('Trắng ngà');
    if (text.toLowerCase().includes('be') || text.toLowerCase().includes('cát') || text.toLowerCase().includes('yến mạch') || text.toLowerCase().includes('kem')) colors.push('Be cát');
    if (text.toLowerCase().includes('champagne') || text.toLowerCase().includes('camel')) colors.push('Vàng Champagne');
    if (text.toLowerCase().includes('than chì')) colors.push('Than chì');
    if (!colors.length) colors.push('Trắng ngà', 'Be cát');

    const tryon = text.includes('Thử đồ ảo');
    return { card, idx, price, genders, category, material, colors, tryon, instock: true };
  });

  // Cho phép mở đồng thời nhiều mục Accordion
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
    const genders = checked('gender');
    const categories = checked('category');
    const sizes = checked('size');
    const colors = checked('color');
    const materials = checked('material');
    const tryonOnly = checked('tryon').length > 0;
    const instockOnly = checked('instock').length > 0;
    const minPrice = minInput ? parseInt(minInput.value, 10) : MIN_LIMIT;
    const maxPrice = maxInput ? parseInt(maxInput.value, 10) : MAX_LIMIT;
    const priceChanged = minPrice > MIN_LIMIT || maxPrice < MAX_LIMIT;

    // Nhãn đếm số lượng theo nhóm sản phẩm
    const counts = {
      gender: genders.length,
      category: categories.length,
      price: priceChanged ? 1 : 0,
      size: sizes.length,
      color: colors.length,
      material: materials.length,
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

    // Lọc danh sách thẻ sản phẩm
    let visibleCount = 0;
    cardMeta.forEach((m) => {
      const okGender = !genders.length || genders.some((g) => m.genders.includes(g));
      const okCat = !categories.length || categories.includes(m.category);
      const okPrice = m.price >= minPrice && m.price <= maxPrice;
      const okColor = !colors.length || colors.some((c) => m.colors.includes(c));
      const okMat = !materials.length || materials.includes(m.material);
      const okTryon = !tryonOnly || m.tryon;
      const okStock = !instockOnly || m.instock;
      const okSize = !sizes.length || sizes.some(size => ['S','M','L'].includes(size));
      const show = okGender && okCat && okPrice && okColor && okMat && okTryon && okStock && okSize;
      m.card.classList.toggle('hidden', !show);
      if (show) visibleCount += 1;
    });

    if (resultsCount) {
      resultsCount.textContent = visibleCount === 12 && !genders.length && !categories.length && !priceChanged && !sizes.length && !colors.length && !materials.length && !tryonOnly && !instockOnly
        ? 'Hiển thị 1–12 trên 24 sản phẩm'
        : `Hiển thị ${visibleCount} sản phẩm phù hợp`;
    }

    // Hiển thị các thẻ lọc đang kích hoạt
    if (activeBar && activeChips) {
      activeChips.innerHTML = '';
      const chips = [];
      ['gender', 'category', 'size', 'color', 'material', 'tryon', 'instock'].forEach((name) => {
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
