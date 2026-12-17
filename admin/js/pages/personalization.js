/* HUNA Admin — Bộ điều khiển Cá nhân hóa (Hành vi, Cấu hình và Mô phỏng đề xuất) */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;

  async function renderBehavior({ main, data }) {
    main.innerHTML = await A.templates.load('09-personalization/personalization-user-behavior.html');
    const beh = data.personalizationBehavior || A.seed.personalizationBehavior;

    const actionBadge = type => {
      if (type === 'Mua hàng') return `<span class="admin-badge good">${U.icon('shopping_bag')}Mua hàng</span>`;
      if (type === 'Thử đồ ảo') return `<span class="admin-badge">${U.icon('checkroom')}Thử đồ ảo</span>`;
      if (type === 'Thêm vào giỏ hàng') return `<span class="admin-badge warn">${U.icon('shopping_cart')}Thêm vào giỏ hàng</span>`;
      if (type === 'Tìm kiếm') return `<span class="admin-badge info">${U.icon('search')}Tìm kiếm</span>`;
      if (type === 'Yêu thích') return `<span class="admin-badge">${U.icon('favorite')}Yêu thích</span>`;
      return `<span class="admin-badge neutral">${U.icon('visibility')}Xem sản phẩm</span>`;
    };

    const events = [];
    (data.orders || []).slice(0, 3).forEach((o, i) => {
      const c = data.customers.find(x => x.id === o.customer);
      const item = o.items?.[0];
      events.push({
        user: c?.name || 'Khách hàng',
        userSub: c?.id?.toUpperCase() || 'KH-001',
        userType: 'Khách hàng',
        action: 'Mua hàng',
        target: item?.name || o.name,
        targetSub: `SKU: ${item?.sku || o.name} · ${U.money(o.total)}`,
        time: `${A.format.dateVi(o.date)} 14:${22 - i * 4}`
      });
    });
    (data.sessions || []).slice(0, 3).forEach((s, i) => {
      const isGuest = i % 2 === 1;
      const prod = data.products.find(p => p.id === s.product);
      events.push({
        user: isGuest ? `SID-94K2${i}P` : (data.customers[0]?.name || 'Khách Demo 01'),
        userSub: isGuest ? 'Phiên truy cập ẩn danh' : 'KH-001',
        userType: isGuest ? 'Khách vãng lai' : 'Khách hàng',
        action: 'Thử đồ ảo',
        target: prod?.name || 'Đầm lụa tơ tằm HUNA Blush',
        targetSub: `Chế độ: ${s.method}`,
        time: `${A.format.dateVi(s.date)} 13:${55 - i * 7}`
      });
    });
    (beh.topKeywords || []).slice(0, 2).forEach((kw, i) => {
      events.push({
        user: `SID-71M0${i}X`,
        userSub: 'Phiên truy cập ẩn danh',
        userType: 'Khách vãng lai',
        action: 'Tìm kiếm',
        target: `Từ khóa: “${kw.keyword}”`,
        targetSub: `Nhóm ${kw.group} · ${kw.count} lượt tìm`,
        time: `14/12/2026 11:${18 - i * 6}`
      });
    });
    if (data.products[0]) {
      events.push({
        user: data.customers[1]?.name || 'Khách Demo 02',
        userSub: 'KH-002',
        userType: 'Khách hàng',
        action: 'Yêu thích',
        target: data.products[1]?.name || data.products[0].name,
        targetSub: `SKU: ${data.products[1]?.sku || data.products[0].sku}`,
        time: '13/12/2026 20:45'
      });
      events.push({
        user: data.customers[0]?.name || 'Khách Demo 01',
        userSub: 'KH-001',
        userType: 'Khách hàng',
        action: 'Thêm vào giỏ hàng',
        target: data.products[2]?.name || data.products[0].name,
        targetSub: `SKU: ${data.products[2]?.sku || data.products[0].sku}`,
        time: '13/12/2026 11:40'
      });
    }

    const searchEl = $('#behavior-search', main);
    const typeEl = $('#behavior-type-filter', main);
    let currentPage = 1;
    const drawEvents = () => {
      const q = (searchEl?.value || '').trim().toLocaleLowerCase('vi');
      const tp = typeEl?.value || '';
      const filtered = events.filter(ev => {
        if (tp && ev.action !== tp) return false;
        if (!q) return true;
        return `${ev.user} ${ev.userSub} ${ev.target} ${ev.targetSub}`.toLocaleLowerCase('vi').includes(q);
      });
      const pageInfo = U.paginate(filtered, currentPage, A.PAGE_SIZE);
      currentPage = pageInfo.currentPage;
      const tbody = pageInfo.rows.length
        ? pageInfo.rows.map((ev, idx) => `<tr>
            <td class="text-secondary tabular-nums">${String(pageInfo.from + idx).padStart(2, '0')}</td>
            <td><div class="font-semibold text-sm">${esc(ev.user)}</div><div class="text-xs text-secondary font-mono">${esc(ev.userSub)}</div></td>
            <td><span class="admin-badge ${ev.userType === 'Khách hàng' ? '' : 'neutral'}">${esc(ev.userType)}</span></td>
            <td>${actionBadge(ev.action)}</td>
            <td><div class="font-semibold text-sm">${esc(ev.target)}</div><div class="text-xs text-secondary">${esc(ev.targetSub)}</div></td>
            <td class="text-xs text-secondary tabular-nums">${esc(ev.time)}</td>
          </tr>`).join('')
        : '<tr><td colspan="6" class="admin-empty">Không tìm thấy nhật ký hành vi phù hợp.</td></tr>';
      $('#pers-behavior-table', main).innerHTML = `<thead><tr><th>STT</th><th>Người dùng</th><th>Loại người dùng</th><th>Hành vi</th><th>Sản phẩm hoặc từ khóa liên quan</th><th>Thời gian ghi nhận</th></tr></thead><tbody>${tbody}</tbody>`;
      U.renderPagination($('#pers-behavior-footer', main), pageInfo, nextPage => {
        currentPage = nextPage;
        drawEvents();
      });
    };
    searchEl.oninput = () => { currentPage = 1; drawEvents(); };
    typeEl.onchange = () => { currentPage = 1; drawEvents(); };
    $('#behavior-reset-btn', main).onclick = () => {
      searchEl.value = '';
      typeEl.value = '';
      currentPage = 1;
      drawEvents();
    };
    drawEvents();

    $('#pers-signals-list', main).innerHTML = beh.signals.map(sig =>
      `<div class="mb-4"><div class="row-between text-sm mb-2"><strong>${esc(sig.type)}</strong><span>${A.format.number(sig.events)} lượt (${sig.share}%)</span></div><div class="progress-track"><div class="progress-fill" data-width="${sig.share}"></div></div></div>`
    ).join('');
    main.querySelectorAll('#pers-signals-list .progress-fill').forEach(el => { el.style.width = el.dataset.width + '%'; });

    $('#pers-keywords-table', main).innerHTML = `<thead><tr><th>Từ khóa tìm kiếm</th><th>Nhóm sản phẩm</th><th class="text-right">Lượt tìm</th></tr></thead><tbody>${beh.topKeywords.map(kw => `<tr><td class="font-semibold">${esc(kw.keyword)}</td><td>${U.badge(kw.group)}</td><td class="text-right tabular-nums">${A.format.number(kw.count)}</td></tr>`).join('')}</tbody>`;
  }

  async function renderSettings({ main, data }) {
    main.innerHTML = await A.templates.load('09-personalization/personalization-settings.html');
    const cfg = data.personalizationConfig || A.seed.personalizationConfig;
    const form = $('#personalization-settings-form', main);

    form.elements.enabled.checked = !!cfg.enabled;
    form.elements.homepageSectionTitleDefault.value = cfg.homepageSectionTitleDefault || '';
    form.elements.homepageSectionDescDefault.value = cfg.homepageSectionDescDefault || '';
    form.elements.homepageSectionTitlePersonalized.value = cfg.homepageSectionTitlePersonalized || '';
    form.elements.homepageSectionDescPersonalized.value = cfg.homepageSectionDescPersonalized || '';
    form.elements.minBehaviorEvents.value = cfg.minBehaviorEvents ?? 3;
    form.elements.maxDisplayItems.value = cfg.maxDisplayItems ?? 8;
    form.elements.fallbackToFeatured.checked = !!cfg.fallbackToFeatured;
    form.elements.excludeOutOfStock.checked = !!cfg.excludeOutOfStock;
    form.elements.mixApparelAndJewelry.checked = !!cfg.mixApparelAndJewelry;

    form.classList.add('personalization-settings-layout');
    const settingsPanels = form.querySelector('.admin-grid');
    settingsPanels.classList.add('personalization-settings-panels');
    const common = settingsPanels.children[0];
    const params = settingsPanels.children[1];
    common.querySelector('h2').textContent = 'Trạng thái hoạt động';
    params.querySelector('h2').textContent = 'Tham số đề xuất & Điều kiện lọc';
    const copyFields = document.createElement('details');
    copyFields.className = 'homepage-copy-fields';
    copyFields.innerHTML = '<summary>Nội dung section trên Trang chủ</summary><div class="flex flex-col gap-4 mt-4"></div>';
    [...common.querySelectorAll('.admin-field')].forEach(field => copyFields.lastElementChild.append(field));
    common.append(copyFields);
    const fallback = form.elements.fallbackToFeatured.closest('label');
    common.querySelector('.flex').append(fallback);

    const weightLabels = [
      ['view', 'Xem chi tiết sản phẩm', 'Tín hiệu cơ bản khi khách mở trang sản phẩm'],
      ['search', 'Tìm kiếm từ khóa', 'Ưu tiên nhóm sản phẩm khớp truy vấn tìm kiếm'],
      ['wishlist', 'Thêm vào Yêu thích', 'Thể hiện mức độ quan tâm cao'],
      ['tryon', 'Sử dụng Phòng thử đồ ảo (VTO)', 'Tín hiệu ý định mua sắm mạnh'],
      ['addToCart', 'Thêm vào Giỏ hàng', 'Rất gần bước chuyển đổi đơn hàng'],
      ['purchase', 'Hoàn tất mua hàng', 'Gợi ý sản phẩm phối hợp (cross-sell) phù hợp phong cách']
    ];

    $('#pers-weights-container', main).innerHTML = weightLabels.map(([key, title, desc]) => `
      <div class="weight-row">
        <div><strong class="text-sm">${esc(title)}</strong><p class="text-xs text-secondary">${esc(desc)}</p></div>
        <input type="number" name="weight_${key}" min="0" max="10" class="admin-input" value="${esc(cfg.weights?.[key] ?? 1)}" aria-label="Trọng số ${esc(title)}">
        <span class="text-xs text-secondary">Điểm cộng ưu tiên (0 – 10)</span>
      </div>
    `).join('');

    form.onsubmit = async e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const next = {
        enabled: form.elements.enabled.checked,
        homepageSectionTitleDefault: form.elements.homepageSectionTitleDefault.value.trim(),
        homepageSectionDescDefault: form.elements.homepageSectionDescDefault.value.trim(),
        homepageSectionTitlePersonalized: form.elements.homepageSectionTitlePersonalized.value.trim(),
        homepageSectionDescPersonalized: form.elements.homepageSectionDescPersonalized.value.trim(),
        minBehaviorEvents: Number(form.elements.minBehaviorEvents.value || 3),
        maxDisplayItems: Number(form.elements.maxDisplayItems.value || 8),
        fallbackToFeatured: form.elements.fallbackToFeatured.checked,
        excludeOutOfStock: form.elements.excludeOutOfStock.checked,
        mixApparelAndJewelry: form.elements.mixApparelAndJewelry.checked,
        weights: {
          view: Number(form.elements.weight_view.value || 0),
          search: Number(form.elements.weight_search.value || 0),
          wishlist: Number(form.elements.weight_wishlist.value || 0),
          tryon: Number(form.elements.weight_tryon.value || 0),
          addToCart: Number(form.elements.weight_addToCart.value || 0),
          purchase: Number(form.elements.weight_purchase.value || 0)
        }
      };
      await A.service.mutate(d => { d.personalizationConfig = next; });
      U.toast('Đã lưu cấu hình cá nhân hóa Homepage.');
    };
  }

  async function renderTest({ main, data }) {
    main.innerHTML = await A.templates.load('09-personalization/personalization-test.html');
    const cfg = data.personalizationConfig || A.seed.personalizationConfig;

    const runSimulation = () => {
      const profile = $('#sim-profile', main).value;
      const tryonOnly = $('#sim-tryon-only', main).value === 'tryon';
      const isCold = profile === 'cold';

      $('#sim-mode-badge', main).textContent = isCold ? 'Trạng thái 01 · Fallback mặc định' : 'Trạng thái 02 · Cá nhân hóa theo hành vi';
      $('#sim-section-title', main).textContent = isCold ? cfg.homepageSectionTitleDefault : cfg.homepageSectionTitlePersonalized;
      $('#sim-section-desc', main).textContent = isCold ? cfg.homepageSectionDescDefault : cfg.homepageSectionDescPersonalized;

      let pool = data.products.filter(p => p.status === 'Đang bán' && (!cfg.excludeOutOfStock || p.stock > 0));
      if (tryonOnly) pool = pool.filter(p => p.upload || p.camera);
      if (profile === 'apparel') pool = [...pool.filter(p => p.kind === 'Trang phục'), ...pool.filter(p => p.kind !== 'Trang phục')];
      else if (profile === 'jewelry') pool = [...pool.filter(p => p.kind === 'Trang sức'), ...pool.filter(p => p.kind !== 'Trang sức')];

      const result = pool.slice(0, Math.min(8, cfg.maxDisplayItems || 8));
      $('#sim-product-grid', main).innerHTML = result.length ? `<div class="admin-table-wrap"><table class="admin-table table-light-head"><thead><tr><th>Sản phẩm</th><th>Danh mục</th><th>Giá bán</th><th>Điểm phù hợp</th><th>Lý do đề xuất</th></tr></thead><tbody>${result.map((p, i) => {
        const score = Math.max(52, 96 - i * 7);
        const reason = isCold
          ? 'Sản phẩm nổi bật được yêu thích tại HUNA (Fallback).'
          : (p.upload || p.camera)
            ? `Phù hợp lịch sử xem & hỗ trợ ${p.kind === 'Trang sức' ? 'Thử trang sức ảo' : 'Thử trang phục ảo'}.`
            : `Cùng phong cách ${p.kind} với sản phẩm khách đã quan tâm.`;
        return `<tr class="sim-product-card"><td class="name-cell"><a class="flex items-center gap-3" href="#/products/${esc(p.id)}"><img class="admin-table-thumb" src="${esc(p.featuredImage || '')}" alt="${esc(p.name)}"><div class="leading-tight"><div>${esc(p.name)}</div><div class="text-xs text-secondary font-mono">${esc(p.sku)}</div></div></a></td><td>${esc(A.service.label(data, 'categories', p.category))} · ${esc(p.kind)}</td><td class="tabular-nums font-semibold">${U.money(p.price)}</td><td><span class="admin-badge">${score} điểm</span></td><td class="cell-wrap text-sm text-secondary">${esc(reason)}</td></tr>`;
      }).join('')}</tbody></table></div>` : U.state('empty', 'Không có kết quả đề xuất');
    };

    $('#sim-run-btn', main).onclick = () => {
      runSimulation();
      U.toast('Đã cập nhật mô phỏng gợi ý sản phẩm.');
    };
    $('#sim-profile', main).onchange = runSimulation;
    $('#sim-tryon-only', main).onchange = runSimulation;
    runSimulation();
  }

  A.pages = A.pages || {};
  A.pages.personalization = { renderBehavior, renderSettings, renderTest };
  A.router.register('personalization-behavior', renderBehavior);
  A.router.register('personalization-settings', renderSettings);
  A.router.register('personalization-test', renderTest);
})(window.HunaAdmin);
