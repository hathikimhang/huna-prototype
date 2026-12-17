/* HUNA Admin — Bộ lưu trữ LocalStorage (dùng khóa duy nhất huna_admin_phase01_v1) */
/* Có thể thay adapter này bằng REST API thật ở giai đoạn Backend mà không cần sửa giao diện. */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const KEY = 'huna_admin_phase01_v1';
  const CORE_REQUIRED_KEYS = [
    'cpt', 'taxonomies', 'terms', 'categories', 'audiences', 'collections',
    'attributes', 'products', 'variations', 'field-groups', 'fields',
    'tryon-assets', 'customers', 'orders', 'inventory', 'content',
    'promotions', 'menus', 'menuLocations', 'siteIdentity', 'adminBranding',
    'media', 'banners', 'config', 'sessions'
  ];

  let memory;
  const clone = value => JSON.parse(JSON.stringify(value));

  const normalizeTree = node => {
    if (typeof node === 'string') return A.dom.normalizeAssetPath(node);
    if (Array.isArray(node)) return node.map(normalizeTree);
    if (node && typeof node === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(node)) out[k] = normalizeTree(v);
      return out;
    }
    return node;
  };

  const read = () => {
    if (memory) return normalizeTree(clone(memory));
    let raw;
    try {
      raw = localStorage.getItem(KEY);
    } catch {
      throw new Error('Không thể đọc bộ nhớ Admin. Hãy cho phép lưu trữ trên trình duyệt.');
    }
    if (!raw) return normalizeTree(clone(A.seed));
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') throw new Error('Invalid root');
      const coreValid = CORE_REQUIRED_KEYS.every(k =>
        Array.isArray(A.seed[k]) ? Array.isArray(parsed[k]) : (parsed[k] && typeof parsed[k] === 'object')
      );
      if (!coreValid) throw new Error('Invalid core keys');
      // Tự động bổ sung các khóa dữ liệu mở rộng Phase 02 khi đọc bản lưu cũ từ Phase 01
      for (const k of Object.keys(A.seed)) {
        if (parsed[k] === undefined) {
          parsed[k] = clone(A.seed[k]);
        }
      }
      // Loại bỏ vị trí Footer – Khám phá HUNA cũ không tồn tại trên Website nếu bản lưu cục bộ còn giữ lại
      if (parsed.menuLocations && 'footer-explore' in parsed.menuLocations) {
        delete parsed.menuLocations['footer-explore'];
      }
      return normalizeTree(parsed);
    } catch {
      throw new Error('Dữ liệu Admin không hợp lệ. Có thể khôi phục dữ liệu mẫu trong menu tài khoản.');
    }
  };

  const write = data => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      memory = clone(data);
    } catch {
      throw new Error('Không thể lưu thay đổi. Bộ nhớ trình duyệt không khả dụng hoặc đã đầy.');
    }
  };

  const pause = () => new Promise(resolve => setTimeout(resolve, 60));
  const fail = () => {
    if (A.simulateFailure) {
      A.simulateFailure = false;
      throw new Error('Không tải được dữ liệu Admin (mô phỏng). Vui lòng thử lại.');
    }
  };

  const label = (data, source, id) => data[source]?.find(r => r.id === id)?.name || '—';

  function validate(entity, row, data) {
    const errors = {};
    const schema = A.schemas[entity];
    const allFields = [
      ...schema.fields,
      ...(entity === 'products' ? A.customProductFields(data, row) : entity === 'content' ? A.customContentFields(data, row.cpt) : [])
    ];
    for (const f of allFields) {
      const isVisible = !f.showIf || (('not' in f.showIf) ? (row[f.showIf.key] ?? '') !== f.showIf.not : row[f.showIf.key] === f.showIf.value);
      if (!isVisible) continue;
      const v = row[f.key];
      if (f.required && (v === undefined || v === null || String(v).trim() === '')) errors[f.key] = 'Vui lòng nhập ' + f.label.toLowerCase() + '.';
      if (f.type === 'number' && v !== '' && v !== undefined && (!Number.isFinite(Number(v)) || Number(v) < (f.min ?? 0) || (f.max !== undefined && Number(v) > f.max))) errors[f.key] = 'Giá trị số không hợp lệ.';
      if (f.type === 'relation' && v && !data[f.source].some(r => r.id === v)) errors[f.key] = 'Liên kết không còn tồn tại.';
      if (f.type === 'select' && v && !f.options.includes(v)) errors[f.key] = 'Lựa chọn không hợp lệ.';
      if (f.pattern && v && !new RegExp('^(?:' + f.pattern + ')$').test(v)) errors[f.key] = 'Định dạng không hợp lệ.';
      if (f.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[f.key] = 'Email không hợp lệ.';
      if (f.type === 'url' && v && !/^https?:\/\/\S+$/i.test(v)) errors[f.key] = 'Nhập URL HTTP hoặc HTTPS.';
    }
    for (const key of ['sku', 'slug', 'code']) {
      if (row[key] && data[entity].some(r => r.id !== row.id && String(r[key]).toLowerCase() === String(row[key]).toLowerCase())) {
        errors[key] = 'Giá trị này đã tồn tại.';
      }
    }
    if (row.parent) {
      let parent = row.parent;
      const seen = new Set([row.id]);
      while (parent) {
        if (seen.has(parent)) { errors.parent = 'Không thể tạo vòng lặp phân cấp.'; break; }
        seen.add(parent);
        parent = data[entity].find(r => r.id === parent)?.parent;
      }
    }
    if (entity === 'terms' && row.parent && !data.taxonomies.find(t => t.id === row.taxonomy)?.hierarchical) errors.parent = 'Taxonomy không hỗ trợ phân cấp.';
    if (entity === 'terms' && row.parent && data.terms.find(r => r.id === row.parent)?.taxonomy !== row.taxonomy) errors.parent = 'Term cha phải thuộc cùng taxonomy.';
    if (row.endDate && row.startDate && row.endDate < row.startDate) errors.endDate = 'Ngày kết thúc phải sau ngày bắt đầu.';
    if (entity === 'attributes') {
      const used = data.variations.filter(v => row.id && (v.attribute === row.id || v.attribute2 === row.id));
      if (used.length && !row.variation) errors.variation = 'Thuộc tính đang được dùng cho biến thể.';
      if (used.some(v => !String(row.values || '').split(',').map(x => x.trim()).includes(v.attribute === row.id ? v.value : v.value2))) errors.values = 'Không thể bỏ giá trị đang được biến thể sử dụng.';
    }
    if (entity === 'products' && row.id) {
      const linked = data.variations.filter(v => v.product === row.id);
      const stocks = data.inventory.filter(i => i.product === row.id);
      const expected = linked.length ? linked.reduce((n, v) => n + Number(v.stock), 0) : stocks.reduce((n, i) => n + Number(i.quantity), 0);
      if ((linked.length || stocks.length) && Number(row.stock) !== expected) errors.stock = 'Sản phẩm đang quản lý tồn qua biến thể/kho. Hãy điều chỉnh ở màn hình tồn kho.';
      if (data['tryon-assets'].some(a => a.product === row.id && a.kind !== row.kind)) errors.kind = 'Nhóm mới không khớp tài nguyên Try-On đang liên kết.';
    }
    if (entity === 'variations') {
      const warehouses = data.inventory.filter(i => i.variation === row.id);
      if (warehouses.length && Number(row.stock) !== warehouses.reduce((n, i) => n + Number(i.quantity), 0)) errors.stock = 'Biến thể đang quản lý tại kho. Hãy điều chỉnh ở màn hình tồn kho.';
      const attr = data.attributes.find(r => r.id === row.attribute);
      if (attr && !attr.variation) errors.attribute = 'Thuộc tính chưa được bật dùng cho biến thể.';
      if (attr && !attr.values.split(',').map(s => s.trim()).includes(row.value)) errors.value = 'Giá trị phải thuộc thuộc tính đã chọn.';
      if (row.attribute2) {
        const second = data.attributes.find(r => r.id === row.attribute2);
        if (row.attribute2 === row.attribute) errors.attribute2 = 'Không chọn trùng thuộc tính.';
        if (second && !second.variation) errors.attribute2 = 'Thuộc tính chưa được bật dùng cho biến thể.';
        if (second && !second.values.split(',').map(s => s.trim()).includes(row.value2)) errors.value2 = 'Giá trị phải thuộc thuộc tính bổ sung.';
      }
      const signature = r => [[r.attribute, r.value], ...(r.attribute2 ? [[r.attribute2, r.value2]] : [])].sort((a, b) => String(a[0] || '').localeCompare(String(b[0] || ''))).map(pair => pair.join(':')).join('|');
      if (data.variations.some(r => r.id !== row.id && r.product === row.product && signature(r) === signature(row))) errors.value = 'Biến thể này đã tồn tại.';
    }
    if (entity === 'inventory') {
      if (Number(row.reserved) > Number(row.quantity)) errors.reserved = 'Giữ chỗ không được vượt số lượng hiện có.';
      if (row.variation && data.variations.find(r => r.id === row.variation)?.product !== row.product) errors.variation = 'Biến thể phải thuộc sản phẩm đã chọn.';
    }
    if (entity === 'tryon-assets') {
      if (data.products.find(r => r.id === row.product)?.kind !== row.kind) errors.kind = 'Nhóm phải khớp sản phẩm.';
      if (row.kind === 'Trang phục' && row.assetType === '3D Anchor') errors.assetType = 'Trang phục cần Garment Mask hoặc ảnh tách nền.';
      if (row.kind === 'Trang sức' && row.assetType === 'Garment Mask') errors.assetType = 'Trang sức cần ảnh tách nền hoặc 3D Anchor.';
    }
    if (entity === 'fields') {
      if (row.inputType === 'select' && !String(row.options || '').split(',').some(v => v.trim())) errors.options = 'Nhập ít nhất một lựa chọn.';
      if (['upload', 'camera'].includes(row.conditionKey) && !['true', 'false'].includes(row.conditionValue)) errors.conditionValue = 'Nhập true hoặc false cho điều kiện công tắc.';
      if (row.conditionKey === 'kind' && !['Trang phục', 'Trang sức'].includes(row.conditionValue)) errors.conditionValue = 'Nhập Trang phục hoặc Trang sức.';
    }
    if (entity === 'products' && row.category && data.categories.find(r => r.id === row.category)?.kind !== row.kind) errors.category = 'Danh mục phải cùng nhóm sản phẩm.';
    if (entity === 'orders') {
      const old = data.orders.find(r => r.id === row.id);
      const transitions = {
        'Chờ xác nhận': ['Chờ xác nhận', 'Đang xử lý', 'Đã hủy'],
        'Đang xử lý': ['Đang xử lý', 'Đang giao', 'Đã hủy'],
        'Đang giao': ['Đang giao', 'Hoàn thành'],
        'Hoàn thành': ['Hoàn thành'],
        'Đã hủy': ['Đã hủy']
      };
      if (old && !transitions[old.status].includes(row.status)) errors.status = 'Không thể chuyển từ ' + old.status + ' sang ' + row.status + '.';
    }
    return errors;
  }

  function reconcileStock(data) {
    for (const v of data.variations) {
      const inv = data.inventory.filter(i => i.variation === v.id);
      if (inv.length) v.stock = inv.reduce((n, i) => n + Number(i.quantity), 0);
    }
    for (const p of data.products) {
      const variants = data.variations.filter(v => v.product === p.id);
      const inv = data.inventory.filter(i => i.product === p.id);
      if (variants.length) p.stock = variants.reduce((n, v) => n + Number(v.stock), 0);
      else if (inv.length) p.stock = inv.reduce((n, i) => n + Number(i.quantity), 0);
    }
  }

  A.service = {
    key: KEY,
    async snapshot() {
      await pause();
      fail();
      return read();
    },
    async save(entity, row) {
      await pause();
      fail();
      const data = read();
      if (!A.schemas[entity]) throw new Error('Loại dữ liệu không hợp lệ.');
      const errors = validate(entity, row, data);
      if (Object.keys(errors).length) {
        const e = new Error('Vui lòng kiểm tra các trường được đánh dấu.');
        e.fields = errors;
        throw e;
      }
      const index = data[entity].findIndex(r => r.id === row.id);
      if (index < 0 && A.schemas[entity].noCreate) throw new Error('Không thể tạo mới trong màn hình này.');
      const existing = index >= 0 ? data[entity][index] : {};
      const saved = {
        ...existing,
        ...row,
        id: index < 0 ? entity + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) : row.id
      };
      if (index < 0) data[entity].unshift(saved);
      else data[entity][index] = saved;
      reconcileStock(data);
      write(data);
      return clone(data[entity].find(r => r.id === saved.id));
    },
    async remove(entity, ids) {
      await pause();
      fail();
      const data = read();
      if (A.schemas[entity].noDelete) throw new Error('Không được xóa dữ liệu nghiệp vụ này.');
      for (const [key, schema] of Object.entries(A.schemas)) {
        for (const f of schema.fields) {
          if (f.source === entity && data[key].some(r => ids.includes(r[f.key]) && !(key === entity && ids.includes(r.id)))) {
            throw new Error('Dữ liệu đang được tham chiếu bởi ' + schema.title + '. Hãy gỡ liên kết trước.');
          }
        }
      }
      data[entity] = data[entity].filter(r => !ids.includes(r.id));
      reconcileStock(data);
      write(data);
    },
    async saveConfig(config) {
      await pause();
      fail();
      for (const k of ['clothing', 'jewelry']) {
        const v = config[k];
        if (v.enabled && !v.upload && !v.camera) throw new Error('Nhóm đang bật cần ít nhất một phương thức thử ảo.');
        if (!Number.isFinite(v.maxSize) || v.maxSize < 1 || v.maxSize > 20) throw new Error('Dung lượng ảnh phải từ 1 đến 20 MB.');
      }
      const data = read();
      data.config = clone(config);
      write(data);
    },
    async mutate(updater) {
      await pause();
      fail();
      const data = read();
      const result = await updater(data);
      reconcileStock(data);
      write(data);
      A.currentData = clone(data);
      return result !== undefined ? result : clone(data);
    },
    async reset() {
      await pause();
      write(clone(A.seed));
    },
    label,
    validate
  };

  /* Dịch vụ Media dùng chung cho Thư viện Media và Rich Text Editor */
  const MEDIA_ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
  const MEDIA_ALLOWED_EXT = /\.(png|jpe?g|webp)$/i;
  const MEDIA_MAX_SIZE = 5 * 1024 * 1024;

  function validateMediaFile(file) {
    if (!file) return { ok: false, error: 'Không tìm thấy tệp hình ảnh hợp lệ.' };
    const typeOk = MEDIA_ALLOWED_TYPES.includes(file.type) || (!file.type && MEDIA_ALLOWED_EXT.test(file.name || ''));
    if (!typeOk) {
      return { ok: false, error: `Tệp "${file.name || 'không rõ'}" không đúng định dạng. Chỉ hỗ trợ ảnh PNG, JPG hoặc WebP.` };
    }
    if (file.size > MEDIA_MAX_SIZE) {
      return { ok: false, error: `Tệp "${file.name}" vượt quá giới hạn 5 MB.` };
    }
    return { ok: true };
  }

  function readImageAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error(`Không thể đọc tệp "${file.name}".`));
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        if (!dataUrl.startsWith('data:image/')) {
          reject(new Error(`Tệp "${file.name}" không phải dữ liệu hình ảnh hợp lệ.`));
          return;
        }
        const img = new Image();
        img.onload = () => {
          resolve({
            dataUrl,
            width: img.naturalWidth || 0,
            height: img.naturalHeight || 0
          });
        };
        img.onerror = () => reject(new Error(`Không thể giải mã hình ảnh "${file.name}". Vui lòng chọn tệp ảnh hợp lệ.`));
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  A.mediaService = {
    ALLOWED_TYPES: MEDIA_ALLOWED_TYPES,
    MAX_SIZE: MEDIA_MAX_SIZE,
    validateFile: validateMediaFile,
    async uploadFile(file, options = {}) {
      const check = validateMediaFile(file);
      if (!check.ok) throw new Error(check.error);
      const { dataUrl, width, height } = await readImageAsDataUrl(file);
      const sizeLabel = file.size >= 1024 * 1024
        ? (file.size / (1024 * 1024)).toFixed(2) + ' MB'
        : Math.max(1, Math.round(file.size / 1024)) + ' KB';
      const item = {
        id: 'media-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        name: file.name || 'image.png',
        alt: (options.alt || (file.name || 'Hình ảnh bài viết').replace(/\.[^.]+$/, '')).trim(),
        category: options.category || 'Tải lên mới',
        size: sizeLabel,
        dimensions: width && height ? `${width} × ${height} px` : 'Tải cục bộ',
        uploadedAt: new Date().toISOString().slice(0, 10),
        data: dataUrl
      };
      await A.service.mutate(d => {
        d.media = Array.isArray(d.media) ? d.media : [];
        d.media.unshift(item);
      });
      return item;
    },
    async uploadFiles(fileList, options = {}) {
      const files = Array.from(fileList || []);
      const uploaded = [];
      const errors = [];
      for (const file of files) {
        try {
          const item = await this.uploadFile(file, options);
          uploaded.push(item);
        } catch (err) {
          errors.push(err?.message || `Tải ảnh "${file?.name || ''}" thất bại.`);
        }
      }
      return { uploaded, errors };
    },
    async list() {
      const data = await A.service.snapshot();
      return Array.isArray(data.media) ? data.media : [];
    }
  };

  /* Dịch vụ địa chỉ hành chính Việt Nam 2025 (34 tỉnh/thành phố) dùng chung với Website */
  let vnAddressPromise = null;
  A.addressService = {
    async load() {
      if (!vnAddressPromise) {
        const url = location.pathname.includes('/pages/09-admin/')
          ? '../../data/vn-admin-units-2025.json'
          : '../data/vn-admin-units-2025.json';
        vnAddressPromise = fetch(url).then(res => {
          if (!res.ok) throw new Error('Không thể tải dữ liệu địa chỉ hành chính Việt Nam.');
          return res.json();
        });
      }
      return vnAddressPromise;
    }
  };

  addEventListener('storage', e => {
    if (e.key === KEY) {
      memory = undefined;
      dispatchEvent(new CustomEvent('admin-data-changed'));
    }
  });
})(window.HunaAdmin);
