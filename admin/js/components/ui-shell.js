/* HUNA Admin — Khởi tạo khung layout, trạng thái điều hướng và Drawer responsive */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, $$ } = A.dom;
  let shellFragmentsPromise = null;

  async function loadShellFragments() {
    if (!shellFragmentsPromise) {
      shellFragmentsPromise = Promise.all([
        A.templates.component('sidebar.html'),
        A.templates.component('header.html'),
        A.templates.component('footer.html'),
        A.templates.component('drawer.html')
      ]).then(([sidebar, header, footer, drawer]) => ({ sidebar, header, footer, drawer }));
    }
    return shellFragmentsPromise;
  }

  function closeSidebar() {
    const side = $('#admin-sidebar');
    if (!side) return;
    side.classList.remove('open');
    const isMobile = window.innerWidth < 1024;
    side.inert = isMobile;
    side.setAttribute('aria-hidden', String(isMobile));
    const backdrop = $('#admin-backdrop');
    if (backdrop) backdrop.hidden = true;
    const toggleBtn = $('[data-action="sidebar"]');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
  }

  function setProfileMenuOpen(open) {
    const isOpen = Boolean(open);
    const menu = $('#admin-profile-menu');
    const trigger = $('[data-action="profile"]');
    if (menu) menu.hidden = !isOpen;
    if (trigger) {
      trigger.setAttribute('aria-expanded', String(isOpen));
      const chevron = trigger.querySelector('.material-symbols-outlined');
      if (chevron) chevron.textContent = isOpen ? 'expand_less' : 'expand_more';
    }
  }

  function closeProfileMenu() {
    setProfileMenuOpen(false);
  }

  function closeHeaderSearch() {
    const searchDetails = $('.admin-header-search');
    if (searchDetails && searchDetails.open) searchDetails.open = false;
  }

  function toggleProfileMenu() {
    const menu = $('#admin-profile-menu');
    if (!menu) return false;
    const nextOpen = menu.hidden;
    if (nextOpen) closeHeaderSearch();
    setProfileMenuOpen(nextOpen);
    return nextOpen;
  }

  function closeHeaderMenus() {
    closeProfileMenu();
    closeHeaderSearch();
  }

  function syncActiveNav(routeKey, parts) {
    const sidebar = $('#admin-sidebar');
    if (!sidebar) return;
    const links = $$('a[data-nav]', sidebar);
    let navKey = routeKey;
    if (routeKey === 'products' && parts[1] === 'new-apparel') navKey = 'products-new-apparel';
    else if (routeKey === 'products' && parts[1] === 'new-jewelry') navKey = 'products-new-jewelry';
    else if (routeKey === 'appearance-menu-create' || routeKey === 'appearance-locations') navKey = 'appearance-menus';
    else if (routeKey === 'tryon') navKey = 'tryon-config';

    sidebar.querySelectorAll('details.admin-nav-group').forEach(group => {
      group.open = routeKey === 'dashboard' ? group.dataset.navGroup === 'products' : !!group.querySelector(`a[data-nav="${navKey}"]`);
    });
    links.forEach(a => {
      const isCurrent = a.dataset.nav === navKey;
      if (isCurrent) {
        a.setAttribute('aria-current', 'page');
        const group = a.closest('details.admin-nav-group');
        if (group) group.open = true;
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  function syncProfileHeader(profile) {
    if (!profile) return;
    const shortName = profile.name?.split(/\s+/).slice(-2).join(' ') || 'Admin';
    const av = $('#admin-header-avatar');
    const nm = $('#admin-header-name');
    const dnm = $('#admin-dropdown-name');
    const drl = $('#admin-dropdown-role');
    if (av) av.textContent = A.format.initials(profile.name);
    if (nm) nm.textContent = shortName;
    if (dnm) dnm.textContent = profile.name;
    if (drl) drl.textContent = profile.role || 'Quản trị viên';
  }

  const BREADCRUMB_PARENTS = {
    products: ['Sản phẩm', 'products'],
    categories: ['Sản phẩm', 'products'],
    attributes: ['Sản phẩm', 'products'],
    variations: ['Sản phẩm', 'products'],
    inventory: ['Sản phẩm', 'products'],
    collections: ['Sản phẩm', 'products'],
    orders: ['Đơn hàng', 'orders'],
    customers: ['Khách hàng', 'customers'],
    'customer-tiers': ['Khách hàng', 'customers'],
    'tryon-assets': ['Sản phẩm', 'products'],
    analytics: ['Báo cáo & Thống kê', 'reports'],
    'personalization-behavior': ['Cá nhân hóa', 'personalization-behavior'],
    'personalization-settings': ['Cá nhân hóa', 'personalization-behavior'],
    'personalization-test': ['Cá nhân hóa', 'personalization-behavior'],
    posts: ['Nội dung & Hệ thống', 'posts'],
    pages: ['Nội dung & Hệ thống', 'pages'],
    'media-library': ['Nội dung & Hệ thống', 'media-library'],
    'appearance-menus': ['Giao diện', 'appearance-menus'],
    'appearance-menu-create': ['Giao diện', 'appearance-menus'],
    'appearance-locations': ['Giao diện', 'appearance-menus'],
    'site-identity': ['Giao diện', 'appearance-menus'],
    'admin-branding': ['Giao diện', 'appearance-menus'],
    contacts: ['Nội dung & Hệ thống', 'contacts'],
    reports: ['Báo cáo & Thống kê', 'reports'],
    users: ['Nội dung & Hệ thống', 'users'],
    settings: ['Nội dung & Hệ thống', 'settings']
  };

  function resolveBreadcrumb(routeKey, parts, fallbackText) {
    let parent = BREADCRUMB_PARENTS[routeKey] || null;
    let current = fallbackText || 'Tổng quan';
    if (routeKey === 'dashboard') current = 'Dashboard';
    else if (routeKey === 'products') {
      if (parts[1] === 'new' || parts[1] === 'new-apparel' || parts[1] === 'new-jewelry') current = 'Thêm sản phẩm';
      else if (parts[2] === 'edit' || parts[2] === 'edit-apparel' || parts[2] === 'edit-jewelry') current = 'Chỉnh sửa sản phẩm';
      else if (parts[1]) current = 'Chi tiết sản phẩm';
      else current = 'Tất cả sản phẩm';
    } else if (routeKey === 'orders') {
      current = parts[1] ? 'Chi tiết đơn hàng' : 'Tất cả đơn hàng';
    } else if (routeKey === 'customers') {
      current = parts[1] ? 'Hồ sơ khách hàng' : 'Danh sách khách hàng';
    } else if (routeKey === 'customer-tiers') {
      current = 'Cấu hình hạng khách hàng';
    } else if (routeKey === 'promotions') {
      if (parts[1]) {
        parent = ['Khuyến mãi', 'promotions'];
        current = parts[1] === 'new' ? 'Thêm voucher' : parts[2] === 'edit' ? 'Chỉnh sửa voucher' : 'Chi tiết voucher';
      } else {
        current = 'Khuyến mãi';
      }
    } else if (routeKey === 'reports') {
      current = 'Báo cáo bán hàng';
    } else if (routeKey === 'analytics') {
      current = 'Báo cáo thử đồ ảo';
    } else if (routeKey === 'tryon' || routeKey === 'tryon-config') {
      current = 'Cấu hình thử đồ ảo';
    } else if (routeKey === 'profile') {
      current = 'Thông tin tài khoản quản trị';
    } else if (routeKey === 'users' && parts[1]) {
      parent = ['Người dùng & Quyền', 'users'];
      current = 'Chi tiết người dùng';
    }
    return { parent, current };
  }

  function syncShellBadges(data) {
    if (!data) return;
    const pendingOrders = (data.orders || []).filter(r => r.status === 'Chờ xác nhận').length;
    const pendingAssets = (data['tryon-assets'] || []).filter(r => r.status === 'Chờ kiểm tra').length;
    const pendingContacts = (data.contacts || []).filter(c => c.status === 'Chờ xử lý').length;
    const totalNotifs = pendingOrders + pendingAssets + pendingContacts;

    const notifEl = $('#admin-notif-count');
    if (notifEl) {
      notifEl.textContent = String(totalNotifs);
      notifEl.hidden = totalNotifs <= 0;
    }
    const orderBadge = $('#admin-sidebar-orders-badge');
    if (orderBadge) {
      orderBadge.textContent = String(pendingOrders);
      orderBadge.hidden = pendingOrders <= 0;
    }
  }

  async function mountShell(appEl, routeKey, parts, breadcrumbText) {
    const frags = await loadShellFragments();
    if (!$('.admin-shell', appEl)) {
      appEl.innerHTML = `<div class="admin-shell"><button type="button" id="admin-backdrop" class="admin-backdrop" aria-label="Đóng menu" hidden></button>${frags.sidebar}<div class="admin-column">${frags.header}<main id="admin-main" class="admin-main" aria-busy="true"></main>${frags.footer}</div></div>${frags.drawer}`;
    }
    const side = $('#admin-sidebar');
    if (side && window.innerWidth < 1024) {
      side.inert = true;
      side.setAttribute('aria-hidden', 'true');
    }
    const { parent, current } = resolveBreadcrumb(routeKey, parts || [], breadcrumbText);
    const parentWrap = $('#admin-breadcrumb-parent-wrap');
    const parentLink = $('#admin-breadcrumb-parent');
    if (parentWrap && parentLink) {
      if (parent) {
        parentLink.textContent = parent[0];
        parentLink.setAttribute('href', '#/' + parent[1]);
        parentWrap.hidden = false;
      } else {
        parentWrap.hidden = true;
      }
    }
    const bc = $('#admin-breadcrumb');
    if (bc) bc.textContent = current;
    syncActiveNav(routeKey, parts);
    const main = $('#admin-main');
    if (main) {
      main.setAttribute('aria-busy', 'true');
    }
    return main;
  }

  A.shell = {
    mountShell,
    closeSidebar,
    setProfileMenuOpen,
    closeProfileMenu,
    closeHeaderSearch,
    toggleProfileMenu,
    closeHeaderMenus,
    syncActiveNav,
    syncProfileHeader,
    syncShellBadges
  };
})(window.HunaAdmin);
