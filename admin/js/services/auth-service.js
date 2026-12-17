/* HUNA Admin — Client gọi API xác thực CMS-01 */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  async function request(path, options = {}) {
    const response = await fetch('/api/admin/' + path, {
      credentials: 'same-origin',
      cache: 'no-store',
      ...options
    });
    let result = {};
    try {
      result = await response.json();
    } catch {
      result = {};
    }
    if (!response.ok) {
      if ((response.status === 404 || response.status === 405 || response.status === 501) && !result.error) {
        throw new Error('Dịch vụ xác thực Admin (/api/admin/*) chưa được kích hoạt trên môi trường static này.');
      }
      throw new Error(result.error || 'Không thể xác thực.');
    }
    return result;
  }

  let currentUser = null;

  A.authService = {
    request,
    getUser() {
      return currentUser;
    },
    async checkSession() {
      try {
        const res = await request('session');
        currentUser = res.authenticated ? (res.user || null) : null;
        return !!res.authenticated;
      } catch {
        currentUser = null;
        return false;
      }
    },
    async login(email, password, remember = false) {
      const res = await request('login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, remember: Boolean(remember) })
      });
      currentUser = res.user || null;
      return res;
    },
    async logout() {
      currentUser = null;
      return request('logout', { method: 'POST' });
    },
    forgotPassword(email) {
      return request('forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
    },
    changePassword(currentPassword, newPassword) {
      return request('change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      });
    }
  };
})(window.HunaAdmin);
