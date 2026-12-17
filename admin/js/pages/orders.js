/* HUNA Admin — Bộ điều khiển Danh sách và Chi tiết đơn hàng */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;

  let paymentFilter = '';
  let payStatusFilter = '';

  async function renderOrderDetail(main, data, id) {
    const order = data.orders.find(o => o.id === id);
    if (!order) {
      main.innerHTML = U.state('error', 'Không tìm thấy dữ liệu đơn hàng.');
      return;
    }
    main.innerHTML = await A.templates.load('05-orders/order-detail.html');
    const customer = data.customers.find(c => c.id === order.customer);

    $('#order-detail-header', main).innerHTML = `<div class="row-between">
      <div>
        <div class="flex items-center gap-3 flex-wrap mb-1">
          ${U.link(U.icon('arrow_back') + 'Quay lại danh sách', 'orders', 'small')}
          <span class="text-xs text-secondary">Đặt lúc ${esc(A.format.dateVi(order.date))} · ${esc(order.payment)}</span>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <h1 class="admin-title" tabindex="-1">Đơn hàng ${esc(order.name)}</h1>
          ${U.badge(order.status)}
          ${U.badge(order.paymentStatus)}
        </div>
      </div>
      <div class="flex flex-wrap gap-2">
        ${U.link(U.icon('edit') + 'Chỉnh sửa form', 'orders/' + id + '/edit', 'soft')}
        <button type="button" class="admin-button" id="order-print-btn">${U.icon('print')}In đơn hàng</button>
      </div>
    </div>`;

    $('#order-print-btn', main)?.addEventListener('click', () => window.print());

    const items = order.items || [];
    $('#order-items-count', main).textContent = `${items.length} dòng sản phẩm`;
    $('#order-items-table', main).innerHTML = `<thead><tr><th>Sản phẩm</th><th>SKU</th><th>Phân loại</th><th>SL</th><th class="text-right">Đơn giá</th><th class="text-right">Thành tiền</th></tr></thead><tbody>${items.map(it => `<tr><td class="name-cell"><a href="#/products/${esc(it.productId || 'product-1')}">${esc(it.name)}</a></td><td class="font-mono">${esc(it.sku || '—')}</td><td>${esc(it.variant || '—')}</td><td>${it.qty}</td><td class="text-right">${U.money(it.unitPrice)}</td><td class="text-right font-semibold">${U.money(it.unitPrice * it.qty)}</td></tr>`).join('')}</tbody>`;

    const shipping = Number(order.shippingFee || 0);
    const discount = Number(order.discountAmount || 0);
    $('#order-totals', main).innerHTML = `
      <div class="order-summary-line"><span>Tạm tính</span><span>${U.money(order.total)}</span></div>
      <div class="order-summary-line"><span>Phí vận chuyển</span><span>${shipping ? U.money(shipping) : 'Miễn phí'}</span></div>
      <div class="order-summary-line"><span>Giảm giá ${order.voucherCode ? '(' + esc(order.voucherCode) + ')' : ''}</span><span>-${U.money(discount)}</span></div>
      <div class="order-summary-line order-summary-total"><span>Tổng thanh toán</span><span>${U.money(Math.max(0, order.total + shipping - discount))}</span></div>
    `;

    $('#order-summary-dl', main).innerHTML = [
      ['Mã đơn hàng', order.name],
      ['Trạng thái đơn', U.badge(order.status)],
      ['Khách hàng', customer ? `<a class="text-primary font-semibold" href="#/customers/${esc(customer.id)}">${esc(customer.name)}</a>` : '—'],
      ['Số điện thoại', esc(customer?.phone || '—')],
      ['Thanh toán', esc(order.payment)],
      ['Trạng thái thanh toán', U.badge(order.paymentStatus)],
      ['Địa chỉ giao hàng', esc(order.shippingAddress || '—')],
      ['Đơn vị vận chuyển', esc(order.carrier ? `${order.carrier} (${order.trackingCode || '—'})` : 'Chưa bàn giao')],
      ['Ghi chú đơn hàng', esc(order.note || '—')]
    ].map(([dt, dd]) => `<div><dt>${esc(dt)}</dt><dd>${dd}</dd></div>`).join('');

    const summaryItems = [...$('#order-summary-dl', main).children];
    $('#order-payment-dl', main).append(summaryItems[4], summaryItems[5]);
    $('#order-shipping-dl', main).append(summaryItems[6], summaryItems[7]);
    $('#order-customer-note', main).append(summaryItems[8]);

    const timeline = order.timeline || [];
    $('#order-timeline', main).innerHTML = timeline.map(t =>
      `<div class="order-timeline-item"><strong class="text-sm">${esc(t.label)}</strong><span class="text-xs text-secondary">${esc(t.at)} · ${esc(t.actor)}</span></div>`
    ).join('');

    const notes = order.internalNotes || [];
    $('#order-notes-list', main).innerHTML = notes.length
      ? notes.map(n => `<div class="admin-hint"><p class="text-sm">${esc(n.text)}</p><span class="text-xs text-secondary">${esc(n.author)} · ${esc(n.at)}</span></div>`).join('')
      : '<p class="admin-subtitle">Chưa có ghi chú nội bộ nào.</p>';

    $('#order-note-form', main).onsubmit = async e => {
      e.preventDefault();
      const input = e.target.elements.noteText;
      const text = input.value.trim();
      if (!text) return;
      await A.service.mutate(d => {
        const target = d.orders.find(o => o.id === id);
        if (!target) return;
        target.internalNotes = target.internalNotes || [];
        target.internalNotes.unshift({
          at: new Date().toISOString().slice(0, 16).replace('T', ' '),
          author: d.adminProfile?.name || 'Admin',
          text
        });
      });
      U.toast('Đã thêm ghi chú nội bộ.');
      A.render();
    };

    // Các nút chuyển trạng thái đơn hàng hợp lệ
    const actionsBox = $('#order-actions-box', main);
    const actionPanel = actionsBox.closest('section');
    actionsBox.className = 'order-header-actions';
    $('#order-detail-header .row-between', main).lastElementChild.append(actionsBox);
    actionPanel.remove();
    const btns = [];
    if (order.status === 'Chờ xác nhận') {
      btns.push(U.button('Xác nhận & chuyển Đang xử lý', 'data-order-step="Đang xử lý"', 'primary w-full'));
      btns.push(U.button('Hủy đơn hàng', 'data-order-cancel', 'danger w-full'));
    } else if (order.status === 'Đang xử lý') {
      btns.push(U.button('Bàn giao vận chuyển (Nhập mã vận đơn)', 'data-order-ship', 'primary w-full'));
      btns.push(U.button('Hủy đơn hàng', 'data-order-cancel', 'danger w-full'));
    } else if (order.status === 'Đang giao') {
      btns.push(U.button('Đánh dấu Hoàn thành đơn hàng', 'data-order-step="Hoàn thành"', 'primary w-full'));
    } else {
      btns.push(`<p class="text-sm text-secondary">Đơn hàng đã ở trạng thái kết thúc (<strong>${esc(order.status)}</strong>).</p>`);
    }
    actionsBox.innerHTML = btns.join('');

    actionsBox.querySelectorAll('[data-order-step]').forEach(btn => {
      btn.onclick = async () => {
        const nextStatus = btn.dataset.orderStep;
        await A.service.mutate(d => {
          const target = d.orders.find(o => o.id === id);
          if (!target) return;
          target.status = nextStatus;
          if (nextStatus === 'Hoàn thành') target.paymentStatus = 'Đã thanh toán';
          target.timeline = target.timeline || [];
          target.timeline.push({
            at: new Date().toISOString().slice(0, 16).replace('T', ' '),
            label: 'Chuyển trạng thái sang: ' + nextStatus,
            actor: d.adminProfile?.name || 'Admin'
          });
        });
        U.toast('Đã cập nhật trạng thái đơn hàng.');
        A.render();
      };
    });

    const shipBtn = actionsBox.querySelector('[data-order-ship]');
    if (shipBtn) {
      shipBtn.onclick = () => {
        U.showDialog(
          'Bàn giao đơn vị vận chuyển',
          `<div class="flex flex-col gap-3">
            <div class="admin-field"><label for="ship-carrier">Đơn vị vận chuyển</label><select id="ship-carrier" class="admin-input"><option>Giao Hàng Nhanh (GHN)</option><option>Giao Hàng Tiết Kiệm (GHTK)</option><option>Viettel Post</option></select></div>
            <div class="admin-field"><label for="ship-code">Mã vận đơn <span class="field-req">*</span></label><input id="ship-code" class="admin-input font-mono" type="text" placeholder="GHN2612999" required></div>
          </div>`,
          async dlg => {
            const carrier = dlg.querySelector('#ship-carrier').value;
            const code = dlg.querySelector('#ship-code').value.trim();
            if (!code) { U.toast('Vui lòng nhập mã vận đơn.', true); return false; }
            await A.service.mutate(d => {
              const target = d.orders.find(o => o.id === id);
              if (!target) return;
              target.status = 'Đang giao';
              target.carrier = carrier;
              target.trackingCode = code;
              target.timeline = target.timeline || [];
              target.timeline.push({
                at: new Date().toISOString().slice(0, 16).replace('T', ' '),
                label: `Bàn giao ${carrier} · Mã vận đơn ${code}`,
                actor: d.adminProfile?.name || 'Admin'
              });
            });
            U.toast('Đã cập nhật mã vận đơn và chuyển sang Đang giao.');
            A.render();
          },
          'Xác nhận giao hàng'
        );
      };
    }

    const cancelBtn = actionsBox.querySelector('[data-order-cancel]');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        U.showDialog(
          'Xác nhận hủy đơn hàng ' + order.name,
          `<div class="admin-field"><label for="cancel-reason">Lý do hủy đơn <span class="field-req">*</span></label><textarea id="cancel-reason" class="admin-input" placeholder="Khách đổi ý, hết tồn kho, không liên lạc được…"></textarea></div>`,
          async dlg => {
            const reason = dlg.querySelector('#cancel-reason').value.trim();
            if (!reason) { U.toast('Vui lòng nhập lý do hủy đơn.', true); return false; }
            await A.service.mutate(d => {
              const target = d.orders.find(o => o.id === id);
              if (!target) return;
              target.status = 'Đã hủy';
              target.note = 'Lý do hủy: ' + reason;
              target.timeline = target.timeline || [];
              target.timeline.push({
                at: new Date().toISOString().slice(0, 16).replace('T', ' '),
                label: 'Hủy đơn hàng: ' + reason,
                actor: d.adminProfile?.name || 'Admin'
              });
            });
            U.toast('Đã hủy đơn hàng.');
            A.render();
          },
          'Xác nhận hủy đơn',
          'danger'
        );
      };
    }
  }

  async function render({ main, data, parts }) {
    if (parts[1] && parts[2] === 'edit') {
      await A.pages.crud.drawForm(main, 'orders', data, parts[1]);
      return;
    }
    if (parts[1]) {
      await renderOrderDetail(main, data, parts[1]);
      return;
    }

    await A.pages.crud.render({ main, data, entity: 'orders', parts }, {
      template: '05-orders/order-list.html',
      title: 'Quản lý đơn hàng',
      subtitle: 'Theo dõi đơn hàng thành viên và khách mua hàng không cần tài khoản.',
      pillTabs: true,
      columnLabels: { name: 'Mã đơn hàng', customer: 'Khách hàng', date: 'Ngày đặt hàng', total: 'Tổng tiền', payment: 'Thanh toán', paymentStatus: 'TT Thanh toán', status: 'TT Đơn hàng' },
      cellRenderer: (f, r, snap) => {
        if (f.key === 'name') {
          return `<a class="font-mono font-semibold text-primary" href="#/orders/${esc(r.id)}">${esc(r.name)}</a>`;
        }
        if (f.key === 'customer') {
          const cust = snap.customers.find(c => c.id === r.customer);
          return `<div class="leading-tight"><div class="font-semibold text-sm">${esc(cust?.name || A.service.label(snap, 'customers', r.customer))}</div><div class="text-xs text-secondary">${esc(cust?.type || 'Thành viên')}${cust?.phone ? ' · ' + esc(cust.phone) : ''}</div></div>`;
        }
        if (f.key === 'date') return `<span class="text-xs text-secondary tabular-nums">${esc(A.format.dateVi(r.date))}</span>`;
        if (f.key === 'total') return `<strong class="tabular-nums">${U.money(r.total)}</strong>`;
        return undefined;
      },
      actionRenderer: r => U.link('Chi tiết', 'orders/' + r.id, 'small soft'),
      extraFilter: row => {
        if (paymentFilter && row.payment !== paymentFilter) return false;
        if (payStatusFilter && row.paymentStatus !== payStatusFilter) return false;
        return true;
      }
    });

    const paySel = $('#order-payment-filter', main);
    if (paySel) {
      paySel.value = paymentFilter;
      paySel.onchange = e => {
        paymentFilter = e.target.value;
        A.pages.crud.resetPage();
        render({ main, data, parts });
      };
    }
    const payStatusSel = $('#order-paystatus-filter', main);
    if (payStatusSel) {
      payStatusSel.value = payStatusFilter;
      payStatusSel.onchange = e => {
        payStatusFilter = e.target.value;
        A.pages.crud.resetPage();
        render({ main, data, parts });
      };
    }
  }

  A.pages = A.pages || {};
  A.pages.orders = { render };
  A.router.register('orders', render);
})(window.HunaAdmin);
