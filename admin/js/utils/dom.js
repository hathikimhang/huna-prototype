/* HUNA Admin — Hàm tiện ích thao tác DOM */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));

  const slugify = text => String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const getHashQuery = () => {
    const qIndex = location.hash.indexOf('?');
    return new URLSearchParams(qIndex >= 0 ? location.hash.slice(qIndex + 1) : '');
  };

  const downloadCsv = (rows, columns, filename) => {
    const cell = v => '"' + String(v ?? '').replace(/^[=+@-]/, "'").replace(/"/g, '""') + '"';
    const header = columns.map(c => cell(c.label)).join(',');
    const body = rows.map(r => columns.map(c => cell(typeof c.get === 'function' ? c.get(r) : r[c.key])).join(','));
    const csv = '\uFEFF' + [header, ...body].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const getRootPrefix = () => {
    const p = location.pathname;
    if (/\/pages\/09-admin(?:\/|$)/.test(p)) return '../../';
    if (/\/admin(?:\/|$)/.test(p)) return '../';
    return '../../';
  };

  const assetUrl = relPath => {
    const clean = String(relPath || '').replace(/^(?:\.\.\/)+/, '').replace(/^\/+/, '');
    return getRootPrefix() + clean;
  };

  const siteUrl = relPath => {
    const clean = String(relPath || '').replace(/^(?:\.\.\/)+/, '').replace(/^\/+/, '');
    return getRootPrefix() + clean;
  };

  const normalizeAssetPath = value => {
    if (typeof value !== 'string') return value;
    if (/^(?:\.\.\/)+assets\//.test(value)) {
      return getRootPrefix() + value.replace(/^(?:\.\.\/)+/, '');
    }
    if (value === '../01-home-brand/home.html') {
      return getRootPrefix() + 'pages/01-home-brand/home.html';
    }
    return value;
  };

  A.dom = { $, $$, esc, slugify, getHashQuery, downloadCsv, getRootPrefix, assetUrl, siteUrl, normalizeAssetPath };
})(window.HunaAdmin);
