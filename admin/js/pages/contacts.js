/* HUNA Admin — Bộ điều khiển Quản lý liên hệ khách hàng */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;

  let statusFilter = '';
  let searchQ = '';
  let currentPage = 1;

  async function render({ main, data }) {
    main.innerHTML = await A.templates.load('14-contacts/contact-list.html');
    const contacts = data.contacts || A.seed.contacts;

    const draw = () => {
      const statuses = ['', 'Chờ xử lý', 'Đã phản hồi', 'Đã đóng'];
      $('#contact-status-tabs', main).innerHTML = statuses.map(st =>
        `<button type="button" class="admin-button small" role="tab" aria-selected="${st === statusFilter}" data-ct-st="${esc(st)}">${esc(st || 'Tất cả')} (${contacts.filter(c => !st || c.status === st).length})</button>`
      ).join('');

      const q = searchQ.toLocaleLowerCase('vi');
      const filtered = contacts.filter(c =>
        (!statusFilter || c.status === statusFilter) &&
        (!q || (c.name + ' ' + c.email + ' ' + c.subject).toLocaleLowerCase('vi').includes(q))
      );

      const pageInfo = U.paginate(filtered, currentPage, A.PAGE_SIZE);
      currentPage = pageInfo.currentPage;
      const contactsTable = $('#contacts-table', main);
      contactsTable.classList.add('table-light-head');
      contactsTable.innerHTML = pageInfo.rows.length
        ? `<thead><tr><th>STT</th><th>Họ tên</th><th>Email</th><th>Số điện thoại</th><th>Chủ đề</th><th>Thời gian gửi</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>${pageInfo.rows.map((c, idx) => `<tr><td class="text-secondary tabular-nums">${String(pageInfo.from + idx).padStart(2, '0')}</td><td class="font-semibold">${esc(c.name)}</td><td class="text-secondary">${esc(c.email)}</td><td class="tabular-nums">${esc(c.phone)}</td><td class="cell-wrap">${esc(c.subject)}</td><td class="text-xs text-secondary tabular-nums">${esc(c.createdAt)}</td><td>${U.badge(c.status)}</td><td>${U.button('Xem chi tiết', `data-open-ct="${esc(c.id)}"`, 'small soft')}</td></tr>`).join('')}</tbody>`
        : '<tbody><tr><td class="admin-empty">Không có yêu cầu liên hệ nào.</td></tr></tbody>';

      U.renderPagination($('#contacts-pagination', main), pageInfo, nextPage => {
        currentPage = nextPage;
        draw();
      });

      main.querySelectorAll('[data-ct-st]').forEach(btn => {
        btn.onclick = () => { statusFilter = btn.dataset.ctSt; currentPage = 1; draw(); };
      });
      main.querySelectorAll('[data-open-ct]').forEach(btn => {
        btn.onclick = () => {
          const c = contacts.find(x => x.id === btn.dataset.openCt);
          if (!c) return;
          U.openDrawer(
            'Chi tiết liên hệ #' + c.id,
            `
              <dl class="admin-detail">
                <div><dt>Họ tên</dt><dd>${esc(c.name)}</dd></div>
                <div><dt>Email</dt><dd>${esc(c.email)}</dd></div>
                <div><dt>Điện thoại</dt><dd>${esc(c.phone)}</dd></div>
                <div><dt>Thời gian gửi</dt><dd>${esc(c.createdAt)}</dd></div>
              </dl>
              <div class="admin-panel panel-padding">
                <strong class="text-sm">${esc(c.subject)}</strong>
                <p class="text-sm mt-2">${esc(c.message)}</p>
              </div>
              <div class="admin-field">
                <label for="ct-drawer-status">Trạng thái xử lý</label>
                <select id="ct-drawer-status" class="admin-input">
                  ${['Chờ xử lý', 'Đã phản hồi', 'Đã đóng'].map(st => `<option ${st === c.status ? 'selected' : ''}>${esc(st)}</option>`).join('')}
                </select>
              </div>
              <div class="admin-field">
                <label for="ct-drawer-note">Ghi chú nội bộ CSKH</label>
                <textarea id="ct-drawer-note" class="admin-input">${esc(c.internalNote || '')}</textarea>
              </div>
            `,
            `${U.button('Đóng', 'data-drawer-close')}${U.button('Lưu cập nhật', 'id="ct-drawer-save"', 'primary')}`
          );

          document.getElementById('ct-drawer-save').onclick = async () => {
            const st = document.getElementById('ct-drawer-status').value;
            const note = document.getElementById('ct-drawer-note').value.trim();
            await A.service.mutate(d => {
              const target = d.contacts.find(x => x.id === c.id);
              if (target) { target.status = st; target.internalNote = note; }
            });
            U.closeDrawer();
            U.toast('Đã cập nhật trạng thái liên hệ.');
            A.render();
          };
        };
      });
    };

    const inp = $('#contact-search', main);
    inp.value = searchQ;
    inp.oninput = e => { searchQ = e.target.value; currentPage = 1; draw(); };
    draw();
  }

  A.pages = A.pages || {};
  A.pages.contacts = { render };
  A.router.register('contacts', render);
})(window.HunaAdmin);
