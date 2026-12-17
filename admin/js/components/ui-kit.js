/* HUNA Admin — Bộ UI Kit dùng chung (Button, Badge, Toast, Modal, Drawer, Trường nhập liệu) */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const esc = v => A.dom.esc(v);
  const icon = name => `<span class="material-symbols-outlined" aria-hidden="true">${esc(name)}</span>`;
  const button = (text, attrs = '', kind = '') => `<button type="button" class="admin-button ${kind}" ${attrs}>${text}</button>`;
  const link = (text, to, kind = '') => `<a class="admin-button ${kind}" href="#/${to}">${text}</a>`;
  const money = n => A.format.money(n);

  const badge = value => {
    const v = String(value ?? '');
    let tone = '';
    if (/Đang bán|hoạt động|Thành công|Hoàn thành|Sẵn sàng|Đã thanh toán|Đã xuất bản|Đã phản hồi|Mở|Bật/.test(v)) tone = 'good';
    else if (/Thất bại|hủy|Ngừng|khóa|Tạm khóa|chỉnh sửa|Tắt/.test(v)) tone = 'bad';
    else if (/Chờ|nháp|Tạm|Đang xử lý/.test(v)) tone = 'warn';
    else if (/Đang giao|Đã đóng|Lưu trữ/.test(v)) tone = 'info';
    return `<span class="admin-badge ${tone}">${esc(v)}</span>`;
  };

  const title = (text, desc = '', actions = '') =>
    `<div class="row-between"><div><h1 class="admin-title" tabindex="-1">${esc(text)}</h1>${desc ? `<p class="admin-subtitle">${esc(desc)}</p>` : ''}</div><div class="flex flex-wrap gap-2">${actions}</div></div>`;

  const state = (mode, message) =>
    `<section class="admin-panel admin-state" role="${mode === 'error' ? 'alert' : 'status'}">${icon(mode === 'error' ? 'error' : mode === 'loading' ? 'hourglass_top' : 'inbox')}<h2>${esc(message)}</h2>${mode === 'error' ? button('Thử lại', 'data-action="retry"', 'mt-4') : ''}</section>`;

  // Biểu đồ hiển thị số liệu tính từ dữ liệu mẫu hiện có, không tự lưu hay tạo thêm dữ liệu.
  function lineChart(values, labels, label = 'Biểu đồ', moneyValues = false) {
    if (!values.length) return state('empty', 'Chưa có dữ liệu trong kỳ báo cáo.');
    const max = Math.max(1, ...values);
    const points = values.map((v, i) => [52 + i * 600 / Math.max(1, values.length - 1), 236 - v / max * 200]);
    const path = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
    return `<svg class="admin-line-chart" viewBox="0 0 680 280" role="img" aria-label="${esc(label)}">${[0, 1, 2, 3, 4].map(i => `<line x1="52" x2="652" y1="${36 + i * 50}" y2="${36 + i * 50}" class="chart-grid"/><text x="44" y="${40 + i * 50}" text-anchor="end">${esc(moneyValues ? Math.round(max * (4 - i) / 4 / 1000) + 'k' : Math.round(max * (4 - i) / 4))}</text>`).join('')}<path d="${path}" class="chart-line"/>${points.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3" class="chart-point"><title>${esc(labels[i])}: ${esc(moneyValues ? money(values[i]) : values[i])}</title></circle>`).join('')}<text x="52" y="267">${esc(labels[0])}</text><text x="652" y="267" text-anchor="end">${esc(labels[labels.length - 1])}</text></svg>`;
  }

  function donutChart(items, label = 'Phân bổ') {
    const total = items.reduce((n, item) => n + item.value, 0);
    let offset = 0;
    const rings = items.map((item, i) => {
      const pct = total ? item.value / total * 100 : 0;
      const ring = `<circle cx="80" cy="80" r="62" fill="none" stroke="var(--chart-color-${i + 1}, var(--admin-primary))" stroke-width="16" pathLength="100" stroke-dasharray="${pct} ${100 - pct}" stroke-dashoffset="${-offset}" transform="rotate(-90 80 80)"/>`;
      offset += pct;
      return ring;
    }).join('');
    return `<div class="admin-donut"><svg viewBox="0 0 160 160" role="img" aria-label="${esc(label)}"><circle cx="80" cy="80" r="62" fill="none" stroke="var(--admin-primary-soft)" stroke-width="16"/>${rings}<text x="80" y="80" text-anchor="middle" class="chart-total">${esc(total)}</text><text x="80" y="98" text-anchor="middle">${esc(label)}</text></svg></div><div class="chart-legend">${items.map((item, i) => `<div><span><i class="chart-key chart-key-${i + 1}"></i>${esc(item.label)}</span><strong>${total ? Math.round(item.value / total * 100) : 0}% (${esc(item.value)})</strong></div>`).join('')}</div>`;
  }

  let toastTimer;
  function toast(message, error = false) {
    const el = document.getElementById('admin-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('error', !!error);
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 4500);
  }

  let returnFocus;
  function showDialog(titleText, bodyHtml, onConfirm, confirmLabel = 'Xác nhận', confirmKind = 'primary', options = {}) {
    const d = document.getElementById('admin-dialog');
    if (!d) return;
    options = { dismissible: true, cancelLabel: onConfirm ? 'Hủy' : 'Đóng', ...options };
    returnFocus = document.activeElement;
    if (d.open) d.close();
    d.innerHTML = `${options.icon ? `<div class="admin-modal-icon">${icon(options.icon)}</div>` : ''}${options.dismissible ? button(icon('close'), 'data-dialog-close aria-label="Đóng popup"', 'ghost admin-modal-close') : ''}<h2 id="admin-dialog-title">${esc(titleText)}</h2><div id="admin-dialog-body" class="admin-modal-body">${bodyHtml}</div><div class="flex justify-end gap-2 mt-5">${button(esc(options.cancelLabel || 'Đóng'), 'data-dialog-close data-dialog-cancel')}${onConfirm ? button(esc(confirmLabel), 'data-dialog-confirm', confirmKind) : ''}</div>`;
    d.setAttribute('aria-describedby', 'admin-dialog-body');
    d.onclick = e => {
      if (!options.dismissible || e.target !== d) return;
      const rect = d.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) d.close();
    };
    d.showModal();
    d.querySelectorAll('[data-dialog-close]').forEach(btn => { btn.onclick = () => d.close(); });
    if (options.dismissible) d.querySelector('[data-dialog-cancel]').focus();
    if (onConfirm) {
      d.querySelector('[data-dialog-confirm]').onclick = async e => {
        const btn = e.currentTarget;
        btn.disabled = true;
        try {
          const keepOpen = await onConfirm(d);
          if (keepOpen !== false) d.close();
          else btn.disabled = false;
        } catch (err) {
          toast(err.message, true);
          btn.disabled = false;
        }
      };
    }
  }

  function closeDialog() {
    const d = document.getElementById('admin-dialog');
    if (d?.open) d.close();
  }

  function openDrawer(titleText, bodyHtml, footerHtml = '') {
    const root = document.getElementById('admin-drawer-root');
    if (!root) return;
    document.getElementById('admin-drawer-title').textContent = titleText;
    document.getElementById('admin-drawer-body').innerHTML = bodyHtml;
    document.getElementById('admin-drawer-footer').innerHTML = footerHtml || button('Đóng', 'data-drawer-close');
    root.hidden = false;
  }

  function closeDrawer() {
    const root = document.getElementById('admin-drawer-root');
    if (root) root.hidden = true;
  }

  function field(f, row, data, readonly = false) {
    const id = 'field-' + f.key;
    const val = row[f.key] ?? '';
    const common = `id="${id}" name="${f.key}" ${f.required ? 'required' : ''} ${readonly ? 'disabled' : ''} aria-describedby="error-${f.key}"`;
    const options = f.type === 'relation'
      ? [{ id: '', name: '— Chọn ' + f.label.toLowerCase() + ' —' }, ...data[f.source].filter(r => !(r.id === row.id && f.source === A.entity))]
        .map(r => `<option value="${esc(r.id)}" ${r.id === val ? 'selected' : ''}>${esc(r.name)}</option>`).join('')
      : f.options?.map(v => `<option ${v === val ? 'selected' : ''}>${esc(v)}</option>`).join('');
    let input;
    if (f.type === 'select' || f.type === 'relation') {
      input = `<select class="admin-input" ${common}>${options}</select>`;
    } else if (f.type === 'textarea') {
      input = `<textarea class="admin-input" ${common}>${esc(val)}</textarea>`;
    } else if (f.type === 'checkbox') {
      input = `<span class="admin-check"><input type="checkbox" ${common} ${val ? 'checked' : ''}> Bật</span>`;
    } else {
      input = `<input class="admin-input" type="${f.type}" ${common} ${f.type === 'file' ? 'accept="image/png,image/jpeg,image/webp"' : `value="${esc(val)}"`} ${f.min !== undefined ? `min="${f.min}"` : ''} ${f.max !== undefined ? `max="${f.max}"` : ''} ${f.pattern ? `pattern="${f.pattern}"` : ''}>`;
    }
    return `<div class="admin-field ${f.type === 'textarea' ? 'full' : ''}" data-field="${f.key}"><label for="${id}">${esc(f.label)}${f.required ? ' <span class="field-req" aria-hidden="true">*</span>' : ''}</label>${input}<small id="error-${f.key}"></small></div>`;
  }

  function value(f, row, data) {
    const v = row[f.key];
    if (f.type === 'relation') return esc(A.service.label(data, f.source, v));
    if (f.type === 'checkbox') return badge(v ? 'Bật' : 'Tắt');
    if (f.key === 'status' || f.key === 'paymentStatus') return badge(v);
    if (['price', 'total', 'salePrice'].includes(f.key) && v !== '' && v !== undefined) return money(v);
    return esc(v || v === 0 ? v : '—');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const dlg = document.getElementById('admin-dialog');
    dlg?.addEventListener('close', () => {
      if (returnFocus?.isConnected) returnFocus.focus();
    });
  });

  /* Hằng số số lượng bản ghi mặc định trên mỗi trang cho toàn bộ HUNA Admin */
  const PAGE_SIZE = 20;

  function paginate(items, page = 1, pageSize = PAGE_SIZE) {
    const total = Array.isArray(items) ? items.length : 0;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages);
    const start = (currentPage - 1) * pageSize;
    const rows = total ? items.slice(start, start + pageSize) : [];
    const from = total ? start + 1 : 0;
    const to = total ? Math.min(start + pageSize, total) : 0;
    return { rows, total, totalPages, currentPage, from, to, pageSize, visible: total > pageSize };
  }

  function renderPagination(container, pageInfo, onPageChange) {
    if (!container) return;
    if (!pageInfo || !pageInfo.visible) {
      container.hidden = true;
      container.innerHTML = '';
      return;
    }
    container.hidden = false;
    const { from, to, total, currentPage, totalPages } = pageInfo;
    const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1).map(n =>
      `<button type="button" class="admin-page-num ${n === currentPage ? 'active' : ''}" data-page="${n}" ${n === currentPage ? 'aria-current="page"' : ''}>${n}</button>`
    ).join('');
    container.innerHTML = `<span>Hiển thị ${from}–${to} trên tổng số ${total} bản ghi</span><div class="flex items-center gap-1.5">${button('Trước', `data-page-step="-1" ${currentPage <= 1 ? 'disabled' : ''}`, 'small')}${pageNums}${button('Sau', `data-page-step="1" ${currentPage >= totalPages ? 'disabled' : ''}`, 'small')}</div>`;

    if (typeof onPageChange === 'function') {
      container.querySelectorAll('[data-page]').forEach(btn => {
        btn.onclick = () => onPageChange(Number(btn.dataset.page));
      });
      container.querySelectorAll('[data-page-step]').forEach(btn => {
        btn.onclick = () => onPageChange(Math.min(totalPages, Math.max(1, currentPage + Number(btn.dataset.pageStep))));
      });
    }
  }

  A.PAGE_SIZE = PAGE_SIZE;
  A.ui = {
    esc, icon, button, link, money, badge, title, state, lineChart, donutChart,
    toast, showDialog, closeDialog, openDrawer, closeDrawer,
    field, value, paginate, renderPagination
  };
  A.toast = toast;
})(window.HunaAdmin);
