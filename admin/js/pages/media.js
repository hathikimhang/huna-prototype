/* HUNA Admin — Bộ điều khiển Thư viện Media (lưới ảnh, xem trước tải lên và Drawer chỉnh sửa Alt Text) */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;

  async function render({ main, data }) {
    main.innerHTML = await A.templates.load('12-media/media-library.html');
    let currentPage = 1;

    const drawGrid = () => {
      const q = ($('#media-search', main)?.value || '').toLocaleLowerCase('vi');
      const cat = $('#media-cat-filter', main)?.value || '';
      const list = (data.media || []).filter(m =>
        (!cat || (m.category || 'Tải lên mới') === cat) &&
        (!q || (m.name + ' ' + (m.alt || '')).toLocaleLowerCase('vi').includes(q))
      );

      const pageInfo = U.paginate(list, currentPage, A.PAGE_SIZE);
      currentPage = pageInfo.currentPage;

      const grid = $('#media-library-grid', main);
      grid.innerHTML = pageInfo.rows.length
        ? pageInfo.rows.map(m => {
          const isLogo = /logo|brand|icon|favicon/i.test(`${m.name} ${m.category || ''}`);
          return `<button type="button" class="media-choice ${isLogo ? 'is-contain' : ''}" data-open-media="${esc(m.id)}"><span class="media-used-badge">Đang dùng</span><img src="${esc(m.data)}" alt="${esc(m.alt || m.name)}"><span>${esc(m.name)}</span><small>${esc(m.size || '—')} · ${esc(A.format.dateVi(m.uploadedAt || '2026-12-14'))}</small></button>`;
        }).join('')
        : '<p class="admin-empty">Không tìm thấy hình ảnh nào trong Thư viện Media.</p>';

      U.renderPagination($('#media-pagination', main), pageInfo, nextPage => {
        currentPage = nextPage;
        drawGrid();
      });

      grid.querySelectorAll('[data-open-media]').forEach(btn => {
        btn.onclick = () => {
          const item = (data.media || []).find(m => m.id === btn.dataset.openMedia);
          if (!item) return;
          U.openDrawer(
            'Chi tiết tệp Media',
            `
              <img class="media-detail-preview" src="${esc(item.data)}" alt="${esc(item.alt || item.name)}">
              <dl class="admin-detail">
                <div><dt>Tên tệp</dt><dd>${esc(item.name)}</dd></div>
                <div><dt>Danh mục</dt><dd>${esc(item.category || 'Tải lên mới')}</dd></div>
                <div><dt>Kích thước</dt><dd>${esc(item.dimensions || '—')} (${esc(item.size || '—')})</dd></div>
                <div><dt>Ngày tải lên</dt><dd>${esc(A.format.dateVi(item.uploadedAt || '2026-12-14'))}</dd></div>
              </dl>
              <div class="admin-field">
                <label for="drawer-media-alt">Văn bản thay thế (Alt Text SEO)</label>
                <input id="drawer-media-alt" class="admin-input" type="text" value="${esc(item.alt || '')}">
              </div>
              <div class="admin-field">
                <label for="drawer-media-url">Đường dẫn tệp</label>
                <input id="drawer-media-url" class="admin-input font-mono" type="text" value="${esc(item.data)}" readonly>
              </div>
            `,
            `${U.button('Xóa tệp', 'id="drawer-media-del"', 'danger')}${U.button('Lưu Alt Text', 'id="drawer-media-save"', 'primary')}`
          );

          document.getElementById('drawer-media-save').onclick = async () => {
            const alt = document.getElementById('drawer-media-alt').value.trim();
            await A.service.mutate(d => {
              const target = d.media.find(m => m.id === item.id);
              if (target) target.alt = alt;
            });
            U.closeDrawer();
            U.toast('Đã cập nhật Alt Text.');
            A.render();
          };

          document.getElementById('drawer-media-del').onclick = () => {
            U.showDialog('Xóa hình ảnh', `<p>Xóa tệp <strong>${esc(item.name)}</strong> khỏi Thư viện Media?</p>`, async () => {
              await A.service.mutate(d => {
                d.media = d.media.filter(m => m.id !== item.id);
              });
              U.closeDrawer();
              U.toast('Đã xóa hình ảnh.');
              A.render();
            }, 'Xóa', 'danger');
          };
        };
      });
    };

    $('#media-search', main).oninput = () => { currentPage = 1; drawGrid(); };
    $('#media-cat-filter', main).onchange = () => { currentPage = 1; drawGrid(); };

    $('#media-upload-input', main).onchange = async e => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      const { uploaded, errors } = await A.mediaService.uploadFiles(files, { category: 'Tải lên mới' });
      e.target.value = '';
      if (errors.length) {
        U.toast(errors[0], true);
      }
      if (uploaded.length) {
        U.toast(uploaded.length > 1 ? `Đã thêm ${uploaded.length} ảnh vào Thư viện Media.` : 'Đã thêm ảnh vào Thư viện Media.');
        A.render();
      }
    };

    drawGrid();
  }

  A.pages = A.pages || {};
  A.pages.media = { render };
  A.router.register('media-library', render);
})(window.HunaAdmin);
