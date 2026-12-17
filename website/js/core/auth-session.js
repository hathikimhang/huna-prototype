/* Phiên đăng nhập giả lập dùng cho Prototype. Không bao giờ lưu mật khẩu. */
(() => {
  const KEY = 'huna_auth_session_v1';
  const LEGACY_KEY = 'mira_logged_in';
  const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
  const read = () => {
    try {
      const session = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!session?.userId || !session.expiresAt || session.expiresAt <= Date.now()) {
        if (session) localStorage.removeItem(KEY);
        return null;
      }
      return session;
    } catch { return null; }
  };
  let current = read();
  function persist(session) {
    current = session;
    if (session) localStorage.setItem(KEY, JSON.stringify(session));
    else localStorage.removeItem(KEY);
    window.dispatchEvent(new CustomEvent('huna:auth', { detail: current }));
  }
  // Dịch vụ địa chỉ hành chính Việt Nam 2 cấp (34 tỉnh/thành phố sau sáp nhập 2025) dùng chung cho Website
  let addressDataset = null;
  let addressDatasetPromise = null;
  const provinceByCode = new Map();
  const wardByCode = new Map();

  // Chỉ ánh xạ 4 mã ngắn cũ không mơ hồ của các thành phố trực thuộc trung ương; không tự đoán địa chỉ sáp nhập cũ
  const LEGACY_PROVINCE_MAP = { hcm: '79', hn: '01', dn: '48', ct: '92' };

  function normalizeVi(str) {
    return String(str || '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function resolveDataUrl() {
    if (location.pathname.includes('/pages/')) return '../../data/vn-admin-units-2025.json';
    return './data/vn-admin-units-2025.json';
  }

  function indexDataset(data) {
    addressDataset = data;
    provinceByCode.clear();
    wardByCode.clear();
    (data.provinces || []).forEach((p) => {
      const pCode = String(p.code);
      provinceByCode.set(pCode, p);
      (p.wards || []).forEach((w) => {
        wardByCode.set(String(w.code), w);
      });
    });
    return addressDataset;
  }

  function loadData() {
    if (addressDataset) return Promise.resolve(addressDataset);
    if (!addressDatasetPromise) {
      addressDatasetPromise = fetch(resolveDataUrl())
        .then((res) => {
          if (!res.ok) throw new Error('Không thể tải dữ liệu địa chỉ hành chính Việt Nam.');
          return res.json();
        })
        .then(indexDataset);
    }
    return addressDatasetPromise;
  }

  function getProvinces() {
    return addressDataset?.provinces || [];
  }

  function getProvinceByCode(code) {
    const raw = String(code || '').trim();
    if (!raw) return null;
    if (provinceByCode.has(raw)) return provinceByCode.get(raw);
    if (/^\d{1,2}$/.test(raw)) {
      const padded = raw.padStart(2, '0');
      if (provinceByCode.has(padded)) return provinceByCode.get(padded);
    }
    return null;
  }

  function resolveProvinceCode(rawValue) {
    const raw = String(rawValue || '').trim();
    if (!raw) return '';
    const byCode = getProvinceByCode(raw);
    if (byCode) return byCode.code;
    const lower = raw.toLowerCase();
    if (LEGACY_PROVINCE_MAP[lower] && provinceByCode.has(LEGACY_PROVINCE_MAP[lower])) {
      return LEGACY_PROVINCE_MAP[lower];
    }
    const norm = normalizeVi(raw).replace(/^(tp\.?\s*|thanh pho\s+|tinh\s+)/, '');
    const matched = getProvinces().find((p) => {
      const pFull = normalizeVi(p.name);
      const pCore = pFull.replace(/^(thanh pho\s+|tinh\s+)/, '');
      return pFull === normalizeVi(raw) || pCore === norm;
    });
    return matched ? matched.code : '';
  }

  function getWards(provinceCode) {
    const p = getProvinceByCode(resolveProvinceCode(provinceCode));
    return p?.wards || [];
  }

  function resolveWardCode(provinceCode, rawWard) {
    const pCode = resolveProvinceCode(provinceCode);
    const raw = String(rawWard || '').trim();
    if (!pCode || !raw) return '';
    const wards = getWards(pCode);
    const exactCode = wards.find((w) => w.code === raw || (/^\d+$/.test(raw) && w.code === raw.padStart(5, '0')));
    if (exactCode) return exactCode.code;
    const norm = normalizeVi(raw);
    const byName = wards.find((w) => normalizeVi(w.name) === norm);
    return byName ? byName.code : '';
  }

  function isValidWard(provinceCode, wardCodeOrName) {
    return Boolean(resolveWardCode(provinceCode, wardCodeOrName));
  }

  function getWardByCode(code) {
    const raw = String(code || '').trim();
    if (!raw) return null;
    if (wardByCode.has(raw)) return wardByCode.get(raw);
    if (/^\d+$/.test(raw)) {
      const padded = raw.padStart(5, '0');
      if (wardByCode.has(padded)) return wardByCode.get(padded);
    }
    return null;
  }

  function syncComboDisplay(selectEl) {
    if (selectEl && typeof selectEl._hunaComboSync === 'function') {
      selectEl._hunaComboSync();
    }
  }

  function populateProvinces(provinceSelect, selectedCode = '') {
    if (!provinceSelect) return;
    const code = resolveProvinceCode(selectedCode);
    provinceSelect.innerHTML = '<option value="">Chọn Tỉnh/Thành phố</option>';
    const frag = document.createDocumentFragment();
    getProvinces().forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.code;
      opt.textContent = p.name;
      frag.appendChild(opt);
    });
    provinceSelect.appendChild(frag);
    provinceSelect.value = code && provinceByCode.has(code) ? code : '';
    syncComboDisplay(provinceSelect);
  }

  function populateWards(wardSelect, provinceCode, selectedWard = '') {
    if (!wardSelect) return;
    const pCode = resolveProvinceCode(provinceCode);
    const wards = getWards(pCode);
    const wCode = resolveWardCode(pCode, selectedWard);
    wardSelect.innerHTML = '<option value="">Chọn Phường/Xã</option>';
    const frag = document.createDocumentFragment();
    wards.forEach((w) => {
      const opt = document.createElement('option');
      opt.value = w.code;
      opt.textContent = w.name;
      frag.appendChild(opt);
    });
    wardSelect.appendChild(frag);
    wardSelect.disabled = wards.length === 0;
    wardSelect.value = wCode || '';
    syncComboDisplay(wardSelect);
  }

  /* Nâng cấp thẻ select thành Dropdown tìm kiếm tiếng Việt có dấu / không dấu, hỗ trợ bàn phím và cuộn mượt */
  function enhanceSearchableSelect(selectEl, options = {}) {
    if (!selectEl || selectEl.dataset.hunaComboReady === '1') return null;
    selectEl.dataset.hunaComboReady = '1';

    const placeholder = options.placeholder || 'Chọn đơn vị hành chính';
    const searchPlaceholder = options.searchPlaceholder || 'Tìm kiếm có dấu hoặc không dấu…';
    const emptyText = options.emptyText || 'Không tìm thấy kết quả phù hợp.';

    const wrap = document.createElement('div');
    wrap.className = 'huna-addr-combo';
    selectEl.parentNode.insertBefore(wrap, selectEl);
    wrap.appendChild(selectEl);
    selectEl.classList.add('huna-addr-native-select');
    selectEl.tabIndex = -1;
    selectEl.setAttribute('aria-hidden', 'true');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'huna-addr-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = `<span class="huna-addr-trigger-text"></span><span class="material-symbols-outlined huna-addr-chevron" aria-hidden="true">expand_more</span>`;

    const popover = document.createElement('div');
    popover.className = 'huna-addr-popover';
    popover.hidden = true;
    popover.innerHTML = `
      <div class="huna-addr-search-wrap">
        <span class="material-symbols-outlined" aria-hidden="true">search</span>
        <input type="search" class="huna-addr-search" placeholder="${searchPlaceholder}" aria-label="${searchPlaceholder}" autocomplete="off">
      </div>
      <div class="huna-addr-list" role="listbox"></div>
    `;

    wrap.appendChild(trigger);
    wrap.appendChild(popover);

    const triggerText = trigger.querySelector('.huna-addr-trigger-text');
    const searchInput = popover.querySelector('.huna-addr-search');
    const listBox = popover.querySelector('.huna-addr-list');
    let activeIndex = -1;
    let currentOptions = [];

    function syncVisualState() {
      const selectedOpt = selectEl.selectedOptions?.[0];
      const hasVal = Boolean(selectEl.value && selectedOpt);
      triggerText.textContent = hasVal ? selectedOpt.textContent : placeholder;
      trigger.classList.toggle('is-placeholder', !hasVal);
      trigger.disabled = Boolean(selectEl.disabled);
      trigger.classList.toggle('is-error', selectEl.classList.contains('border-light-error'));
      if (trigger.disabled && !popover.hidden) close();
    }

    function renderList(query = '') {
      const qNorm = normalizeVi(query);
      const allOpts = Array.from(selectEl.options).filter((o) => o.value !== '');
      currentOptions = qNorm
        ? allOpts.filter((o) => normalizeVi(o.textContent).includes(qNorm) || o.value.includes(query.trim()))
        : allOpts;

      listBox.innerHTML = '';
      activeIndex = -1;

      if (!currentOptions.length) {
        const empty = document.createElement('div');
        empty.className = 'huna-addr-empty';
        empty.textContent = emptyText;
        listBox.appendChild(empty);
        return;
      }

      const frag = document.createDocumentFragment();
      currentOptions.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'huna-addr-option' + (opt.value === selectEl.value ? ' is-selected' : '');
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(opt.value === selectEl.value));
        btn.dataset.value = opt.value;
        btn.dataset.idx = String(idx);
        btn.textContent = opt.textContent;
        if (opt.value === selectEl.value) activeIndex = idx;
        frag.appendChild(btn);
      });
      listBox.appendChild(frag);
    }

    function highlight(idx) {
      const items = listBox.querySelectorAll('.huna-addr-option');
      if (!items.length) return;
      activeIndex = Math.max(0, Math.min(idx, items.length - 1));
      items.forEach((el, i) => el.classList.toggle('is-active', i === activeIndex));
      items[activeIndex]?.scrollIntoView({ block: 'nearest' });
    }

    function selectValue(val) {
      selectEl.value = val;
      syncVisualState();
      close();
      selectEl.dispatchEvent(new Event('change', { bubbles: true }));
      trigger.focus();
    }

    function positionPopover() {
      const rect = trigger.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const flipUp = spaceBelow < 300 && rect.top > spaceBelow;
      popover.classList.toggle('is-flip-up', flipUp);
    }

    function open() {
      if (trigger.disabled) return;
      // Đóng các dropdown địa chỉ khác đang mở
      document.querySelectorAll('.huna-addr-combo.is-open').forEach((other) => {
        if (other !== wrap) other._hunaComboClose?.();
      });
      wrap.classList.add('is-open');
      popover.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      searchInput.value = '';
      renderList('');
      positionPopover();
      searchInput.focus();
      const selectedEl = listBox.querySelector('.huna-addr-option.is-selected');
      if (selectedEl) selectedEl.scrollIntoView({ block: 'nearest' });
    }

    function close() {
      wrap.classList.remove('is-open');
      popover.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    }

    wrap._hunaComboClose = close;
    selectEl._hunaComboSync = syncVisualState;

    trigger.addEventListener('click', () => {
      if (popover.hidden) open();
      else close();
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });

    searchInput.addEventListener('input', () => {
      renderList(searchInput.value);
      if (currentOptions.length) highlight(0);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        highlight(activeIndex < 0 ? 0 : activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        highlight(activeIndex <= 0 ? 0 : activeIndex - 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (activeIndex >= 0 && currentOptions[activeIndex]) {
          selectValue(currentOptions[activeIndex].value);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close();
        trigger.focus();
      } else if (e.key === 'Tab') {
        close();
      }
    });

    listBox.addEventListener('click', (e) => {
      const btn = e.target.closest('.huna-addr-option');
      if (!btn) return;
      selectValue(btn.dataset.value);
    });

    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target) && !popover.hidden) close();
    });

    selectEl.addEventListener('change', syncVisualState);
    syncVisualState();
    return { sync: syncVisualState, open, close };
  }

  function formatFullAddress({ address = '', wardCode = '', wardName = '', ward = '', provinceCode = '', provinceName = '', province = '' } = {}) {
    const pCode = resolveProvinceCode(provinceCode || province);
    const pObj = getProvinceByCode(pCode);
    const wCode = resolveWardCode(pCode, wardCode || ward);
    const wObj = wCode ? getWardByCode(wCode) : null;
    const finalProvince = pObj?.name || String(provinceName || '').trim();
    const finalWard = wObj?.name || String(wardName || '').trim();
    return [String(address || '').trim(), finalWard, finalProvince].filter(Boolean).join(', ');
  }

  // Đọc thông tin nhận hàng hợp nhất từ hồ sơ tài khoản, ưu tiên mã đơn vị hành chính (giữ số 0 ở đầu)
  function extractShippingFromProfile(storedProfile, session) {
    const base = storedProfile || {};
    const sess = session || {};
    const legacyAddresses = Array.isArray(base.addresses)
      ? base.addresses
      : Array.isArray(sess.addresses)
        ? sess.addresses
        : [];
    const legacyDefault = legacyAddresses.find((a) => a && a.isDefault) || legacyAddresses[0] || null;
    const shipping = base.shippingAddress || null;

    const rawProvince = shipping?.provinceCode ?? base.provinceCode ?? shipping?.province ?? base.province ?? legacyDefault?.provinceCode ?? legacyDefault?.province ?? sess.provinceCode ?? sess.province ?? '';
    const provinceCode = resolveProvinceCode(rawProvince);
    const rawWard = shipping?.wardCode ?? base.wardCode ?? shipping?.ward ?? base.ward ?? legacyDefault?.wardCode ?? legacyDefault?.ward ?? sess.wardCode ?? sess.ward ?? '';
    const wardCode = resolveWardCode(provinceCode, rawWard);
    const address = String(
      shipping?.address ?? base.address ?? legacyDefault?.address ?? legacyDefault?.street ?? sess.address ?? ''
    ).trim();

    const pObj = getProvinceByCode(provinceCode);
    const wObj = getWardByCode(wardCode);

    return {
      name: String(base.name || sess.name || legacyDefault?.name || '').trim(),
      email: String(base.email || sess.email || '').trim(),
      phone: String(base.phone || sess.phone || legacyDefault?.phone || '').trim(),
      provinceCode,
      provinceName: pObj?.name || '',
      wardCode,
      wardName: wObj?.name || '',
      // Giữ khóa tương thích ngược với code cũ
      province: provinceCode,
      ward: wardCode,
      address,
    };
  }

  window.HunaAddress = {
    loadData,
    getMeta: () => addressDataset?.meta || null,
    getProvinces,
    getProvinceByCode,
    getWards,
    getWardByCode,
    resolveProvinceCode,
    resolveWardCode,
    isValidWard,
    normalizeVi,
    populateProvinces,
    populateWards,
    enhanceSearchableSelect,
    syncComboDisplay,
    formatFullAddress,
    extractShippingFromProfile,
  };

  const profileKey = (userId) => `huna_profile_${String(userId).trim().toLowerCase()}`;
  function getProfile(userId) {
    try { return JSON.parse(localStorage.getItem(profileKey(userId)) || 'null'); } catch { return null; }
  }
  function saveProfile(userId, profile) {
    const id = String(userId).trim().toLowerCase();
    const existing = getProfile(id) || {};
    const hasAddressUpdate = ('provinceCode' in profile) || ('wardCode' in profile) || ('province' in profile) || ('ward' in profile) || ('address' in profile) || ('shippingAddress' in profile);

    const rawProvince = hasAddressUpdate
      ? (profile.shippingAddress?.provinceCode ?? profile.provinceCode ?? profile.province ?? '')
      : (existing.shippingAddress?.provinceCode ?? existing.provinceCode ?? existing.province ?? '');
    const nextProvinceCode = addressDataset ? resolveProvinceCode(rawProvince) : String(rawProvince || '').trim();

    const rawWard = hasAddressUpdate
      ? (profile.shippingAddress?.wardCode ?? profile.wardCode ?? profile.ward ?? '')
      : (existing.shippingAddress?.wardCode ?? existing.wardCode ?? existing.ward ?? '');
    const nextWardCode = addressDataset ? resolveWardCode(nextProvinceCode, rawWard) : String(rawWard || '').trim();

    const nextAddress = hasAddressUpdate
      ? String(profile.shippingAddress?.address ?? profile.address ?? '').trim()
      : String(existing.shippingAddress?.address ?? existing.address ?? '').trim();

    const pObj = getProvinceByCode(nextProvinceCode);
    const wObj = getWardByCode(nextWardCode);

    const safe = {
      ...existing,
      userId: id,
      name: String(profile.name ?? existing.name ?? '').trim(),
      email: String(profile.email ?? existing.email ?? id).trim().toLowerCase(),
      phone: String(profile.phone ?? existing.phone ?? '').trim(),
      provinceCode: nextProvinceCode,
      provinceName: pObj?.name || String(profile.provinceName || existing.provinceName || ''),
      wardCode: nextWardCode,
      wardName: wObj?.name || String(profile.wardName || existing.wardName || ''),
      province: nextProvinceCode,
      ward: nextWardCode,
      address: nextAddress,
      shippingAddress: {
        provinceCode: nextProvinceCode,
        provinceName: pObj?.name || String(profile.provinceName || ''),
        wardCode: nextWardCode,
        wardName: wObj?.name || String(profile.wardName || ''),
        address: nextAddress,
      },
    };
    localStorage.setItem(profileKey(id), JSON.stringify(safe));
    if (current?.userId === id) {
      current = {
        ...current,
        name: safe.name,
        email: safe.email,
        phone: safe.phone,
        provinceCode: safe.provinceCode,
        wardCode: safe.wardCode,
        province: safe.provinceCode,
        ward: safe.wardCode,
        address: safe.address,
        expiresAt: Date.now() + SESSION_MS,
      };
      localStorage.setItem(KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent('huna:auth', { detail: current }));
    }
    return safe;
  }
  function login(user = {}) {
    const now = Date.now();
    const userId = String(user.userId || user.email || '').trim().toLowerCase();
    const profile = getProfile(userId) || saveProfile(userId, { name: user.name || '', email: user.email || userId, phone: user.phone || '' });
    const session = {
      userId,
      loggedIn: true,
      loggedInAt: current?.loggedInAt || now,
      expiresAt: now + SESSION_MS,
      name: String(profile.name || user.name || '').trim(),
      email: String(profile.email || user.email || userId).trim().toLowerCase(),
      phone: String(profile.phone || user.phone || '').trim(),
      provinceCode: String(profile.provinceCode || profile.province || '').trim(),
      wardCode: String(profile.wardCode || profile.ward || '').trim(),
      address: String(profile.address || '').trim(),
    };
    persist(session);
    localStorage.removeItem(LEGACY_KEY);
    return session;
  }
  function renew() {
    if (!current) return null;
    if (current.expiresAt <= Date.now()) { logout(); return null; }
    current = { ...current, expiresAt: Date.now() + SESSION_MS };
    localStorage.setItem(KEY, JSON.stringify(current));
    return current;
  }
  function logout() {
    persist(null);
    localStorage.removeItem(LEGACY_KEY);
  }
  function getAvatarInitials(name) {
    const words = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '';
    if (words.length === 1) return Array.from(words[0])[0].toLocaleUpperCase('vi-VN');
    return `${Array.from(words[0])[0]}${Array.from(words[words.length - 1])[0]}`.toLocaleUpperCase('vi-VN');
  }
  window.HunaAuth = { current: () => current, login, logout, renew, isAuthenticated: () => !!current, getProfile, saveProfile, getAvatarInitials };
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return;
    current = read();
    window.dispatchEvent(new CustomEvent('huna:auth', { detail: current }));
  });
  window.addEventListener('focus', renew);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) renew(); });
  ['pointerdown', 'keydown', 'scroll'].forEach((eventName) => {
    let lastRenew = 0;
    window.addEventListener(eventName, () => {
      if (Date.now() - lastRenew < 60 * 60 * 1000) return;
      lastRenew = Date.now(); renew();
    }, { passive: true });
  });
})();
