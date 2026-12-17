/* HUNA Admin — Bộ điều khiển Quản lý bộ sưu tập */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;

  async function render({ main, data, parts }) {
    if (parts[1]) {
      await A.pages.crud.render({ main, data, entity: 'collections', parts });
      return;
    }

    await A.pages.crud.render({ main, data, entity: 'collections', parts }, {
      template: '04-collections/collection-list.html',
      title: 'Bộ sưu tập',
      subtitle: 'Quản lý bộ sưu tập sản phẩm theo mô hình Taxonomy không phân cấp.',
      hideTabs: true,
      actions: `<span class="text-sm text-secondary flex items-center gap-2">Tổng số bộ sưu tập: <span class="admin-badge">${data.collections.length}</span></span>` +
        U.button(U.icon('download') + 'Xuất CSV', 'data-action="export"'),
      columns: ['name', 'slug', 'count', 'status'],
      columnLabels: { name: 'Tên bộ sưu tập', slug: 'Slug', count: 'Số lượng SP', status: 'Trạng thái' },
      cellRenderer: (f, r, snap) => {
        if (f.key === 'name') {
          const img = r.bannerImage || A.dom.assetUrl('assets/images/products/clothing/linen-clothing-pexels-7789143-600.webp');
          return `<a class="flex items-center gap-3" href="#/collections/${esc(r.id)}"><img class="admin-table-thumb" src="${esc(img)}" alt="${esc(r.name)}"><span>${esc(r.name)}</span></a>`;
        }
        if (f.key === 'slug') return `<span class="font-mono text-xs text-secondary">${esc(r.slug)}</span>`;
        if (f.key === 'count') {
          const n = snap.products.filter(p => p.collection === r.id).length;
          return `<strong class="tabular-nums">${n}</strong>`;
        }
        return undefined;
      }
    });
  }

  A.pages = A.pages || {};
  A.pages.collections = { render };
  A.router.register('collections', render);
})(window.HunaAdmin);
