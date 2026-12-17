/* HUNA Storefront — Lớp dịch vụ dữ liệu danh mục sản phẩm (sẵn sàng tích hợp Backend API) */
(function (global) {
  'use strict';
  if (global.HunaCatalogService) return;

  function getProducts() {
    const proto = global.HunaProto;
    const stateProducts = proto?.getState ? Object.values(proto.getState().products || {}) : [];
    return [
      ...(global.HunaSourceProducts || []),
      ...stateProducts,
      ...(proto?.catalog || [])
    ];
  }

  function getProductById(id) {
    return getProducts().find(p => p.id === id) || null;
  }

  function getAdminState() {
    try {
      const raw = localStorage.getItem('huna_admin_phase01_v1');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  global.HunaCatalogService = { getProducts, getProductById, getAdminState };
})(window);
