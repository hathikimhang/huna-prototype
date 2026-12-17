/* HUNA Admin — Bộ điều khiển Khách hàng (Danh sách, 5 tab chi tiết và Cấu hình hạng thành viên) */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;

  function renderCustomerShellSlots(main, customer, activeTab) {
    const headerSlot = $('#customer-header-slot', main);
    const tabsSlot = $('#customer-tabs-slot', main);

    const lockBtn = customer.locked
      ? U.button(U.icon('lock_open') + 'Mở khóa tài khoản', 'data-cust-unlock', 'soft')
      : U.button(U.icon('lock') + 'Khóa tài khoản', 'data-cust-lock', 'danger');

    headerSlot.innerHTML = `
      <div class="row-between mb-4"><div><h1 class="admin-title" tabindex="-1">Hồ sơ khách hàng</h1><p class="admin-subtitle">Thông tin tài khoản, lịch sử mua sắm và hạng thành viên.</p></div>${U.link('Quay lại danh sách', 'customers')}</div>
      <div class="admin-panel panel-padding customer-hero">
        <div class="customer-hero-main">
          <span class="admin-avatar admin-avatar-lg">${esc(A.format.initials(customer.name))}</span>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h2 class="customer-name">${esc(customer.name)}</h2>
              ${U.badge(customer.tier || 'Đồng')}
              ${U.badge(customer.locked ? 'Tạm khóa' : customer.status)}
            </div>
            <p class="admin-subtitle">${esc(customer.email)} · ${esc(customer.phone || 'Chưa có SĐT')} · Tham gia: ${esc(A.format.dateVi(customer.joinedAt || '2026-06-01'))}</p>
          </div>
        </div>
        <div class="flex gap-2 flex-wrap">
          ${U.link('Quay lại', 'customers')}
          ${U.link(U.icon('edit') + 'Chỉnh sửa', 'customers/' + customer.id + '/edit', 'soft')}
          ${lockBtn}
        </div>
      </div>
    `;

    const tabs = [
      ['overview', 'Tổng quan', `customers/${customer.id}`],
      ['orders', 'Đơn hàng', `customers/${customer.id}/orders`],
      ['addresses', 'Địa chỉ', `customers/${customer.id}/addresses`],
      ['activity', 'Hoạt động mua sắm', `customers/${customer.id}/activity`],
      ['tier-history', 'Lịch sử phân hạng', `customers/${customer.id}/tier-history`]
    ];
    const records = A.currentData.orders.filter(o => o.customer === customer.id);
    const spent = records.filter(o => o.status !== 'Đã hủy').reduce((n, o) => n + Number(o.total || 0), 0);
    let stats = $('#customer-kpis', main);
    if (!stats) {
      stats = document.createElement('section');
      stats.id = 'customer-kpis';
      stats.className = 'admin-kpis';
    }
    headerSlot.after(stats);
    stats.innerHTML = [
      ['Tổng chi tiêu', U.money(spent), 'payments'], ['Số đơn hàng', records.length, 'shopping_bag'],
      ['Hạng hiện tại', customer.tier || 'Đồng', 'workspace_premium'], ['Sản phẩm yêu thích', (customer.wishlist || []).length, 'favorite']
    ].map(([l, v, ic]) => `<article class="admin-panel admin-kpi-card"><div class="admin-kpi-top"><span class="admin-kpi-label">${esc(l)}</span><span class="admin-kpi-icon">${U.icon(ic)}</span></div><strong class="admin-kpi-value">${esc(v)}</strong></article>`).join('');

    tabsSlot.innerHTML = tabs.map(([key, label, to]) =>
      `<a class="admin-button small" role="tab" aria-selected="${key === activeTab}" href="#/${to}">${esc(label)}</a>`
    ).join('');

    headerSlot.querySelector('[data-cust-lock]')?.addEventListener('click', () => {
      U.showDialog(
        'Khóa tài khoản khách hàng',
        `<div class="admin-field"><label for="cust-lock-reason">Lý do khóa tài khoản <span class="field-req">*</span></label><textarea id="cust-lock-reason" class="admin-input" placeholder="Nhập lý do khóa tài khoản…"></textarea></div>`,
        async dlg => {
          const reason = dlg.querySelector('#cust-lock-reason').value.trim();
          if (!reason) { U.toast('Vui lòng nhập lý do khóa.', true); return false; }
          await A.service.mutate(d => {
            const target = d.customers.find(c => c.id === customer.id);
            if (!target) return;
            target.locked = true;
            target.lockReason = reason;
            target.status = 'Tạm ngưng';
          });
          U.toast('Đã khóa tài khoản khách hàng.');
          A.render();
        },
        'Xác nhận khóa',
        'danger'
      );
    });

    headerSlot.querySelector('[data-cust-unlock]')?.addEventListener('click', async () => {
      await A.service.mutate(d => {
        const target = d.customers.find(c => c.id === customer.id);
        if (!target) return;
        target.locked = false;
        target.lockReason = '';
        target.status = 'Đang hoạt động';
      });
      U.toast('Đã mở khóa tài khoản khách hàng.');
      A.render();
    });
  }

  async function renderCustomerSubView(main, data, id, tab) {
    const customer = data.customers.find(c => c.id === id);
    if (!customer) {
      main.innerHTML = U.state('error', 'Không tìm thấy dữ liệu khách hàng.');
      return;
    }

    const custOrders = data.orders.filter(o => o.customer === id);
    const totalSpent = custOrders.filter(o => o.status !== 'Đã hủy').reduce((n, o) => n + Number(o.total || 0), 0);

    if (tab === 'orders') {
      main.innerHTML = await A.templates.load('06-customers/customer-detail-orders.html');
      renderCustomerShellSlots(main, customer, 'orders');
      $('#customer-orders-count', main).textContent = `${custOrders.length} đơn hàng`;
      $('#customer-orders-table', main).innerHTML = custOrders.length
        ? `<thead><tr><th>Mã đơn</th><th>Ngày đặt</th><th>Thanh toán</th><th>Tổng tiền</th><th>Trạng thái</th><th></th></tr></thead><tbody>${custOrders.map(o => `<tr><td class="name-cell"><a href="#/orders/${esc(o.id)}">${esc(o.name)}</a></td><td>${esc(A.format.dateVi(o.date))}</td><td>${esc(o.payment)}</td><td>${U.money(o.total)}</td><td>${U.badge(o.status)}</td><td>${U.link('Xem chi tiết', 'orders/' + o.id, 'small')}</td></tr>`).join('')}</tbody>`
        : '<tbody><tr><td class="admin-empty">Khách hàng chưa có đơn hàng nào.</td></tr></tbody>';
      return;
    }

    if (tab === 'addresses') {
      main.innerHTML = await A.templates.load('06-customers/customer-detail-addresses.html');
      renderCustomerShellSlots(main, customer, 'addresses');
      const addresses = customer.addresses || [];
      $('#customer-addresses-grid', main).innerHTML = addresses.length
        ? addresses.map(a => `<article class="address-card ${a.isDefault ? 'is-default' : ''}"><div class="row-between"><strong>${esc(a.label)}</strong>${a.isDefault ? U.badge('Mặc định') : ''}</div><p class="text-sm font-semibold">${esc(a.recipient)} · ${esc(a.phone)}</p><p class="text-sm text-secondary">${esc(a.address)}</p></article>`).join('')
        : '<p class="admin-subtitle">Khách hàng chưa lưu địa chỉ giao hàng.</p>';
      const usedAddresses = custOrders.filter(order => order.shippingAddress);
      $('#customer-used-addresses', main).innerHTML = `<thead><tr><th>Địa chỉ giao hàng</th><th>Đơn hàng</th><th>Ngày đặt</th></tr></thead><tbody>${usedAddresses.length ? usedAddresses.map(order => `<tr><td class="cell-wrap">${esc(order.shippingAddress)}</td><td><a class="text-primary" href="#/orders/${esc(order.id)}">${esc(order.name)}</a></td><td>${esc(A.format.dateVi(order.date))}</td></tr>`).join('') : '<tr><td colspan="3" class="admin-empty">Chưa có địa chỉ từ đơn hàng.</td></tr>'}</tbody>`;
      return;
    }

    if (tab === 'activity') {
      main.innerHTML = await A.templates.load('06-customers/customer-detail-activity.html');
      renderCustomerShellSlots(main, customer, 'activity');
      const wishIds = customer.wishlist || [];
      const wishProds = wishIds.map(pid => data.products.find(p => p.id === pid)).filter(Boolean);
      $('#customer-wishlist-list', main).innerHTML = wishProds.length
        ? wishProds.map(p => `<div class="dashboard-customer-item"><div class="flex items-center gap-3"><img class="admin-table-thumb" src="${esc(p.featuredImage || '')}" alt="${esc(p.name)}"><div><a class="font-semibold text-primary" href="#/products/${esc(p.id)}">${esc(p.name)}</a><p class="text-xs text-secondary">${esc(p.kind)} · ${U.money(p.price)}</p></div></div>${U.badge(p.status)}</div>`).join('')
        : '<p class="admin-subtitle">Chưa có sản phẩm yêu thích.</p>';

      $('#customer-interest-summary', main).innerHTML = ['Trang phục', 'Trang sức'].map(kind => `<div class="tryon-stat-box"><span class="text-xs text-secondary">${esc(kind)}</span><strong>${wishProds.filter(product => product.kind === kind).length} sản phẩm yêu thích</strong></div>`).join('');

      const recentSessions = data.sessions.slice(0, 4);
      $('#customer-tryon-list', main).innerHTML = recentSessions.map(s =>
        `<div class="dashboard-customer-item"><div><strong class="text-sm">${esc(s.productName || s.name)}</strong><p class="text-xs text-secondary">${esc(s.kind)} · ${esc(s.method)} · ${esc(A.format.dateVi(s.date))}</p></div>${U.badge(s.status)}</div>`
      ).join('');
      return;
    }

    if (tab === 'tier-history') {
      main.innerHTML = await A.templates.load('06-customers/customer-detail-tier-history.html');
      renderCustomerShellSlots(main, customer, 'tier-history');
      const hist = customer.tierHistory || [];
      $('#customer-tier-timeline', main).innerHTML = `<thead><tr><th>Ngày cập nhật</th><th>Hạng trước</th><th>Hạng mới</th><th>Lý do thay đổi</th></tr></thead><tbody>${hist.length ? hist.map(h => `<tr><td>${esc(A.format.dateVi(h.date))}</td><td>${U.badge(h.from)}</td><td>${U.badge(h.to)}</td><td class="cell-wrap">${esc(h.reason)}</td></tr>`).join('') : '<tr><td colspan="4" class="admin-empty">Chưa có lịch sử thăng hạng.</td></tr>'}</tbody>`;
      return;
    }

    // Tab tổng quan (chứa thẻ <dl> theo hợp đồng kiểm thử admin-ui.cjs)
    main.innerHTML = await A.templates.load('06-customers/customer-detail.html');
    renderCustomerShellSlots(main, customer, 'overview');
    $('#customer-kpis', main).innerHTML = [
      ['Tổng chi tiêu', U.money(totalSpent), 'payments'],
      ['Số đơn hàng', String(custOrders.length), 'shopping_bag'],
      ['Hạng hiện tại', customer.tier || 'Đồng', 'workspace_premium'],
      ['Sản phẩm yêu thích', String((customer.wishlist || []).length), 'favorite']
    ].map(([l, v, ic]) => `<article class="admin-panel admin-kpi-card"><div class="admin-kpi-top"><span class="admin-kpi-label">${esc(l)}</span><span class="admin-kpi-icon">${U.icon(ic)}</span></div><strong class="admin-kpi-value tabular-nums">${esc(v)}</strong></article>`).join('');

    const tier = (data.customerTiers || []).find(t => t.name === customer.tier);
    $('#customer-tier-summary', main).innerHTML = `<h2 class="panel-title mb-4">Hạng khách hàng</h2><p class="customer-tier-name">${esc(customer.tier || 'Đồng')}</p><p class="admin-subtitle">${esc(tier?.benefits || 'Chưa có thông tin quyền lợi.')}</p><dl class="admin-detail mt-4"><div><dt>Chi tiêu tích lũy</dt><dd>${U.money(totalSpent)}</dd></div><div><dt>Ưu đãi giảm giá</dt><dd>${esc(tier?.discountPercent ?? 0)}%</dd></div></dl>`;

    $('#customer-overview-dl', main).innerHTML = [
      ['Họ và tên', customer.name],
      ['Email', customer.email],
      ['Điện thoại', customer.phone || '—'],
      ['Phân loại', customer.type],
      ['Hạng thành viên', customer.tier || 'Đồng'],
      ['Trạng thái tài khoản', customer.locked ? 'Tạm khóa (' + (customer.lockReason || '—') + ')' : customer.status]
    ].map(([dt, dd]) => `<div><dt>${esc(dt)}</dt><dd>${esc(dd)}</dd></div>`).join('');
  }

  async function renderCustomers({ main, data, parts }) {
    if (parts[1] === 'new') {
      await A.pages.crud.drawForm(main, 'customers', data);
      return;
    }
    if (parts[1] && parts[2] === 'edit') {
      await A.pages.crud.drawForm(main, 'customers', data, parts[1]);
      return;
    }
    if (parts[1]) {
      const subTab = ['orders', 'addresses', 'activity', 'tier-history'].includes(parts[2]) ? parts[2] : 'overview';
      await renderCustomerSubView(main, data, parts[1], subTab);
      return;
    }

    await A.pages.crud.render({ main, data, entity: 'customers', parts }, {
      template: '06-customers/customer-list.html',
      title: 'Quản lý khách hàng',
      subtitle: 'Hồ sơ thành viên, hạng khách hàng và lịch sử tương tác mua sắm.',
      actions: U.link(U.icon('workspace_premium') + 'Cài đặt Hạng thành viên', 'customer-tiers', 'soft') +
        U.link(U.icon('add') + 'Thêm khách hàng', 'customers/new', 'primary') +
        U.button(U.icon('download') + 'Xuất CSV', 'data-action="export"')
    });

    const kpiEl = $('#customers-kpis', main);
    if (kpiEl) {
      kpiEl.innerHTML = [
        ['Tổng khách hàng', data.customers.length, 'group'],
        ['Thành viên đăng ký', data.customers.filter(c => c.type !== 'Khách không tài khoản').length, 'verified_user'],
        ['Khách không tài khoản', data.customers.filter(c => c.type === 'Khách không tài khoản').length, 'person_outline']
      ].map(([l, v, ic]) => `<article class="admin-panel admin-kpi-card"><div class="admin-kpi-top"><span class="admin-kpi-label">${esc(l)}</span><span class="admin-kpi-icon">${U.icon(ic)}</span></div><strong class="admin-kpi-value tabular-nums">${v}</strong></article>`).join('');
    }
  }

  async function renderCustomerTiers({ main, data }) {
    main.innerHTML = await A.templates.load('06-customers/customer-tier-settings.html');
    const tiers = data.customerTiers || A.seed.customerTiers;
    const container = $('#tier-cards-container', main);

    container.innerHTML = `<section class="admin-panel"><div class="panel-header"><h2 class="panel-title">Điều kiện phân hạng</h2></div><div class="admin-table-wrap"><table class="admin-table tier-settings-table"><thead><tr><th>Hạng khách hàng</th><th>Chi tiêu tối thiểu (₫)</th><th>Giảm giá (%)</th><th>Miễn phí vận chuyển từ (₫)</th><th>Quyền lợi</th></tr></thead><tbody>${tiers.map((t, idx) => `<tr><td><strong>${esc(t.name)}</strong></td><td><input aria-label="Chi tiêu tối thiểu ${esc(t.name)}" name="minSpend_${idx}" type="number" min="0" class="admin-input" value="${esc(t.minSpend)}" required></td><td><input aria-label="Giảm giá ${esc(t.name)}" name="discountPercent_${idx}" type="number" min="0" max="50" class="admin-input" value="${esc(t.discountPercent)}" required></td><td><input aria-label="Ngưỡng miễn phí giao hàng ${esc(t.name)}" name="freeShipThreshold_${idx}" type="number" min="0" class="admin-input" value="${esc(t.freeShipThreshold)}" required></td><td><textarea aria-label="Quyền lợi ${esc(t.name)}" name="benefits_${idx}" class="admin-input">${esc(t.benefits)}</textarea></td></tr>`).join('')}</tbody></table></div></section>`;

    $('#tier-settings-form', main).onsubmit = async e => {
      e.preventDefault();
      const form = e.target;
      const updated = tiers.map((t, idx) => ({
        ...t,
        minSpend: Number(form.elements['minSpend_' + idx].value || 0),
        discountPercent: Number(form.elements['discountPercent_' + idx].value || 0),
        freeShipThreshold: Number(form.elements['freeShipThreshold_' + idx].value || 0),
        benefits: form.elements['benefits_' + idx].value.trim()
      }));
      await A.service.mutate(d => { d.customerTiers = updated; });
      U.toast('Đã lưu cài đặt Hạng thành viên.');
      A.render();
    };
  }

  A.pages = A.pages || {};
  A.pages.customers = { renderCustomers, renderCustomerTiers };
  A.router.register('customers', renderCustomers);
  A.router.register('customer-tiers', renderCustomerTiers);
})(window.HunaAdmin);
