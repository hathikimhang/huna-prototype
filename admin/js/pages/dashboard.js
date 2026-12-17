/* HUNA Admin — Bộ điều khiển trang Tổng quan (Dashboard) */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;

  function renderBarChart(container, values, labels, isMoney = false) {
    if (!labels.length) {
      container.innerHTML = '<p class="admin-subtitle">Không có dữ liệu trong khoảng ngày này.</p>';
      return;
    }
    const maxVal = Math.max(1, ...values);
    container.innerHTML = `<div class="admin-chart" role="img" aria-label="Biểu đồ dữ liệu mẫu">${values.map((v, i) => {
      const pct = Math.max(6, Math.round((v / maxVal) * 100));
      const shortVal = isMoney ? (v >= 1000000 ? (v / 1000000).toFixed(1) + 'tr' : Math.round(v / 1000) + 'k') : String(v);
      return `<div class="admin-chart-col" title="${esc(labels[i])}: ${esc(isMoney ? U.money(v) : v)}"><span class="admin-chart-val">${esc(shortVal)}</span><div class="admin-chart-bar" data-pct="${pct}"></div></div>`;
    }).join('')}</div><div class="admin-chart-labels"><span>${esc(A.format.dateVi(labels[0]))}</span><span>${esc(A.format.dateVi(labels[labels.length - 1]))}</span></div>`;

    container.querySelectorAll('.admin-chart-bar').forEach(bar => {
      bar.style.height = bar.dataset.pct + '%';
    });
  }

  async function render({ main, data }) {
    main.innerHTML = await A.templates.load('02-dashboard/dashboard.html');
    const rangeSelect = $('#dashboard-range', main);

    const drawForRange = () => {
      const days = Number(rangeSelect?.value || 30);
      const cutoff = new Date('2026-12-14T00:00:00+07:00');
      cutoff.setUTCDate(cutoff.getUTCDate() - days + 1);
      const minDate = cutoff.toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });

      const orders = data.orders.filter(o => o.date >= minDate);
      const sessions = data.sessions.filter(s => s.date >= minDate);
      const paidRevenue = orders
        .filter(o => o.paymentStatus === 'Đã thanh toán' && o.status !== 'Đã hủy')
        .reduce((sum, o) => sum + Number(o.total || 0), 0);
      const successSessions = sessions.filter(s => s.status === 'Thành công').length;
      const successRate = sessions.length ? ((successSessions / sessions.length) * 100).toFixed(1) + '%' : '—';

      const kpis = [
        { label: 'Doanh thu kỳ chọn', value: U.money(paidRevenue), icon: 'payments', meta: `${orders.filter(o => o.status !== 'Đã hủy').length} đơn hợp lệ` },
        { label: 'Tổng đơn hàng', value: String(orders.length), icon: 'shopping_bag', meta: `${orders.filter(o => o.status === 'Chờ xác nhận').length} đơn chờ xác nhận` },
        { label: 'Sản phẩm đang quản lý', value: String(data.products.length), icon: 'checkroom', meta: `${data.products.filter(p => p.status === 'Đang bán').length} đang bán · ${data.products.filter(p => p.stock <= 5).length} tồn thấp` },
        { label: 'Khách hàng', value: String(data.customers.length), icon: 'group', meta: `${data.customers.filter(c => c.type !== 'Khách không tài khoản').length} thành viên` },
        { label: 'Lượt thử đồ ảo (VTO)', value: String(sessions.length), icon: 'auto_awesome', meta: `Upload ${sessions.filter(s => s.method === 'Upload Image').length} · Camera ${sessions.filter(s => s.method === 'Live Camera').length}` },
        { label: 'Tỷ lệ thử ảo thành công', value: successRate, icon: 'verified', meta: sessions.length ? `TB ${(sessions.reduce((n, s) => n + s.duration, 0) / sessions.length).toFixed(2)}s / phiên` : 'Chưa có phiên' }
      ];

      $('#dashboard-kpis', main).innerHTML = kpis.map(k =>
        `<article class="admin-panel admin-kpi-card"><div class="admin-kpi-top"><p class="admin-kpi-label">${esc(k.label)}</p><span class="admin-kpi-icon">${U.icon(k.icon)}</span></div><p class="admin-kpi-value tabular-nums">${esc(k.value)}</p><p class="admin-kpi-meta">${esc(k.meta)}</p></article>`
      ).join('');

      const daysSorted = [...new Set(orders.map(o => o.date))].sort();
      const revByDay = daysSorted.map(d => orders.filter(o => o.date === d && o.paymentStatus === 'Đã thanh toán' && o.status !== 'Đã hủy').reduce((n, o) => n + Number(o.total || 0), 0));
      const cntByDay = daysSorted.map(d => orders.filter(o => o.date === d).length);

      $('#dash-revenue-chart', main).innerHTML = U.lineChart(revByDay, daysSorted, 'Doanh thu', true);
      $('#dash-method-chart', main).innerHTML = U.donutChart([
        { label: 'Upload Image', value: sessions.filter(s => s.method === 'Upload Image').length },
        { label: 'Live Camera', value: sessions.filter(s => s.method === 'Live Camera').length }
      ], 'lượt thử');
      const sessionDates = [...new Set(sessions.map(s => s.date))].sort();
      const sessionCounts = sessionDates.map(d => sessions.filter(s => s.date === d).length);
      const maxSes = Math.max(1, ...sessionCounts);
      const sparkPts = sessionCounts.length > 1
        ? sessionCounts.map((v, i) => [12 + i * (296 / (sessionCounts.length - 1)), 92 - (v / maxSes) * 68])
        : [[12, 60], [308, 42]];
      const sparkLine = sparkPts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
      const sparkArea = `${sparkLine} L${sparkPts[sparkPts.length - 1][0].toFixed(1)},104 L${sparkPts[0][0].toFixed(1)},104 Z`;
      $('#dash-sessions-chart', main).innerHTML = `<svg class="dashboard-sparkline" viewBox="0 0 320 108" role="img" aria-label="Xu hướng lượt thử đồ ảo"><path d="${sparkArea}" fill="rgba(198,139,156,0.16)"/><path d="${sparkLine}" fill="none" stroke="var(--admin-primary)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const sesSplit = $('#dash-sessions-split', main);
      if (sesSplit) {
        sesSplit.innerHTML = `<span>Trang phục: <strong>${sessions.filter(s => s.kind === 'Trang phục').length}</strong></span><span>Trang sức: <strong>${sessions.filter(s => s.kind === 'Trang sức').length}</strong></span>`;
      }
      const rangeLbl = $('#dash-orders-range-label', main);
      if (rangeLbl) rangeLbl.textContent = days === 1 ? 'Hôm nay' : `${days} ngày gần nhất`;
      renderBarChart($('#dash-orders-chart', main), cntByDay, daysSorted, false);

      // Phân bổ doanh thu theo nhóm sản phẩm
      let apparelRev = 0, jewelryRev = 0;
      for (const o of orders) {
        if (o.status === 'Đã hủy') continue;
        for (const item of (o.items || [])) {
          const prod = data.products.find(p => p.id === item.productId);
          const lineTotal = Number(item.unitPrice || 0) * Number(item.qty || 1);
          if (prod?.kind === 'Trang sức') jewelryRev += lineTotal;
          else apparelRev += lineTotal;
        }
      }
      const totalGroupRev = Math.max(1, apparelRev + jewelryRev);
      const apparelPct = Math.round((apparelRev / totalGroupRev) * 100);
      const jewelryPct = 100 - apparelPct;

      $('#dash-category-split', main).innerHTML = [
        ['Trang phục', apparelRev, apparelPct],
        ['Trang sức', jewelryRev, jewelryPct]
      ].map(([label, rev, pct]) =>
        `<div class="mb-4"><div class="row-between text-sm mb-2"><strong>${esc(label)}</strong><span>${U.money(rev)} (${pct}%)</span></div><div class="progress-track"><div class="progress-fill" data-width="${pct}"></div></div></div>`
      ).join('');
      main.querySelectorAll('#dash-category-split .progress-fill').forEach(el => { el.style.width = el.dataset.width + '%'; });

      const avgDuration = sessions.length ? (sessions.reduce((n, s) => n + s.duration, 0) / sessions.length).toFixed(2) + ' giây' : '—';
      $('#dash-tryon-perf', main).innerHTML = `<div class="dashboard-perf-grid"><div class="dashboard-perf-box"><span>Thời gian xử lý TB</span><strong>${esc(avgDuration)}</strong></div><div class="dashboard-perf-box"><span>Tỷ lệ thành công</span><strong class="perf-good">${esc(successRate)}</strong></div></div><div class="dashboard-split-row mt-3"><span>Upload Image / Live Camera</span><strong>${sessions.filter(s => s.method === 'Upload Image').length} / ${sessions.filter(s => s.method === 'Live Camera').length} phiên</strong></div>`;

      $('#dash-recent-orders', main).innerHTML = `<thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Tổng tiền</th><th>Trạng thái</th></tr></thead><tbody>${orders.slice(0, 5).map(o => `<tr><td class="name-cell"><a href="#/orders/${esc(o.id)}">${esc(o.name)}</a></td><td>${esc(A.service.label(data, 'customers', o.customer))}</td><td>${U.money(o.total)}</td><td>${U.badge(o.status)}</td></tr>`).join('')}</tbody>`;

      const lowStock = data.products.filter(p => Number(p.stock) <= 5).slice(0, 2);
      $('#dash-top-products', main).innerHTML = `<div class="dashboard-top-list">${data.products.slice(0, 4).map(p => `<a class="dashboard-top-item" href="#/products/${esc(p.id)}">${p.featuredImage ? `<img class="admin-table-thumb" src="${esc(p.featuredImage)}" alt="${esc(p.name)}">` : `<span class="admin-product-placeholder">${U.icon(p.kind === 'Trang phục' ? 'checkroom' : 'diamond')}</span>`}<div class="min-w-0"><p class="dashboard-top-name">${esc(p.name)}</p><p class="dashboard-top-meta">Tồn ${esc(p.stock)} · ${U.money(p.price)}</p></div></a>`).join('')}</div>${lowStock.length ? `<div class="dashboard-low-stock"><span class="dashboard-low-stock-title">${U.icon('warning')}Cảnh báo sắp hết hàng</span>${lowStock.map(p => `<div class="row-between text-xs"><a href="#/products/${esc(p.id)}">${esc(p.name)}</a><span class="admin-badge warn">Còn ${esc(p.stock)}</span></div>`).join('')}</div>` : ''}`;

      $('#dash-new-customers', main).innerHTML = data.customers.map(c =>
        `<div class="dashboard-customer-item"><div><a class="font-semibold text-primary" href="#/customers/${esc(c.id)}">${esc(c.name)}</a><p class="text-xs text-secondary">${esc(c.email)}</p></div><div class="flex items-center gap-2">${U.badge(c.tier || c.type)}</div></div>`
      ).join('');

      const activities = [
        `${orders.length} đơn hàng và ${sessions.length} phiên thử đồ ảo được ghi nhận trong kỳ ${days} ngày.`,
        `${data['tryon-assets'].filter(a => a.status === 'Chờ kiểm tra').length} tài nguyên Try-On đang chờ kiểm duyệt.`,
        `${(data.contacts || []).filter(c => c.status === 'Chờ xử lý').length} yêu cầu liên hệ mới từ khách hàng.`,
        `${data.content.filter(c => c.status === 'Bản nháp').length} bài viết Tạp chí HUNA đang ở trạng thái Bản nháp.`
      ];
      $('#dash-recent-activities', main).innerHTML = activities.map(txt =>
        `<div class="dashboard-activity-item"><span class="dashboard-activity-dot"></span><span>${esc(txt)}</span></div>`
      ).join('');
    };

    const syncPills = () => {
      main.querySelectorAll('[data-dash-range]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.dashRange === rangeSelect.value);
      });
    };
    main.querySelectorAll('[data-dash-range]').forEach(btn => {
      btn.onclick = () => {
        rangeSelect.value = btn.dataset.dashRange;
        syncPills();
        drawForRange();
      };
    });
    rangeSelect.onchange = () => {
      syncPills();
      drawForRange();
    };
    syncPills();
    drawForRange();
  }

  A.pages = A.pages || {};
  A.pages.dashboard = { render };
  A.router.register('dashboard', render);
})(window.HunaAdmin);
