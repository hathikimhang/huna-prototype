/* HUNA Admin — Bộ điều khiển Báo cáo và Thống kê doanh thu */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc, downloadCsv } = A.dom;
  const U = A.ui;

  async function render({ main, data }) {
    main.innerHTML = await A.templates.load('15-reports/report-overview.html');

    const draw = () => {
      const days = Number($('#report-range', main).value || 30);
      const cutoff = new Date('2026-12-14T00:00:00+07:00');
      cutoff.setUTCDate(cutoff.getUTCDate() - days + 1);
      const minDate = cutoff.toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });

      const orders = data.orders.filter(o => o.date >= minDate);
      const validOrders = orders.filter(o => o.status !== 'Đã hủy');
      const revenue = validOrders.filter(o => o.paymentStatus === 'Đã thanh toán').reduce((n, o) => n + Number(o.total || 0), 0);
      const aov = validOrders.length ? Math.round(revenue / validOrders.length) : 0;

      $('#report-kpis', main).innerHTML = [
        ['Doanh thu thực nhận', U.money(revenue), 'payments'],
        ['Tổng đơn hàng', String(orders.length), 'shopping_bag'],
        ['Giá trị đơn TB (AOV)', U.money(aov), 'trending_up'],
        ['Tỷ lệ hủy đơn', orders.length ? ((orders.filter(o => o.status === 'Đã hủy').length / orders.length) * 100).toFixed(1) + '%' : '0%', 'cancel']
      ].map(([l, v, ic]) => `<article class="admin-panel admin-kpi-card"><div class="admin-kpi-top"><span class="admin-kpi-label">${esc(l)}</span><span class="admin-kpi-icon">${U.icon(ic)}</span></div><strong class="admin-kpi-value tabular-nums">${esc(v)}</strong></article>`).join('');

      const dates = [...new Set(orders.map(o => o.date))].sort();
      const vals = dates.map(d => orders.filter(o => o.date === d && o.status !== 'Đã hủy').reduce((n, o) => n + Number(o.total || 0), 0));
      const maxVal = Math.max(1, ...vals);
      const chartHost = $('#report-revenue-chart', main);
      chartHost.innerHTML = dates.length
        ? `<div class="admin-chart">${vals.map((v, i) => `<div class="admin-chart-col" title="${esc(dates[i])}: ${U.money(v)}"><span class="admin-chart-val">${(v / 1000000).toFixed(1)}tr</span><div class="admin-chart-bar" data-pct="${Math.max(8, Math.round(v / maxVal * 100))}"></div></div>`).join('')}</div><div class="admin-chart-labels"><span>${esc(A.format.dateVi(dates[0]))}</span><span>${esc(A.format.dateVi(dates[dates.length - 1]))}</span></div>`
        : '<p class="admin-subtitle">Không có dữ liệu doanh thu.</p>';
      chartHost.querySelectorAll('.admin-chart-bar').forEach(el => { el.style.height = el.dataset.pct + '%'; });

      const statusList = ['Chờ xác nhận', 'Đang xử lý', 'Đang giao', 'Hoàn thành', 'Đã hủy'];
      const totalOrd = Math.max(1, orders.length);
      $('#report-order-status', main).innerHTML = U.donutChart(statusList.map(st => ({label: st, value: orders.filter(o => o.status === st).length})), 'đơn hàng');

      // Phân bổ nhóm sản phẩm và Top 5 sản phẩm bán chạy
      let apparelRev = 0, jewelryRev = 0;
      const soldMap = new Map();
      for (const o of validOrders) {
        for (const it of (o.items || [])) {
          const prod = data.products.find(p => p.id === it.productId);
          const line = Number(it.unitPrice || 0) * Number(it.qty || 1);
          if (prod?.kind === 'Trang sức') jewelryRev += line;
          else apparelRev += line;
          const prev = soldMap.get(it.name) || { name: it.name, qty: 0, rev: 0, id: it.productId };
          prev.qty += Number(it.qty || 1);
          prev.rev += line;
          soldMap.set(it.name, prev);
        }
      }
      const sumGrp = Math.max(1, apparelRev + jewelryRev);
      $('#report-group-revenue', main).innerHTML = [
        ['Trang phục', apparelRev, Math.round(apparelRev / sumGrp * 100)],
        ['Trang sức', jewelryRev, Math.round(jewelryRev / sumGrp * 100)]
      ].map(([lbl, rev, pct]) => `<div class="mb-4"><div class="row-between text-sm mb-2"><strong>${esc(lbl)}</strong><span>${U.money(rev)} (${pct}%)</span></div><div class="progress-track"><div class="progress-fill" data-width="${pct}"></div></div></div>`).join('');
      main.querySelectorAll('#report-group-revenue .progress-fill').forEach(el => { el.style.width = el.dataset.width + '%'; });

      const top5 = [...soldMap.values()].sort((a, b) => b.rev - a.rev).slice(0, 5);
      const topTable = $('#report-top-products', main);
      topTable.classList.add('table-light-head');
      topTable.innerHTML = `<thead><tr><th>Top</th><th>Sản phẩm</th><th>Nhóm</th><th class="text-right">Đã bán</th><th class="text-right">Doanh thu</th></tr></thead><tbody>${top5.map((p, i) => {
        const prod = data.products.find(x => x.id === p.id || x.name === p.name);
        return `<tr><td class="text-secondary font-semibold tabular-nums">${String(i + 1).padStart(2, '0')}</td><td class="name-cell"><a class="flex items-center gap-3" href="#/products/${esc(p.id || 'product-1')}">${prod?.featuredImage ? `<img class="admin-table-thumb" src="${esc(prod.featuredImage)}" alt="${esc(p.name)}">` : ''}<span>${esc(p.name)}</span></a></td><td class="text-secondary">${esc(prod?.kind || 'Trang phục')}</td><td class="text-right tabular-nums">${p.qty}</td><td class="text-right font-semibold tabular-nums">${U.money(p.rev)}</td></tr>`;
      }).join('')}</tbody>`;

      $('#report-export-csv', main).onclick = () => {
        downloadCsv(orders, [
          { key: 'name', label: 'Mã đơn' },
          { key: 'date', label: 'Ngày đặt' },
          { key: 'total', label: 'Tổng tiền' },
          { key: 'payment', label: 'Thanh toán' },
          { key: 'status', label: 'Trạng thái' }
        ], `huna-report-${days}d.csv`);
        U.toast('Đã xuất file báo cáo CSV.');
      };
    };

    $('#report-range', main).onchange = draw;
    draw();
  }

  A.pages = A.pages || {};
  A.pages.reports = { render };
  A.router.register('reports', render);
})(window.HunaAdmin);
