/* HUNA Storefront — Hàm tiện ích định dạng dùng chung */
(function (global) {
  'use strict';
  if (global.HunaUtils) return;

  function formatVnd(amount) {
    return Number(amount || 0).toLocaleString('vi-VN') + '₫';
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function normalizeText(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  global.HunaUtils = { formatVnd, escapeHtml, normalizeText };
})(window);
