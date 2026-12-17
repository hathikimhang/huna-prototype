/* HUNA Admin — Khởi tạo ứng dụng và Bộ điều khiển sự kiện toàn cục */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $ } = A.dom;
  const U = A.ui;
  let epoch = 0;

  function getRouteTitle(route) {
    return A.schemas[route]?.title ||
      A.navigation.find(n => n[0] === route)?.[1] ||
      (route === 'login' ? 'Đăng nhập' : route === 'forgot-password' ? 'Quên mật khẩu' : 'Không tìm thấy');
  }

  async function render() {
    const token = ++epoch;
    const existingMain = $('#admin-main');
    if (existingMain) existingMain.setAttribute('aria-busy', 'true');
    A.shell.closeSidebar();
    A.shell.closeHeaderMenus();
    U.closeDrawer();
    if (A.previewUrl) {
      URL.revokeObjectURL(A.previewUrl);
      A.previewUrl = undefined;
    }

    const { route, parts, query } = A.router.parseHash();
    A.route = route;
    A.routeParts = parts;
    A.routeQuery = query;
    A.entity = route;

    const routeTitle = getRouteTitle(route);
    document.title = routeTitle + ' — HUNA Admin';

    const app = $('#admin-app');
    const authed = await A.authService.checkSession();
    if (token !== epoch) return;

    // Các màn hình xác thực công khai (không cần đăng nhập)
    if (route === 'login') {
      await A.pages.auth.renderLogin(app);
      return;
    }
    if (route === 'forgot-password') {
      await A.pages.auth.renderForgot(app);
      return;
    }
    if (!authed) {
      A.router.navigate('login');
      return;
    }

    const main = await A.shell.mountShell(app, route, parts, routeTitle);
    if (token !== epoch) return;
    main.dataset.route = route;
    main.innerHTML = U.state('loading', 'Đang tải dữ liệu…');

    try {
      const data = await A.service.snapshot();
      if (token !== epoch) return;
      const sessionUser = A.authService.getUser?.();
      if (sessionUser) {
        data.adminProfile = {
          ...(data.adminProfile || {}),
          email: sessionUser.email || data.adminProfile?.email,
          role: sessionUser.role || data.adminProfile?.role,
          name: data.adminProfile?.name || sessionUser.name
        };
      }
      A.currentData = data;
      A.shell.syncProfileHeader(data.adminProfile);
      A.shell.syncShellBadges?.(data);

      const handler = A.router.getHandler(route);
      if (handler) {
        await handler({ main, data, route, parts, query });
      } else if (A.schemas[route]) {
        await A.pages.crud.render({ main, data, entity: route, parts, query });
      } else {
        main.innerHTML = U.title('Không tìm thấy trang', 'Đường dẫn Admin không tồn tại.', U.link('Về Dashboard', 'dashboard', 'primary'));
      }

      if (token !== epoch) return;
      main.setAttribute('aria-busy', 'false');
      const h1 = main.querySelector('h1');
      if (h1) {
        h1.setAttribute('tabindex', '-1');
        h1.focus({ preventScroll: true });
      }
      window.scrollTo(0, 0);
    } catch (err) {
      if (token === epoch) {
        main.setAttribute('aria-busy', 'false');
        main.innerHTML = U.state('error', err.message || 'Không tải được dữ liệu.');
      }
    }
  }

  // Gửi từ khóa tìm kiếm nhanh trên Header sang danh sách sản phẩm
  document.addEventListener('submit', e => {
    if (e.target.id === 'admin-global-search') {
      e.preventDefault();
      A.shell.closeHeaderMenus();
      const q = String(new FormData(e.target).get('q') || '').trim();
      A.pages.crud?.setSearch('products', q);
      if (A.route === 'products') {
        render();
      } else {
        A.router.navigate('products');
      }
    }
  });

  // Bộ xử lý sự kiện click toàn cục cho khung giao diện, hộp thoại và Drawer
  document.addEventListener('click', async e => {
    if (e.target.id === 'admin-backdrop') {
      A.shell.closeSidebar();
      A.shell.closeHeaderMenus();
      return;
    }
    if (e.target.closest('[data-drawer-close]')) {
      U.closeDrawer();
      return;
    }
    if (e.target.closest('#admin-dialog a')) {
      U.closeDialog();
    }

    if (!e.target.closest('.admin-header-search')) {
      A.shell.closeHeaderSearch();
    }
    if (!e.target.closest('.admin-profile') || e.target.closest('#admin-profile-menu a')) {
      A.shell.closeProfileMenu();
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) {
      return;
    }

    const action = actionEl.dataset.action;
    switch (action) {
      case 'sidebar': {
        A.shell.closeHeaderMenus();
        const sidebar = $('#admin-sidebar');
        if (!sidebar) break;
        if (window.innerWidth < 1024) {
          sidebar.classList.toggle('open');
          const opened = sidebar.classList.contains('open');
          sidebar.inert = !opened;
          sidebar.setAttribute('aria-hidden', String(!opened));
          $('#admin-backdrop').hidden = !opened;
          actionEl.setAttribute('aria-expanded', String(opened));
          if (opened) sidebar.querySelector('a')?.focus();
        } else {
          sidebar.classList.toggle('collapsed');
          actionEl.setAttribute('aria-expanded', String(!sidebar.classList.contains('collapsed')));
        }
        break;
      }
      case 'sidebar-close':
        A.shell.closeSidebar();
        break;
      case 'profile': {
        A.shell.toggleProfileMenu();
        break;
      }
      case 'logout':
      case 'logout-confirm': {
        const profileButton = $('[data-action="profile"]');
        A.shell.closeHeaderMenus();
        profileButton?.focus();
        U.showDialog(
          'Xác nhận đăng xuất',
          '<p>Bạn có chắc chắn muốn đăng xuất khỏi hệ thống HUNA Admin không?</p>',
          async () => {
            await A.authService.logout();
            A.router.navigate('login');
          },
          'Đăng xuất',
          'primary',
          { icon: 'logout', cancelLabel: 'Hủy', dismissible: true }
        );
        break;
      }
      case 'notifications': {
        A.shell.closeHeaderMenus();
        const data = A.currentData;
        if (!data) {
          U.toast('Dữ liệu chưa sẵn sàng. Vui lòng thử tải lại.', true);
          break;
        }
        const pendingOrders = data.orders.filter(r => r.status === 'Chờ xác nhận').length;
        const pendingAssets = data['tryon-assets'].filter(r => r.status === 'Chờ kiểm tra').length;
        const pendingContacts = (data.contacts || []).filter(c => c.status === 'Chờ xử lý').length;
        U.showDialog(
          'Thông báo Admin',
          `<p>Hiện có <strong>${pendingOrders}</strong> đơn hàng chờ xác nhận, <strong>${pendingAssets}</strong> tài nguyên Try-On chờ kiểm tra và <strong>${pendingContacts}</strong> yêu cầu liên hệ mới.</p><div class="flex flex-wrap gap-2">${U.link('Xem đơn hàng', 'orders', 'small')}${U.link('Xem tài nguyên', 'tryon-assets', 'small')}${U.link('Xem liên hệ', 'contacts', 'small')}</div>`
        );
        break;
      }
      case 'reset':
        A.shell.closeHeaderMenus();
        $('[data-action="profile"]')?.focus();
        U.showDialog(
          'Khôi phục dữ liệu Admin',
          '<p>Thay toàn bộ dữ liệu Admin demo bằng dữ liệu ban đầu. Dữ liệu Website khách hàng được giữ nguyên.</p>',
          async () => {
            await A.service.reset();
            await render();
            U.toast('Đã khôi phục dữ liệu Admin mẫu.');
          },
          'Khôi phục'
        );
        break;
      case 'retry':
        if ($('#demo-state') && A.pages.crud?.redrawCurrent) {
          A.pages.crud.redrawCurrent();
        } else {
          render();
        }
        break;
    }
  });

  // Hỗ trợ bàn phím (Escape, phím mũi tên chuyển tab và giữ focus trong Sidebar di động)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const sidebar = $('#admin-sidebar');
      const wasOpen = sidebar?.classList.contains('open');
      A.shell.closeSidebar();
      if (wasOpen) $('[data-action="sidebar"]')?.focus();
      const profileWasOpen = !$('#admin-profile-menu')?.hidden;
      A.shell.closeHeaderMenus();
      if (profileWasOpen) $('[data-action="profile"]')?.focus();
      U.closeDrawer();
    }
    if (['ArrowLeft', 'ArrowRight'].includes(e.key) && e.target.matches('[role="tab"]')) {
      e.preventDefault();
      const main = $('#admin-main');
      if (!main) return;
      const tabs = [...main.querySelectorAll('[role="tab"]')];
      const idx = tabs.indexOf(e.target);
      if (idx < 0) return;
      const next = (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].click();
      main.querySelectorAll('[role="tab"]')[next]?.focus();
    }
    if (e.key === 'Tab' && $('#admin-sidebar')?.classList.contains('open')) {
      const focusable = [...$('#admin-sidebar').querySelectorAll('a,button,summary')].filter(el => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  let wasDesktop = window.innerWidth >= 1024;
  window.addEventListener('resize', () => {
    const isDesktop = window.innerWidth >= 1024;
    if (isDesktop !== wasDesktop) {
      A.shell.closeSidebar();
      wasDesktop = isDesktop;
    }
  });

  window.addEventListener('hashchange', () => {
    A.shell.closeHeaderMenus();
    U.closeDialog();
    render().catch(err => U.toast(err.message, true));
  });
  window.addEventListener('popstate', () => {
    A.shell.closeHeaderMenus();
    U.closeDialog();
  });
  window.addEventListener('admin-data-changed', () => render());

  A.pages = A.pages || {};
  A.render = render;

  document.addEventListener('DOMContentLoaded', () => {
    render().catch(err => U.toast(err.message, true));
  });
})(window.HunaAdmin);
