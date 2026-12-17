/* HUNA Admin — Bộ tải HTML template và component tách ngoài (chạy tốt ở cả /admin/ và /pages/09-admin/) */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const cache = new Map();

  function rewriteTemplateUrls(html) {
    const rootPrefix = A.dom.getRootPrefix();
    return html
      .replace(/(src|href)="\.\.\/\.\.\/assets\//g, `$1="${rootPrefix}assets/`)
      .replace(/href="\.\.\/01-home-brand\/home\.html"/g, `href="${rootPrefix}pages/01-home-brand/home.html"`);
  }

  async function fetchHtml(relativeUrl) {
    const resolved = new URL(relativeUrl, location.href).href;
    if (cache.has(resolved)) return cache.get(resolved);
    const res = await fetch(resolved, { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error(`Không thể tải template (${res.status}): ${relativeUrl}`);
    }
    const html = rewriteTemplateUrls(await res.text());
    cache.set(resolved, html);
    return html;
  }

  A.templates = {
    load(templatePath) {
      return fetchHtml(A.dom.assetUrl('assets/admin/templates/' + templatePath));
    },
    component(componentName) {
      return fetchHtml(A.dom.assetUrl('assets/admin/components/' + componentName));
    },
    clearCache() {
      cache.clear();
    }
  };
})(window.HunaAdmin);
