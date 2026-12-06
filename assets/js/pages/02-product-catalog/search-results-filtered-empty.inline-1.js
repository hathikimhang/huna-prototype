(function () {
  const INITIAL_MODE = 'filtered-empty'; // 'filled' | 'empty' | 'filtered-empty'
  const DEFAULT_QUERY = 'Áo';

  const PRODUCTS = [
    { id: 'p1', name: 'Áo Sơ Mi Linen Trắng Ngà', category: 'Áo sơ mi • Unisex', group: 'clothing', audience: 'Unisex', price: 1850000, oldPrice: null, badge: 'MỚI', tryon: true, instock: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrCRPqzX9QHvUTdA_i1eE-A4ak8EDCOAEEK0TTJmtNQqqpbA4ubGmNU1rYXzOWY0OVLqTFtDE6Bt5Bb8Of59ETe8qqJxIATSERJM5vT3Z2So1SST9ZH9LvT6_RpEZElaAaRFKekearaJF3CI0ipyaTu_1G-VOmtmX4RtvzpOa4cMQygmYA9DvyUNgvJKPz527SiZj2maklC2pQHpMLASrMjvs2nRuaDMhcvJsO3oBdlRaYW4hehov1r_3mVX8gooBw' },
    { id: 'p2', name: 'Áo Sơ Mi Lụa Cổ Đức', category: 'Áo sơ mi • Nữ', group: 'clothing', audience: 'Nữ', price: 1650000, oldPrice: 1950000, badge: '-15%', tryon: true, instock: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrCPvca00Se6yl7C_LNg6X3WhRnKPKG3BymZT08wLmt2XS05tRuurL-KraB6lFKJd4_29QR8SuD_e7UIETygDkEvYC4zDLHR1Lpj1GrvbXQ2lPuJyD6Lw1TjBYcP46Rt-jRKTJHXe5Rs09LiSl_YaW9I0mdGtv-ob1AsYoBCLeiPCHI4NEZAUZtnS_UOJ2e17PSBWxYJMvtEPxMamnuSzft_5o1pxOWlaNNjLg5yvl4vWrDt6UAYEdn2sQw89gQxJ15egxe4' },
    { id: 'p3', name: 'Áo Blazer Linen Cát', category: 'Áo blazer • Unisex', group: 'clothing', audience: 'Unisex', price: 3250000, oldPrice: null, badge: 'NỔI BẬT', tryon: true, instock: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrBzLhBjWIK9Mwonq9kMQGVDUXit1nUkhscYkxJ1zQSKDaFeReBr7Hd2tt8gxRqvUuGkYpthIPUBqaVDBdwusYxmlWlOuXmhxnkEhUpxrtB-91NS3LssExbIghoj8FQc4Suh6ih-ZEw0jbI1z9rIgo6nTnmGiYSAMlPztSjTh7wDn2lBZmFlUBk5rF_o7jsLcLpd_BE6W8T9ewgGoqit4YfDrpZVURm66ZxEctzNNKiE9OeiusAG84cYtig2KP8' },
    { id: 'p4', name: 'Áo Len Cashmere Cổ Tròn', category: 'Áo len • Nữ', group: 'clothing', audience: 'Nữ', price: 1890000, oldPrice: null, badge: null, tryon: true, instock: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrDOWWDC8gRdJm-Xrk7mu8eBKIQIm_kCVyo5iqK2vqN1vNWC03SqVLjru19Z-ZIdC_pg20ywa_Ddh3Ve682sqqU_YRKAaU41A_2mWv42nv-FdsLUyUhuIp7yII8SBYptKoy5VWp7sY_v63s9v3eSq0ePvAZehiBe_h68OJv2l9h06D7AiHvtjhUtQ6KwgGMYv4PzZ8BQ5UVVSGy39w8oClOTGwqluY5Bj7isH0DiDsRyiT96v_pIFNpjyFz5LHeFVQ' },
    { id: 'p5', name: 'Áo Khoác Unisex Charcoal', category: 'Áo khoác • Unisex', group: 'clothing', audience: 'Unisex', price: 2690000, oldPrice: null, badge: null, tryon: true, instock: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrBL2y2fuy7ON8flRCOf3S4AfPALSZ3SV4BUbkaAtU99kPxptMstygmJDTOaFtSML55S2KgM_vZCPKu-RLeLNnjozoWFurhtqW0jklPe5NxzfZZziWDZIdi9SQu2opP2JBJwD0H0ZVU80Sd-zyKlspPeTp2FGq65gzOF3HBf0z_s49sdxcM8UnirliXzVyxxOYXgFqimxt4-CsNpYMWKiiUheSW-K4mJqQK5bJzfV0Q8X872znHVV0C8NqpTY0DSMWu3xc1Y' },
    { id: 'p6', name: 'Áo Măng Tô Dạ Camel', category: 'Áo khoác • Unisex', group: 'clothing', audience: 'Unisex', price: 3490000, oldPrice: null, badge: 'MỚI', tryon: false, instock: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrByNBq5dTOEb7dj0XdTFQuaLa7NjxcgWl0ntv7Xs-gqzDZW258TVg7ugEgLLuWmpVyZXM2Rfujn_aDDBwFhq8AymMELHqrlnEQC4fRtwFxY3GVrD0x33Zc8G1QkyQJxBJ6-mBWdcCgB_u49WUUuXO-2AvwayDoKZDAEzpobtEbsATM4kBln0iKZX1z9Wl_itK9OtkpNmcTiNvcCE5dDEPPOsZW03TApNna9P7rO6DTgQPA19lfYzXn_qPRGzGAd-XM' },
    { id: 'p7', name: 'Đầm Lụa Midi Cổ Đổ', category: 'Đầm • Nữ', group: 'clothing', audience: 'Nữ', price: 2950000, oldPrice: null, badge: 'MỚI', tryon: true, instock: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrCJNaDIFBT27N3Yz7vBPuc0l6Lqxn5BydPNrpd5GzpWlqCcoHroCM8mcprBMbxy6Id5KhdK2_Bfzzvr85m6kMUWHcv68KYCAJ0bpIVuxGjBiSX7SvZvHch4fkjKsLoRFxB0TEUKMuKQFeT7ny58gIdc3SOfYHytvVQPCs0hsGTLqzH0phwLMwL88mHhHtQIFam1oJwedYf8A_E81lxKSsTNDx-oXZDdgkFTd0E8-EtnKCcSJlOHhaVygf0nUZE491I' },
    { id: 'p8', name: 'Nhẫn Bạc Đính Đá Solitaire', category: 'Nhẫn • Nữ', group: 'jewelry', audience: 'Nữ', price: 2950000, oldPrice: null, badge: 'MỚI', tryon: true, instock: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrDmvblIEOqzG3jVQIkhzVdoJsv5fQkcTFfhH9LQg2zXovI4R_0U3OHw1ubPUY8TXLafrA-TuNq7EMS2FlIs4Tr6K0hKcGMpVTvvSgzbXgTcP7rniWpka1xrJ1i19uhJ-wQo2S4hjQwT-Azvkam8N51sToVXniePDH3lClcEgKgQBVzsi66eKcKiYsW48RQsSWGT6ISGZlz_OyUnSiIHWxy__vvMnFfyRjzZ_b6Hg72yC-aADU8vxuag4oXI' },
    { id: 'p9', name: 'Vòng Tay Bản Vàng Điêu Khắc', category: 'Vòng tay • Nữ', group: 'jewelry', audience: 'Nữ', price: 3690000, oldPrice: null, badge: 'NỔI BẬT', tryon: true, instock: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrDGjFfBBFMYa-n48gi7s-q7QcFgHiBfIz8UR4gQnVlZ6qCNcaqpkK8Rv1u9h4j596xf2rXeg8h1llEvxu52OFXe6rhIOcJ6npKE5P6Xo9R9LAmWzMytHtM_rC34TYbyeIj4SkvTvtf65L03t7nMzVZfkGXpk73XsXFXK1JVrA3EuPMEuXe-HpHCNZ_XorNRPIcPt6OLMyCLx9L75ernvQ6rlw2K71bVoGoli6OtD8-DKUGhkJAfkBGSdqbG' }
  ];

  const el = (id) => document.getElementById(id);
  const formatVND = (n) => n.toLocaleString('vi-VN') + 'đ';
  const normalizeVi = (str) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

  let currentQuery = new URLSearchParams(window.location.search).get('q') || DEFAULT_QUERY;
  if (INITIAL_MODE === 'empty') currentQuery = 'Túi xách da cá sấu';
  el('page-search-input').value = currentQuery;

  // Accordion Triggers
  document.querySelectorAll('.filter-accordion-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const body = btn.nextElementSibling;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      body.classList.toggle('hidden', expanded);
      body.classList.toggle('flex', !expanded);
      btn.querySelector('.filter-chevron').style.transform = expanded ? '' : 'rotate(180deg)';
    });
  });

  function getActiveFilters() {
    const filters = [];
    document.querySelectorAll('.filter-cb:checked').forEach((cb) => {
      filters.push({ name: cb.name, value: cb.value, label: cb.parentElement.querySelector('span').textContent });
    });
    return filters;
  }

  function renderPage() {
    const nq = normalizeVi(currentQuery);
    const keywordMatches = nq ? PRODUCTS.filter((p) => normalizeVi(p.name).includes(nq) || normalizeVi(p.category).includes(nq)) : PRODUCTS;

    const filters = getActiveFilters();
    let filtered = keywordMatches.filter((p) => {
      const gFilters = filters.filter((f) => f.name === 'group').map((f) => f.value);
      if (gFilters.length && !gFilters.includes(p.group)) return false;
      const aFilters = filters.filter((f) => f.name === 'audience').map((f) => f.value);
      if (aFilters.length && !aFilters.includes(p.audience)) return false;
      const tFilters = filters.filter((f) => f.name === 'tryon');
      if (tFilters.length && !p.tryon) return false;
      const pFilters = filters.filter((f) => f.name === 'price').map((f) => f.value);
      if (pFilters.length) {
        const ok = pFilters.some((pf) => (pf === 'under2' && p.price < 2000000) || (pf === '2to3' && p.price >= 2000000 && p.price <= 3000000) || (pf === 'over3' && p.price > 3000000));
        if (!ok) return false;
      }
      return true;
    });

    const sort = el('sort-select').value;
    if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);

    el('page-search-summary').textContent = `Tìm thấy ${filtered.length} sản phẩm cho từ khóa ‘${currentQuery}’`;
    el('results-count').textContent = `Hiển thị ${filtered.length} sản phẩm`;

    // Render Filter Chips
    const chipsBar = el('active-filters-bar');
    if (filters.length > 0) {
      chipsBar.classList.remove('hidden');
      chipsBar.classList.add('flex');
      chipsBar.innerHTML = filters.map((f) => `
        <button type="button" data-uncheck="${f.name}:${f.value}" class="chip-remove inline-flex items-center gap-unit-xs px-unit-sm py-unit-xs rounded-full bg-light-surface-container text-light-on-surface font-body text-label-sm">
          <span>${f.label}</span>
          <span class="material-symbols-outlined text-label-md" aria-hidden="true">close</span>
        </button>
      `).join('');
      document.querySelectorAll('.chip-remove').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [n, v] = btn.getAttribute('data-uncheck').split(':');
          const cb = document.querySelector(`.filter-cb[name="${n}"][value="${v}"]`);
          if (cb) cb.checked = false;
          renderPage();
        });
      });
    } else {
      chipsBar.classList.add('hidden');
    }

    // Toggle Grid vs Empty States
    el('product-grid').classList.add('hidden');
    el('page-empty-keyword').classList.add('hidden'); el('page-empty-keyword').classList.remove('flex');
    el('page-empty-filtered').classList.add('hidden'); el('page-empty-filtered').classList.remove('flex');

    if (keywordMatches.length === 0) {
      el('page-empty-keyword').classList.remove('hidden'); el('page-empty-keyword').classList.add('flex');
      el('empty-keyword-desc').textContent = `Không tìm thấy sản phẩm nào cho từ khóa ‘${currentQuery}’. Vui lòng kiểm tra chính tả hoặc thử tìm kiếm bằng từ khóa khác.`;
    } else if (filtered.length === 0) {
      el('page-empty-filtered').classList.remove('hidden'); el('page-empty-filtered').classList.add('flex');
    } else {
      el('product-grid').classList.remove('hidden');
      el('product-grid').innerHTML = filtered.slice(0, 12).map((p) => `
        <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="flex flex-col justify-between gap-unit-md h-full">
          <div class="flex flex-col gap-unit-md">
            <a href="../../pages/02-product-catalog/product-detail-clothing.html" class="relative w-full aspect-square bg-light-surface-container-low overflow-hidden group block">
              <img src="${p.img}" alt="${p.name}" class="w-full h-full object-cover object-center transition-transform duration-card-hover ease-card-hover group-hover:scale-105">
              <button type="button" onclick="event.preventDefault();" aria-label="Thêm ${p.name} vào yêu thích" class="absolute top-2 left-2 w-8 h-8 rounded-full bg-light-background/90 text-light-on-surface flex items-center justify-center hover:text-light-primary-container transition-colors">
                <span class="material-symbols-outlined text-title-md icon-weight-light" aria-hidden="true">favorite</span>
              </button>
              ${p.badge ? `<div class="absolute top-0 right-0 p-unit-sm"><span class="bg-light-on-surface text-light-background px-unit-sm py-unit-xs font-body text-label-md font-semibold uppercase" data-design-text-token="label-md">${p.badge}</span></div>` : ''}
            </a>
            <div class="flex flex-col gap-unit-xs">
              <span class="font-body text-label-sm uppercase tracking-wider text-light-on-surface-variant" data-design-text-token="label-sm">${p.category}</span>
              <a href="../../pages/02-product-catalog/product-detail-clothing.html" class="font-body text-title-md font-medium text-light-on-surface hover:text-light-primary-container transition-colors" data-design-text-token="title-md">${p.name}</a>
              <div class="flex items-baseline gap-unit-sm pt-unit-xs">
                <span class="font-body text-title-md font-bold text-light-on-surface tabular-nums" data-design-text-token="title-md">${formatVND(p.price)}</span>
                ${p.oldPrice ? `<span class="font-body text-body-sm text-light-on-surface-variant line-through tabular-nums" data-design-text-token="body-sm">${formatVND(p.oldPrice)}</span>` : ''}
              </div>
            </div>
          </div>
          <footer class="pt-unit-xs">
            ${p.tryon ? `
              <a href="../../pages/03-virtual-tryon/try-on-clothing-mvp.html?type=${p.group}&product=${p.id}" class="w-full inline-flex items-center justify-center gap-unit-xs bg-light-primary text-light-on-primary px-unit-md py-unit-sm rounded-xs font-body text-label-lg font-semibold hover:opacity-90 transition-opacity">
                <span class="material-symbols-outlined text-title-sm" aria-hidden="true">auto_awesome</span>
                <span data-design-text-token="label-lg">Thử đồ ảo</span>
              </a>
            ` : `
              <a href="../../pages/02-product-catalog/product-detail-clothing.html" class="w-full inline-flex items-center justify-center gap-unit-xs border border-light-primary bg-light-background text-light-on-surface hover:bg-light-primary hover:text-light-on-primary px-unit-md py-unit-sm rounded-xs font-body text-label-lg font-semibold transition-colors">
                <span data-design-text-token="label-lg">Xem chi tiết</span>
              </a>
            `}
          </footer>
        </article>
      `).join('');
    }
  }

  function clearFiltersOnly() {
    document.querySelectorAll('.filter-cb').forEach((cb) => { cb.checked = false; });
    renderPage();
  }

  el('page-search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    currentQuery = el('page-search-input').value.trim();
    renderPage();
  });
  el('page-search-clear').addEventListener('click', () => {
    el('page-search-input').value = '';
    el('page-search-input').focus();
  });
  document.querySelectorAll('.filter-cb').forEach((cb) => cb.addEventListener('change', renderPage));
  el('sort-select').addEventListener('change', renderPage);
  el('clear-all-filters-btn').addEventListener('click', clearFiltersOnly);
  el('btn-empty-clear-filters').addEventListener('click', clearFiltersOnly);

  if (INITIAL_MODE === 'filtered-empty') {
    const jCb = document.querySelector('.filter-cb[name="group"][value="jewelry"]');
    if (jCb) jCb.checked = true;
  }

  renderPage();
})();
