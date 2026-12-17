/* HUNA Admin — Bộ điều khiển Sản phẩm, Danh mục và Thuộc tính */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;
  const V = A.validators;

  let kindFilter = '';
  let tryonFilter = '';

  function renderTryonBadge(row) {
    if (row.upload && row.camera) return '<span class="admin-badge">Upload + Live</span>';
    if (row.camera) return '<span class="admin-badge info">Live</span>';
    if (row.upload) return '<span class="admin-badge">Upload</span>';
    return '<span class="admin-badge neutral">Không hỗ trợ</span>';
  }

  async function renderSpecialtyForm(main, data, kind, id) {
    const isEdit = !!id;
    const isJewelry = kind === 'Trang sức';
    const tplPath = isEdit
      ? (isJewelry ? '03-products/product-edit-jewelry.html' : '03-products/product-edit-apparel.html')
      : (isJewelry ? '03-products/product-create-jewelry.html' : '03-products/product-create-apparel.html');

    main.innerHTML = await A.templates.load(tplPath);

    const row = isEdit ? data.products.find(p => p.id === id) : {
      kind,
      status: 'Đang bán',
      price: 1890000,
      salePrice: '',
      stock: 10,
      upload: !isJewelry,
      camera: isJewelry,
      featuredImage: isJewelry
        ? A.dom.assetUrl('assets/images/products/jewelry/gold-necklace-pexels-4735885-600.webp')
        : A.dom.assetUrl('assets/images/products/clothing/linen-clothing-pexels-7789143-600.webp'),
      gallery: []
    };

    if (!row) {
      main.innerHTML = U.state('error', 'Không tìm thấy sản phẩm.');
      return;
    }

    const detailLink = $('#product-detail-link', main);
    if (detailLink && isEdit) detailLink.setAttribute('href', '#/products/' + id);

    const categories = data.categories.filter(c => c.kind === kind);
    const collections = data.collections || [];
    const audiences = data.audiences || [];
    const variants = isEdit ? data.variations.filter(v => v.product === id) : [];
    let gallery = Array.isArray(row.gallery) ? [...row.gallery] : [];

    const form = $('#specialty-product-form', main);
    form.innerHTML = `
      <div class="admin-grid-2-1">
        <div class="flex flex-col gap-5">
          <section class="admin-panel panel-padding">
            <h2 class="panel-title mb-4">Thông tin cơ bản (${esc(kind)})</h2>
            <div class="admin-form">
              <div class="admin-field full">
                <label for="sp-name">Tên sản phẩm <span class="field-req">*</span></label>
                <input id="sp-name" name="name" class="admin-input" type="text" required value="${esc(row.name || '')}" placeholder="Ví dụ: ${isJewelry ? 'Dây chuyền ngọc trai Vàng hồng 18K' : 'Đầm lụa tơ tằm HUNA Blush'}">
                <small id="error-name"></small>
              </div>
              <div class="admin-field">
                <label for="sp-sku">Mã SKU <span class="field-req">*</span></label>
                <input id="sp-sku" name="sku" class="admin-input font-mono" type="text" required value="${esc(row.sku || '')}" placeholder="HN-${isJewelry ? 'JWL' : 'CLO'}-015">
                <small id="error-sku"></small>
              </div>
              <div class="admin-field">
                <label for="sp-category">Danh mục ${esc(kind)}</label>
                <select id="sp-category" name="category" class="admin-input">
                  <option value="">— Chọn danh mục —</option>
                  ${categories.map(c => `<option value="${esc(c.id)}" ${c.id === row.category ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
                </select>
                <small id="error-category"></small>
              </div>
              <div class="admin-field full">
                <label for="sp-short">Mô tả ngắn (hiển thị trên Product Card)</label>
                <input id="sp-short" name="shortDescription" class="admin-input" type="text" value="${esc(row.shortDescription || '')}">
              </div>
              <div class="admin-field full">
                <label for="sp-desc">Mô tả chi tiết sản phẩm</label>
                <textarea id="sp-desc" name="description" class="admin-input">${esc(row.description || '')}</textarea>
              </div>
            </div>
          </section>

          <section class="admin-panel panel-padding">
            <h2 class="panel-title mb-4">${isJewelry ? 'Thông số chế tác Trang sức' : 'Chất liệu, Phom dáng & Bảo quản Trang phục'}</h2>
            <div class="admin-form">
              ${isJewelry ? `
                <div class="admin-field">
                  <label for="sp-jtype">Loại trang sức</label>
                  <select id="sp-jtype" name="jewelryType" class="admin-input">
                    ${['Dây chuyền', 'Khuyên tai', 'Nhẫn', 'Vòng tay'].map(opt => `<option ${opt === row.jewelryType ? 'selected' : ''}>${esc(opt)}</option>`).join('')}
                  </select>
                </div>
                <div class="admin-field">
                  <label for="sp-stone">Đá quý / Ngọc trai</label>
                  <input id="sp-stone" name="stone" class="admin-input" type="text" value="${esc(row.stone || '')}" placeholder="Ngọc trai Akoya, Kim cương nhân tạo…">
                </div>
              ` : `
                <div class="admin-field">
                  <label for="sp-fit">Phom dáng (Fit)</label>
                  <input id="sp-fit" name="fit" class="admin-input" type="text" value="${esc(row.fit || '')}" placeholder="Dáng suông nhẹ, Cropped, Ôm vừa…">
                </div>
              `}
              <div class="admin-field ${isJewelry ? 'full' : ''}">
                <label for="sp-material">Chất liệu chính</label>
                <input id="sp-material" name="material" class="admin-input" type="text" value="${esc(row.material || '')}" placeholder="${isJewelry ? 'Vàng hồng 18K, Bạc S925…' : '100% Lụa tơ tằm, Linen, Tweed…'}">
              </div>
              <div class="admin-field full">
                <label for="sp-care">Hướng dẫn bảo quản</label>
                <textarea id="sp-care" name="careNote" class="admin-input">${esc(row.careNote || '')}</textarea>
              </div>
            </div>
          </section>

          <section class="admin-panel panel-padding">
            <h2 class="panel-title mb-4">Giá bán &amp; Tồn kho</h2>
            <div class="admin-form-3">
              <div class="admin-field">
                <label for="sp-price">Giá bán (₫) <span class="field-req">*</span></label>
                <input id="sp-price" name="price" class="admin-input" type="number" min="0" required value="${esc(row.price ?? '')}">
                <small id="error-price"></small>
              </div>
              <div class="admin-field">
                <label for="sp-sale">Giá khuyến mãi (₫)</label>
                <input id="sp-sale" name="salePrice" class="admin-input" type="number" min="0" value="${esc(row.salePrice ?? '')}">
              </div>
              <div class="admin-field">
                <label for="sp-stock">Tổng tồn kho <span class="field-req">*</span></label>
                <input id="sp-stock" name="stock" class="admin-input" type="number" min="0" required value="${esc(row.stock ?? 0)}">
                <small id="error-stock"></small>
              </div>
            </div>
            ${isEdit ? `<div class="mt-4"><div class="row-between mb-2"><strong class="text-sm">Biến thể đang liên kết (${variants.length})</strong><a class="admin-button small" href="#/variations">Quản lý biến thể</a></div>${variants.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Biến thể</th><th>SKU</th><th>Giá bán</th><th>Tồn kho</th></tr></thead><tbody>${variants.map(v => `<tr><td>${esc(v.name)}</td><td class="font-mono">${esc(v.sku)}</td><td>${U.money(v.price)}</td><td>${v.stock}</td></tr>`).join('')}</tbody></table></div>` : '<p class="admin-subtitle">Chưa có biến thể riêng — tồn kho áp dụng trực tiếp trên sản phẩm.</p>'}</div>` : ''}
          </section>

          <section class="admin-panel panel-padding">
            <h2 class="panel-title mb-2">Hình ảnh trưng bày &amp; Gallery</h2>
            <p class="admin-subtitle mb-3">Tách biệt với tài nguyên chuyên dụng cho AI Virtual Try-On.</p>
            <div class="admin-form">
              <div class="admin-field full">
                <label for="sp-featured-img">Ảnh đại diện (URL hoặc chọn từ Media)</label>
                <div class="flex gap-2">
                  <input id="sp-featured-img" name="featuredImage" class="admin-input w-full" type="text" value="${esc(row.featuredImage || '')}">
                  <button type="button" class="admin-button soft" id="sp-pick-media">Chọn Media</button>
                </div>
              </div>
              <div class="admin-field full">
                <label for="sp-add-gallery">Thêm ảnh vào Gallery (URL)</label>
                <div class="flex gap-2">
                  <input id="sp-add-gallery" type="text" class="admin-input w-full" placeholder="../../assets/images/products/...">
                  <button type="button" class="admin-button" id="sp-add-gallery-btn">Thêm ảnh</button>
                </div>
                <div id="sp-gallery-grid" class="product-gallery-grid"></div>
              </div>
            </div>
          </section>
        </div>

        <div class="flex flex-col gap-5">
          <section class="admin-panel panel-padding">
            <h2 class="panel-title mb-4">Xuất bản &amp; Phân loại</h2>
            <div class="flex flex-col gap-4">
              <div class="admin-field">
                <label for="sp-status">Trạng thái hiển thị</label>
                <select id="sp-status" name="status" class="admin-input">
                  ${['Đang bán', 'Bản nháp', 'Ngừng bán'].map(st => `<option ${st === row.status ? 'selected' : ''}>${esc(st)}</option>`).join('')}
                </select>
              </div>
              <div class="admin-field">
                <label for="sp-collection">Bộ sưu tập</label>
                <select id="sp-collection" name="collection" class="admin-input">
                  <option value="">— Không thuộc bộ sưu tập —</option>
                  ${collections.map(c => `<option value="${esc(c.id)}" ${c.id === row.collection ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
                </select>
              </div>
              <div class="admin-field">
                <label for="sp-audience">Đối tượng</label>
                <select id="sp-audience" name="audience" class="admin-input">
                  <option value="">— Chọn đối tượng —</option>
                  ${audiences.map(a => `<option value="${esc(a.id)}" ${a.id === row.audience ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
                </select>
              </div>
              <label class="admin-toggle">
                <input type="checkbox" name="featured" ${row.featured ? 'checked' : ''}>
                <span>Đánh dấu Sản phẩm nổi bật</span>
              </label>
            </div>
          </section>

          <section class="admin-panel panel-padding">
            <h2 class="panel-title mb-2">Cấu hình Virtual Try-On</h2>
            <p class="admin-subtitle mb-3">Website sẽ tự động hiển thị nút "${isJewelry ? 'Thử trang sức ảo' : 'Thử trang phục ảo'}" khi bật ít nhất một phương thức.</p>
            <div class="flex flex-col gap-3">
              <label class="admin-toggle">
                <input type="checkbox" name="upload" ${row.upload ? 'checked' : ''}>
                <span>Hỗ trợ Upload Image</span>
              </label>
              <label class="admin-toggle">
                <input type="checkbox" name="camera" ${row.camera ? 'checked' : ''}>
                <span>Hỗ trợ Live Camera</span>
              </label>
              ${isJewelry ? `
                <div class="admin-field mt-2">
                  <label for="sp-anchor">Điểm neo thử trang sức ảo</label>
                  <select id="sp-anchor" name="custom_jewelry-anchor" class="admin-input">
                    ${['Cổ', 'Tai', 'Ngón tay'].map(a => `<option ${a === (row['custom_jewelry-anchor'] || 'Cổ') ? 'selected' : ''}>${esc(a)}</option>`).join('')}
                  </select>
                </div>
              ` : ''}
            </div>
          </section>

          <div class="admin-hint">
            <strong>Lưu ý vận hành:</strong> Thông tin giao hàng, đổi trả và liên hệ dùng chung được quản lý tập trung tại <a class="auth-link" href="#/settings">Cài đặt hệ thống</a>, không cần nhập lại trên từng sản phẩm.
          </div>

          <div id="form-feedback" role="alert" class="text-error text-sm"></div>
          <div class="flex justify-end gap-2">
            <a class="admin-button" href="#/products">Hủy</a>
            <button type="submit" class="admin-button primary">Lưu sản phẩm</button>
          </div>
        </div>
      </div>
    `;

    const columns = form.querySelector('.admin-grid-2-1');
    const content = columns.children[0];
    const sidebar = columns.children[1];
    const panels = [...content.querySelectorAll(':scope > section')];
    const [info, attributes, pricing, images] = panels;
    const makeSection = (title, fields) => {
      const section = document.createElement('section');
      section.className = 'admin-panel panel-padding';
      section.innerHTML = `<h2 class="panel-title mb-4">${esc(title)}</h2><div class="admin-form"></div>`;
      fields.forEach(field => { if (field) section.lastElementChild.append(field); });
      return section;
    };
    info.querySelector('h2').textContent = 'Thông tin sản phẩm';
    attributes.querySelector('h2').textContent = 'Thuộc tính sản phẩm (' + kind + ')';
    pricing.querySelector('h2').textContent = 'Giá bán';
    const description = makeSection('Mô tả sản phẩm', [form.elements.description.closest('.admin-field')]);
    const care = makeSection('Chất liệu & Bảo quản', [form.elements.careNote.closest('.admin-field')]);
    const stock = makeSection('Biến thể và tồn kho', [form.elements.stock.closest('.admin-field')]);
    const variantsTable = pricing.querySelector(':scope > .mt-4');
    if (variantsTable) stock.append(variantsTable);
    const tryon = sidebar.querySelectorAll(':scope > section')[1];
    content.replaceChildren(info, pricing, attributes, stock, description, care, tryon);
    info.append(images);
    images.classList.remove('admin-panel', 'panel-padding');
    images.classList.add('product-image-fields');
    if (isEdit) main.querySelector('h1').textContent = 'Chỉnh sửa: ' + row.name;

    // Cột phụ theo Stitch hiển thị mục lục các nhóm trường thay vì lặp lại biểu mẫu chính.
    const indexPanel = document.createElement('section');
    indexPanel.className = 'admin-panel panel-padding product-form-index';
    indexPanel.innerHTML = '<h2 class="panel-title mb-3">Mục lục Field Groups</h2><ol></ol>';
    [...content.children].forEach((section, i) => {
      section.id = 'product-section-' + i;
      const heading = section.querySelector('h2');
      if (!heading) return;
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = heading.textContent;
      button.onclick = () => section.scrollIntoView({behavior: 'smooth', block: 'start'});
      item.append(button);
      indexPanel.lastElementChild.append(item);
    });
    sidebar.insertBefore(indexPanel, sidebar.children[1] || null);

    const renderGallery = () => {
      const grid = $('#sp-gallery-grid', form);
      grid.innerHTML = gallery.length
        ? gallery.map((src, idx) => `<div class="product-gallery-item"><img src="${esc(src)}" alt="Ảnh sản phẩm ${idx + 1}"><button type="button" class="product-gallery-remove" data-rm-gal="${idx}" aria-label="Xóa ảnh">${U.icon('close')}</button></div>`).join('')
        : '<p class="text-xs text-secondary">Chưa có ảnh phụ trong gallery.</p>';
      grid.querySelectorAll('[data-rm-gal]').forEach(btn => {
        btn.onclick = () => {
          gallery.splice(Number(btn.dataset.rmGal), 1);
          renderGallery();
        };
      });
    };
    renderGallery();

    $('#sp-add-gallery-btn', form).onclick = () => {
      const inp = $('#sp-add-gallery', form);
      const val = inp.value.trim();
      if (!val) return;
      gallery.push(val);
      inp.value = '';
      renderGallery();
    };

    $('#sp-pick-media', form).onclick = () => {
      const media = data.media || [];
      U.showDialog(
        'Chọn ảnh đại diện từ Thư viện Media',
        `<div class="media-grid">${media.map(m => `<button type="button" class="media-choice" data-pick-src="${esc(m.data)}"><img src="${esc(m.data)}" alt="${esc(m.alt || m.name)}"><span>${esc(m.name)}</span></button>`).join('')}</div>`
      );
      document.querySelectorAll('[data-pick-src]').forEach(btn => {
        btn.onclick = () => {
          form.elements.featuredImage.value = btn.dataset.pickSrc;
          U.closeDialog();
          U.toast('Đã chọn ảnh đại diện từ Media.');
        };
      });
    };

    form.onsubmit = async e => {
      e.preventDefault();
      V.clearErrors(form);
      const payload = {
        ...(isEdit ? { id } : {}),
        name: form.elements.name.value.trim(),
        sku: form.elements.sku.value.trim(),
        kind,
        category: form.elements.category.value,
        audience: form.elements.audience.value,
        collection: form.elements.collection.value,
        price: form.elements.price.value === '' ? '' : Number(form.elements.price.value),
        salePrice: form.elements.salePrice.value === '' ? '' : Number(form.elements.salePrice.value),
        stock: form.elements.stock.value === '' ? '' : Number(form.elements.stock.value),
        status: form.elements.status.value,
        upload: form.elements.upload.checked,
        camera: form.elements.camera.checked,
        featured: form.elements.featured.checked,
        shortDescription: form.elements.shortDescription.value.trim(),
        description: form.elements.description.value.trim(),
        material: form.elements.material.value.trim(),
        careNote: form.elements.careNote.value.trim(),
        featuredImage: form.elements.featuredImage.value.trim(),
        gallery,
        ...(isJewelry ? {
          jewelryType: form.elements.jewelryType.value,
          stone: form.elements.stone.value.trim(),
          'custom_jewelry-anchor': form.elements['custom_jewelry-anchor'].value
        } : {
          fit: form.elements.fit.value.trim()
        })
      };
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      try {
        const saved = await A.service.save('products', payload);
        U.toast('Đã lưu sản phẩm ' + saved.name + '.');
        A.router.navigate('products/' + saved.id);
      } catch (err) {
        $('#form-feedback', form).textContent = err.message;
        V.markErrors(form, err.fields);
      } finally {
        btn.disabled = false;
      }
    };
  }

  async function renderProducts({ main, data, parts }) {
    if (parts[1] === 'new-apparel') {
      await renderSpecialtyForm(main, data, 'Trang phục');
      return;
    }
    if (parts[1] === 'new-jewelry') {
      await renderSpecialtyForm(main, data, 'Trang sức');
      return;
    }
    if (parts[2] === 'edit-apparel') {
      await renderSpecialtyForm(main, data, 'Trang phục', parts[1]);
      return;
    }
    if (parts[2] === 'edit-jewelry') {
      await renderSpecialtyForm(main, data, 'Trang sức', parts[1]);
      return;
    }

    if (parts[1]) {
      await A.pages.crud.render({ main, data, entity: 'products', parts });
      return;
    }

    const actions = U.button(U.icon('download') + 'Xuất danh sách', 'data-action="export"') +
      U.link(U.icon('diamond') + 'Thêm trang sức', 'products/new-jewelry', 'soft') +
      U.link(U.icon('add') + 'Thêm trang phục', 'products/new-apparel', 'primary');

    await A.pages.crud.render({ main, data, entity: 'products', parts }, {
      template: '03-products/product-list.html',
      title: 'Tất cả sản phẩm',
      subtitle: 'Quản lý danh mục thời trang, trang sức, tồn kho và cấu hình AI Virtual Try-on.',
      actions,
      columns: ['name', 'sku', 'category', 'price', 'stock', 'status', 'tryon'],
      columnLabels: { name: 'Sản phẩm', category: 'Danh mục', price: 'Giá bán', tryon: 'Thử đồ ảo' },
      cellRenderer: (f, r, snap) => {
        if (f.key === 'sku') return `<span class="font-mono text-xs text-secondary">${esc(r.sku)}</span>`;
        if (f.key === 'category') {
          const catName = A.service.label(snap, 'categories', r.category);
          return `<div class="leading-tight"><div class="font-semibold text-sm">${esc(catName)}</div><div class="text-xs text-secondary">${esc(r.kind)}</div></div>`;
        }
        if (f.key === 'price') {
          return `<div class="tabular-nums font-semibold">${U.money(r.price)}</div>${r.salePrice ? `<div class="text-xs text-secondary line-through">${U.money(r.salePrice)}</div>` : ''}`;
        }
        if (f.key === 'tryon') return renderTryonBadge(r);
        return undefined;
      },
      extraFilter: row => {
        if (kindFilter && row.kind !== kindFilter) return false;
        if (tryonFilter === 'both') return !!(row.upload && row.camera);
        if (tryonFilter === 'upload') return !!(row.upload && !row.camera);
        if (tryonFilter === 'camera') return !!(!row.upload && row.camera);
        if (tryonFilter === 'none') return !row.upload && !row.camera;
        return true;
      }
    });

    const kindSel = $('#product-kind-filter', main);
    if (kindSel) {
      kindSel.value = kindFilter;
      kindSel.onchange = e => {
        kindFilter = e.target.value;
        A.pages.crud.resetPage();
        renderProducts({ main, data, parts });
      };
    }

    const tryonSel = $('#product-tryon-filter', main);
    if (tryonSel) {
      tryonSel.value = tryonFilter;
      tryonSel.onchange = e => {
        tryonFilter = e.target.value;
        A.pages.crud.resetPage();
        renderProducts({ main, data, parts });
      };
    }
  }

  async function renderCategories({ main, data, parts }) {
    if (parts[1]) {
      await A.pages.crud.render({ main, data, entity: 'categories', parts });
      return;
    }
    await A.pages.crud.render({ main, data, entity: 'categories', parts }, {
      template: '03-products/product-categories.html',
      title: 'Quản lý danh mục sản phẩm',
      subtitle: 'Tổ chức cây danh mục cha – con cho Trang phục và Trang sức HUNA.',
      hideTabs: true,
      paginate: false,
      columns: ['name', 'slug', 'parent', 'count', 'status'],
      columnLabels: { name: 'Danh mục', slug: 'Slug', parent: 'Danh mục cha', count: 'Số SP', status: 'Trạng thái' },
      cellRenderer: (f, r, snap) => {
        if (f.key === 'slug') return `<span class="font-mono text-xs text-secondary">${esc(r.slug)}</span>`;
        if (f.key === 'count') {
          const n = snap.products.filter(p => p.category === r.id).length;
          return `<strong class="tabular-nums">${n}</strong>`;
        }
        return undefined;
      }
    });
  }

  async function renderAttributes({ main, data, parts }) {
    if (parts[1]) {
      await A.pages.crud.render({ main, data, entity: 'attributes', parts });
      return;
    }
    await A.pages.crud.render({ main, data, entity: 'attributes', parts }, {
      template: '03-products/product-attributes.html',
      title: 'Quản lý thuộc tính & biến thể',
      subtitle: 'Thiết lập màu sắc, kích thước, chất liệu và đồng bộ SKU, giá, tồn kho theo từng biến thể.',
      columns: ['name', 'values', 'usedForVariation', 'status'],
      columnLabels: { name: 'Tên thuộc tính', values: 'Giá trị thuộc tính', usedForVariation: 'Dùng cho biến thể' },
      cellRenderer: (f, r) => {
        if (f.key === 'values') {
          const vals = String(r.values || '').split(',').map(s => s.trim()).filter(Boolean);
          return `<div class="flex flex-wrap gap-1">${vals.map(v => `<span class="admin-badge neutral">${esc(v)}</span>`).join('')}</div>`;
        }
        return undefined;
      },
      afterRender: (host, snapshot) => {
        const table = $('#attribute-variants-table', host);
        if (!table) return;
        table.innerHTML = `<thead><tr><th>Sản phẩm</th><th>Biến thể</th><th>SKU biến thể</th><th>Giá bán (₫)</th><th>Tồn kho</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>${snapshot.variations.map(v => `<tr><td>${esc(A.service.label(snapshot, 'products', v.product))}</td><td>${esc(v.value)}</td><td class="font-mono text-xs">${esc(v.sku)}</td><td class="tabular-nums">${U.money(v.price)}</td><td class="tabular-nums">${esc(v.stock)}</td><td>${Number(v.stock) <= 3 ? U.badge('Chờ nhập') : '<span class="admin-badge good">Còn hàng</span>'}</td><td>${U.link('Chỉnh sửa', 'variations/' + v.id + '/edit', 'small soft')}</td></tr>`).join('')}</tbody>`;
      },
      actions: U.link(U.icon('add') + 'Thêm thuộc tính mới', 'attributes/new', 'primary') +
        U.link(U.icon('view_module') + 'Quản lý biến thể', 'variations', 'soft') +
        U.button(U.icon('download') + 'Xuất CSV', 'data-action="export"')
    });

  }

  A.pages = A.pages || {};
  A.pages.products = { renderProducts, renderCategories, renderAttributes };
  A.router.register('products', renderProducts);
  A.router.register('categories', renderCategories);
  A.router.register('attributes', renderAttributes);
})(window.HunaAdmin);
