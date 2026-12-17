/* HUNA Admin — Hàm tiện ích định dạng tiền tệ, số và ngày tháng */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const money = n => Number(n || 0).toLocaleString('vi-VN') + ' ₫';
  const number = n => Number(n || 0).toLocaleString('vi-VN');
  const percent = n => Number(n || 0).toFixed(1) + '%';

  const dateVi = iso => {
    if (!iso) return '—';
    const parts = String(iso).slice(0, 10).split('-');
    if (parts.length !== 3) return String(iso);
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  const initials = name => {
    const words = String(name || 'HN').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return 'HN';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[words.length - 2][0] + words[words.length - 1][0]).toUpperCase();
  };

  A.format = { money, number, percent, dateVi, initials };
})(window.HunaAdmin);
