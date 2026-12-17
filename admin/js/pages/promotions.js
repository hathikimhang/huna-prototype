/* HUNA Admin — Bộ điều khiển Quản lý khuyến mãi và Voucher */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;
  const V = A.validators;

  function renderVoucherCard(promo) {
    return `
      <div class="row-between">
        <span class="text-xs text-secondary">MÃ ƯU ĐÃI HUNA</span>
        ${U.badge(promo.status || 'Đang hoạt động')}
      </div>
      <div class="voucher-preview-code">${esc(promo.code || 'HUNA2026')}</div>
      <strong>${esc(promo.name || 'Tên chương trình khuyến mãi')}</strong>
      <p class="text-sm text-secondary">Giảm <strong>${esc(promo.discount || 0)}%</strong>${promo.maxDiscount ? ' (tối đa ' + U.money(promo.maxDiscount) + ')' : ''}${promo.minOrderValue ? ' cho đơn từ ' + U.money(promo.minOrderValue) : ''}.</p>
      <p class="text-xs text-secondary">Hiệu lực: ${esc(A.format.dateVi(promo.startDate || '2026-12-01'))} – ${esc(A.format.dateVi(promo.endDate || '2026-12-31'))}</p>
    `;
  }

  async function renderPromoForm(main, data, id) {
    const isEdit = !!id;
    const row = isEdit ? data.promotions.find(p => p.id === id) : {
      name: '',
      code: '',
      discount: 10,
      maxDiscount: 300000,
      minOrderValue: 1000000,
      usageLimit: 100,
      usagePerCustomer: 1,
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      applyScope: 'Toàn bộ sản phẩm',
      description: '',
      status: 'Đang hoạt động'
    };
    if (!row) {
      main.innerHTML = U.state('error', 'Không tìm thấy chương trình khuyến mãi.');
      return;
    }

    main.innerHTML = await A.templates.load(isEdit ? '07-promotions/promotion-edit.html' : '07-promotions/promotion-create.html');
    if (isEdit) $('#promo-detail-link', main)?.setAttribute('href', '#/promotions/' + id);

    $('#promotion-form-host', main).innerHTML = `
      <div class="admin-grid-2-1">
        <section class="admin-panel panel-padding">
          <form id="record-form" novalidate>
            <div class="admin-form">
              <div class="admin-field full">
                <label for="field-name">Tên chương trình <span class="field-req">*</span></label>
                <input id="field-name" name="name" type="text" class="admin-input" required value="${esc(row.name || '')}">
                <small id="error-name"></small>
              </div>
              <div class="admin-field">
                <label for="field-code">Mã Voucher <span class="field-req">*</span></label>
                <input id="field-code" name="code" type="text" class="admin-input font-mono" required value="${esc(row.code || '')}">
                <small id="error-code"></small>
              </div>
              <div class="admin-field">
                <label for="field-discount">Giảm giá (%) <span class="field-req">*</span></label>
                <input id="field-discount" name="discount" type="number" min="1" max="100" class="admin-input" required value="${esc(row.discount ?? 10)}">
                <small id="error-discount"></small>
              </div>
              <div class="admin-field">
                <label for="field-maxDiscount">Giảm tối đa (₫)</label>
                <input id="field-maxDiscount" name="maxDiscount" type="number" min="0" class="admin-input" value="${esc(row.maxDiscount ?? '')}">
              </div>
              <div class="admin-field">
                <label for="field-minOrderValue">Đơn tối thiểu (₫)</label>
                <input id="field-minOrderValue" name="minOrderValue" type="number" min="0" class="admin-input" value="${esc(row.minOrderValue ?? '')}">
              </div>
              <div class="admin-field">
                <label for="field-startDate">Ngày bắt đầu</label>
                <input id="field-startDate" name="startDate" type="date" class="admin-input" value="${esc(row.startDate || '')}">
              </div>
              <div class="admin-field">
                <label for="field-endDate">Ngày kết thúc</label>
                <input id="field-endDate" name="endDate" type="date" class="admin-input" value="${esc(row.endDate || '')}">
                <small id="error-endDate"></small>
              </div>
              <div class="admin-field">
                <label for="field-usageLimit">Giới hạn lượt dùng</label>
                <input id="field-usageLimit" name="usageLimit" type="number" min="1" class="admin-input" value="${esc(row.usageLimit ?? 100)}">
              </div>
              <div class="admin-field">
                <label for="field-status">Trạng thái</label>
                <select id="field-status" name="status" class="admin-input">
                  ${['Đang hoạt động', 'Bản nháp', 'Tạm ngưng'].map(s => `<option ${s === row.status ? 'selected' : ''}>${esc(s)}</option>`).join('')}
                </select>
              </div>
              <div class="admin-field full">
                <label for="field-description">Mô tả điều kiện</label>
                <textarea id="field-description" name="description" class="admin-input">${esc(row.description || '')}</textarea>
              </div>
            </div>
            <div id="form-feedback" role="alert" class="text-error text-sm mt-4"></div>
            <div class="flex justify-end gap-2 mt-6">
              <a class="admin-button" href="#/promotions">Hủy</a>
              <button type="submit" class="admin-button primary">Lưu khuyến mãi</button>
            </div>
          </form>
        </section>

        <section class="admin-panel panel-padding">
          <h2 class="panel-title mb-3">Xem trước Voucher trực tiếp</h2>
          <div id="live-voucher-preview" class="voucher-preview-card"></div>
        </section>
      </div>
    `;

    const form = $('#record-form', main);
    const formPanel = form.parentElement;
    formPanel.replaceWith(form);
    form.className = 'flex flex-col gap-5';
    const footer = form.querySelector(':scope > .flex');
    const feedback = $('#form-feedback', form);
    const fields = form.querySelector('.admin-form');
    const groups = [
      ['Thông tin chung', ['name', 'code', 'description', 'status']],
      ['Giá trị giảm giá', ['discount', 'maxDiscount']],
      ['Điều kiện áp dụng', ['minOrderValue']],
      ['Giới hạn sử dụng', ['usageLimit']],
      ['Thời gian hiệu lực', ['startDate', 'endDate']]
    ];
    for (const [title, names] of groups) {
      const panel = document.createElement('section');
      panel.className = 'admin-panel panel-padding';
      panel.innerHTML = `<h2 class="panel-title mb-4">${esc(title)}</h2><div class="admin-form"></div>`;
      names.forEach(name => panel.lastElementChild.append(form.elements[name].closest('.admin-field')));
      form.append(panel);
    }
    fields.remove();
    form.append(feedback);
    if (footer) form.append(footer);
    const preview = $('#live-voucher-preview', main);
    const syncPreview = () => {
      preview.innerHTML = renderVoucherCard({
        name: form.elements.name.value,
        code: form.elements.code.value.toUpperCase(),
        discount: form.elements.discount.value,
        maxDiscount: form.elements.maxDiscount.value,
        minOrderValue: form.elements.minOrderValue.value,
        startDate: form.elements.startDate.value,
        endDate: form.elements.endDate.value,
        status: form.elements.status.value
      });
    };
    form.addEventListener('input', syncPreview);
    form.addEventListener('change', syncPreview);
    syncPreview();

    form.onsubmit = async e => {
      e.preventDefault();
      V.clearErrors(form);
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const payload = {
        ...(isEdit ? { id } : {}),
        name: form.elements.name.value.trim(),
        code: form.elements.code.value.trim().toUpperCase(),
        discount: Number(form.elements.discount.value),
        maxDiscount: Number(form.elements.maxDiscount.value || 0),
        minOrderValue: Number(form.elements.minOrderValue.value || 0),
        startDate: form.elements.startDate.value,
        endDate: form.elements.endDate.value,
        usageLimit: Number(form.elements.usageLimit.value || 100),
        status: form.elements.status.value,
        description: form.elements.description.value.trim()
      };
      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      $('#form-feedback', form).textContent = 'Đang lưu…';
      try {
        const saved = await A.service.save('promotions', payload);
        U.toast('Đã lưu mã giảm giá.');
        A.router.navigate('promotions/' + saved.id);
      } catch (err) {
        $('#form-feedback', form).textContent = err.message;
        V.markErrors(form, err.fields);
      } finally {
        btn.disabled = false;
      }
    };
  }

  async function renderPromoDetail(main, data, id, usageTab = false) {
    const promo = data.promotions.find(p => p.id === id);
    if (!promo) {
      main.innerHTML = U.state('error', 'Không tìm thấy dữ liệu khuyến mãi.');
      return;
    }

    main.innerHTML = await A.templates.load(
      usageTab ? '07-promotions/promotion-detail-usage-history.html' : '07-promotions/promotion-detail.html'
    );

    $('#promo-detail-header', main).innerHTML = U.title(
      promo.name,
      `Mã Voucher: ${promo.code} · Giảm ${promo.discount}%`,
      U.link('Quay lại', 'promotions') + U.link(U.icon('edit') + 'Chỉnh sửa', 'promotions/' + id + '/edit', 'primary')
    );

    const history = promo.usageHistory || [];
    $('#promo-detail-kpis', main).innerHTML = [
      ['Lượt đã sử dụng', promo.usedCount || 0, 'confirmation_number'],
      ['Giới hạn sử dụng', promo.usageLimit || 'Không giới hạn', 'redeem'],
      ['Tổng giảm (lịch sử)', U.money(history.reduce((sum, row) => sum + Number(row.discountApplied || 0), 0)), 'savings'],
      ['Đơn hàng tối thiểu', U.money(promo.minOrderValue || 0), 'payments']
    ].map(([label, value, icon]) => `<article class="admin-panel admin-kpi-card"><div class="admin-kpi-top"><span class="admin-kpi-label">${esc(label)}</span><span class="admin-kpi-icon">${U.icon(icon)}</span></div><strong class="admin-kpi-value">${esc(value)}</strong></article>`).join('');

    $('#promo-detail-tabs', main).innerHTML = [
      ['overview', 'Tổng quan', 'promotions/' + id],
      ['usage', `Lịch sử sử dụng (${(promo.usageHistory || []).length})`, 'promotions/' + id + '/usage']
    ].map(([k, lbl, to]) => `<a class="admin-button small" role="tab" aria-selected="${(k === 'usage') === usageTab}" href="#/${to}">${esc(lbl)}</a>`).join('');

    if (usageTab) {
      const history = promo.usageHistory || [];
      $('#promo-usage-count', main).textContent = `${history.length} lượt ghi nhận gần đây`;
      $('#promo-usage-table', main).innerHTML = history.length
        ? `<thead><tr><th>Đơn hàng</th><th>Khách hàng</th><th>Số tiền giảm</th><th>Thời gian sử dụng</th></tr></thead><tbody>${history.map(h => `<tr><td class="name-cell"><a href="#/orders/${esc(h.orderId)}">${esc(h.orderCode)}</a></td><td>${esc(h.customerName)}</td><td>${U.money(h.discountApplied)}</td><td>${esc(h.usedAt)}</td></tr>`).join('')}</tbody>`
        : '<tbody><tr><td class="admin-empty">Chưa có lượt sử dụng nào cho mã này.</td></tr></tbody>';
      return;
    }

    $('#promo-detail-dl', main).innerHTML = [
      ['Tên chương trình', promo.name],
      ['Mã Voucher', promo.code],
      ['Mức giảm giá', promo.discount + '%'],
      ['Giảm tối đa', promo.maxDiscount ? U.money(promo.maxDiscount) : 'Không giới hạn'],
      ['Đơn hàng tối thiểu', promo.minOrderValue ? U.money(promo.minOrderValue) : '0 ₫'],
      ['Thời gian áp dụng', `${A.format.dateVi(promo.startDate)} – ${A.format.dateVi(promo.endDate)}`],
      ['Lượt đã dùng / Giới hạn', `${promo.usedCount || 0} / ${promo.usageLimit || 'Không giới hạn'}`],
      ['Trạng thái', promo.status]
    ].map(([dt, dd]) => `<div><dt>${esc(dt)}</dt><dd>${esc(dd)}</dd></div>`).join('');

    $('#promo-conditions-dl', main).innerHTML = [
      ['Đơn hàng tối thiểu', U.money(promo.minOrderValue || 0)],
      ['Lượt đã dùng / Giới hạn', `${promo.usedCount || 0} / ${promo.usageLimit || 'Không giới hạn'}`],
      ['Bắt đầu', A.format.dateVi(promo.startDate)], ['Kết thúc', A.format.dateVi(promo.endDate)],
      ['Trạng thái', promo.status], ['Phạm vi', promo.applyScope || 'Toàn bộ sản phẩm']
    ].map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('');

    $('#promo-voucher-preview', main).innerHTML = renderVoucherCard(promo);
  }

  async function render({ main, data, parts }) {
    if (parts[1] === 'new') {
      await renderPromoForm(main, data);
      return;
    }
    if (parts[1] && parts[2] === 'edit') {
      await renderPromoForm(main, data, parts[1]);
      return;
    }
    if (parts[1] && parts[2] === 'usage') {
      await renderPromoDetail(main, data, parts[1], true);
      return;
    }
    if (parts[1]) {
      await renderPromoDetail(main, data, parts[1], false);
      return;
    }

    await A.pages.crud.render({ main, data, entity: 'promotions', parts }, {
      template: '07-promotions/promotion-list.html',
      title: 'Quản lý voucher',
      subtitle: 'Quản lý mã giảm giá và điều kiện áp dụng dành cho khách hàng.',
      columns: ['code', 'name', 'discount', 'minOrderValue', 'usage', 'period', 'status'],
      columnLabels: { code: 'Mã voucher', name: 'Tên voucher', discount: 'Giá trị giảm', minOrderValue: 'Đơn tối thiểu', usage: 'Đã dùng / Tổng', period: 'Thời gian hiệu lực', status: 'Trạng thái' },
      cellRenderer: (f, r) => {
        if (f.key === 'code') return `<a class="font-mono font-bold text-primary" href="#/promotions/${esc(r.id)}">${esc(r.code)}</a>`;
        if (f.key === 'discount') return `<strong class="tabular-nums">${esc(r.discount)}%</strong>${r.maxDiscount ? ` <span class="text-xs text-secondary">(tối đa ${U.money(r.maxDiscount)})</span>` : ''}`;
        if (f.key === 'minOrderValue') return `<span class="tabular-nums">${r.minOrderValue ? U.money(r.minOrderValue) : 'Không giới hạn'}</span>`;
        if (f.key === 'usage') return `<span class="tabular-nums">${esc(r.usedCount || 0)} / ${esc(r.usageLimit || '∞')}</span>`;
        if (f.key === 'period') return `<span class="text-xs text-secondary tabular-nums">${esc(A.format.dateVi(r.startDate || '2026-12-01'))} – ${esc(A.format.dateVi(r.endDate || '2026-12-31'))}</span>`;
        return undefined;
      }
    });
  }

  A.pages = A.pages || {};
  A.pages.promotions = { render };
  A.router.register('promotions', render);
})(window.HunaAdmin);
