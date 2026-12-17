/* Static routes resolve from the deployed root and preserve subdirectory hosting. */
(() => {
  const root = new URL('../../', document.currentScript.src);
  const routes = {};
  // Load the small static registry before page controllers bind links, avoiding a route-map race.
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
