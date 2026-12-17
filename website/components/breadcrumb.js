/* Shared Breadcrumb component.
 * One route table + dynamic resolvers (product, collection, article) render every storefront breadcrumb.
 * It only re-renders an existing <nav aria-label="Breadcrumb">; it never adds a breadcrumb to a page without one,
 * and it reuses the classes already present on that nav so the visual design is unchanged. */
(() => {
  'use strict';
  const P = '../../pages/';
  const url = (dir, file) => `${P}${dir}/${file}.html`;
  const HOME = { label: 'Trang chủ', href: url('01-home-brand', 'home') };
  const L = {
    clothing: { label: 'Trang phục', href: url('02-product-catalog', 'clothing-list') },
    jewelry: { label: 'Trang sức', href: url('02-product-catalog', 'jewelry-list') },
    collections: { label: 'Bộ sưu tập', href: url('02-product-catalog', 'collection-list') },
    news: { label: 'Tạp chí HUNA', href: url('07-blog-support', 'news-list') },
    cart: { label: 'Giỏ hàng', href: url('04-shopping-checkout', 'shopping-cart') },
    checkout: { label: 'Thanh toán', href: url('04-shopping-checkout', 'checkout') },
    lookup: { label: 'Tra cứu đơn hàng', href: url('04-shopping-checkout', 'order-lookup') },
    login: { label: 'Đăng nhập', href: url('05-authentication', 'login') },
    forgot: { label: 'Quên mật khẩu', href: url('05-authentication', 'forgot-password') },
    account: { label: 'Tài khoản của tôi', href: url('06-my-account', 'account-overview') },
    orders: { label: 'Đơn hàng của tôi', href: url('06-my-account', 'account-orders') }
  };
  // Static pages: every entry except the last is a link; the last string is the current page.
  const STATIC = {
    'about': [HOME, 'Về chúng tôi'],
    'clothing-list': [HOME, 'Trang phục'],
    'clothing-list-filter-applied': [HOME, 'Trang phục'],
    'jewelry-list': [HOME, 'Trang sức'],
    'jewelry-list-filter-applied': [HOME, 'Trang sức'],
    'collection-list': [HOME, 'Bộ sưu tập'],
    'search-results': [HOME, 'Kết quả tìm kiếm'],
    'search-results-empty': [HOME, 'Kết quả tìm kiếm'],
    'search-results-filtered-empty': [HOME, 'Kết quả tìm kiếm'],
    'try-on-clothing': [HOME, 'Phòng thử đồ ảo'],
    'try-on-clothing-mvp': [HOME, 'Phòng thử đồ ảo'],
    'try-on-guide': [HOME, 'Hướng dẫn sử dụng'],
    'try-on-guide-mvp': [HOME, 'Hướng dẫn sử dụng'],
    'shopping-cart': [HOME, 'Giỏ hàng'],
    'shopping-cart-empty': [HOME, 'Giỏ hàng'],
    'checkout': [HOME, L.cart, 'Thanh toán'],
    'order-success': [HOME, L.cart, L.checkout, 'Đặt hàng thành công'],
    'payment-result': [HOME, L.cart, L.checkout, 'Kết quả thanh toán'],
    'wishlist': [HOME, 'Danh sách yêu thích'],
    'wishlist-empty': [HOME, 'Danh sách yêu thích'],
    'order-lookup': [HOME, 'Tra cứu đơn hàng'],
    'guest-order-detail': [HOME, L.lookup, 'Chi tiết đơn hàng'],
    'guest-order-expired': [HOME, L.lookup, 'Chi tiết đơn hàng'],
    'guest-order-invalid': [HOME, L.lookup, 'Chi tiết đơn hàng'],
    'login': [HOME, 'Đăng nhập'],
    'register': [HOME, 'Đăng ký'],
    'forgot-password': [HOME, L.login, 'Quên mật khẩu'],
    'email-otp': [HOME, L.login, L.forgot, 'Xác thực Email'],
    'reset-password': [HOME, L.login, 'Đặt lại mật khẩu'],
    'reset-password-success': [HOME, L.login, 'Đặt lại mật khẩu thành công'],
    'account-overview': [HOME, 'Tài khoản của tôi'],
    'account-profile': [HOME, L.account, 'Thông tin cá nhân'],
    'account-orders': [HOME, L.account, 'Đơn hàng của tôi'],
    'account-order-detail': [HOME, L.account, L.orders, 'Chi tiết đơn hàng'],
    'account-addresses': [HOME, L.account, 'Sổ địa chỉ'],
    'account-password': [HOME, L.account, 'Đổi mật khẩu'],
    'news-list': [HOME, 'Tạp chí HUNA'],
    'contact': [HOME, 'Liên hệ'],
    'shopping-policy': [HOME, 'Chính sách mua hàng'],
    'return-policy': [HOME, 'Chính sách đổi trả'],
    'privacy-policy': [HOME, 'Chính sách bảo mật']
  };
  // Product sub-category label -> value of the catalog filter checkbox (list pages read ?category=).
  const FILTER = {
    'váy lụa': 'Váy/Đầm', 'váy': 'Váy/Đầm', 'đầm': 'Váy/Đầm', 'váy/đầm': 'Váy/Đầm',
    'áo': 'Áo', 'áo len': 'Áo', 'áo sơ mi': 'Áo',
    'áo khoác': 'Áo khoác', 'áo blazer': 'Áo khoác', 'quần': 'Quần',
    'nhẫn': 'Nhẫn', 'vòng tay': 'Vòng tay', 'dây chuyền': 'Dây chuyền', 'khuyên tai': 'Bông tai', 'bông tai': 'Bông tai'
  };
  const FALLBACK = {
    link: 'font-body text-body-sm font-medium text-light-on-primary-container/85 hover:text-light-on-primary-container hover:underline underline-offset-4 transition-colors duration-state-change',
    sep: 'material-symbols-outlined text-body-md text-light-on-primary-container/75',
    cur: 'font-body text-body-sm font-semibold text-light-on-primary-container'
  };
  const q = new URLSearchParams(location.search);
  const slug = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const decode = s => { const t = document.createElement('textarea'); t.innerHTML = String(s ?? ''); return t.value.trim(); };
  const titleCase = s => s.toLocaleLowerCase('vi-VN').replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toLocaleUpperCase('vi-VN'));
  const heading = sel => decode(document.querySelector(sel)?.textContent || '');

  function nav() { return document.querySelector('nav[aria-label="Breadcrumb"]'); }

  function render(items) {
    const el = nav();
    if (!el || !Array.isArray(items) || !items.length) return false;
    const link0 = el.querySelector('a'), cur0 = el.querySelector('[aria-current="page"]'), sep0 = el.querySelector('span.material-symbols-outlined');
    const cls = {
      link: link0?.className || FALLBACK.link,
      cur: cur0?.className || FALLBACK.cur,
      sep: sep0?.className || FALLBACK.sep
    };
    const token = link0?.getAttribute('data-design-text-token') || cur0?.getAttribute('data-design-text-token') || 'body-sm';
    const norm = items.filter(Boolean).map(i => typeof i === 'string' ? { label: i } : i).filter(i => i.label);
    const nodes = [];
    norm.forEach((item, index) => {
      const last = index === norm.length - 1;
      if (index) { const sep = document.createElement('span'); sep.className = cls.sep; sep.setAttribute('aria-hidden', 'true'); sep.textContent = 'chevron_right'; nodes.push(sep); }
      let node;
      if (last) { node = document.createElement('span'); node.className = cls.cur; node.setAttribute('aria-current', 'page'); }
      else if (item.href) { node = document.createElement('a'); node.className = cls.link; node.href = item.href; }
      else { node = document.createElement('span'); node.className = cls.link.replace(/hover:\S+/g, '').trim(); }
      node.setAttribute('data-design-text-token', token);
      node.textContent = item.label;
      nodes.push(node);
    });
    el.replaceChildren(...nodes);
    return true;
  }

  const products = () => {
    const api = window.HunaProto; let state = {};
    try { state = api?.getState?.() || {}; } catch { state = {}; }
    return [...(window.HunaSourceProducts || []), ...Object.values(state.products || {}), ...(api?.catalog || [])];
  };

  function productTrail() {
    const id = q.get('id');
    let group = 'apparel', name, category = '';
    if (id) {
      const p = products().find(x => x.id === id);
      if (!p) return [HOME, 'Không tìm thấy sản phẩm'];
      group = p.group === 'jewelry' ? 'jewelry' : 'apparel';
      name = p.name;
      category = String(p.category || '').split('•')[0].trim();
    } else {
      name = heading('#product-info-panel h1') || heading('h1');
      const span = document.querySelector('#product-info-panel span.uppercase');
      category = span ? titleCase(span.textContent.split('•')[0].trim()) : '';
    }
    const top = group === 'jewelry' ? L.jewelry : L.clothing;
    const trail = [HOME, top];
    const value = FILTER[category.toLocaleLowerCase('vi-VN')];
    if (category && category.toLocaleLowerCase('vi-VN') !== top.label.toLocaleLowerCase('vi-VN')) {
      trail.push(value ? { label: category, href: `${top.href}?category=${encodeURIComponent(value)}` } : { label: category });
    }
    trail.push(name || 'Chi tiết sản phẩm');
    return trail;
  }

  function collectionTrail() {
    const trail = label => [HOME, L.collections, label || 'Chi tiết bộ sưu tập'];
    const key = q.get('collection');
    render(trail(heading('h1')));
    if (!key) return null;
    const root = window.HunaRouter?.root || new URL('../../', document.currentScript?.src || location.href);
    fetch(new URL('data/collections.json', root)).then(r => r.json()).then(all => {
      render(trail(all[key] ? decode(all[key].name) : 'Không tìm thấy bộ sưu tập'));
    }).catch(() => render(trail(heading('h1'))));
    return null;
  }

  function init() {
    if (!nav()) return;
    if (/^product-detail-/.test(slug)) return void render(productTrail());
    if (slug === 'collection-detail') return void collectionTrail();
    if (slug === 'blog-post') return void render([HOME, L.news, heading('h1') || 'Chi tiết bài viết']);
    if (STATIC[slug]) render(STATIC[slug]);
  }

  window.HunaBreadcrumb = { render, routes: STATIC };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
