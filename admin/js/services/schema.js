/* HUNA Admin — Định nghĩa trường dữ liệu thực thể và Bản đồ điều hướng */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const field = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });
  const name = field('name', 'Tên', 'text', { required: true });
  const slug = field('slug', 'Slug', 'text', { required: true, pattern: '[a-z0-9]+(?:-[a-z0-9]+)*' });
  const status = field('status', 'Trạng thái', 'select', { options: ['Đang hoạt động', 'Bản nháp', 'Tạm ngưng'] });
  const relation = (key, label, source, extra = {}) => field(key, label, 'relation', { source, ...extra });
  const type = field('kind', 'Nhóm sản phẩm', 'select', { options: ['Trang phục', 'Trang sức'] });
  const requiredNumber = (key, label) => field(key, label, 'number', { required: true, min: 0 });

  /* Schema thực thể lõi Phase 01 — giữ nguyên 100% để tương thích ngược và kiểm thử */
  A.schemas = {
    products: {
      title: 'Quản lý sản phẩm',
      singular: 'sản phẩm',
      icon: 'inventory_2',
      columns: ['name', 'sku', 'kind', 'price', 'stock', 'status'],
      fields: [
        name,
        field('sku', 'SKU', 'text', { required: true }),
        type,
        relation('category', 'Danh mục', 'categories'),
        relation('audience', 'Đối tượng', 'audiences'),
        relation('collection', 'Bộ sưu tập', 'collections'),
        requiredNumber('price', 'Giá bán (₫)'),
        requiredNumber('stock', 'Tồn kho'),
        field('status', 'Trạng thái', 'select', { options: ['Đang bán', 'Bản nháp', 'Ngừng bán'] }),
        field('upload', 'Upload Image', 'checkbox'),
        field('camera', 'Live Camera', 'checkbox'),
        field('description', 'Mô tả', 'textarea')
      ]
    },
    cpt: {
      title: 'CPT Management',
      singular: 'loại nội dung',
      icon: 'view_quilt',
      columns: ['name', 'slug', 'supports', 'status'],
      fields: [
        name,
        slug,
        field('supports', 'Các trường hỗ trợ', 'select', { options: ['Tiêu đề, nội dung, ảnh đại diện', 'Tiêu đề, ảnh đại diện', 'Tiêu đề, nội dung'] }),
        status
      ]
    },
    taxonomies: {
      title: 'Taxonomy & Terms',
      singular: 'taxonomy',
      icon: 'account_tree',
      columns: ['name', 'slug', 'cpt', 'hierarchical', 'status'],
      fields: [name, slug, relation('cpt', 'Loại nội dung', 'cpt', { required: true }), field('hierarchical', 'Phân cấp', 'checkbox'), status]
    },
    terms: {
      title: 'Quản lý Terms',
      singular: 'term',
      icon: 'label',
      columns: ['name', 'slug', 'taxonomy', 'parent', 'status'],
      fields: [name, slug, relation('taxonomy', 'Taxonomy', 'taxonomies', { required: true }), relation('parent', 'Term cha', 'terms'), status]
    },
    categories: {
      title: 'Danh mục sản phẩm',
      singular: 'danh mục',
      icon: 'category',
      columns: ['name', 'slug', 'parent', 'kind', 'status'],
      fields: [name, slug, relation('parent', 'Danh mục cha', 'categories'), type, status]
    },
    audiences: {
      title: 'Đối tượng khách hàng',
      singular: 'đối tượng',
      icon: 'groups',
      columns: ['name', 'slug', 'description', 'status'],
      fields: [name, slug, field('description', 'Mô tả', 'textarea'), status]
    },
    collections: {
      title: 'Bộ sưu tập',
      singular: 'bộ sưu tập',
      icon: 'style',
      columns: ['name', 'slug', 'startDate', 'endDate', 'status'],
      fields: [name, slug, field('startDate', 'Ngày bắt đầu', 'date'), field('endDate', 'Ngày kết thúc', 'date'), field('description', 'Mô tả', 'textarea'), status]
    },
    attributes: {
      title: 'Thuộc tính sản phẩm',
      singular: 'thuộc tính',
      icon: 'tune',
      columns: ['name', 'slug', 'values', 'variation', 'status'],
      fields: [name, slug, field('values', 'Giá trị (phân cách bằng dấu phẩy)', 'text', { required: true }), field('variation', 'Dùng cho biến thể', 'checkbox'), status]
    },
    variations: {
      title: 'Biến thể sản phẩm',
      singular: 'biến thể',
      icon: 'view_module',
      columns: ['name', 'product', 'sku', 'attribute', 'value', 'attribute2', 'value2', 'price', 'stock'],
      fields: [
        name,
        relation('product', 'Sản phẩm', 'products', { required: true }),
        field('sku', 'SKU', 'text', { required: true }),
        relation('attribute', 'Thuộc tính', 'attributes', { required: true }),
        field('value', 'Giá trị', 'text', { required: true }),
        relation('attribute2', 'Thuộc tính bổ sung', 'attributes'),
        field('value2', 'Giá trị bổ sung', 'text', { required: true, showIf: { key: 'attribute2', not: '' } }),
        requiredNumber('price', 'Giá bán (₫)'),
        requiredNumber('stock', 'Tồn kho')
      ]
    },
    'field-groups': {
      title: 'ACF Field Groups',
      singular: 'nhóm trường',
      icon: 'dynamic_form',
      columns: ['name', 'slug', 'cpt', 'status'],
      fields: [name, slug, relation('cpt', 'Áp dụng cho CPT', 'cpt', { required: true }), status]
    },
    fields: {
      title: 'Trường tùy chỉnh',
      singular: 'trường dữ liệu',
      icon: 'edit_note',
      columns: ['name', 'slug', 'group', 'inputType', 'conditionValue'],
      fields: [
        name,
        slug,
        relation('group', 'Nhóm trường', 'field-groups', { required: true }),
        field('inputType', 'Loại trường', 'select', { options: ['text', 'number', 'select', 'image', 'boolean'] }),
        field('options', 'Lựa chọn (phân cách dấu phẩy)', 'text', { showIf: { key: 'inputType', value: 'select' }, required: true }),
        field('required', 'Bắt buộc nhập', 'checkbox'),
        field('conditionKey', 'Hiện khi trường', 'select', { options: ['Luôn hiển thị', 'kind', 'upload', 'camera'] }),
        field('conditionValue', 'Giá trị điều kiện', 'text', { showIf: { key: 'conditionKey', not: 'Luôn hiển thị' }, required: true })
      ]
    },
    'tryon-assets': {
      title: 'Tài nguyên Try-On',
      singular: 'tài nguyên',
      icon: 'perm_media',
      columns: ['name', 'product', 'kind', 'assetType', 'status'],
      fields: [
        name,
        relation('product', 'Sản phẩm', 'products', { required: true }),
        type,
        field('assetType', 'Loại tài nguyên', 'select', { options: ['Garment Mask', 'Ảnh tách nền', '3D Anchor'] }),
        field('url', 'Đường dẫn tài nguyên', 'url', { required: true }),
        field('file', 'Chọn ảnh cục bộ (xem trước, không tải lên)', 'file'),
        field('anchor', 'Điểm neo', 'select', { options: ['Cổ', 'Tai', 'Ngón tay'], showIf: { key: 'kind', value: 'Trang sức' }, required: true }),
        field('status', 'Trạng thái', 'select', { options: ['Chờ kiểm tra', 'Sẵn sàng', 'Cần chỉnh sửa'] })
      ]
    },
    orders: {
      title: 'Quản lý đơn hàng',
      singular: 'đơn hàng',
      icon: 'shopping_bag',
      columns: ['name', 'customer', 'date', 'total', 'payment', 'paymentStatus', 'status'],
      fields: [
        name,
        relation('customer', 'Khách hàng', 'customers', { required: true }),
        field('date', 'Ngày đặt', 'date', { required: true }),
        requiredNumber('total', 'Tổng tiền (₫)'),
        field('payment', 'Thanh toán', 'select', { options: ['VNPay QR', 'Ví MoMo', 'COD', 'Chuyển khoản'] }),
        field('paymentStatus', 'Trạng thái thanh toán', 'select', { options: ['Chưa thanh toán', 'Đã thanh toán', 'Chờ thu hộ', 'Đã hoàn tiền'] }),
        field('status', 'Trạng thái', 'select', { options: ['Chờ xác nhận', 'Đang xử lý', 'Đang giao', 'Hoàn thành', 'Đã hủy'] }),
        field('note', 'Ghi chú', 'textarea')
      ],
      noCreate: true,
      noDelete: true
    },
    inventory: {
      title: 'Quản lý tồn kho',
      singular: 'tồn kho',
      icon: 'warehouse',
      columns: ['name', 'product', 'variation', 'quantity', 'reserved', 'warehouse'],
      fields: [
        name,
        relation('product', 'Sản phẩm', 'products', { required: true }),
        relation('variation', 'Biến thể', 'variations'),
        requiredNumber('quantity', 'Số lượng hiện có'),
        requiredNumber('reserved', 'Số lượng giữ chỗ'),
        field('warehouse', 'Kho', 'text', { required: true }),
        field('reason', 'Lý do điều chỉnh', 'textarea', { required: true })
      ],
      noDelete: true
    },
    customers: {
      title: 'Quản lý khách hàng',
      singular: 'khách hàng',
      icon: 'group',
      columns: ['name', 'email', 'phone', 'type', 'status'],
      fields: [
        name,
        field('email', 'Email', 'email', { required: true }),
        field('phone', 'Điện thoại', 'tel', { pattern: '[0-9 +()-]{9,15}' }),
        field('type', 'Phân loại', 'select', { options: ['Thành viên', 'VIP', 'Khách không tài khoản'] }),
        status
      ]
    },
    content: {
      title: 'Quản lý nội dung',
      singular: 'nội dung',
      icon: 'article',
      columns: ['name', 'slug', 'cpt', 'status'],
      fields: [
        name,
        slug,
        relation('cpt', 'Loại nội dung', 'cpt', { required: true }),
        field('body', 'Nội dung', 'textarea', { required: true }),
        field('status', 'Trạng thái', 'select', { options: ['Bản nháp', 'Đã xuất bản', 'Lưu trữ'] })
      ]
    },
    promotions: {
      title: 'Mã giảm giá',
      singular: 'mã giảm giá',
      icon: 'confirmation_number',
      columns: ['name', 'code', 'discount', 'status'],
      fields: [
        name,
        field('code', 'Mã', 'text', { required: true }),
        field('discount', 'Giảm giá (%)', 'number', { required: true, min: 1, max: 100 }),
        status
      ]
    }
  };

  /* Bản đồ tiêu đề route và Breadcrumb đầy đủ cho tất cả màn hình Phase 01 + Phase 02 */
  A.navigation = [
    ['dashboard', 'Tổng quan', 'dashboard'],
    ['forbidden', 'Không có quyền truy cập (403)', 'lock'],
    ['profile', 'Hồ sơ tài khoản Admin', 'person'],
    ...['products', 'categories', 'audiences', 'collections', 'attributes', 'variations', 'orders', 'inventory', 'customers', 'tryon-assets', 'cpt', 'taxonomies', 'terms', 'field-groups', 'fields', 'content', 'promotions'].map(k => [k, A.schemas[k].title, A.schemas[k].icon]),
    ['customer-tiers', 'Cài đặt Hạng thành viên', 'workspace_premium'],
    ['tryon', 'Cấu hình thử đồ ảo', 'auto_awesome'],
    ['tryon-config', 'Cấu hình thử đồ ảo', 'auto_awesome'],
    ['analytics', 'Báo cáo thử đồ ảo', 'bar_chart'],
    ['personalization-behavior', 'Dữ liệu hành vi cá nhân hóa', 'insights'],
    ['personalization-settings', 'Cấu hình gợi ý sản phẩm', 'recommend'],
    ['personalization-test', 'Kiểm thử gợi ý cá nhân hóa', 'science'],
    ['posts', 'Quản lý bài viết', 'article'],
    ['pages', 'Quản lý trang nội dung', 'description'],
    ['media-library', 'Thư viện Media', 'perm_media'],
    ['appearance-menus', 'Menu điều hướng', 'menu'],
    ['appearance-menu-create', 'Tạo menu mới', 'menu'],
    ['appearance-locations', 'Quản lý vị trí Menu', 'menu'],
    ['site-identity', 'Nhận diện Website', 'branding_watermark'],
    ['admin-branding', 'Nhận diện Admin', 'admin_panel_settings'],
    ['contacts', 'Quản lý liên hệ', 'mail'],
    ['reports', 'Báo cáo & Thống kê', 'bar_chart'],
    ['users', 'Người dùng & Phân quyền', 'admin_panel_settings'],
    ['settings', 'Cài đặt hệ thống', 'settings']
  ];

  const customDefinitions = (data, cpt) => data.fields
    .filter(f => data['field-groups'].some(g => g.id === f.group && (!cpt || g.cpt === cpt) && g.status === 'Đang hoạt động'))
    .map(f => ({
      key: 'custom_' + f.slug,
      label: f.name,
      type: ({ image: 'url', boolean: 'checkbox' }[f.inputType] || f.inputType),
      required: f.required,
      applyCpt: data['field-groups'].find(g => g.id === f.group).cpt,
      options: f.inputType === 'select' ? f.options.split(',').map(s => s.trim()).filter(Boolean) : undefined,
      ...(f.conditionKey && f.conditionKey !== 'Luôn hiển thị'
        ? { showIf: { key: f.conditionKey, value: ['upload', 'camera'].includes(f.conditionKey) ? f.conditionValue === 'true' : f.conditionValue } }
        : {})
    }));

  A.customProductFields = data => {
    const cpt = data.cpt.find(c => c.slug === 'product');
    return cpt ? customDefinitions(data, cpt.id).map(({ applyCpt, ...f }) => f) : [];
  };
  A.customContentFields = (data, cpt) => customDefinitions(data, cpt);
})(window.HunaAdmin);
