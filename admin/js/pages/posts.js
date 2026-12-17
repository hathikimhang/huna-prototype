/* HUNA Admin — Bộ điều khiển Bài viết (Tạp chí HUNA) — nguồn dữ liệu: data.content (cpt-post) */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc, slugify } = A.dom;
  const U = A.ui;
  const V = A.validators;

  let statusFilter = '';
  let searchQuery = '';
  let catFilter = '';
  let currentPage = 1;

  async function renderEditor(main, data, id) {
    const isEdit = !!id;
    const row = isEdit
      ? data.content.find(p => p.id === id)
      : {
          name: '',
          slug: '',
          cpt: 'cpt-post',
          category: 'Tạp chí HUNA',
          author: data.adminProfile?.name || 'Nguyễn Ngọc Hân',
          excerpt: '',
          featuredImage: A.dom.assetUrl('assets/images/products/clothing/linen-clothing-pexels-7789143-600.webp'),
          body: '',
          status: 'Bản nháp'
        };

    if (!row) {
      main.innerHTML = U.state('error', 'Không tìm thấy bài viết.');
      return;
    }

    main.innerHTML = await A.templates.load('10-posts/post-editor.html');
    $('#post-editor-heading', main).textContent = isEdit ? 'Chỉnh sửa bài viết' : 'Thêm bài viết mới';

    const form = $('#post-editor-form', main);
    form.elements.name.value = row.name || '';
    form.elements.slug.value = row.slug || '';
    form.elements.excerpt.value = row.excerpt || '';
    form.elements.body.value = row.body || '';
    form.elements.status.value = row.status || 'Bản nháp';
    form.elements.category.value = row.category || 'Tạp chí HUNA';
    form.elements.author.value = row.author || 'Nguyễn Ngọc Hân';
    form.elements.featuredImage.value = row.featuredImage || '';

    if (!isEdit) {
      form.elements.name.addEventListener('input', () => {
        if (!form.elements.slug.dataset.touched) {
          form.elements.slug.value = slugify(form.elements.name.value);
        }
      });
      form.elements.slug.addEventListener('input', () => { form.elements.slug.dataset.touched = '1'; });
    }

    const rte = A.RichTextEditor.create({
      root: $('#post-rte', main),
      hiddenField: form.elements.body,
      initialValue: row.body || ''
    });

    form.onsubmit = async e => {
      e.preventDefault();
      V.clearErrors(form);
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const bodyHtml = rte.getValue().trim();
      if (!rte.hasContent() || !bodyHtml) {
        const bodyErr = $('#error-body', form);
        if (bodyErr) bodyErr.textContent = 'Vui lòng nhập nội dung bài viết.';
        $('#form-feedback', form).textContent = 'Vui lòng kiểm tra các trường được đánh dấu.';
        rte.focus();
        return;
      }
      const payload = {
        ...(isEdit ? { id } : {}),
        cpt: 'cpt-post',
        name: form.elements.name.value.trim(),
        slug: form.elements.slug.value.trim(),
        excerpt: form.elements.excerpt.value.trim(),
        body: bodyHtml,
        status: form.elements.status.value,
        category: form.elements.category.value,
        author: form.elements.author.value.trim(),
        featuredImage: form.elements.featuredImage.value.trim(),
        publishedAt: row.publishedAt || new Date().toISOString().slice(0, 10)
      };
      try {
        await A.service.save('content', payload);
        U.toast('Đã lưu bài viết.');
        A.router.navigate('posts');
      } catch (err) {
        $('#form-feedback', form).textContent = err.message;
        V.markErrors(form, err.fields);
      }
    };
  }

  async function render({ main, data, parts }) {
    if (parts[1] === 'new') {
      await renderEditor(main, data);
      return;
    }
    if (parts[1] && parts[2] === 'edit') {
      await renderEditor(main, data, parts[1]);
      return;
    }

    main.innerHTML = await A.templates.load('10-posts/post-list.html');
    const posts = data.content.filter(c => c.cpt === 'cpt-post');

    const drawTable = () => {
      const statuses = ['', 'Đã xuất bản', 'Bản nháp', 'Lưu trữ'];
      $('#post-status-tabs', main).innerHTML = statuses.map(st =>
        `<button type="button" class="admin-button small" role="tab" aria-selected="${st === statusFilter}" data-post-st="${esc(st)}">${esc(st || 'Tất cả')} (${posts.filter(p => !st || p.status === st).length})</button>`
      ).join('');

      const q = searchQuery.toLocaleLowerCase('vi');
      const filtered = posts.filter(p =>
        (!statusFilter || p.status === statusFilter) &&
        (!catFilter || p.category === catFilter) &&
        (!q || (p.name + ' ' + (p.category || '') + ' ' + (p.author || '')).toLocaleLowerCase('vi').includes(q))
      );

      const pageInfo = U.paginate(filtered, currentPage, A.PAGE_SIZE);
      currentPage = pageInfo.currentPage;
      const postsTable = $('#posts-table', main);
      postsTable.classList.add('table-light-head');
      postsTable.innerHTML = pageInfo.rows.length
        ? `<thead><tr><th>Ảnh đại diện</th><th>Tiêu đề</th><th>Danh mục</th><th>Tác giả</th><th>Trạng thái</th><th>Ngày cập nhật</th><th>Thao tác</th></tr></thead><tbody>${pageInfo.rows.map(p => `<tr><td>${p.featuredImage ? `<img class="admin-table-thumb" src="${esc(p.featuredImage)}" alt="${esc(p.name)}">` : `<span class="admin-product-placeholder">${U.icon('article')}</span>`}</td><td class="name-cell cell-wrap"><a href="#/posts/${esc(p.id)}/edit">${esc(p.name)}</a><div class="text-xs text-secondary font-mono">/${esc(p.slug || p.id)}</div></td><td>${esc(p.category || 'Tạp chí HUNA')}</td><td>${esc(p.author || 'HUNA')}</td><td>${U.badge(p.status)}</td><td class="text-xs text-secondary tabular-nums">${esc(A.format.dateVi(p.publishedAt || '2026-12-10'))}</td><td><div class="flex items-center gap-1"><a class="admin-icon-btn" href="#/posts/${esc(p.id)}/edit" aria-label="Chỉnh sửa bài viết" title="Chỉnh sửa">${U.icon('edit')}</a><button type="button" class="admin-icon-btn danger" data-del-post="${esc(p.id)}" aria-label="Xóa bài viết" title="Xóa">${U.icon('delete')}</button></div></td></tr>`).join('')}</tbody>`
        : '<tbody><tr><td class="admin-empty">Không tìm thấy bài viết phù hợp.</td></tr></tbody>';

      U.renderPagination($('#posts-pagination', main), pageInfo, nextPage => {
        currentPage = nextPage;
        drawTable();
      });

      main.querySelectorAll('[data-post-st]').forEach(btn => {
        btn.onclick = () => { statusFilter = btn.dataset.postSt; currentPage = 1; drawTable(); };
      });
      main.querySelectorAll('[data-del-post]').forEach(btn => {
        btn.onclick = () => {
          U.showDialog('Xóa bài viết', '<p>Bạn có chắc muốn xóa bài viết này khỏi danh sách?</p>', async () => {
            await A.service.remove('content', [btn.dataset.delPost]);
            U.toast('Đã xóa bài viết.');
            A.render();
          }, 'Xóa', 'danger');
        };
      });
    };

    const searchInput = $('#post-search', main);
    searchInput.value = searchQuery;
    searchInput.oninput = e => { searchQuery = e.target.value; currentPage = 1; drawTable(); };
    const catSelect = $('#post-category-filter', main);
    catSelect.value = catFilter;
    catSelect.onchange = e => { catFilter = e.target.value; currentPage = 1; drawTable(); };
    drawTable();
  }

  A.pages = A.pages || {};
  A.pages.posts = { render };
  A.router.register('posts', render);
})(window.HunaAdmin);
