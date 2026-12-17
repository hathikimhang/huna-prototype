/* HUNA Admin — Bộ điều khiển Cấu hình và Báo cáo Thử đồ ảo */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc, downloadCsv } = A.dom;
  const U = A.ui;

  async function renderConfig({ main, data }) {
    main.innerHTML = await A.templates.load('08-virtual-try-on/try-on-config.html');
    const defaults = A.seed.config;
    const config = {
      globalEnabled: data.config?.globalEnabled !== false,
      supportedFormats: data.config?.supportedFormats || defaults.supportedFormats,
      maintenanceMessage: data.config?.maintenanceMessage || defaults.maintenanceMessage,
      privacyPolicy: data.config?.privacyPolicy || defaults.privacyPolicy,
      clothing: { ...defaults.clothing, ...(data.config?.clothing || {}) },
      jewelry: { ...defaults.jewelry, ...(data.config?.jewelry || {}) }
    };

    $('#tryon-config-cards', main).innerHTML = `
      <section class="admin-panel panel-padding">
        <h2 class="panel-title mb-1">Cấu hình chung</h2>
        <p class="panel-subtitle mb-4">Bật hoặc tắt tính năng thử đồ ảo trên toàn hệ thống và theo từng nhóm sản phẩm.</p>
        <div class="flex flex-col gap-3">
          <label class="admin-toggle">
            <input type="checkbox" name="global-enabled" ${config.globalEnabled ? 'checked' : ''}>
            <span>Bật tính năng thử đồ ảo toàn hệ thống</span>
          </label>
          <label class="admin-toggle">
            <input type="checkbox" name="clothing-enabled" ${config.clothing.enabled ? 'checked' : ''}>
            <span>Bật thử ảo Trang phục</span>
          </label>
          <label class="admin-toggle">
            <input type="checkbox" name="jewelry-enabled" ${config.jewelry.enabled ? 'checked' : ''}>
            <span>Bật thử ảo Trang sức</span>
          </label>
        </div>
      </section>

      <section class="admin-panel panel-padding">
        <h2 class="panel-title mb-1">Phương thức thử ảo</h2>
        <p class="panel-subtitle mb-4">Cấu hình độc lập phương thức tải ảnh lên (Upload) và thử trực tiếp bằng Camera (Live) cho từng nhóm sản phẩm.</p>
        <div class="admin-grid">
          ${[
            ['clothing', 'Trang phục', 'checkroom'],
            ['jewelry', 'Trang sức', 'diamond']
          ].map(([key, label, iconName]) => `
            <div class="admin-panel panel-padding">
              <h3 class="panel-title mb-3 flex items-center gap-2">${U.icon(iconName)} <span>${esc(label)}</span></h3>
              <div class="flex flex-col gap-2">
                <label class="admin-check">
                  <input type="checkbox" name="${key}-upload" ${config[key].upload ? 'checked' : ''}>
                  <span>Bật thử ảo bằng hình ảnh tải lên (Upload Image)</span>
                </label>
                <label class="admin-check">
                  <input type="checkbox" name="${key}-camera" ${config[key].camera ? 'checked' : ''}>
                  <span>Bật thử ảo bằng Camera trực tiếp (Live Camera)</span>
                </label>
              </div>
              ${key === 'clothing' ? `
                <div class="admin-field mt-4">
                  <label for="clothing-assetType">Loại tài nguyên trang phục mặc định</label>
                  <select id="clothing-assetType" class="admin-input" name="clothing-assetType">
                    ${['Garment Mask', 'Ảnh tách nền'].map(v => `<option ${v === config.clothing.assetType ? 'selected' : ''}>${esc(v)}</option>`).join('')}
                  </select>
                </div>
              ` : `
                <div class="admin-field mt-4">
                  <label for="jewelry-anchor">Điểm neo trang sức mặc định</label>
                  <select id="jewelry-anchor" class="admin-input" name="jewelry-anchor">
                    ${['Cổ', 'Tai', 'Ngón tay'].map(v => `<option ${v === config.jewelry.anchor ? 'selected' : ''}>${esc(v)}</option>`).join('')}
                  </select>
                </div>
              `}
            </div>
          `).join('')}
        </div>
      </section>

      <section class="admin-panel panel-padding">
        <h2 class="panel-title mb-1">Cấu hình hình ảnh</h2>
        <p class="panel-subtitle mb-4">Định dạng tệp hỗ trợ và giới hạn dung lượng ảnh khách hàng tải lên.</p>
        <div class="admin-form-3">
          <div class="admin-field">
            <label for="supported-formats">Định dạng hình ảnh được hỗ trợ</label>
            <input id="supported-formats" class="admin-input" type="text" name="supported-formats" value="${esc(config.supportedFormats)}">
          </div>
          <div class="admin-field">
            <label for="clothing-maxSize">Dung lượng tối đa — Trang phục (MB)</label>
            <input id="clothing-maxSize" class="admin-input" type="number" name="clothing-maxSize" min="1" max="20" required value="${esc(config.clothing.maxSize)}">
          </div>
          <div class="admin-field">
            <label for="jewelry-maxSize">Dung lượng tối đa — Trang sức (MB)</label>
            <input id="jewelry-maxSize" class="admin-input" type="number" name="jewelry-maxSize" min="1" max="20" required value="${esc(config.jewelry.maxSize)}">
          </div>
        </div>
      </section>

      <div class="admin-grid">
        <section class="admin-panel panel-padding">
          <h2 class="panel-title mb-1">Thông báo hệ thống</h2>
          <p class="panel-subtitle mb-3">Hiển thị cho khách hàng khi tính năng thử đồ ảo bị tạm ngưng hoặc bảo trì.</p>
          <div class="admin-field">
            <label for="maintenance-message">Nội dung thông báo tạm ngưng / bảo trì</label>
            <textarea id="maintenance-message" class="admin-input" name="maintenance-message">${esc(config.maintenanceMessage)}</textarea>
          </div>
        </section>

        <section class="admin-panel panel-padding">
          <h2 class="panel-title mb-1">Quyền riêng tư</h2>
          <p class="panel-subtitle mb-3">Chính sách xử lý và lưu trữ hình ảnh cá nhân của người dùng khi thử đồ ảo.</p>
          <div class="admin-field">
            <label for="privacy-policy">Chính sách xử lý &amp; lưu trữ hình ảnh người dùng</label>
            <textarea id="privacy-policy" class="admin-input" name="privacy-policy">${esc(config.privacyPolicy)}</textarea>
          </div>
        </section>
      </div>
    `;

    const form = $('#config-form', main);
    const syncDisabled = () => {
      const globalOn = form.elements['global-enabled'].checked;
      for (const key of ['clothing', 'jewelry']) {
        form.elements[key + '-enabled'].disabled = !globalOn;
        const enabled = globalOn && form.elements[key + '-enabled'].checked;
        for (const f of ['upload', 'camera', 'maxSize', key === 'clothing' ? 'assetType' : 'anchor']) {
          form.elements[key + '-' + f].disabled = !enabled;
        }
      }
    };
    form.onchange = syncDisabled;
    syncDisabled();

    form.onsubmit = async e => {
      e.preventDefault();
      const next = JSON.parse(JSON.stringify(config));
      next.globalEnabled = form.elements['global-enabled'].checked;
      next.supportedFormats = form.elements['supported-formats'].value.trim() || defaults.supportedFormats;
      next.maintenanceMessage = form.elements['maintenance-message'].value.trim();
      next.privacyPolicy = form.elements['privacy-policy'].value.trim();
      for (const key of ['clothing', 'jewelry']) {
        for (const f of ['enabled', 'upload', 'camera']) next[key][f] = form.elements[key + '-' + f].checked;
        next[key].maxSize = Number(form.elements[key + '-maxSize'].value);
        const extraKey = key === 'clothing' ? 'assetType' : 'anchor';
        next[key][extraKey] = form.elements[key + '-' + extraKey].value;
      }
      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      try {
        await A.service.saveConfig(next);
        data.config = next;
        $('#config-feedback', main).textContent = '';
        U.toast('Đã lưu cấu hình thử đồ ảo.');
      } catch (err) {
        $('#config-feedback', main).textContent = err.message;
      } finally {
        btn.disabled = false;
      }
    };
  }

  async function renderAnalytics({ main, data }) {
    main.innerHTML = await A.templates.load('08-virtual-try-on/try-on-analytics.html');
    let currentPage = 1;

    const draw = () => {
      const from = $('#analytics-from', main).value;
      const to = $('#analytics-to', main).value;
      const kind = $('#analytics-kind', main).value;
      const method = $('#analytics-method', main).value;
      const out = $('#analytics-result', main);

      if (from && to && from > to) {
        out.innerHTML = U.state('error', 'Khoảng ngày không hợp lệ.');
        return;
      }
      const rows = (data.sessions || []).filter(s =>
        (!kind || s.kind === kind) &&
        (!method || s.method === method) &&
        (!from || s.date >= from) &&
        (!to || s.date <= to)
      );
      A.analyticsRows = rows;
      const success = rows.filter(s => s.status === 'Thành công').length;
      const pageInfo = U.paginate(rows, currentPage, A.PAGE_SIZE);
      currentPage = pageInfo.currentPage;

      out.innerHTML = `
        <div class="admin-kpis">
          ${[
            ['Tổng phiên', rows.length],
            ['Tỷ lệ thành công', rows.length ? ((success / rows.length) * 100).toFixed(1) + '%' : '—'],
            ['Thời gian TB', rows.length ? (rows.reduce((n, s) => n + s.duration, 0) / rows.length).toFixed(2) + ' giây' : '—'],
            ['Lỗi xử lý', rows.length - success]
          ].map(([k, v]) => `<article class="admin-panel admin-kpi-card"><p class="admin-kpi-label">${esc(k)}</p><strong class="admin-kpi-value tabular-nums">${esc(v)}</strong></article>`).join('')}
        </div>
        <section class="admin-panel">
          <div class="admin-table-wrap" tabindex="0" role="region" aria-label="Bảng dữ liệu có thể cuộn ngang">
            <table class="admin-table">
              <thead><tr><th>Mã phiên</th><th>Ngày</th><th>Nhóm</th><th>Phương thức</th><th>Thời gian</th><th>Trạng thái</th><th>Lý do</th></tr></thead>
              <tbody>${pageInfo.rows.map(s => `<tr><td class="font-mono">${esc(s.id)}</td><td>${esc(s.date)}</td><td>${esc(s.kind)}</td><td>${esc(s.method)}</td><td>${s.duration.toFixed(2)} s</td><td>${U.badge(s.status)}</td><td>${esc(s.reason || '—')}</td></tr>`).join('')}</tbody>
            </table>
          </div>
          ${!rows.length ? '<p class="admin-empty">Không có phiên phù hợp bộ lọc.</p>' : ''}
          <div id="analytics-pagination" class="admin-pagination row-between" hidden></div>
        </section>
      `;
      U.renderPagination($('#analytics-pagination', out), pageInfo, nextPage => {
        currentPage = nextPage;
        draw();
      });
    };

    main.querySelectorAll('select, input').forEach(el => {
      el.onchange = () => {
        currentPage = 1;
        draw();
      };
    });
    main.querySelector('[data-action="analytics-export"]')?.addEventListener('click', () => {
      downloadCsv(A.analyticsRows || [], ['id', 'date', 'kind', 'method', 'duration', 'status', 'reason'].map(k => ({ key: k, label: k })), 'tryon-analytics.csv');
      U.toast('Đã xuất báo cáo Try-On Analytics.');
    });
    draw();
  }

  A.pages = A.pages || {};
  A.pages.tryon = { renderOverview: renderConfig, renderConfig, renderAnalytics };
  A.router.register('tryon', renderConfig);
  A.router.register('tryon-config', renderConfig);
  A.router.register('analytics', renderAnalytics);
})(window.HunaAdmin);
