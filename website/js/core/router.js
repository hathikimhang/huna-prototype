/* Phân giải đường dẫn tĩnh từ thư mục gốc triển khai và giữ tương thích khi chạy trong thư mục con. */
(() => {
  const root = new URL('../../', document.currentScript.src);
  const routes = {};
  // Nạp sổ đăng ký route tĩnh trước khi controller gắn liên kết để tránh lỗi thứ tự khởi tạo.
  const request = new XMLHttpRequest();
  request.open('GET', new URL('routes.json', root), false);
  request.send(null);
  if (request.status >= 200 && request.status < 300) {
    Object.assign(routes, JSON.parse(request.responseText).screens || {});
  }
  window.HunaRouter = {
    root, routes,
    url: (key, query = '') => new URL((routes[key] || key).replace(/^\//, '') + query, root).href,
    go(key, query = '') { location.href = this.url(key, query); }
  };
})();
