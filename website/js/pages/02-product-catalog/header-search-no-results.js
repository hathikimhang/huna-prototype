(function () {
  const INITIAL_STATE = 'empty'; // Trạng thái tìm kiếm: 'closed' | 'open' | 'loading' | 'one' | 'multi' | 'empty'
  const INITIAL_QUERY = 'Túi xách da cá sấu';

  const PRODUCTS = [
    { id: 'p1', name: 'Áo Sơ Mi Linen Trắng Ngà', category: 'Áo sơ mi', group: 'clothing', price: 1850000, oldPrice: null, badge: 'MỚI', tryon: true, img: '/assets/images/products/clothing/linen-clothing-pexels-22441297.webp', hoverImg: '/assets/images/products/clothing/woman-blazer-pexels-7578401.webp' },
    { id: 'p2', name: 'Áo Sơ Mi Lụa Cổ Đức', category: 'Áo sơ mi', group: 'clothing', price: 1650000, oldPrice: 1950000, badge: '-15%', tryon: true, img: '/assets/images/products/clothing/linen-clothing-pexels-22441297.webp', hoverImg: '/assets/images/products/clothing/linen-clothing-pexels-22441297.webp' },
    { id: 'p3', name: 'Áo Blazer Linen Cát', category: 'Áo khoác', group: 'clothing', price: 3250000, oldPrice: null, badge: 'NỔI BẬT', tryon: true, img: '/assets/images/products/clothing/woman-blazer-pexels-4816596.webp', hoverImg: '/assets/images/products/clothing/woman-blazer-pexels-7578401.webp' },
    { id: 'p4', name: 'Đầm Lụa Midi Cổ Đổ', category: 'Đầm', group: 'clothing', price: 2950000, oldPrice: null, badge: 'MỚI', tryon: true, img: '/assets/images/products/clothing/linen-clothing-pexels-7789137.webp', hoverImg: '/assets/images/products/clothing/linen-clothing-pexels-7789137.webp' },
    { id: 'p5', name: 'Đầm Lụa Dự Tiệc Lumina', category: 'Đầm', group: 'clothing', price: 3450000, oldPrice: null, badge: null, tryon: true, img: '/assets/images/virtual-tryon/jewelry-model-pexels-14030665.webp', hoverImg: '/assets/images/products/clothing/linen-clothing-pexels-7789137.webp' },
    { id: 'p6', name: 'Áo Len Cashmere Cổ Tròn', category: 'Áo', group: 'clothing', price: 1890000, oldPrice: null, badge: null, tryon: true, img: '/assets/images/products/clothing/linen-clothing-pexels-22441297.webp', hoverImg: '/assets/images/products/clothing/linen-clothing-pexels-17281873.webp' },
    { id: 'p7', name: 'Quần Tây Wool Ống Suông', category: 'Quần', group: 'clothing', price: 2120000, oldPrice: 2500000, badge: '-15%', tryon: true, img: '/assets/images/products/clothing/woman-blazer-pexels-8483832.webp', hoverImg: '/assets/images/products/clothing/woman-blazer-pexels-8483832.webp' },
    { id: 'p8', name: 'Nhẫn Bạc Đính Đá Solitaire', category: 'Nhẫn bạc', group: 'jewelry', price: 2950000, oldPrice: null, badge: 'MỚI', tryon: true, img: '/assets/images/products/jewelry/diamond-ring-pexels-10976653.webp', hoverImg: '/assets/images/products/jewelry/diamond-ring-pexels-12427696.webp' },
    { id: 'p9', name: 'Vòng Tay Bản Vàng Điêu Khắc', category: 'Vòng tay', group: 'jewelry', price: 3690000, oldPrice: null, badge: 'NỔI BẬT', tryon: true, img: '/assets/images/products/jewelry/gold-bracelet-pexels-38827915.webp', hoverImg: '/assets/images/products/jewelry/gold-bracelet-pexels-38827915.webp' },
    { id: 'p10', name: 'Lắc Tay Bạc Thanh Mảnh', category: 'Vòng tay', group: 'jewelry', price: 1950000, oldPrice: null, badge: null, tryon: false, img: '/assets/images/products/jewelry/gold-bracelet-pexels-34399115.webp', hoverImg: '/assets/images/products/jewelry/gold-bracelet-pexels-34399115.webp' },
    { id: 'p11', name: 'Hoa Tai Ngọc Trai Akoya', category: 'Hoa tai', group: 'jewelry', price: 1850000, oldPrice: null, badge: null, tryon: true, img: '/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp', hoverImg: '/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp' }
  ];

  const el = (id) => document.getElementById(id);
  const formatVND = (n) => n.toLocaleString('vi-VN') + 'đ';
  const normalizeVi = (str) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

  let isOpen = false;
  let debounceTimer = null;
  let searchSeq = 0;

  function setPanelState(mode, query, results) {
    const hc = el('hero-content');
    if (hc) hc.classList.toggle('invisible', isOpen && (mode === 'results' || mode === 'loading'));
    ['search-state-suggested', 'search-state-loading', 'search-state-results', 'search-state-empty'].forEach((id) => {
      el(id).classList.add('hidden');
      el(id).classList.remove('flex');
    });

    const clearBtn = el('header-search-clear');
    if (query && query.trim().length > 0) {
      clearBtn.classList.remove('hidden');
      clearBtn.classList.add('inline-flex');
    } else {
      clearBtn.classList.add('hidden');
      clearBtn.classList.remove('inline-flex');
    }

    if (mode === 'suggested') {
      el('search-state-suggested').classList.remove('hidden');
      el('search-state-suggested').classList.add('flex');
    } else if (mode === 'loading') {
      el('search-state-loading').classList.remove('hidden');
      el('search-state-loading').classList.add('flex');
    } else if (mode === 'results') {
      el('search-state-results').classList.remove('hidden');
      el('search-state-results').classList.add('flex');
      renderResults(query, results);
    } else if (mode === 'empty') {
      el('search-state-empty').classList.remove('hidden');
      el('search-state-empty').classList.add('flex');
      el('live-search-empty-desc').textContent = `Không tìm thấy sản phẩm phù hợp với từ khóa ‘${query}’. Vui lòng thử tìm kiếm bằng từ khóa khác.`;
    }
  }

  function renderResults(query, list) {
    el('live-search-summary').textContent = `Tìm thấy ${list.length} sản phẩm cho từ khóa ‘${query}’`;
    const displayList = list.slice(0, 4);
    const grid = el('live-search-grid');

    grid.innerHTML = displayList.map((p) => `
      <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="flex flex-col justify-between gap-unit-sm h-full">
        <div class="flex flex-col gap-unit-sm">
          <a href="../../pages/02-product-catalog/product-detail-clothing.html" class="relative w-full aspect-square bg-light-surface-container-low overflow-hidden group block">
            <img src="${p.img}" alt="${p.name}" class="w-full h-full object-cover object-center transition-transform duration-card-hover ease-card-hover group-hover:scale-105">
            <button type="button" onclick="event.preventDefault();" aria-label="Thêm ${p.name} vào yêu thích" class="absolute top-2 left-2 w-8 h-8 rounded-md bg-light-background/90 text-light-on-surface flex items-center justify-center hover:text-light-primary-container transition-colors">
              <span class="material-symbols-outlined text-title-md icon-weight-light" aria-hidden="true">favorite</span>
            </button>
            ${p.badge ? `<div class="absolute top-0 right-0 p-unit-xs"><span class="bg-light-on-surface text-light-background px-unit-sm py-unit-xs font-body text-label-md font-semibold uppercase" data-design-text-token="label-md">${p.badge}</span></div>` : ''}
          </a>
          <div class="flex flex-col gap-unit-xs">
            <span class="font-body text-label-sm uppercase tracking-wider text-light-on-surface/80" data-design-text-token="label-sm">${p.category}</span>
            <a href="../../pages/02-product-catalog/product-detail-clothing.html" class="font-body text-title-md font-medium text-light-on-surface hover:text-light-primary-container transition-colors line-clamp-1" data-design-text-token="title-md">${p.name}</a>
            <div class="flex items-baseline gap-unit-sm">
              <span class="font-body text-title-md font-bold text-light-on-surface tabular-nums" data-design-text-token="title-md">${formatVND(p.price)}</span>
              ${p.oldPrice ? `<span class="font-body text-body-sm text-light-on-surface-variant line-through tabular-nums" data-design-text-token="body-sm">${formatVND(p.oldPrice)}</span>` : ''}
            </div>
          </div>
        </div>
        <footer class="flex flex-col gap-unit-xs pt-unit-xs">
          ${p.tryon ? `
            <a href="../../pages/03-virtual-tryon/try-on-clothing-mvp.html?type=${p.group}&product=${p.id}" class="w-full inline-flex items-center justify-center gap-unit-xs bg-light-primary text-light-on-primary px-unit-sm py-unit-xs rounded-xs font-body text-label-md font-semibold hover:opacity-90 transition-opacity">
              <span class="material-symbols-outlined text-title-sm" aria-hidden="true">auto_awesome</span>
              <span data-design-text-token="label-md">Thử ảo ngay</span>
            </a>
          ` : ''}
          <button type="button" data-add-cart="${p.name}" data-add-price="${p.price}" data-add-img="${p.img}" class="btn-search-add-cart w-full inline-flex items-center justify-center gap-unit-xs border border-light-outline-variant bg-light-background text-light-on-surface hover:border-light-primary px-unit-sm py-unit-xs rounded-xs font-body text-label-md font-semibold transition-colors">
            <span data-design-text-token="label-md">Thêm vào giỏ</span>
          </button>
        </footer>
      </article>
    `).join('');

    const viewAllWrap = el('live-search-view-all-wrap');
    if (list.length > 4) {
      viewAllWrap.classList.remove('hidden');
      viewAllWrap.classList.add('flex');
      el('btn-view-all-text').textContent = `Xem tất cả kết quả (${list.length})`;
      el('btn-view-all-results').href = `../../pages/02-product-catalog/search-results.html?q=${encodeURIComponent(query)}`;
    } else {
      viewAllWrap.classList.add('hidden');
      viewAllWrap.classList.remove('flex');
    }

    document.querySelectorAll('.btn-search-add-cart').forEach((btn) => {
      btn.addEventListener('click', () => {
        closePanel();
        openMiniCart(btn.getAttribute('data-add-cart'), Number(btn.getAttribute('data-add-price')), btn.getAttribute('data-add-img'));
      });
    });
  }

  function openMiniCart(name, price, img) {
    const body = el('mini-cart-body');
    body.innerHTML = `
      <div class="flex items-center gap-unit-sm p-unit-sm border border-light-outline-variant rounded-xs">
        <img src="${img}" alt="${name}" class="w-14 h-16 object-cover rounded-xs shrink-0">
        <div class="flex flex-col min-w-0">
          <span class="font-body text-body-sm font-semibold text-light-on-surface truncate">${name}</span>
          <span class="font-body text-body-sm text-light-on-surface-variant tabular-nums">${formatVND(price)}</span>
        </div>
      </div>
    `;
    el('mini-cart-drawer').classList.remove('hidden');
    el('mini-cart-drawer').classList.add('flex');
  }
  el('btn-close-minicart').addEventListener('click', () => {
    el('mini-cart-drawer').classList.add('hidden');
    el('mini-cart-drawer').classList.remove('flex');
  });

  function performSearch(rawQuery) {
    const q = (rawQuery || '').trim();
    if (!q) { setPanelState('suggested', '', []); return; }
    const seq = ++searchSeq;
    setPanelState('loading', q, []);
    setTimeout(() => {
      if (seq !== searchSeq) return;
      const nq = normalizeVi(q);
      const matches = PRODUCTS.filter((p) => normalizeVi(p.name).includes(nq) || normalizeVi(p.category).includes(nq));
      if (matches.length > 0) setPanelState('results', q, matches);
      else setPanelState('empty', q, []);
    }, 300);
  }

  function openPanel() {
    isOpen = true;
    el('expandable-search-panel').classList.remove('hidden');
    el('header-search-trigger').setAttribute('aria-expanded', 'true');
    el('header-search-input').focus();
  }

  function closePanel(restoreFocus) {
    isOpen = false;
    if (el('hero-content')) el('hero-content').classList.remove('invisible');
    el('expandable-search-panel').classList.add('hidden');
    el('header-search-trigger').setAttribute('aria-expanded', 'false');
    if (restoreFocus) el('header-search-trigger').focus();
  }

  el('header-search-trigger').addEventListener('click', () => {
    if (isOpen) closePanel(true);
    else {
      el('header-search-input').value = '';
      setPanelState('suggested', '', []);
      openPanel();
    }
  });

  el('header-search-close').addEventListener('click', () => closePanel(true));

  el('header-search-clear').addEventListener('click', () => {
    el('header-search-input').value = '';
    setPanelState('suggested', '', []);
    el('header-search-input').focus();
  });

  el('header-search-input').addEventListener('input', (e) => {
    const val = e.target.value;
    if (debounceTimer) clearTimeout(debounceTimer);
    if (!val.trim()) { setPanelState('suggested', '', []); return; }
    debounceTimer = setTimeout(() => performSearch(val), 300);
  });

  el('header-search-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = el('header-search-input').value.trim();
      if (q) window.location.href = `../../pages/02-product-catalog/search-results.html?q=${encodeURIComponent(q)}`;
    }
  });

  document.querySelectorAll('.suggested-keyword-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kw = btn.getAttribute('data-keyword');
      el('header-search-input').value = kw;
      performSearch(kw);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closePanel(true);
  });

  document.addEventListener('click', (e) => {
    if (isOpen && !el('header-search-wrapper').contains(e.target)) closePanel(false);
  });

  // Áp dụng trạng thái hiển thị ban đầu của màn hình
  if (INITIAL_STATE !== 'closed') {
    el('expandable-search-panel').classList.remove('hidden');
    el('header-search-trigger').setAttribute('aria-expanded', 'true');
    isOpen = true;
    el('header-search-input').value = INITIAL_QUERY;
    if (INITIAL_STATE === 'open') setPanelState('suggested', '', []);
    else if (INITIAL_STATE === 'loading') setPanelState('loading', INITIAL_QUERY, []);
    else if (INITIAL_STATE === 'one') setPanelState('results', INITIAL_QUERY, PRODUCTS.filter((p) => p.id === 'p8'));
    else if (INITIAL_STATE === 'multi') setPanelState('results', INITIAL_QUERY, PRODUCTS.slice(0, 6));
    else if (INITIAL_STATE === 'empty') setPanelState('empty', INITIAL_QUERY, []);
  }
})();
