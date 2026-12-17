/* HUNA Admin — Bộ điều khiển module Giao diện (Menu điều hướng, Nhận diện Website và Nhận diện Admin) */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;

  // Danh sách vị trí menu đồng bộ đúng với cấu trúc Header và Footer thực tế trên Website
  const locations = [
    ['header-primary', 'Header – Primary Menu'],
    ['header-mobile', 'Header – Mobile Menu'],
    ['footer-policy', 'Footer – Chính sách'],
    ['footer-support', 'Footer – Hỗ trợ khách hàng']
  ];
  const groups = [
    ['pages', 'Trang nội dung'],
    ['posts', 'Bài viết'],
    ['postCategories', 'Danh mục bài viết'],
    ['products', 'Sản phẩm'],
    ['productCategories', 'Danh mục sản phẩm'],
    ['collections', 'Bộ sưu tập']
  ];

  function flatten(items, parent = null) {
    return items.filter(x => (x.parent || null) === parent).flatMap(x => [x, ...flatten(items, x.id)]);
  }

  function collectData(d) {
    return {
      pages: (d.staticPages || A.seed.staticPages).map(p => ({ title: p.name, url: p.route })),
      posts: d.content.map(x => ({ title: x.name, url: '/blog/' + x.slug })),
      postCategories: [{ title: 'Tạp chí HUNA', url: '/blog/category/magazine' }, { title: 'Phong cách & Phối đồ', url: '/blog/category/style' }],
      products: d.products.map(x => ({ title: x.name, url: '/products/' + x.id })),
      productCategories: d.categories.map(x => ({ title: x.name, url: '/category/' + x.slug })),
      collections: d.collections.map(x => ({ title: x.name, url: '/collections/' + x.slug }))
    };
  }

  function tabs(active) {
    return `<nav class="appearance-tabs" role="tablist"><a role="tab" aria-selected="${active === 'edit'}" href="#/appearance-menus">Chỉnh sửa Menu</a><a role="tab" aria-selected="${active === 'locations'}" href="#/appearance-menus/locations">Quản lý vị trí</a></nav>`;
  }

  async function renderLegacyAppearance({ main, data, route, parts, query }) {
    if (route === 'appearance-locations' || (route === 'appearance-menus' && parts[1] === 'locations')) {
      main.innerHTML = `${U.title('Quản lý vị trí Menu', 'Gán menu vào các vị trí Header & Footer của Website.')}${tabs('locations')}<section class="wp-panel locations-panel"><table class="admin-table locations-table"><thead><tr><th>Vị trí giao diện</th><th>Menu được chỉ định</th><th>Thao tác</th></tr></thead><tbody>${locations.map(([id, label]) => `<tr><td><strong>${esc(label)}</strong></td><td><select class="admin-input" data-location-select="${id}"><option value="">— Chưa gán —</option>${data.menus.map(m => `<option value="${esc(m.id)}" ${data.menuLocations[id] === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></td><td><a href="#/appearance-menus?menu=${esc(data.menuLocations[id] || 'menu-primary')}">Chỉnh sửa menu</a></td></tr>`).join('')}</tbody></table><div class="locations-footer"><a href="#/appearance-menu-create">Tạo menu mới</a><button type="button" class="admin-button primary" id="save-locations-btn">Lưu thay đổi</button></div></section>`;
      $('#save-locations-btn', main).onclick = async () => {
        await A.service.mutate(d => {
          main.querySelectorAll('[data-location-select]').forEach(sel => {
            if (sel.value) d.menuLocations[sel.dataset.locationSelect] = sel.value;
            else delete d.menuLocations[sel.dataset.locationSelect];
          });
        });
        U.toast('Đã lưu vị trí menu.');
      };
      return;
    }

    if (route === 'site-identity' || route === 'admin-branding') {
      const isSite = route === 'site-identity';
      const obj = isSite ? data.siteIdentity : data.adminBranding;
      const assets = isSite ? ['header', 'footer', 'mobile', 'favicon'] : ['login', 'sidebarExpanded', 'sidebarCollapsed', 'favicon'];
      const labels = isSite
        ? { header: 'Logo Header', footer: 'Logo Footer', mobile: 'Logo Mobile (tùy chọn)', favicon: 'Favicon / Site Icon' }
        : { login: 'Logo trang đăng nhập Admin', sidebarExpanded: 'Logo Sidebar mở rộng', sidebarCollapsed: 'Logo Sidebar thu gọn', favicon: 'Favicon Admin' };

      main.innerHTML = `${U.title(isSite ? 'Nhận diện Website' : 'Nhận diện Admin', 'Quản lý tên thương hiệu, tagline và hình ảnh logo.')}<form id="identity-form" class="wp-panel identity-panel">${isSite ? `<label>Tên website<input class="admin-input" name="siteName" value="${esc(obj.siteName)}" required></label><label>Tagline<input class="admin-input" name="tagline" value="${esc(obj.tagline)}"></label>` : `<label class="admin-check"><input type="checkbox" name="useSiteIdentity" ${obj.useSiteIdentity ? 'checked' : ''}> Sử dụng chung bộ nhận diện website</label>`}${assets.map(k => {
        const ref = obj.assets[k], m = data.media.find(x => x.id === ref);
        return `<div class="identity-asset"><strong>${labels[k]}</strong>${m ? `<img src="${esc(m.data)}" alt="${labels[k]}" class="identity-preview">` : '<div class="identity-placeholder">Chưa chọn hình ảnh</div>'}<input type="hidden" name="asset-${k}" value="${esc(ref || '')}"><div class="flex gap-2"><button type="button" class="admin-button small" data-pick-identity="${k}">Chọn từ Media</button>${ref ? `<button type="button" class="admin-button small danger" data-clear-identity="${k}">Xóa</button>` : ''}</div></div>`;
      }).join('')}<div class="identity-save"><button class="admin-button primary" type="submit">Lưu nhận diện</button></div></form>`;

      main.querySelectorAll('[data-pick-identity]').forEach(btn => {
        btn.onclick = () => {
          U.showDialog('Chọn hình ảnh nhận diện', `<div class="media-grid">${data.media.map(m => `<button type="button" class="media-choice" data-id-pick="${esc(m.id)}"><img src="${esc(m.data)}" alt="${esc(m.name)}"><span>${esc(m.name)}</span></button>`).join('')}</div>`);
          document.querySelectorAll('[data-id-pick]').forEach(choice => {
            choice.onclick = async () => {
              await A.service.mutate(d => {
                (isSite ? d.siteIdentity : d.adminBranding).assets[btn.dataset.pickIdentity] = choice.dataset.idPick;
              });
              U.closeDialog();
              U.toast('Đã chọn ảnh nhận diện.');
              A.render();
            };
          });
        };
      });
      main.querySelectorAll('[data-clear-identity]').forEach(btn => {
        btn.onclick = async () => {
          await A.service.mutate(d => { (isSite ? d.siteIdentity : d.adminBranding).assets[btn.dataset.clearIdentity] = ''; });
          A.render();
        };
      });
      $('#identity-form', main).onsubmit = async e => {
        e.preventDefault();
        const form = e.target;
        await A.service.mutate(d => {
          if (isSite) {
            d.siteIdentity.siteName = form.elements.siteName.value.trim();
            d.siteIdentity.tagline = form.elements.tagline.value.trim();
            if (d.settings?.general) d.settings.general.site_name = d.siteIdentity.siteName;
          } else {
            d.adminBranding.useSiteIdentity = form.elements.useSiteIdentity.checked;
          }
        });
        U.toast('Đã lưu nhận diện thương hiệu.');
      };
      return;
    }

    // Chuyển hướng các đường dẫn cũ đã loại bỏ khỏi menu Giao diện về màn hình tương ứng
    if (route === 'website-appearance' || route === 'banners') {
      A.router.navigate('pages');
      return;
    }

    if (route === 'customize') {
      A.router.navigate('appearance-menus');
      return;
    }

    // Màn hình quản lý menu điều hướng và tạo menu mới
    const isCreate = route === 'appearance-menu-create';
    const menuId = query.get('menu') || parts[1] || 'menu-primary';
    const menu = isCreate ? null : (data.menus.find(m => m.id === menuId) || data.menus[0]);
    const source = collectData(data);

    const renderMenuItems = items => items.length
      ? flatten(items).map(item => {
          let level = 0, p = item;
          while (p.parent && level < 3) { level++; p = items.find(x => x.id === p.parent) || {}; }
          return `<li class="menu-item-row" data-menu-item="${esc(item.id)}"><div class="menu-item-heading"><span class="menu-drag" aria-hidden="true">⠿</span><div class="menu-item-toggle"><span><strong>${esc(item.title)}</strong><small>${esc(item.url)} ${level ? '· Cấp ' + (level + 1) : ''}</small></span><button type="button" class="admin-button small danger" data-rm-menu-item="${esc(item.id)}">Xóa</button></div></div></li>`;
        }).join('')
      : '<div class="appearance-empty">Chưa có mục menu nào.</div>';

    main.innerHTML = `${U.title(isCreate ? 'Tạo menu mới' : 'Quản lý Menu điều hướng', 'Quản lý menu Header và Footer của Website HUNA.', U.link(U.icon('add') + 'Tạo menu mới', 'appearance-menu-create', 'primary'))}${tabs('edit')}<section class="appearance-menu-picker"><label>Chọn menu <select id="menu-picker" class="admin-input">${data.menus.map(m => `<option value="${esc(m.id)}" ${menu?.id === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label><button type="button" class="admin-button primary" id="pick-menu-btn">Chọn</button></section>${isCreate ? `<section class="wp-panel create-menu-form"><label>Tên menu mới <input id="new-menu-name" class="admin-input" placeholder="Ví dụ: Menu chiến dịch"></label><button type="button" class="admin-button primary" id="create-menu-save">Tạo menu</button></section>` : ''}${menu ? `<div class="appearance-menu-columns"><section class="wp-panel"><h2>Thêm mục vào Menu</h2>${groups.map(([key, label]) => `<details class="menu-add-panel" ${key === 'pages' ? 'open' : ''}><summary>${esc(label)}</summary><div class="menu-source-list">${source[key].map((entry, i) => `<label><input type="checkbox" data-src="${key}" value="${i}"><span>${esc(entry.title)}</span></label>`).join('')}</div><div class="menu-add-footer"><span>${source[key].length} mục</span><button type="button" class="admin-button small" data-add-src="${key}">Thêm vào menu</button></div></details>`).join('')}</section><section class="wp-panel"><h2>Cấu trúc Menu</h2><label class="menu-name-field">Tên menu <input id="menu-name-input" class="admin-input" value="${esc(menu.name)}"></label><ol class="menu-item-list">${renderMenuItems(menu.items)}</ol><div class="menu-save-row"><button type="button" class="admin-button danger" id="del-menu-btn">Xóa menu</button><button type="button" class="admin-button primary" id="save-menu-btn">Lưu menu</button></div></section></div>` : ''}`;

    $('#pick-menu-btn', main)?.addEventListener('click', () => {
      A.router.navigate('appearance-menus?menu=' + encodeURIComponent($('#menu-picker', main).value));
    });
    $('#create-menu-save', main)?.addEventListener('click', async () => {
      const name = $('#new-menu-name', main).value.trim();
      if (!name) { U.toast('Nhập tên menu.', true); return; }
      const id = 'menu-' + Date.now();
      await A.service.mutate(d => { d.menus.push({ id, name, autoAddPages: false, items: [] }); });
      U.toast('Đã tạo menu mới.');
      A.router.navigate('appearance-menus?menu=' + id);
    });
    if (menu) {
      main.querySelectorAll('[data-add-src]').forEach(btn => {
        btn.onclick = async () => {
          const key = btn.dataset.addSrc;
          const checks = [...main.querySelectorAll(`[data-src="${key}"]:checked`)];
          if (!checks.length) return;
          await A.service.mutate(d => {
            const target = d.menus.find(m => m.id === menu.id);
            checks.forEach(c => {
              const entry = source[key][Number(c.value)];
              target.items.push({ id: 'mi-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5), title: entry.title, type: key, url: entry.url, parent: null });
            });
          });
          U.toast('Đã thêm mục vào menu.');
          A.render();
        };
      });
      main.querySelectorAll('[data-rm-menu-item]').forEach(btn => {
        btn.onclick = async () => {
          await A.service.mutate(d => {
            const target = d.menus.find(m => m.id === menu.id);
            target.items = target.items.filter(i => i.id !== btn.dataset.rmMenuItem);
          });
          A.render();
        };
      });
      $('#save-menu-btn', main).onclick = async () => {
        const name = $('#menu-name-input', main).value.trim();
        if (!name) { U.toast('Nhập tên menu.', true); return; }
        await A.service.mutate(d => {
          const target = d.menus.find(m => m.id === menu.id);
          if (target) target.name = name;
        });
        U.toast('Đã lưu menu.');
      };
      $('#del-menu-btn', main).onclick = () => {
        if (data.menus.length <= 1) { U.toast('Phải giữ ít nhất một menu.', true); return; }
        U.showDialog('Xóa menu', `<p>Xóa menu <strong>${esc(menu.name)}</strong>?</p>`, async () => {
          await A.service.mutate(d => { d.menus = d.menus.filter(m => m.id !== menu.id); });
          U.toast('Đã xóa menu.');
          A.router.navigate('appearance-menus');
        }, 'Xóa', 'danger');
      };
    }
  }

  A.pages = A.pages || {};
  A.pages.appearance = { renderLegacyAppearance };
  for (const r of ['appearance-menus', 'appearance-menu-create', 'appearance-locations', 'site-identity', 'admin-branding', 'website-appearance', 'banners', 'customize']) {
    A.router.register(r, renderLegacyAppearance);
  }
})(window.HunaAdmin);
