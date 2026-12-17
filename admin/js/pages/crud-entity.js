/* HUNA Admin — Bộ điều khiển CRUD theo Schema (Danh sách / Biểu mẫu / Chi tiết) */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc, downloadCsv } = A.dom;
  const U = A.ui;
  const V = A.validators;

  let currentEntity = '';
  let currentData = null;
  let listState = { q: '', status: '', page: 1, sort: 'name', direction: 1 };
  let selected = new Set();

  const isFieldVisible = (f, row) =>
    (!f.applyCpt || row.cpt === f.applyCpt) &&
    (!f.showIf || (('not' in f.showIf) ? (row[f.showIf.key] ?? '') !== f.showIf.not : row[f.showIf.key] === f.showIf.value));

  function readForm(form, schema) {
    const row = {};
    for (const f of schema.fields) {
      const el = form.elements.namedItem(f.key);
      if (!el || f.type === 'file') continue;
      row[f.key] = f.type === 'checkbox'
        ? el.checked
        : f.type === 'number'
          ? (el.value === '' ? '' : Number(el.value))
          : el.value.trim();
    }
    for (const f of schema.fields) {
      if (!isFieldVisible(f, row)) delete row[f.key];
    }
    return row;
  }

  function updateConditions(form, schema) {
    const row = readForm(form, schema);
    for (const f of schema.fields) {
      const wrap = form.querySelector(`[data-field="${f.key}"]`);
      const input = form.elements.namedItem(f.key);
      if (!wrap || !input) continue;
      const shown = isFieldVisible(f, row);
      wrap.hidden = !shown;
      input.disabled = !shown;
      input.required = !!f.required && shown;
    }
  }

  function previewFile(input) {
    if (A.previewUrl) {
      URL.revokeObjectURL(A.previewUrl);
      A.previewUrl = undefined;
    }
    const el = $('#asset-preview');
    if (!el) return;
    el.innerHTML = '';
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      input.value = '';
      U.toast('Chọn ảnh PNG/JPG/WebP dưới 10 MB.', true);
      return;
    }
    A.previewUrl = URL.createObjectURL(file);
    el.innerHTML = `<img src="${A.previewUrl}" alt="Xem trước tài nguyên cục bộ" class="admin-preview"><p class="admin-subtitle mt-2">Ảnh chỉ được xem trong phiên này. Điền URL để lưu tham chiếu tài nguyên.</p>`;
  }

  function getExtendedSchema(entity, data) {
    return {
      ...A.schemas[entity],
      fields: [
        ...A.schemas[entity].fields,
        ...(entity === 'products' ? A.customProductFields(data, {}) : entity === 'content' ? A.customContentFields(data) : [])
      ]
    };
  }

  async function drawList(main, entity, data, options = {}) {
    currentEntity = entity;
    currentData = data;
    const schema = A.schemas[entity];
    const records = data[entity] || [];

    const filtered = records.filter(row => {
      if (listState.status && row.status !== listState.status) return false;
      if (options.extraFilter && !options.extraFilter(row)) return false;
      if (!listState.q) return true;
      const qLower = listState.q.toLocaleLowerCase('vi');
      return schema.fields.some(f => {
        const val = f.type === 'relation' ? A.service.label(data, f.source, row[f.key]) : row[f.key];
        return String(val ?? '').toLocaleLowerCase('vi').includes(qLower);
      });
    });

    filtered.sort((a, b) => {
      const av = a[listState.sort], bv = b[listState.sort];
      return listState.direction * (typeof av === 'number' ? av - bv : String(av ?? '').localeCompare(String(bv ?? ''), 'vi'));
    });

    const usePagination = options.paginate !== false;
    const pageInfo = usePagination
      ? U.paginate(filtered, listState.page, A.PAGE_SIZE)
      : { rows: filtered, total: filtered.length, totalPages: 1, currentPage: 1, from: filtered.length ? 1 : 0, to: filtered.length, pageSize: filtered.length || A.PAGE_SIZE, visible: false };
    listState.page = pageInfo.currentPage;
    const rows = pageInfo.rows;
    const statusField = schema.fields.find(f => f.key === 'status');
    const activeColumns = options.columns || schema.columns;
    const fields = activeColumns.map(key => schema.fields.find(f => f.key === key) || { key, label: key, type: 'text' }).filter(Boolean);

    const tpl = await A.templates.load(options.template || 'shared/crud-list.html');
    main.innerHTML = tpl;

    const headerEl = $('#crud-header', main);
    const defaultActions = (!schema.noCreate && !$('#inline-create-form', main) ? U.link(U.icon('add') + 'Thêm ' + schema.singular, entity + '/new', 'primary') : '') +
      U.button(U.icon('download') + 'Xuất CSV', 'data-crud="export" data-action="export"');
    headerEl.innerHTML = U.title(options.title || schema.title, options.subtitle || ('Quản lý ' + schema.singular + ' · Dữ liệu Admin mẫu'), options.actions || defaultActions);

    const tabsEl = $('#crud-tabs', main);
    if (tabsEl) {
      if (statusField && !options.hideTabs) {
        tabsEl.hidden = false;
        if (options.pillTabs) tabsEl.classList.add('admin-tabs-pill');
        tabsEl.innerHTML = ['', ...statusField.options].map(v =>
          `<button type="button" class="${options.pillTabs ? '' : 'admin-button small'}" role="tab" aria-selected="${v === listState.status}" data-status="${esc(v)}">${esc(v || 'Tất cả')} (${records.filter(r => !v || r.status === v).length})</button>`
        ).join('');
      } else {
        tabsEl.hidden = true;
      }
    }

    const searchInput = $('#list-search', main);
    if (searchInput) {
      searchInput.value = listState.q;
      searchInput.setAttribute('aria-label', 'Tìm kiếm ' + schema.singular);
    }

    const bulkBtn = $('[data-action="bulk-delete"]', main);
    if (bulkBtn) {
      if (schema.noDelete) {
        bulkBtn.hidden = true;
      } else {
        bulkBtn.hidden = false;
        bulkBtn.disabled = !selected.size;
        bulkBtn.textContent = 'Xóa đã chọn (' + selected.size + ')';
      }
    }

    const contentEl = $('#table-content', main);
    if (rows.length) {
      const tableClass = 'admin-table' + (options.lightHead ? ' table-light-head' : '');
      contentEl.innerHTML = `<div class="admin-table-wrap" tabindex="0" role="region" aria-label="Bảng dữ liệu có thể cuộn ngang"><table class="${tableClass}"><thead><tr><th><input type="checkbox" id="select-all" aria-label="Chọn trang hiện tại" ${rows.every(r => selected.has(r.id)) ? 'checked' : ''}></th>${fields.map(f => `<th aria-sort="${listState.sort === f.key ? (listState.direction === 1 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-sort="${f.key}">${esc(options.columnLabels?.[f.key] || f.label)} ${listState.sort === f.key ? (listState.direction === 1 ? '↑' : '↓') : ''}</button></th>`).join('')}<th>Thao tác</th></tr></thead><tbody>${rows.map(r => {
        const editRoute = entity === 'products' ? (r.kind === 'Trang sức' ? `${entity}/${r.id}/edit-jewelry` : `${entity}/${r.id}/edit-apparel`) : `${entity}/${r.id}/edit`;
        const cells = fields.map(f => {
          if (options.cellRenderer) {
            const custom = options.cellRenderer(f, r, data);
            if (custom !== undefined) return `<td class="${f.key === 'name' ? 'name-cell' : ''}">${custom}</td>`;
          }
          return `<td class="${f.key === 'name' ? 'name-cell' : ''}">${f.key === 'name' ? `<a class="flex items-center gap-3" href="#/${entity}/${esc(r.id)}">${entity === 'products' ? (r.featuredImage ? `<img class="admin-table-thumb" src="${esc(r.featuredImage)}" alt="${esc(r.name)}">` : `<span class="admin-product-placeholder">${U.icon(r.kind === 'Trang phục' ? 'checkroom' : 'diamond')}</span>`) : ''}<span>${U.value(f, r, data)}</span></a>` : U.value(f, r, data)}</td>`;
        }).join('');
        const actionsHtml = options.actionRenderer
          ? options.actionRenderer(r, { editRoute, schema })
          : `<div class="flex items-center gap-1"><a class="admin-icon-btn" href="#/${entity}/${esc(r.id)}" aria-label="Xem chi tiết" title="Xem chi tiết">${U.icon('visibility')}</a><a class="admin-icon-btn" href="#/${editRoute}" aria-label="Chỉnh sửa" title="Chỉnh sửa">${U.icon('edit')}</a>${!schema.noDelete ? `<button type="button" class="admin-icon-btn danger" data-delete="${esc(r.id)}" aria-label="Xóa ${esc(r.name)}" title="Xóa">${U.icon('delete')}</button>` : ''}</div>`;
        return `<tr><td><input type="checkbox" data-select="${esc(r.id)}" aria-label="Chọn ${esc(r.name)}" ${selected.has(r.id) ? 'checked' : ''}></td>${cells}<td>${actionsHtml}</td></tr>`;
      }).join('')}</tbody></table></div>`;
    } else {
      contentEl.innerHTML = `<div class="admin-empty">${U.icon('inbox')}<h2>${records.length ? 'Không tìm thấy kết quả' : 'Chưa có ' + schema.singular}</h2><p>Thử đổi bộ lọc hoặc thêm dữ liệu mới.</p></div>`;
    }

    const pagEl = $('#crud-pagination', main);
    if (pagEl) {
      U.renderPagination(pagEl, pageInfo);
    }

    // Gắn sự kiện tương tác cho bảng dữ liệu
    if (searchInput) {
      searchInput.oninput = e => {
        const pos = e.target.selectionStart;
        listState.q = e.target.value;
        listState.page = 1;
        selected.clear();
        drawList(main, entity, data, options).then(() => {
          const inp = $('#list-search', main);
          if (inp) {
            inp.focus();
            try { inp.setSelectionRange(pos, pos); } catch { /* bỏ qua lỗi chọn vùng con trỏ không hỗ trợ */ }
          }
        });
      };
    }

    $('#select-all', main)?.addEventListener('change', e => {
      rows.forEach(r => e.target.checked ? selected.add(r.id) : selected.delete(r.id));
      drawList(main, entity, data, options);
    });

    const demoSel = $('#demo-state', main);
    if (demoSel) {
      demoSel.onchange = e => {
        const mode = e.target.value;
        if (mode === 'normal') { drawList(main, entity, data, options); return; }
        $('#table-content', main).innerHTML = U.state(mode, mode === 'loading' ? 'Đang tải dữ liệu…' : mode === 'error' ? 'Không tải được dữ liệu (mô phỏng)' : 'Chưa có dữ liệu (mô phỏng)');
        const pag = $('#crud-pagination', main);
        if (pag) { pag.hidden = true; pag.innerHTML = ''; }
      };
    }

    const inlineForm = $('#inline-create-form', main);
    if (inlineForm) {
      $('#inline-create-fields', main).innerHTML = schema.fields.map(f => U.field(f, {}, data)).join('');
      inlineForm.onsubmit = async e => {
        e.preventDefault();
        V.clearErrors(inlineForm);
        if (!inlineForm.checkValidity()) { inlineForm.reportValidity(); return; }
        const submit = inlineForm.querySelector('[type="submit"]');
        submit.disabled = true;
        try {
          await A.service.save(entity, readForm(inlineForm, schema));
          U.toast('Đã lưu ' + schema.singular + '.');
          await A.render();
        } catch (err) {
          $('#inline-create-feedback', main).textContent = err.message;
          V.markErrors(inlineForm, err.fields);
        } finally { submit.disabled = false; }
      };
    }

    options.afterRender?.(main, data);
    A.filtered = filtered;
    A.pages.crud._lastOpts = { main, entity, options };
  }

  async function drawForm(main, entity, data, id) {
    currentEntity = entity;
    currentData = data;
    const schema = getExtendedSchema(entity, data);
    const row = id ? data[entity].find(r => r.id === id) : {};
    if (!row) {
      main.innerHTML = U.state('error', 'Không tìm thấy dữ liệu.');
      return;
    }
    if (!id && schema.noCreate) {
      A.router.navigate(entity);
      return;
    }
    const tpl = await A.templates.load('shared/crud-form.html');
    main.innerHTML = tpl;
    $('#crud-form-header', main).innerHTML = U.title((id ? 'Chỉnh sửa ' : 'Thêm ') + schema.singular, 'Các trường có dấu * là bắt buộc.', U.link('Quay lại', entity));
    $('#crud-form-fields', main).innerHTML = schema.fields.map(f => U.field(f, row, data)).join('');
    $('#crud-form-cancel', main).setAttribute('href', '#/' + entity);

    const form = $('#record-form', main);
    updateConditions(form, schema);
    form.onchange = e => {
      updateConditions(form, schema);
      if (e.target.type === 'file') previewFile(e.target);
    };
    form.onsubmit = async e => {
      e.preventDefault();
      V.clearErrors(form);
      const changed = { ...readForm(form, schema), ...(id ? { id } : {}) };
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      $('#form-feedback', main).textContent = 'Đang lưu…';
      try {
        const saved = await A.service.save(entity, changed);
        U.toast('Đã lưu ' + schema.singular + '.');
        A.router.navigate(entity + '/' + saved.id);
      } catch (err) {
        $('#form-feedback', main).textContent = err.message;
        V.markErrors(form, err.fields);
      } finally {
        submit.disabled = false;
      }
    };
  }

  async function drawDetail(main, entity, data, id) {
    currentEntity = entity;
    currentData = data;
    const schema = getExtendedSchema(entity, data);
    const row = data[entity].find(r => r.id === id);
    if (!row) {
      main.innerHTML = U.state('error', 'Không tìm thấy dữ liệu.');
      return;
    }
    const tpl = await A.templates.load('shared/crud-detail.html');
    main.innerHTML = tpl;
    $('#crud-detail-header', main).innerHTML = U.title(row.name, 'Chi tiết ' + schema.singular, U.link('Quay lại', entity) + U.link(U.icon('edit') + 'Chỉnh sửa', entity + '/' + id + '/edit', 'primary'));
    $('#crud-detail-dl', main).innerHTML = schema.fields
      .filter(f => f.type !== 'file' && isFieldVisible(f, row))
      .map(f => `<div><dt>${esc(f.label)}</dt><dd>${U.value(f, row, data)}</dd></div>`)
      .join('');

    const extraEl = $('#crud-detail-extra', main);
    let extra = '';
    if (entity === 'products') {
      const editSpecialty = row.kind === 'Trang sức' ? `products/${id}/edit-jewelry` : `products/${id}/edit-apparel`;
      extra = `<section class="admin-panel panel-padding"><h2 class="panel-title mb-3">Biến thể, tài nguyên &amp; chỉnh sửa nâng cao</h2><div class="flex gap-2 flex-wrap">${U.link('Chỉnh sửa form ' + row.kind, editSpecialty, 'soft')}${U.link('Quản lý biến thể', 'variations')}${U.link('Tài nguyên Try-On', 'tryon-assets')}${U.link('Tồn kho', 'inventory')}</div><p class="admin-subtitle mt-3">Biến thể: ${data.variations.filter(r => r.product === id).length} · Tài nguyên AI: ${data['tryon-assets'].filter(r => r.product === id).length}</p></section>`;
      const groups = data['field-groups'].filter(g => data.cpt.find(c => c.id === g.cpt)?.slug === 'product' && g.status === 'Đang hoạt động');
      const customFields = data.fields.filter(f => groups.some(g => g.id === f.group) && (f.conditionKey === 'Luôn hiển thị' || String(row[f.conditionKey]) === f.conditionValue));
      if (customFields.length) {
        extra += `<section class="admin-panel panel-padding"><h2 class="panel-title mb-2">Trường tùy chỉnh áp dụng</h2><p class="admin-subtitle">${customFields.map(f => esc(f.name) + ' (' + esc(f.inputType) + ')').join(', ')}</p><div class="mt-3">${U.link('Quản lý trường', 'fields', 'small')}</div></section>`;
      }
    }
    extraEl.innerHTML = extra;
  }

  function confirmDelete(ids) {
    const entity = currentEntity;
    const schema = A.schemas[entity];
    if (!schema) return;
    U.showDialog(
      'Xóa ' + ids.length + ' ' + schema.singular,
      '<p>Các mục sẽ bị xóa khỏi dữ liệu Admin mẫu. Thao tác bị chặn nếu dữ liệu vẫn đang được tham chiếu.</p>',
      async () => {
        await A.service.remove(entity, ids);
        currentData = await A.service.snapshot();
        A.currentData = currentData;
        selected.clear();
        if (A.pages.crud._lastOpts) {
          await drawList(A.pages.crud._lastOpts.main, entity, currentData, A.pages.crud._lastOpts.options);
        }
        U.toast('Đã xóa dữ liệu.');
      },
      'Xóa',
      'danger'
    );
  }

  // Ủy quyền sự kiện cho các bảng CRUD
  document.addEventListener('change', e => {
    if (e.target.matches('[data-select]') && A.pages.crud._lastOpts) {
      e.target.checked ? selected.add(e.target.dataset.select) : selected.delete(e.target.dataset.select);
      const { main, entity, options } = A.pages.crud._lastOpts;
      drawList(main, entity, currentData, options);
    }
  });

  document.addEventListener('click', e => {
    const target = e.target.closest('button,[data-status]');
    if (!target || !A.pages.crud._lastOpts || !A.schemas[A.route]) return;
    const { main, entity, options } = A.pages.crud._lastOpts;
    if (entity !== A.route) return;

    if (target.dataset.status !== undefined) {
      listState.status = target.dataset.status;
      listState.page = 1;
      selected.clear();
      drawList(main, entity, currentData, options);
      return;
    }
    if (target.dataset.page) {
      listState.page = Number(target.dataset.page);
      selected.clear();
      drawList(main, entity, currentData, options);
      return;
    }
    if (target.dataset.pageStep) {
      listState.page = Math.max(1, listState.page + Number(target.dataset.pageStep));
      selected.clear();
      drawList(main, entity, currentData, options);
      return;
    }
    if (target.dataset.sort) {
      if (listState.sort === target.dataset.sort) listState.direction *= -1;
      else { listState.sort = target.dataset.sort; listState.direction = 1; }
      drawList(main, entity, currentData, options);
      return;
    }
    if (target.dataset.delete) {
      confirmDelete([target.dataset.delete]);
      return;
    }
    if (target.dataset.action === 'clear-filters') {
      listState.q = '';
      listState.status = '';
      listState.page = 1;
      selected.clear();
      drawList(main, entity, currentData, options);
      return;
    }
    if (target.dataset.action === 'bulk-delete' && selected.size) {
      confirmDelete([...selected]);
      return;
    }
    if (target.dataset.action === 'export') {
      const cols = A.schemas[entity].fields.filter(f => f.type !== 'file').map(f => ({
        key: f.key,
        label: f.label,
        get: r => f.type === 'relation' ? A.service.label(currentData, f.source, r[f.key]) : r[f.key]
      }));
      downloadCsv(A.filtered || [], cols, entity + '.csv');
      U.toast('Đã xuất dữ liệu mẫu.');
    }
  });

  A.pages = A.pages || {};
  A.pages.crud = {
    async render({ main, data, entity, parts }, listOptions = {}) {
      if (parts[1] === 'new') {
        await drawForm(main, entity, data);
      } else if (parts[2] === 'edit') {
        await drawForm(main, entity, data, parts[1]);
      } else if (parts[1]) {
        await drawDetail(main, entity, data, parts[1]);
      } else {
        selected.clear();
        if (A.previousEntity !== entity) {
          listState = { q: '', status: '', page: 1, sort: 'name', direction: 1 };
        }
        A.previousEntity = entity;
        await drawList(main, entity, data, listOptions);
      }
    },
    drawList,
    drawForm,
    drawDetail,
    setSearch(entity, q) {
      A.previousEntity = entity;
      listState.q = q;
      listState.page = 1;
    },
    resetPage() {
      listState.page = 1;
    },
    redrawCurrent() {
      if (A.pages.crud._lastOpts && currentData) {
        const { main, entity, options } = A.pages.crud._lastOpts;
        drawList(main, entity, currentData, options);
      }
    }
  };
})(window.HunaAdmin);
