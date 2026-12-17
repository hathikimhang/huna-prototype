
(function () {
  if (window.__HUNA_PROTO_INIT__) return;
  window.__HUNA_PROTO_INIT__ = true;

  const STORAGE_KEY = 'huna_proto_state_v1';

  const CATALOG = [
    {
      id: 'p1', group: 'apparel', category: 'Váy lụa • Trang phục', name: 'Đầm Lụa Midi Cổ Đổ', price: '2.950.000₫', priceNum: 2950000, image: '/assets/images/products/clothing/linen-clothing-pexels-7789137.webp', variant: 'Kem Ngà / S', tryon: true, inStock: true, stock: 18,
      attributes: [{ key: 'color', label: 'Màu sắc', values: ['Kem Ngà', 'Hồng Phấn'] }, { key: 'size', label: 'Kích cỡ', values: ['S', 'M', 'L'] }],
      variants: [
        { color: 'Kem Ngà', size: 'S', stock: 5 }, { color: 'Kem Ngà', size: 'M', stock: 6 }, { color: 'Kem Ngà', size: 'L', stock: 2 },
        { color: 'Hồng Phấn', size: 'S', stock: 3 }, { color: 'Hồng Phấn', size: 'M', stock: 2 }, { color: 'Hồng Phấn', size: 'L', stock: 0 }
      ]
    },
    {
      id: 'p2', group: 'jewelry', category: 'Vòng tay • Trang sức', name: 'Vòng Tay Kim Cương Mảnh', price: '4.250.000₫', priceNum: 4250000, image: '/assets/images/products/jewelry/gold-bracelet-pexels-34399115.webp', variant: 'Vàng 18K / 16cm', tryon: true, inStock: true, stock: 10,
      attributes: [{ key: 'size', label: 'Chu vi cổ tay', values: ['15cm', '16cm', '17cm'] }],
      variants: [{ size: '15cm', stock: 3 }, { size: '16cm', stock: 5 }, { size: '17cm', stock: 2 }]
    },
    {
      id: 'p3', group: 'apparel', category: 'Áo khoác • Trang phục', name: 'Áo Blazer Linen Cát', price: '3.250.000₫', priceNum: 3250000, image: '/assets/images/products/clothing/woman-blazer-pexels-4816596.webp', variant: 'Be Cát / M', tryon: true, inStock: true, stock: 14,
      attributes: [{ key: 'color', label: 'Màu sắc', values: ['Be Cát', 'Trắng Ngà', 'Đen Than'] }, { key: 'size', label: 'Kích cỡ', values: ['XS', 'S', 'M', 'L'] }],
      variants: [
        { color: 'Be Cát', size: 'XS', stock: 2 }, { color: 'Be Cát', size: 'S', stock: 4 }, { color: 'Be Cát', size: 'M', stock: 5 }, { color: 'Be Cát', size: 'L', stock: 3 },
        { color: 'Trắng Ngà', size: 'S', stock: 3 }, { color: 'Trắng Ngà', size: 'M', stock: 4 },
        { color: 'Đen Than', size: 'M', stock: 2 }, { color: 'Đen Than', size: 'L', stock: 1 }
      ]
    },
    { id: 'p4', group: 'jewelry', category: 'Khuyên tai • Trang sức', name: 'Khuyên Tai Ngọc Trai Lumina', price: '1.850.000₫', priceNum: 1850000, image: '/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp', variant: 'Vàng Hồng 18K', tryon: true, inStock: true, stock: 12, variants: [] },
    {
      id: 'p5', group: 'apparel', category: 'Áo len • Trang phục', name: 'Áo Len Cashmere Cổ Tròn', price: '2.450.000₫', priceNum: 2450000, image: '/assets/images/products/clothing/linen-clothing-pexels-22441297.webp', variant: 'Yến Mạch / M', tryon: true, inStock: true, stock: 9,
      attributes: [{ key: 'color', label: 'Màu sắc', values: ['Yến Mạch', 'Kem Sữa'] }, { key: 'size', label: 'Kích cỡ', values: ['S', 'M', 'L'] }],
      variants: [{ color: 'Yến Mạch', size: 'S', stock: 2 }, { color: 'Yến Mạch', size: 'M', stock: 4 }, { color: 'Kem Sữa', size: 'M', stock: 3 }]
    },
    {
      id: 'p6', group: 'jewelry', category: 'Nhẫn • Trang sức', name: 'Nhẫn Vàng 18K Dáng Mảnh', price: '2.150.000₫', priceNum: 2150000, image: '/assets/images/products/jewelry/diamond-ring-pexels-10976653.webp', variant: 'Vàng 18K / Size 6', tryon: true, inStock: true, stock: 8,
      attributes: [{ key: 'size', label: 'Cỡ nhẫn', values: ['Size 5', 'Size 6', 'Size 7'] }],
      variants: [{ size: 'Size 5', stock: 2 }, { size: 'Size 6', stock: 4 }, { size: 'Size 7', stock: 2 }]
    },
    {
      id: 'p7', group: 'jewelry', category: 'Dây chuyền • Trang sức', name: 'Dây Chuyền Mặt Tối Giản', price: '2.650.000₫', priceNum: 2650000, image: '/assets/images/products/jewelry/gold-necklace-pexels-4889719.webp', variant: 'Vàng 18K / 45cm', tryon: true, inStock: true, stock: 7,
      attributes: [{ key: 'size', label: 'Độ dài dây', values: ['40cm', '45cm'] }],
      variants: [{ size: '40cm', stock: 3 }, { size: '45cm', stock: 4 }]
    },
    {
      id: 'p8', group: 'apparel', category: 'Áo sơ mi • Trang phục', name: 'Áo Sơ Mi Linen Trắng', price: '1.750.000₫', priceNum: 1750000, image: '/assets/images/products/clothing/linen-clothing-pexels-22441297.webp', variant: 'Trắng Ngà / M', tryon: true, inStock: true, stock: 11,
      attributes: [{ key: 'size', label: 'Kích cỡ', values: ['S', 'M', 'L'] }],
      variants: [{ size: 'S', stock: 3 }, { size: 'M', stock: 5 }, { size: 'L', stock: 3 }]
    }
  ];

  const DEFAULT_STATE = {
    user: { loggedIn: false, userId: null, name: '', email: '', phone: '' },
    wishlist: ['p1', 'p4'],
    cart: [
      { id: 'p1', name: 'Đầm Lụa Midi Cổ Đổ', price: '2.950.000₫', priceNum: 2950000, image: '/assets/images/products/clothing/linen-clothing-pexels-7789137.webp', variant: 'Kem Ngà / S', qty: 1, selected: true, tryon: true },
      { id: 'p3', name: 'Áo Blazer Linen Cát', price: '3.250.000₫', priceNum: 3250000, image: '/assets/images/products/clothing/woman-blazer-pexels-4816596.webp', variant: 'Be Cát / M', qty: 1, selected: true, tryon: true }
    ],
    searchQuery: '',
    tryonProductId: null,
    lastOrder: {
      id: 'HN-2026-0891',
      date: '05/12/2026',
      status: 'Đang xử lý',
      paymentMethod: 'COD',
      paymentStatus: 'Chưa thanh toán',
      total: '6.200.000₫'
    }
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.cart) || !Array.isArray(parsed.wishlist)) return structuredClone(DEFAULT_STATE);
      const merged = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
      const session = window.HunaAuth?.current?.();
      merged.user = session ? { ...merged.user, loggedIn: true, userId: session.userId, name: session.name, email: session.email, phone: session.phone } : { ...merged.user, loggedIn: false, userId: null };
      return merged;
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function saveState(st) {
    try {
      // Chỉ lưu thông tin định danh mẫu; dữ liệu cá nhân nhập vào chỉ tồn tại trong bộ nhớ của tab hiện tại.
      const safe = structuredClone(st);
      const auth = window.HunaAuth?.current?.();
      safe.user = auth ? { loggedIn: true, userId: auth.userId, name: auth.name, email: auth.email, phone: auth.phone } : { loggedIn: false, userId: null, name: '', email: '', phone: '' };
      delete safe.user.password;
      delete safe.checkoutInformation;
      delete safe.profile;
      const serialized = JSON.stringify(safe);
      if (localStorage.getItem(STORAGE_KEY) !== serialized) localStorage.setItem(STORAGE_KEY, serialized);
      window.dispatchEvent(new Event('huna:state'));
    } catch (e) {}
  }

  let state = loadState();
  window.addEventListener('huna:auth', (event) => {
    const session = event.detail;
    state.user = session ? { ...state.user, loggedIn: true, userId: session.userId, name: session.name, email: session.email, phone: session.phone } : { ...state.user, loggedIn: false, userId: null };
    saveState(state);
    syncBadges();
  });
  for (const p of Object.values(state.products || {})) { const item = CATALOG.find(x => x.id === p.id); if(item) Object.assign(item,p); else CATALOG.push(p); }

  function formatVnd(num) {
    return Number(num || 0).toLocaleString('vi-VN') + '₫';
  }

  // Hệ thống thông báo nổi (Toast)
  function ensureToastContainer() {
    let c = document.getElementById('huna-toast-container');
    if (!c) {
      c = document.createElement('div');
      c.id = 'huna-toast-container';
      c.className = 'fixed bottom-6 right-6 z-[90] flex flex-col gap-2 pointer-events-none max-w-sm';
      document.body.appendChild(c);
    }
    return c;
  }

  function showToast(message, type) {
    const c = ensureToastContainer();
    const t = document.createElement('div');
    const icon = type === 'error' ? 'error' : type === 'warning' ? 'warning' : 'check_circle';
    const bg = type === 'error' ? 'bg-light-error text-light-on-error' : 'bg-light-on-surface text-light-background';
    t.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg font-body text-body-sm ${bg} huna-animate-dropdown`;
    t.innerHTML = `<span class="material-symbols-outlined text-title-md" aria-hidden="true">${icon}</span><span>${message}</span>`;
    c.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transform = 'translateY(6px)';
      setTimeout(() => t.remove(), 220);
    }, 2800);
  }

  // Hộp thoại xác nhận hành động
  function showConfirm(title, message, onConfirm, confirmLabel) {
    const existing = document.getElementById('huna-confirm-modal');
    if (existing) existing.remove();
    const modal = document.createElement('div');
    modal.id = 'huna-confirm-modal';
    modal.className = 'fixed inset-0 z-[95] flex items-center justify-center p-4 bg-light-on-surface/45 backdrop-blur-xs huna-animate-fade';
    modal.innerHTML = `
      <div class="w-full max-w-md bg-light-background border border-light-outline-variant/50 rounded-2xl shadow-xl p-6 flex flex-col gap-4 huna-animate-modal" role="dialog" aria-modal="true">
        <div class="flex items-start justify-between gap-3">
          <h3 class="font-headline text-title-lg font-semibold text-light-on-surface">${title}</h3>
          <button type="button" data-huna-cancel class="w-8 h-8 rounded-md inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low">
            <span class="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>
        <p class="font-body text-body-md text-light-on-surface-variant">${message}</p>
        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" data-huna-cancel class="px-5 py-2.5 rounded-md border border-light-outline-variant text-light-on-surface font-body text-label-lg font-medium hover:bg-light-surface-container-low">Hủy</button>
          <button type="button" data-huna-ok class="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg font-semibold hover:bg-light-primary-container">${confirmLabel || 'Xác nhận'}</button>
        </div>
      </div>
    `;
    const close = () => modal.remove();
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-huna-cancel]')) close();
      if (e.target.closest('[data-huna-ok]')) {
        close();
        if (typeof onConfirm === 'function') onConfirm();
      }
    });
    document.body.appendChild(modal);
  }

  // Đồng bộ số lượng trên các badge
  function syncBadges() {
    const totalQty = (state.cart || []).reduce((sum, item) => sum + (item.qty || 1), 0);
    const wishCount = (state.wishlist || []).length;

    const cartBtn = document.querySelector('header button[aria-label*="Giỏ hàng"], header a[aria-label*="Giỏ hàng"]');
    if (cartBtn) {
      cartBtn.setAttribute('aria-label', `Giỏ hàng (${totalQty} sản phẩm)`);
      const badge = cartBtn.querySelector('[data-design-text-token="label-sm"], span:last-child');
      if (badge && badge !== cartBtn.querySelector('.material-symbols-outlined')) {
        badge.textContent = String(totalQty);
      }
    }

    const wishBtn = document.querySelector('header button[aria-label*="yêu thích"], header a[aria-label*="yêu thích"]');
    if (wishBtn) {
      wishBtn.setAttribute('aria-label', `Danh sách yêu thích (${wishCount} sản phẩm)`);
      const badge = wishBtn.querySelector('[data-design-text-token="label-sm"], span:last-child');
      if (badge && badge !== wishBtn.querySelector('.material-symbols-outlined')) {
        badge.textContent = String(wishCount);
      }
    }
  }

  // Đóng gọn toàn bộ lớp phủ đang mở
  function closeAllOverlays(except) {
    if (except !== 'search') {
      const sp = document.getElementById('huna-global-search-panel');
      if (sp) sp.classList.add('hidden');
    }
    if (except !== 'account') {
      const ad = document.getElementById('huna-global-account-dropdown');
      if (ad) ad.classList.add('hidden');
    }
    if (except !== 'cart') {
      closeMiniCart();
    }
  }

  // Khung tìm kiếm mở rộng trên Header toàn trang
  function toggleHeaderSearch() {
    // Nếu trang đã có khung tìm kiếm riêng (như các màn hình header-search-*), ưu tiên giữ cơ chế sẵn có
    const nativePanel = document.getElementById('search-panel') || document.getElementById('header-search-panel');
    if (nativePanel && !nativePanel.id.startsWith('huna-global')) {
      nativePanel.classList.toggle('hidden');
      const inp = nativePanel.querySelector('input');
      if (inp && !nativePanel.classList.contains('hidden')) setTimeout(() => inp.focus(), 50);
      return;
    }

    let panel = document.getElementById('huna-global-search-panel');
    if (!panel) {
      const header = document.querySelector('header');
      if (!header) return;
      panel = document.createElement('div');
      panel.id = 'huna-global-search-panel';
      panel.className = 'hidden fixed left-0 right-0 z-[75] bg-light-background border-b border-light-outline-variant/50 shadow-xl huna-animate-dropdown';
      panel.style.top = header.getBoundingClientRect().bottom + 'px';
      panel.innerHTML = `
        <div class="max-w-[1440px] mx-auto px-6 md:px-12 py-6 flex flex-col gap-5">
          <div class="flex items-center gap-3 border-b border-light-outline-variant pb-3">
            <span class="material-symbols-outlined text-title-lg text-light-on-surface-variant">search</span>
            <input id="huna-search-input" type="text" placeholder="Tìm kiếm trang phục, trang sức, bộ sưu tập..." class="flex-1 bg-transparent font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none">
            <button type="button" id="huna-search-clear" class="hidden text-body-sm font-body text-light-on-surface-variant hover:text-light-primary px-2">Xóa</button>
            <button type="button" id="huna-search-close" aria-label="Đóng tìm kiếm" class="w-9 h-9 rounded-md inline-flex items-center justify-center hover:bg-light-surface-container-low text-light-on-surface">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>
          <div id="huna-search-suggestions" class="flex flex-wrap items-center gap-2">
            <span class="font-body text-body-sm text-light-on-surface-variant mr-1">Gợi ý:</span>
            ${['Đầm lụa', 'Blazer Linen', 'Vàng 18K', 'Ngọc trai', 'Nhẫn'].map(k =>
              `<button type="button" data-huna-kw="${k}" class="px-3.5 py-1.5 rounded-md bg-light-surface-container-low hover:bg-light-secondary-container text-light-on-surface font-body text-body-sm">${k}</button>`
            ).join('')}
          </div>
          <div id="huna-search-results" class="hidden"></div>
        </div>
      `;
      document.body.appendChild(panel);

      const input = panel.querySelector('#huna-search-input');
      const clearBtn = panel.querySelector('#huna-search-clear');
      const closeBtn = panel.querySelector('#huna-search-close');
      const sugg = panel.querySelector('#huna-search-suggestions');
      const resBox = panel.querySelector('#huna-search-results');
      let timer = null;

      function runSearch(q) {
        const rawQuery = q.trim();
        const trimmed = rawQuery.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
        state.searchQuery = rawQuery;
        saveState(state);
        if (!trimmed) {
          clearBtn.classList.add('hidden');
          sugg.classList.remove('hidden');
          resBox.classList.add('hidden');
          resBox.innerHTML = '';
          return;
        }
        clearBtn.classList.remove('hidden');
        sugg.classList.add('hidden');
        resBox.classList.remove('hidden');
        resBox.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">${[1,2,3,4].map(() => `<div class="h-56 rounded-xl huna-skeleton"></div>`).join('')}</div>`;
        clearTimeout(timer);
        timer = setTimeout(() => {
          const ql = trimmed.toLowerCase();
          const matches = CATALOG.filter(p => p.name.toLowerCase().includes(ql) || (p.category || '').toLowerCase().includes(ql));
          if (matches.length === 0) {
            resBox.innerHTML = `
              <div class="py-8 text-center flex flex-col items-center gap-2">
                <span class="material-symbols-outlined text-display-sm text-light-on-surface-variant">search_off</span>
                <p class="font-body text-body-md text-light-on-surface">Không tìm thấy sản phẩm phù hợp với "${trimmed}"</p>
                <a href="../../pages/02-product-catalog/search-results-empty.html?q=${encodeURIComponent(trimmed)}" class="mt-2 px-5 py-2 rounded-md border border-light-outline-variant font-body text-label-md hover:bg-light-surface-container-low">Xem trang tìm kiếm</a>
              </div>`;
            return;
          }
          const shown = matches.slice(0, 4);
          resBox.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              ${shown.map(p => `
                <a href="../../pages/02-product-catalog/product-detail-clothing.html?id=${p.id}" class="group flex flex-col gap-2 p-3 rounded-xl border border-light-outline-variant/40 bg-light-surface hover:border-light-primary/40">
                  <div class="aspect-[4/3] rounded-lg overflow-hidden bg-light-surface-container-low">
                    <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
                  </div>
                  <span class="font-body text-label-sm text-light-on-surface-variant uppercase">${p.category}</span>
                  <h4 class="font-headline text-title-sm font-medium text-light-on-surface group-hover:text-light-primary">${p.name}</h4>
                  <span class="font-body text-body-md font-semibold text-light-primary tabular-nums">${p.price}</span>
                </a>
              `).join('')}
            </div>
            ${matches.length > 4 ? `<div class="mt-4 flex justify-end"><a href="../../pages/02-product-catalog/search-results.html?q=${encodeURIComponent(trimmed)}" class="inline-flex items-center gap-1.5 font-body text-label-lg font-semibold text-light-primary hover:underline">Xem tất cả ${matches.length} kết quả <span class="material-symbols-outlined text-title-sm">arrow_forward</span></a></div>` : ''}
          `;
        }, 220);
      }

      input.addEventListener('input', (e) => runSearch(e.target.value));
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && input.value.trim()) {
          const q = input.value.trim();
          const hasMatch = CATALOG.some(p => p.name.toLowerCase().includes(q.toLowerCase()) || (p.category || '').toLowerCase().includes(q.toLowerCase()));
          window.location.href = (hasMatch ? '../../pages/02-product-catalog/search-results.html' : '../../pages/02-product-catalog/search-results-empty.html') + '?q=' + encodeURIComponent(q);
        }
      });
      clearBtn.addEventListener('click', () => { input.value = ''; runSearch(''); input.focus(); });
      closeBtn.addEventListener('click', () => closeAllOverlays());
      panel.querySelectorAll('[data-huna-kw]').forEach(btn => {
        btn.addEventListener('click', () => {
          input.value = btn.getAttribute('data-huna-kw');
          runSearch(input.value);
          input.focus();
        });
      });
    }

    const willOpen = panel.classList.contains('hidden');
    closeAllOverlays(willOpen ? 'search' : null);
    if (willOpen) {
      const header = document.querySelector('header');
      if (header) panel.style.top = Math.max(0, header.getBoundingClientRect().bottom) + 'px';
      panel.classList.remove('hidden');
      const inp = panel.querySelector('#huna-search-input');
      if (inp) setTimeout(() => inp.focus(), 40);
    }
  }

  // Menu thả xuống Tài khoản dùng chung toàn trang
  function toggleAccountDropdown(anchorBtn) {
    let dd = document.getElementById('huna-global-account-dropdown');
    if (dd) {
      const willOpen = dd.classList.contains('hidden');
      closeAllOverlays(willOpen ? 'account' : null);
      if (willOpen) dd.classList.remove('hidden');
      return;
    }
    dd = document.createElement('div');
    dd.id = 'huna-global-account-dropdown';
    dd.className = 'fixed z-[80] w-64 bg-light-background border border-light-outline-variant/50 rounded-2xl shadow-xl py-2 huna-animate-dropdown';
    const rect = anchorBtn.getBoundingClientRect();
    dd.style.top = (rect.bottom + 8) + 'px';
    dd.style.right = Math.max(16, window.innerWidth - rect.right) + 'px';

    function renderAccountMenu() {
      if (state.user && state.user.loggedIn) {
        dd.innerHTML = `
          <div class="px-4 py-3 border-b border-light-outline-variant/40 flex items-center gap-3">
            <span class="huna-account-avatar">${window.HunaAuth?.getAvatarInitials(state.user.name)||''}</span>
            <div class="min-w-0"><p class="font-headline text-title-sm font-semibold text-light-on-surface">${state.user.name||''}</p>
            <p class="font-body text-body-sm text-light-on-surface-variant truncate">${state.user.email}</p>
            </div>
          </div>
          <a href="../../pages/06-my-account/account-overview.html" class="flex items-center gap-2.5 px-4 py-2.5 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary"><span class="material-symbols-outlined text-title-md">dashboard</span>Tài khoản của tôi</a>
          <a href="../../pages/06-my-account/account-orders.html" class="flex items-center gap-2.5 px-4 py-2.5 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary"><span class="material-symbols-outlined text-title-md">package_2</span>Đơn hàng của tôi</a>
          <a href="../../pages/06-my-account/account-profile.html" class="flex items-center gap-2.5 px-4 py-2.5 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary"><span class="material-symbols-outlined text-title-md">person</span>Thông tin cá nhân</a>
          <div class="my-1 border-t border-light-outline-variant/40"></div>
          <button type="button" data-huna-logout class="w-full flex items-center gap-2.5 px-4 py-2.5 font-body text-body-md text-light-error hover:bg-light-surface-container-low text-left"><span class="material-symbols-outlined text-title-md">logout</span>Đăng xuất</button>
        `;
      } else {
        dd.innerHTML = `
          <div class="px-4 py-2.5 border-b border-light-outline-variant/40">
            <p class="font-body text-label-sm uppercase tracking-wider text-light-on-surface-variant">Tài khoản Huna</p>
          </div>
          <a href="../../pages/05-authentication/login.html" class="flex items-center gap-2.5 px-4 py-2.5 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary"><span class="material-symbols-outlined text-title-md">login</span>Đăng nhập</a>
          <a href="../../pages/05-authentication/register.html" class="flex items-center gap-2.5 px-4 py-2.5 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary"><span class="material-symbols-outlined text-title-md">person_add</span>Đăng ký</a>
          <a href="../../pages/04-shopping-checkout/order-lookup.html" class="flex items-center gap-2.5 px-4 py-2.5 font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary"><span class="material-symbols-outlined text-title-md">local_shipping</span>Tra cứu đơn hàng</a>
          <div class="my-1 border-t border-light-outline-variant/40"></div>
          <button type="button" data-huna-reset-demo class="w-full flex items-center gap-2.5 px-4 py-2 font-body text-body-sm text-light-on-surface-variant hover:bg-light-surface-container-low text-left"><span class="material-symbols-outlined text-title-sm">restart_alt</span>Đặt lại dữ liệu mẫu</button>
        `;
      }
    }

    renderAccountMenu();
    closeAllOverlays('account');
    document.body.appendChild(dd);

    dd.addEventListener('click', (e) => {
      if (e.target.closest('[data-huna-logout]')) {
        closeAllOverlays();
        showConfirm('Đăng xuất tài khoản', 'Bạn có chắc chắn muốn đăng xuất? Giỏ hàng hiện tại của bạn vẫn sẽ được giữ nguyên.', () => {
          window.HunaAuth?.logout();
          state.user.loggedIn = false;
          state.user.userId = null;
          saveState(state);
          renderAccountMenu();
          showToast('Đã đăng xuất tài khoản');
          if (window.location.pathname.includes('/06-my-account/')) {
            window.location.href = '../../pages/05-authentication/login.html';
          }
        }, 'Đăng xuất');
      }
      if (e.target.closest('[data-huna-reset-demo]')) {
        localStorage.removeItem(STORAGE_KEY);
        window.HunaAuth?.logout();
        ['mira_latest_order','huna_reset_email','huna_otp_verified','huna_otp_expires'].forEach(k => sessionStorage.removeItem(k));
        state = loadState();
        syncBadges();
        closeAllOverlays();
        showToast('Đã khôi phục dữ liệu mẫu ban đầu');
      }
    });
  }

  // Ngăn kéo giỏ hàng nhanh (Mini Cart Drawer) toàn trang
  function openMiniCart() {
    let drawer = document.getElementById('huna-global-mini-cart');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'huna-global-mini-cart';
      drawer.className = 'hidden fixed inset-0 z-[85] bg-light-on-surface/40 backdrop-blur-xs flex justify-end huna-animate-fade';
      document.body.appendChild(drawer);

      drawer.addEventListener('click', (e) => {
        if (e.target === drawer || e.target.closest('[data-huna-close-cart]')) {
          closeMiniCart();
          return;
        }
        const inc = e.target.closest('[data-huna-qty-inc]');
        const dec = e.target.closest('[data-huna-qty-dec]');
        const rem = e.target.closest('[data-huna-remove]');
        if (inc) {
          const idx = Number(inc.getAttribute('data-huna-qty-inc'));
          if (state.cart[idx]) { state.cart[idx].qty += 1; saveState(state); renderMiniCart(); syncBadges(); }
        } else if (dec) {
          const idx = Number(dec.getAttribute('data-huna-qty-dec'));
          if (state.cart[idx] && state.cart[idx].qty > 1) { state.cart[idx].qty -= 1; saveState(state); renderMiniCart(); syncBadges(); }
        } else if (rem) {
          const idx = Number(rem.getAttribute('data-huna-remove'));
          state.cart.splice(idx, 1);
          saveState(state);
          renderMiniCart();
          syncBadges();
          showToast('Đã xóa sản phẩm khỏi giỏ hàng');
        }
      });
    }

    drawer._hunaScrollY = window.scrollY;

    function renderMiniCart() {
      const totalQty = state.cart.reduce((s, i) => s + (i.qty || 1), 0);
      const subtotal = state.cart.reduce((s, i) => s + (i.priceNum || 0) * (i.qty || 1), 0);
      drawer.innerHTML = `
        <aside class="w-full max-w-md h-full bg-light-background shadow-2xl flex flex-col huna-animate-drawer" role="dialog" aria-label="Giỏ hàng nhanh">
          <div class="flex items-center justify-between px-6 py-5 border-b border-light-outline-variant/40">
            <h2 class="font-headline text-title-lg font-semibold text-light-on-surface">Giỏ hàng (${totalQty})</h2>
            <button type="button" data-huna-close-cart aria-label="Đóng giỏ hàng" class="w-9 h-9 rounded-md inline-flex items-center justify-center hover:bg-light-surface-container-low text-light-on-surface">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>
          <div class="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
            ${state.cart.length === 0 ? `
              <div class="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
                <span class="material-symbols-outlined text-display-md text-light-on-surface-variant/60">shopping_bag</span>
                <p class="font-headline text-title-md text-light-on-surface">Giỏ hàng đang trống</p>
                <p class="font-body text-body-sm text-light-on-surface-variant max-w-xs">Hãy khám phá các thiết kế trang phục và trang sức tinh xảo từ Huna.</p>
                <a href="../../pages/02-product-catalog/clothing-list.html" class="mt-2 px-6 py-2.5 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg font-semibold hover:bg-light-primary-container">Khám phá ngay</a>
              </div>
            ` : state.cart.map((item, idx) => `
              <div class="flex gap-3.5 pb-4 border-b border-light-outline-variant/30">
                <a href="../../pages/02-product-catalog/product-detail-clothing.html?id=${item.id}" class="w-20 h-24 rounded-lg overflow-hidden bg-light-surface-container-low shrink-0">
                  <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover">
                </a>
                <div class="flex-1 flex flex-col justify-between">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <a href="../../pages/02-product-catalog/product-detail-clothing.html?id=${item.id}" class="font-headline text-title-sm font-medium text-light-on-surface hover:text-light-primary">${item.name}</a>
                      <p class="font-body text-body-sm text-light-on-surface-variant">${item.variant || ''}</p>
                    </div>
                    <button type="button" data-huna-remove="${idx}" aria-label="Xóa sản phẩm" class="text-light-on-surface-variant hover:text-light-error">
                      <span class="material-symbols-outlined text-title-md">delete</span>
                    </button>
                  </div>
                  <div class="flex items-center justify-between pt-2">
                    <div class="inline-flex items-center border border-light-outline-variant rounded-md">
                      <button type="button" data-huna-qty-dec="${idx}" class="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary">−</button>
                      <span class="px-2.5 font-body text-body-sm tabular-nums">${item.qty}</span>
                      <button type="button" data-huna-qty-inc="${idx}" class="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary">+</button>
                    </div>
                    <span class="font-body text-body-md font-semibold text-light-primary tabular-nums">${formatVnd(item.priceNum * item.qty)}</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
          ${state.cart.length > 0 ? `
            <div class="px-6 py-5 border-t border-light-outline-variant/40 bg-light-surface-container-low/50 flex flex-col gap-3">
              <div class="flex items-center justify-between">
                <span class="font-body text-body-md text-light-on-surface-variant">Tạm tính</span>
                <span class="font-headline text-title-lg font-semibold text-light-on-surface tabular-nums">${formatVnd(subtotal)}</span>
              </div>
              <div class="grid grid-cols-2 gap-3 pt-1">
                <a href="../../pages/04-shopping-checkout/shopping-cart.html" class="inline-flex items-center justify-center py-3 px-4 rounded-md border border-light-primary text-light-primary font-body text-label-lg font-semibold hover:bg-light-primary/5">Xem giỏ hàng</a>
                <a href="../../pages/04-shopping-checkout/checkout.html" class="inline-flex items-center justify-center py-3 px-4 rounded-md bg-light-primary text-light-on-primary font-body text-label-lg font-semibold hover:bg-light-primary-container">Thanh toán</a>
              </div>
            </div>
          ` : ''}
        </aside>
      `;
    }

    closeAllOverlays('cart');
    renderMiniCart();
    drawer.classList.remove('hidden');
  }

  function closeMiniCart() {
    const drawer = document.getElementById('huna-global-mini-cart');
    if (!drawer || drawer.classList.contains('hidden')) return;
    drawer.classList.add('hidden');
    const scrollY = Number.isFinite(drawer._hunaScrollY) ? drawer._hunaScrollY : window.scrollY;
    requestAnimationFrame(() => window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' }));
  }

  // Gắn điều hướng cho các liên kết Header và Footer toàn trang
  function wireGlobalNavigation() {
    const path = window.location.pathname;

    // Liên kết điều hướng trên Header
    document.querySelectorAll('header a, header [role="menuitem"]').forEach(el => {
      const txt = (el.textContent || '').trim().toLowerCase();
      const href = el.getAttribute('href') || '';
      if (el.querySelector('img') && (href === '#' || href === '#top' || href.includes('MiraHome'))) {
        el.setAttribute('href', '../../pages/01-home-brand/home.html');
      } else if (href.startsWith('#')) {
        if (txt.includes('về chúng tôi')) el.setAttribute('href', '../../pages/01-home-brand/about.html');
        else if (txt.includes('trang phục') && !txt.includes('thử')) el.setAttribute('href', '../../pages/02-product-catalog/clothing-list.html');
        else if (txt.includes('trang sức') && !txt.includes('thử')) el.setAttribute('href', '../../pages/02-product-catalog/jewelry-list.html');
        else if (txt.includes('bộ sưu tập')) el.setAttribute('href', '../../pages/02-product-catalog/collection-list.html');
        else if (txt.includes('thử trang phục')) el.setAttribute('href', '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=apparel');
        else if (txt.includes('thử trang sức')) el.setAttribute('href', '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=jewelry');
        else if (txt.includes('thử kết hợp')) el.setAttribute('href', '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=combo');
        else if (txt.includes('hướng dẫn')) el.setAttribute('href', '../../pages/03-virtual-tryon/try-on-guide.html');
      }
      // Làm nổi bật trạng thái đang chọn
      if (
        (path.includes('fe02-about-us') && txt === 'về chúng tôi') ||
        (path.includes('fe04-shop-clothing') && txt === 'trang phục') ||
        (path.includes('fe09-shop-jewelry') && txt === 'trang sức') ||
        ((path.includes('all-collections') || path.includes('collection-detail')) && txt === 'bộ sưu tập') ||
        (path.includes('virtual-tryon-clothing') && txt.includes('phòng thử đồ ảo')) ||
        (path.includes('virtual-tryon-guide') && txt.includes('hướng dẫn'))
      ) {
        el.classList.add('text-light-primary', 'font-semibold');
      }
    });

    // Các nút tiện ích trên Header
    const searchBtn = document.querySelector('header button[aria-label*="Tìm kiếm"]');
    if (searchBtn && !document.getElementById('header-search-trigger')) searchBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleHeaderSearch(); });

    const accountBtn = document.querySelector('header button[aria-label*="Tài khoản"], header a[aria-label*="Tài khoản"]');
    if (accountBtn) accountBtn.addEventListener('click', (e) => { e.stopPropagation(); if(accountBtn.tagName==='A')e.preventDefault(); toggleAccountDropdown(accountBtn); });

    const wishBtn = document.querySelector('header button[aria-label*="yêu thích"]');
    if (wishBtn) {
      wishBtn.addEventListener('click', () => {
        window.location.href = (state.wishlist && state.wishlist.length > 0)
          ? '../../pages/04-shopping-checkout/wishlist.html'
          : '../../pages/04-shopping-checkout/wishlist-empty.html';
      });
    }

    const cartBtn = document.querySelector('header button[aria-label*="Giỏ hàng"]');
    if (cartBtn && !document.getElementById('mini-cart-overlay')) {
      cartBtn.addEventListener('click', (e) => { e.stopPropagation(); openMiniCart(); });
    }

    // Liên kết điều hướng ở Footer
    document.querySelectorAll('footer a').forEach(a => {
      const txt = (a.textContent || '').trim().toLowerCase();
      const href = a.getAttribute('href') || '';
      if (!href.startsWith('#')) return;
      if (txt.includes('giới thiệu') || txt.includes('giá trị')) a.setAttribute('href', '../../pages/01-home-brand/about.html');
      else if (txt.includes('tạp chí') || txt.includes('tin tức') || txt.includes('thông cáo')) a.setAttribute('href', '../../pages/07-blog-support/news-list.html');
      else if (txt.includes('phòng thử đồ')) a.setAttribute('href', '../../pages/03-virtual-tryon/try-on-clothing-mvp.html');
      else if (txt.includes('hướng dẫn')) a.setAttribute('href', '../../pages/03-virtual-tryon/try-on-guide.html');
      else if (txt.includes('liên hệ') || txt.includes('đối tác') || txt.includes('hợp tác') || txt.includes('tuyển dụng')) a.setAttribute('href', '../../pages/07-blog-support/contact.html');
      else if (txt.includes('tra cứu')) a.setAttribute('href', '../../pages/04-shopping-checkout/guest-order-detail.html');
      else if (txt.includes('mua hàng')) a.setAttribute('href', '../../pages/07-blog-support/shopping-policy.html');
      else if (txt.includes('đổi trả') || txt.includes('bảo hành')) a.setAttribute('href', '../../pages/07-blog-support/return-policy.html');
      else if (txt.includes('bảo mật')) a.setAttribute('href', '../../pages/07-blog-support/privacy-policy.html');
      else if (txt.includes('sơ đồ')) a.setAttribute('href', '../../pages/02-product-catalog/collection-list.html');
    });


    // Gắn điều hướng cho các liên kết # thuộc Danh mục, Bộ sưu tập, Chính sách và Breadcrumb trong <main>
    document.querySelectorAll('main a[href^="#"]').forEach(a => {
      const href = a.getAttribute('href') || '';
      const txt = (a.textContent || '').trim().toLowerCase();
      if (['#earrings', '#necklaces', '#rings', '#bracelets', '#cat-rings', '#cat-bracelets', '#cat-necklaces', '#cat-earrings'].includes(href)) {
        a.setAttribute('href', '../../pages/02-product-catalog/jewelry-list.html');
      } else if (['#dresses', '#cat-shirts', '#cat-blazers', '#cat-dresses', '#cat-trousers', '#products', '#apparel'].includes(href)) {
        a.setAttribute('href', '../../pages/02-product-catalog/clothing-list.html');
      } else if (href.startsWith('#collection-')) {
        a.setAttribute('href', '../../pages/02-product-catalog/collection-detail.html');
      } else if (href === '#collections') {
        a.setAttribute('href', '../../pages/02-product-catalog/collection-list.html');
      } else if (href === '#terms') {
        a.setAttribute('href', '../../pages/07-blog-support/shopping-policy.html');
      } else if (href === '#privacy') {
        a.setAttribute('href', '../../pages/07-blog-support/privacy-policy.html');
      } else if (href === '#guide' || txt.includes('hướng dẫn sử dụng')) {
        a.setAttribute('href', '../../pages/03-virtual-tryon/try-on-guide.html');
      } else if (href.startsWith('#try-on') || txt.includes('thử ảo ngay')) {
        a.setAttribute('href', '../../pages/03-virtual-tryon/try-on-clothing-mvp.html');
      }
    });

    // Ủy quyền sự kiện tương tác toàn cục cho Product Card
    document.querySelectorAll('main article').forEach((card, idx) => {
      if (!card.querySelector('button[aria-label*="yêu thích"], button[title*="yêu thích"]')) return;
      if (card.closest('#wishlist-items-list, #products-track')) return;
      const titleEl = card.querySelector('h3, h4');
      const name = titleEl ? titleEl.textContent.trim() : `Sản phẩm Huna #${idx + 1}`;
      const pid = card.getAttribute('data-product-id') || ('card_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 24));
      const imgEl = card.querySelector('img');
      const imgSrc = imgEl ? imgEl.getAttribute('src') : '/assets/images/products/clothing/linen-clothing-pexels-7789137.webp';
      const priceEl = Array.from(card.querySelectorAll('span, p')).find(el => (el.textContent || '').includes('₫'));
      const priceText = priceEl ? priceEl.textContent.trim() : '2.450.000₫';
      const priceNum = parseInt(priceText.replace(/[^\d]/g, ''), 10) || 2450000;

      // Gắn các liên kết # bên trong Product Card sang trang Chi tiết sản phẩm
      card.querySelectorAll('a[href="#"]').forEach(a => {
        const atxt = (a.textContent || '').toLowerCase();
        if (atxt.includes('thử ảo')) {
          a.setAttribute('href', '../../pages/03-virtual-tryon/try-on-clothing-mvp.html');
        } else {
          a.setAttribute('href', '../../pages/02-product-catalog/product-detail-clothing.html');
        }
      });

      // Nút bật/tắt sản phẩm yêu thích
      const wishBtn = card.querySelector('button[aria-label*="yêu thích"], button[title*="yêu thích"]');
      if (wishBtn && !wishBtn.dataset.hunaBound) {
        wishBtn.dataset.hunaBound = '1';
        wishBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const added = window.HunaProto.toggleWishlist(pid, name);
          const icon = wishBtn.querySelector('.material-symbols-outlined');
          if (icon) {
            icon.style.fontVariationSettings = added ? "'FILL' 1, 'wght' 400" : "'FILL' 0, 'wght' 300";
          }
          wishBtn.classList.toggle('text-light-primary', added);
        });
      }

      // Nút thêm vào giỏ hàng bên trong Product Card
      const addBtns = Array.from(card.querySelectorAll('button')).filter(b => (b.textContent || '').toLowerCase().includes('thêm vào giỏ'));
      addBtns.forEach(btn => {
        if (btn.dataset.hunaBound) return;
        btn.dataset.hunaBound = '1';
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (btn.disabled) return;
          const orig = btn.innerHTML;
          btn.disabled = true;
          btn.innerHTML = '<span class="material-symbols-outlined text-title-sm animate-spin">progress_activity</span><span>Đang thêm...</span>';
          setTimeout(() => {
            btn.disabled = false;
            btn.innerHTML = orig;
            window.HunaProto.addToCart({ id: pid, name, price: priceText, priceNum, image: imgSrc, variant: 'Tiêu chuẩn', qty: 1 });
          }, 220);
        });
      });
    });

    // Liên kết Trang chủ trên thanh Breadcrumb
    document.querySelectorAll('nav[aria-label*="Breadcrumb"] a, nav[aria-label*="breadcrumb"] a').forEach(a => {
      const txt = (a.textContent || '').trim().toLowerCase();
      if (a.getAttribute('href') === '#' && txt === 'trang chủ') {
        a.setAttribute('href', '../../pages/01-home-brand/home.html');
      }
    });
  }

  // Nút cuộn về đầu trang
  function initBackToTop() {
    if (document.getElementById('huna-back-to-top') || document.getElementById('back-to-top')) return;
    const btn = document.createElement('button');
    btn.id = 'huna-back-to-top';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Cuộn về đầu trang');
    btn.className = 'fixed bottom-6 left-6 z-[60] w-11 h-11 rounded-md bg-light-background border border-light-outline-variant/60 text-light-on-surface shadow-md inline-flex items-center justify-center opacity-0 pointer-events-none hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-all duration-200';
    btn.innerHTML = '<span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_upward</span>';
    document.body.appendChild(btn);

    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        btn.classList.remove('opacity-0', 'pointer-events-none');
      } else {
        btn.classList.add('opacity-0', 'pointer-events-none');
      }
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Xử lý phím Escape và nhấn chuột ra bên ngoài
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllOverlays();
      const cm = document.getElementById('huna-confirm-modal');
      if (cm) cm.remove();
    }
  });

  document.addEventListener('click', (e) => {
    const sp = document.getElementById('huna-global-search-panel');
    if (sp && !sp.classList.contains('hidden') && !sp.contains(e.target) && !e.target.closest('header button[aria-label*="Tìm kiếm"]')) {
      sp.classList.add('hidden');
    }
    const ad = document.getElementById('huna-global-account-dropdown');
    if (ad && !ad.classList.contains('hidden') && !ad.contains(e.target) && !e.target.closest('header button[aria-label*="Tài khoản"]')) {
      ad.classList.add('hidden');
    }
  });

  // Cung cấp API công khai cho các script màn hình
  window.HunaProto = {
    getState: () => state,
    catalog: CATALOG,
    registerProduct: (p) => { const item = CATALOG.find(x => x.id === p.id); if (item) Object.assign(item,p); else CATALOG.push(p); },
    syncBadges,
    // Đồng bộ trạng thái từ tab khác trong bộ nhớ, không ghi ngược localStorage và không tải lại trang
    syncFromStorage: () => {
      state = loadState();
      syncBadges();
      window.dispatchEvent(new Event('huna:state'));
    },
    selectedItems: () => state.cart.filter(p => p.selected !== false),
    saveState: (next) => { state = next; saveState(state); syncBadges(); },
    toast: showToast,
    confirm: showConfirm,
    openMiniCart: openMiniCart,
    addToCart: (item) => {
      const idx = state.cart.findIndex(c => c.id === item.id && c.variant === item.variant);
      if (idx >= 0) state.cart[idx].qty += (item.qty || 1);
      else state.cart.push(Object.assign({ qty: 1, selected: true }, item));
      saveState(state);
      syncBadges();
      showToast(`Đã thêm "${item.name}" vào giỏ hàng`);
      openMiniCart();
    },
    toggleWishlist: (id, name) => {
      const idx = state.wishlist.indexOf(id);
      let added = false;
      if (idx >= 0) {
        state.wishlist.splice(idx, 1);
        showToast(`Đã xóa ${name || 'sản phẩm'} khỏi danh sách yêu thích`);
      } else {
        state.wishlist.push(id);
        added = true;
        showToast(`Đã thêm ${name || 'sản phẩm'} vào danh sách yêu thích`);
      }
      saveState(state);
      syncBadges();
      return added;
    },
    reset: () => {
      localStorage.removeItem(STORAGE_KEY);
        window.HunaAuth?.logout();
        ['mira_latest_order','huna_reset_email','huna_otp_verified','huna_otp_expires'].forEach(k => sessionStorage.removeItem(k));
      state = loadState();
      syncBadges();
      showToast('Đã đặt lại dữ liệu mẫu');
    }
  };

  // Khởi tạo khi DOM đã sẵn sàng
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      syncBadges();
      wireGlobalNavigation();
      initBackToTop();
    });
  } else {
    syncBadges();
    wireGlobalNavigation();
    initBackToTop();
  }
})();

/* Ảnh chụp dữ liệu sản phẩm nguồn với ID ổn định đảm bảo liên kết trực tiếp hoạt động chính xác. */
window.HunaSourceProducts = [
  {
    "name": "Áo Sơ Mi Linen Trắng Ngà",
    "price": "1.850.000đ",
    "priceNum": 1850000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-22441297.webp",
    "group": "apparel",
    "tryon": true,
    "description": "",
    "id": "huna-847bf09b0e43"
  },
  {
    "name": "Áo Blazer Linen Cát",
    "price": "3.250.000đ",
    "priceNum": 3250000,
    "image": "/assets/images/products/clothing/woman-blazer-pexels-4816596.webp",
    "group": "apparel",
    "tryon": true,
    "description": "",
    "id": "huna-70b0ef3fc189"
  },
  {
    "name": "Đầm Lụa Midi Cổ Đổ",
    "price": "2.950.000đ",
    "priceNum": 2950000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-7789137.webp",
    "group": "apparel",
    "tryon": true,
    "description": "",
    "id": "huna-0217f8ef5707"
  },
  {
    "name": "Quần Tây Wool Ống Suông",
    "price": "2.120.000₫",
    "priceNum": 2120000,
    "image": "/assets/images/products/clothing/woman-blazer-pexels-8483832.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-821c0aa666b3"
  },
  {
    "name": "Áo Len Cashmere Kem",
    "price": "2.450.000₫",
    "priceNum": 2450000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-22441297.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-f1e473fb46d4"
  },
  {
    "name": "Áo Khoác Wool Than Chì",
    "price": "3.420.000₫",
    "priceNum": 3420000,
    "image": "/assets/images/products/clothing/woman-blazer-pexels-3609704.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-1ab51634c7e5"
  },
  {
    "name": "Áo Polo Dệt Kim Merino",
    "price": "1.950.000₫",
    "priceNum": 1950000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-17281873.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-d25dfc08c1d3"
  },
  {
    "name": "Áo Blouse Lụa Champagne",
    "price": "2.250.000₫",
    "priceNum": 2250000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-22441297.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-bb5a197fd4f7"
  },
  {
    "name": "Áo Khoác Trench Lụa Kem",
    "price": "3.600.000₫",
    "priceNum": 3600000,
    "image": "/assets/images/products/clothing/woman-blazer-pexels-7970146.webp",
    "group": "apparel",
    "tryon": false,
    "description": "Thiết kế dáng dài thanh lịch với chất liệu lụa pha cao cấp, tôn vinh nét sang trọng tối giản.",
    "id": "huna-f3c103a55a57"
  },
  {
    "name": "Chân Váy Xếp Ly Satin",
    "price": "2.150.000₫",
    "priceNum": 2150000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-7789137.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-32f2f0c51b6b"
  },
  {
    "name": "Bộ Suit Linen Trắng Ngà",
    "price": "5.100.000₫",
    "priceNum": 5100000,
    "image": "/assets/images/products/clothing/woman-blazer-pexels-8483832.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-e2e47a617fab"
  },
  {
    "name": "Áo Khoác Dạ Camel Tối Giản",
    "price": "4.650.000₫",
    "priceNum": 4650000,
    "image": "/assets/images/products/clothing/woman-blazer-pexels-7970146.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-814d111e2085"
  },
  {
    "name": "Vòng Tay Kim Cương Mảnh",
    "price": "4.250.000₫",
    "priceNum": 4250000,
    "image": "/assets/images/products/jewelry/gold-bracelet-pexels-34399115.webp",
    "group": "jewelry",
    "tryon": false,
    "description": "Lấy cảm hứng từ đường nét tối giản, thiết kế tôn lên vẻ thanh thoát cho cổ tay phái đẹp.",
    "id": "huna-bcb47de48dc9"
  },
  {
    "name": "Khuyên Tai Lá Vàng Hồng",
    "price": "3.350.000₫",
    "priceNum": 3350000,
    "image": "/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp",
    "group": "jewelry",
    "tryon": false,
    "description": "Đường nét cành lá mềm mại bằng vàng hồng đính đá quý ôm sát vành tai đầy cuốn hút.",
    "id": "huna-10b39601a40f"
  },
  {
    "name": "Nhẫn Bản Phẳng Vàng 18K",
    "price": "3.100.000₫",
    "priceNum": 3100000,
    "image": "/assets/images/products/jewelry/diamond-ring-pexels-30541171.webp",
    "group": "jewelry",
    "tryon": false,
    "description": "Rèn thủ công từ vàng 18K nguyên khối với bề mặt cắt phẳng hiện đại, phù hợp đeo hằng ngày.",
    "id": "huna-e114addcd72e"
  },
  {
    "name": "Dây Chuyền Hai Tầng Vàng 18K",
    "price": "3.850.000₫",
    "priceNum": 3850000,
    "image": "/assets/images/products/jewelry/gold-necklace-pexels-4735885.webp",
    "group": "jewelry",
    "tryon": false,
    "id": "huna-b5f08b511eec"
  },
  {
    "name": "Bông Tai Khoen Xoắn Vàng",
    "price": "1.950.000₫",
    "priceNum": 1950000,
    "image": "/assets/images/products/jewelry/gold-jewelry-pexels-12585697.webp",
    "group": "jewelry",
    "tryon": false,
    "id": "huna-160bfef501a6"
  },
  {
    "name": "Cặp Nhẫn Đôi Chế Tác",
    "price": "4.800.000₫",
    "priceNum": 4800000,
    "image": "/assets/images/products/jewelry/diamond-ring-pexels-10976653.webp",
    "group": "jewelry",
    "tryon": false,
    "id": "huna-c24e22432f8c"
  },
  {
    "name": "Vòng Tay Bản Cuff Vàng",
    "price": "5.400.000₫",
    "priceNum": 5400000,
    "image": "/assets/images/products/jewelry/gold-bracelet-pexels-38827915.webp",
    "group": "jewelry",
    "tryon": false,
    "id": "huna-1036725e84ad"
  },
  {
    "name": "Dây Chuyền Mặt Tròn Minimal",
    "price": "2.460.000₫",
    "priceNum": 2460000,
    "image": "/assets/images/products/jewelry/gold-necklace-pexels-4889719.webp",
    "group": "jewelry",
    "tryon": false,
    "id": "huna-245a28dc8cf8"
  },
  {
    "name": "Bông Tai Ngọc Trai Nước Ngọt",
    "price": "2.650.000₫",
    "priceNum": 2650000,
    "image": "/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp",
    "group": "jewelry",
    "tryon": false,
    "id": "huna-17a68e6f9608"
  },
  {
    "name": "Ghim Cài Áo Fleur Vàng Hồng",
    "price": "3.150.000₫",
    "priceNum": 3150000,
    "image": "/assets/images/products/jewelry/gold-jewelry-pexels-12753202.webp",
    "group": "jewelry",
    "tryon": false,
    "id": "huna-c38ebd28103b"
  },
  {
    "name": "Lắc Tay Xích Mảnh Vàng 18K",
    "price": "1.900.000₫",
    "priceNum": 1900000,
    "image": "/assets/images/products/jewelry/gold-bracelet-pexels-14509641.webp",
    "group": "jewelry",
    "tryon": false,
    "id": "huna-42bbd420b731"
  },
  {
    "name": "Nhẫn Signet Vàng Khối",
    "price": "3.650.000₫",
    "priceNum": 3650000,
    "image": "/assets/images/products/jewelry/diamond-ring-pexels-30541171.webp",
    "group": "jewelry",
    "tryon": false,
    "id": "huna-07f059c685af"
  },
  {
    "name": "Áo Blouse Lụa Champagne",
    "price": "2.450.000₫",
    "priceNum": 2450000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-22441297.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-dd1b6017203f"
  },
  {
    "name": "Đầm Midi Lụa Satin",
    "price": "3.420.000₫",
    "priceNum": 3420000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-7789137.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-c6bd24eef285"
  },
  {
    "name": "Áo Blazer Linen Dáng Suông",
    "price": "3.250.000₫",
    "priceNum": 3250000,
    "image": "/assets/images/products/clothing/woman-blazer-pexels-4816596.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-6c644c1312f1"
  },
  {
    "name": "Dây Chuyền Hai Tầng 18K",
    "price": "3.850.000₫",
    "priceNum": 3850000,
    "image": "/assets/images/products/jewelry/gold-necklace-pexels-4735885.webp",
    "group": "jewelry",
    "tryon": false,
    "id": "huna-013c8470e849"
  },
  {
    "name": "Quần Tây Xếp Ly Màu Cát",
    "price": "2.150.000₫",
    "priceNum": 2150000,
    "image": "/assets/images/products/clothing/woman-blazer-pexels-8483832.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-82299600221a"
  },
  {
    "name": "Bông Tai Ngọc Trai",
    "price": "2.650.000₫",
    "priceNum": 2650000,
    "image": "/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp",
    "group": "jewelry",
    "tryon": false,
    "id": "huna-92e0605ed42f"
  },
  {
    "name": "Chân Váy Xếp Ly Ngọc Trai",
    "price": "1.950.000₫",
    "priceNum": 1950000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-7789137.webp",
    "group": "apparel",
    "tryon": false,
    "id": "huna-fd1936051c86"
  },
  {
    "name": "Khuyên Tai Ngọc Trai Lumina",
    "price": "1.850.000₫",
    "priceNum": 1850000,
    "image": "/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp",
    "group": "jewelry",
    "tryon": true,
    "description": "",
    "id": "huna-b2285d9f3518"
  },
  {
    "name": "Áo Len Cashmere Cổ Tròn",
    "price": "2.450.000₫",
    "priceNum": 2450000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-22441297.webp",
    "group": "apparel",
    "tryon": true,
    "description": "",
    "id": "huna-ea4479615ac7"
  },
  {
    "name": "Nhẫn Vàng 18K Dáng Mảnh",
    "price": "2.150.000₫",
    "priceNum": 2150000,
    "image": "/assets/images/products/jewelry/diamond-ring-pexels-10976653.webp",
    "group": "jewelry",
    "tryon": true,
    "description": "",
    "id": "huna-1166527237d8"
  },
  {
    "name": "Dây Chuyền Mặt Tối Giản",
    "price": "2.650.000₫",
    "priceNum": 2650000,
    "image": "/assets/images/products/jewelry/gold-necklace-pexels-4889719.webp",
    "group": "jewelry",
    "tryon": true,
    "description": "",
    "id": "huna-658af8a66214"
  },
  {
    "name": "Áo Sơ Mi Linen Trắng",
    "price": "1.750.000₫",
    "priceNum": 1750000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-22441297.webp",
    "group": "apparel",
    "tryon": true,
    "description": "",
    "id": "huna-1420847d4297"
  },
  {
    "name": "Áo Dệt Kim Cashmere Kem",
    "price": "2.450.000₫",
    "priceNum": 2450000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-22441297.webp",
    "group": "apparel",
    "tryon": false,
    "description": "Sợi cashmere dệt mịn nhẹ thoáng với hàng khuy ngọc trai tinh tế, thử phối đồ nhanh qua AI.",
    "id": "huna-4e448be14a68"
  },
  {
    "name": "Dây Chuyền Hai Tầng Vàng",
    "price": "3.850.000₫",
    "priceNum": 3850000,
    "image": "/assets/images/products/jewelry/gold-necklace-pexels-4735885.webp",
    "group": "jewelry",
    "tryon": false,
    "description": "Thiết kế hai tầng mảnh mai kết hợp mặt dây tinh xảo, dễ dàng phối cùng cổ áo chữ V.",
    "id": "huna-3602c02e9482"
  },
  {
    "name": "Áo Sơ Mi Lụa Champagne",
    "price": "2.650.000₫",
    "priceNum": 2650000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-22441297.webp",
    "group": "apparel",
    "tryon": false,
    "description": "Bề mặt lụa óng nhẹ tự nhiên, cổ áo may đo tinh tế phù hợp cho cả công sở và dạo phố.",
    "id": "huna-9451dff1dd51"
  },
  {
    "name": "Khuyên Tai Ngọc Trai Vàng 18K",
    "price": "2.890.000₫",
    "priceNum": 2890000,
    "image": "/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp",
    "group": "jewelry",
    "tryon": false,
    "description": "Ngọc trai nước ngọt tuyển chọn kết hợp móc vàng 18K thanh mảnh mang lại vẻ đẹp vượt thời gian.",
    "id": "huna-b2e2119e092d"
  },
  {
    "name": "Áo Sơ Mi Lụa Cổ Đức",
    "price": "1.650.000đ",
    "priceNum": 1650000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-22441297.webp",
    "group": "apparel",
    "tryon": true,
    "description": "",
    "id": "huna-7e73dad3853a"
  },
  {
    "name": "Áo Len Cashmere Cổ Tròn",
    "price": "1.890.000đ",
    "priceNum": 1890000,
    "image": "/assets/images/products/clothing/linen-clothing-pexels-22441297.webp",
    "group": "apparel",
    "tryon": true,
    "description": "",
    "id": "huna-dbaf05fe57e0"
  },
  {
    "name": "Áo Khoác Unisex Charcoal",
    "price": "2.690.000đ",
    "priceNum": 2690000,
    "image": "/assets/images/products/clothing/woman-blazer-pexels-3609704.webp",
    "group": "apparel",
    "tryon": true,
    "description": "",
    "id": "huna-a39f4d164ef6"
  },
  {
    "name": "Áo Măng Tô Dạ Camel",
    "price": "3.490.000đ",
    "priceNum": 3490000,
    "image": "/assets/images/products/clothing/woman-blazer-pexels-7970146.webp",
    "group": "apparel",
    "tryon": false,
    "description": "",
    "id": "huna-8084868d5b22"
  },
  {
    "name": "Nhẫn Bạc Đính Đá Solitaire",
    "price": "2.950.000đ",
    "priceNum": 2950000,
    "image": "/assets/images/products/jewelry/diamond-ring-pexels-10976653.webp",
    "group": "jewelry",
    "tryon": true,
    "description": "",
    "id": "huna-a22c8c9a8c2a"
  },
  {
    "name": "Vòng Tay Bản Vàng Điêu Khắc",
    "price": "3.690.000đ",
    "priceNum": 3690000,
    "image": "/assets/images/products/jewelry/gold-bracelet-pexels-38827915.webp",
    "group": "jewelry",
    "tryon": true,
    "description": "",
    "id": "huna-a499125f25e4"
  }
];
window.HunaSourceProducts.forEach(p => window.HunaProto.registerProduct(p));
