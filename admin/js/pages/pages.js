/* HUNA Admin — Bộ điều khiển Trang nội dung cố định (không dùng Page Builder kéo thả) */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;

  const FIELD_DEFS = {
    home: [
      { group: 'Section 1 — Hero Banner', fields: [['heroTitle', 'Tiêu đề chính Hero', 'text'], ['heroSubtitle', 'Mô tả ngắn Hero', 'text']] },
      { group: 'Section 2 — Phòng thử đồ ảo AI', fields: [['tryonTitle', 'Tiêu đề section Try-On', 'text'], ['tryonDesc', 'Mô tả section Try-On', 'textarea']] },
      { group: 'Section 3 — Khám phá sản phẩm', fields: [['exploreTitle', 'Tiêu đề Khám phá sản phẩm', 'text'], ['exploreDesc', 'Mô tả Khám phá sản phẩm', 'text']] },
      { group: 'Section 5 — Bộ sưu tập', fields: [['collectionTitle', 'Tiêu đề Bộ sưu tập', 'text'], ['collectionDesc', 'Mô tả Bộ sưu tập', 'text']] },
      { group: 'Section 6 — Tạp chí HUNA', fields: [['magazineTitle', 'Tiêu đề Tạp chí HUNA', 'text'], ['magazineDesc', 'Mô tả Tạp chí HUNA', 'text']] }
    ],
    about: [
      { group: 'Nhóm 1 — Page Title Banner', fields: [['bannerTitle', 'Tiêu đề Banner', 'text'], ['bannerSubtitle', 'Mô tả phụ Banner', 'text']] },
      { group: 'Nhóm 2 — Câu chuyện thương hiệu', fields: [['storyHeading', 'Tiêu đề câu chuyện', 'text'], ['storyContent', 'Nội dung câu chuyện thương hiệu', 'textarea']] },
      { group: 'Nhóm 3 — Giá trị cốt lõi', fields: [['valuesHeading', 'Tiêu đề giá trị cốt lõi', 'text'], ['valuesContent', 'Danh sách giá trị cốt lõi', 'textarea']] }
    ],
    'try-on-guide': [
      { group: 'Banner đầu trang', fields: [['bannerTitle', 'Tiêu đề trang', 'text'], ['bannerSubtitle', 'Mô tả ngắn', 'text']] },
      { group: 'Hướng dẫn thử đồ ảo', fields: [['apparelSteps', 'Các bước thử Trang phục ảo', 'textarea'], ['jewelrySteps', 'Các bước thử Trang sức ảo', 'textarea'], ['tipsNote', 'Lưu ý quyền riêng tư', 'text']] }
    ],
    listing: [
      { group: 'Page Title Banner & SEO', fields: [['bannerTitle', 'Tiêu đề Banner đầu trang', 'text'], ['bannerSubtitle', 'Mô tả ngắn dưới tiêu đề', 'text'], ['seoDescription', 'Mô tả Meta SEO', 'textarea']] }
    ],
    contact: [
      { group: 'Banner & Giới thiệu Form liên hệ', fields: [['bannerTitle', 'Tiêu đề Banner', 'text'], ['bannerSubtitle', 'Mô tả ngắn', 'text'], ['formHeading', 'Tiêu đề biểu mẫu', 'text'], ['formIntro', 'Hướng dẫn gửi liên hệ', 'textarea'], ['mapEmbedNote', 'Ghi chú đồng bộ thông tin cửa hàng', 'text']] }
    ],
    content: [
      { group: 'Nội dung trang chính sách', fields: [['bannerTitle', 'Tiêu đề trang chính sách', 'text'], ['body', 'Nội dung chi tiết', 'textarea']] }
    ]
  };

  function editRouteFor(page) {
    if (page.template === 'listing') return `pages/listing/edit?page=${encodeURIComponent(page.slug)}`;
    if (page.template === 'content') return `pages/policy/edit?page=${encodeURIComponent(page.slug)}`;
    return `pages/${encodeURIComponent(page.slug)}/edit`;
  }

  async function renderEditor(main, data, slugParam, query) {
    const pages = data.staticPages || A.seed.staticPages;
    let targetSlug = slugParam;
    if (slugParam === 'listing') targetSlug = query.get('page') || 'clothing';
    if (slugParam === 'policy') targetSlug = query.get('page') || 'shopping-policy';

    const page = pages.find(p => p.slug === targetSlug);
    if (!page) {
      main.innerHTML = U.state('error', 'Không tìm thấy trang nội dung yêu cầu.');
      return;
    }

    const tplMap = {
      home: '11-pages/page-edit-home.html',
      about: '11-pages/page-edit-about.html',
      'try-on-guide': '11-pages/page-edit-try-on-guide.html',
      listing: '11-pages/page-edit-listing.html',
      contact: '11-pages/page-edit-contact.html',
      content: '11-pages/page-edit-content.html'
    };

    main.innerHTML = await A.templates.load(tplMap[page.template] || '11-pages/page-edit-content.html');
    const heading = $('#listing-page-heading', main) || $('#content-page-heading', main);
    if (heading) heading.textContent = 'Chỉnh sửa: ' + page.name;

    const groups = FIELD_DEFS[page.template] || FIELD_DEFS.content;
    const container = $('#page-field-groups', main);
    container.innerHTML = groups.map(g => `
      <section class="field-group-card">
        <div class="field-group-header">
          <h2 class="panel-title">${esc(g.group)}</h2>
          <span class="text-xs text-secondary">${g.fields.length} trường nội dung</span>
        </div>
        <div class="field-group-body">
          ${g.fields.map(([key, label, type]) => `
            <div class="admin-field ${type === 'textarea' ? 'full' : ''}">
              <label for="pf-${key}">${esc(label)}</label>
              ${type === 'textarea'
                ? `<textarea id="pf-${key}" name="${key}" class="admin-input">${esc(page.fields?.[key] || '')}</textarea>`
                : `<input id="pf-${key}" name="${key}" type="text" class="admin-input" value="${esc(page.fields?.[key] || '')}">`
              }
            </div>
          `).join('')}
        </div>
      </section>
    `).join('');

    const form = $('#page-edit-form', main);
    form.classList.add('page-editor-layout');
    const info = document.createElement('aside');
    info.className = 'page-editor-sidebar';
    info.innerHTML = `<section class="admin-panel panel-padding"><h2 class="panel-title mb-4">Thông tin chung</h2><dl class="admin-detail"><div><dt>Trạng thái</dt><dd>${U.badge(page.status)}</dd></div><div><dt>Trang</dt><dd>${esc(page.name)}</dd></div><div><dt>Đường dẫn</dt><dd>${esc(page.route)}</dd></div><div><dt>Cập nhật</dt><dd>${esc(A.format.dateVi(page.updatedAt))}</dd></div></dl></section><section class="admin-panel panel-padding"><h2 class="panel-title mb-3">Cấu trúc Field Groups</h2><ol class="page-group-index">${groups.map((g, i) => `<li><a href="#page-group-${i}">${esc(g.group)}</a></li>`).join('')}</ol></section>`;
    // Liên kết mục lục cuộn mượt trong trang biên tập mà không làm thay đổi hash router.
    [...container.children].forEach((section, i) => { section.id = 'page-group-' + i; });
    info.querySelectorAll('.page-group-index a').forEach((link, i) => {
      link.onclick = e => { e.preventDefault(); container.children[i].scrollIntoView({behavior: 'smooth', block: 'start'}); };
    });
    form.append(info);

    $('#page-edit-form', main).onsubmit = async e => {
      e.preventDefault();
      const form = e.target;
      const updatedFields = { ...(page.fields || {}) };
      for (const g of groups) {
        for (const [key] of g.fields) {
          if (form.elements[key]) updatedFields[key] = form.elements[key].value.trim();
        }
      }
      await A.service.mutate(d => {
        const list = d.staticPages || A.seed.staticPages;
        const target = list.find(p => p.slug === page.slug);
        if (target) {
          target.fields = updatedFields;
          target.updatedAt = new Date().toISOString().slice(0, 10);
        }
        d.staticPages = list;
      });
      U.toast('Đã lưu nội dung trang ' + page.name + '.');
    };
  }

  async function render({ main, data, parts, query }) {
    if (parts[1] && parts[2] === 'edit') {
      await renderEditor(main, data, parts[1], query);
      return;
    }

    main.innerHTML = await A.templates.load('11-pages/page-list.html');
    const pages = data.staticPages || A.seed.staticPages;

    const draw = q => {
      const ql = String(q || '').toLocaleLowerCase('vi');
      const filtered = pages.filter(p => !ql || (p.name + ' ' + p.route).toLocaleLowerCase('vi').includes(ql));
      const pagesTable = $('#pages-table', main);
      pagesTable.classList.add('table-light-head');
      pagesTable.innerHTML = `<thead><tr><th>STT</th><th>Tên trang</th><th>Đường dẫn</th><th>Trạng thái</th><th>Ngày cập nhật</th><th>Thao tác</th></tr></thead><tbody>${filtered.map((p, idx) => `<tr><td class="text-secondary tabular-nums">${String(idx + 1).padStart(2, '0')}</td><td class="name-cell"><a href="#/${editRouteFor(p)}">${esc(p.name)}</a></td><td class="font-mono text-xs text-secondary">${esc(p.route)}</td><td>${U.badge(p.status)}</td><td class="text-xs text-secondary tabular-nums">${esc(A.format.dateVi(p.updatedAt))}</td><td><div class="flex items-center gap-2"><a class="admin-button small" href="${esc(p.route.startsWith('/') ? p.route : '/' + p.route)}" target="_blank" rel="noopener">${U.icon('open_in_new')}Xem trang</a>${U.link(U.icon('edit') + 'Chỉnh sửa', editRouteFor(p), 'small soft')}</div></td></tr>`).join('')}</tbody>`;
      if (!filtered.length) pagesTable.querySelector('tbody').innerHTML = '<tr><td colspan="6" class="admin-empty">Không tìm thấy trang nội dung phù hợp.</td></tr>';
    };

    $('#page-search', main).oninput = e => draw(e.target.value);
    draw('');
  }

  A.pages = A.pages || {};
  A.pages.pages = { render };
  A.router.register('pages', render);
})(window.HunaAdmin);
