/* HUNA Admin — Bộ định tuyến Hash theo module */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const pages = {};

  function register(routeKey, handler) {
    pages[routeKey] = handler;
  }

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '') || 'dashboard';
    const [pathOnly, queryString = ''] = raw.split('?');
    const parts = pathOnly.split('/').filter(Boolean).map(s => {
      try { return decodeURIComponent(s); } catch { return s; }
    });
    const route = parts[0] || 'dashboard';
    return { route, parts, query: new URLSearchParams(queryString) };
  }

  function navigate(path) {
    location.hash = '#/' + String(path || '').replace(/^#?\/?/, '');
  }

  function getHandler(route) {
    return pages[route] || null;
  }

  A.router = { register, parseHash, navigate, getHandler, pages };
})(window.HunaAdmin);
