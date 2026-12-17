/* HUNA Admin — Bộ điều khiển Xác thực, 403 và Hồ sơ tài khoản Admin */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;
  const V = A.validators;

  async function renderLogin(appEl) {
    appEl.innerHTML = await A.templates.load('01-authentication/login.html');
    $('.auth-page', appEl).insertAdjacentHTML('afterbegin', await A.templates.component('auth-hero.html'));
    $('.auth-page', appEl).insertAdjacentHTML('beforeend', '<footer class="auth-page-footer">© 2026 HUNA. All rights reserved.</footer>');
    const form = $('#login-form', appEl);
    const feedback = $('#login-feedback', appEl);
    const toggleBtn = $('#toggle-password', appEl);
    const passInput = $('#password-input', appEl);
    const toggleIcon = $('#toggle-password-icon', appEl);

    if (toggleBtn && passInput) {
      toggleBtn.onclick = () => {
        passInput.type = passInput.type === 'password' ? 'text' : 'password';
        if (toggleIcon) toggleIcon.textContent = passInput.type === 'password' ? 'visibility' : 'visibility_off';
      };
    }

    form.onsubmit = async e => {
      e.preventDefault();
      const submit = form.querySelector('[type="submit"]');
      const candidate = form.elements.username.value.trim().toLowerCase();
      const password = form.elements.password.value;
      const remember = Boolean(form.elements.remember?.checked);
      form.elements.username.value = candidate;
      feedback.hidden = false;
      feedback.className = 'admin-hint error mb-4';

      if (!V.isEmail(candidate)) {
        feedback.textContent = 'Nhập email hợp lệ, không có khoảng trắng bên trong.';
        return;
      }
      if (!V.isStrongPassword(password)) {
        feedback.textContent = 'Mật khẩu cần ít nhất 8 ký tự, có chữ và số.';
        return;
      }

      submit.disabled = true;
      feedback.className = 'admin-hint mb-4';
      feedback.textContent = 'Đang xác thực…';
      try {
        await A.authService.login(candidate, password, remember);
        form.elements.password.value = '';
        A.router.navigate('dashboard');
      } catch (err) {
        feedback.className = 'admin-hint error mb-4';
        feedback.textContent = err.message;
      } finally {
        submit.disabled = false;
      }
    };
  }

  async function renderForgot(appEl) {
    appEl.innerHTML = await A.templates.load('01-authentication/forgot-password.html');
    $('.auth-page', appEl).insertAdjacentHTML('afterbegin', await A.templates.component('auth-hero.html'));
    $('.auth-page', appEl).insertAdjacentHTML('beforeend', '<footer class="auth-page-footer">© 2026 HUNA. All rights reserved.</footer>');
    const form = $('#forgot-form', appEl);
    const feedback = $('#forgot-feedback', appEl);

    form.onsubmit = async e => {
      e.preventDefault();
      const email = form.elements.email.value.trim().toLowerCase();
      feedback.hidden = false;
      if (!V.isEmail(email)) {
        feedback.className = 'admin-hint error mb-4';
        feedback.textContent = 'Vui lòng nhập địa chỉ email quản trị hợp lệ.';
        return;
      }
      try {
        await A.authService.forgotPassword(email);
        feedback.className = 'admin-hint mb-4';
        feedback.textContent = 'Kiểm tra email nếu tài khoản đủ điều kiện.';
      } catch (err) {
        feedback.className = 'admin-hint warn mb-4';
        feedback.textContent = err.message;
      }
    };
  }

  async function renderForbidden({ main }) {
    main.innerHTML = await A.templates.load('01-authentication/forbidden-403.html');
  }

  async function renderProfile({ main, data, query }) {
    main.innerHTML = await A.templates.load('16-users-roles/admin-profile.html');
    const profile = data.adminProfile || A.seed.adminProfile;

    $('#profile-avatar', main).textContent = A.format.initials(profile.name);
    $('#profile-display-name', main).textContent = profile.name;
    $('#profile-display-role', main).textContent = profile.role;
    $('#profile-summary-dl', main).innerHTML = [
      ['Email', profile.email],
      ['Số điện thoại', profile.phone || '—'],
      ['Vai trò', profile.role],
      ['Trạng thái phiên', 'Đã xác thực']
    ].map(([dt, dd]) => `<div><dt>${esc(dt)}</dt><dd>${esc(dd)}</dd></div>`).join('');

    const profForm = $('#admin-profile-form', main);
    profForm.elements.name.value = profile.name || '';
    profForm.elements.email.value = profile.email || '';
    profForm.elements.phone.value = profile.phone || '';
    profForm.elements.role.value = profile.role || 'Quản trị viên';
    profForm.elements.bio.value = profile.bio || '';

    profForm.onsubmit = async e => {
      e.preventDefault();
      const name = profForm.elements.name.value.trim();
      if (!name) {
        U.toast('Vui lòng nhập họ và tên.', true);
        return;
      }
      await A.service.mutate(d => {
        d.adminProfile = {
          ...d.adminProfile,
          name,
          phone: profForm.elements.phone.value.trim(),
          bio: profForm.elements.bio.value.trim()
        };
      });
      A.shell.syncProfileHeader(A.currentData.adminProfile);
      U.toast('Đã cập nhật thông tin tài khoản Admin.');
      A.render();
    };

    const pwForm = $('#admin-password-form', main);
    const pwFeedback = $('#change-password-feedback', main);
    pwForm.onsubmit = async e => {
      e.preventDefault();
      const cur = pwForm.elements.currentPassword.value;
      const next = pwForm.elements.newPassword.value;
      const conf = pwForm.elements.confirmPassword.value;
      pwFeedback.hidden = false;
      if (!cur) {
        pwFeedback.className = 'admin-hint error mb-4';
        pwFeedback.textContent = 'Vui lòng nhập mật khẩu hiện tại.';
        return;
      }
      if (!V.isStrongPassword(next)) {
        pwFeedback.className = 'admin-hint error mb-4';
        pwFeedback.textContent = 'Mật khẩu mới cần ít nhất 8 ký tự, gồm chữ và số.';
        return;
      }
      if (next !== conf) {
        pwFeedback.className = 'admin-hint error mb-4';
        pwFeedback.textContent = 'Mật khẩu xác nhận không khớp.';
        return;
      }
      try {
        await A.authService.changePassword(cur, next);
        pwFeedback.className = 'admin-hint mb-4';
        pwFeedback.textContent = 'Đã cập nhật mật khẩu thành công.';
        pwForm.reset();
      } catch (err) {
        pwFeedback.className = 'admin-hint warn mb-4';
        pwFeedback.textContent = err.message;
      }
    };

    const passwordSection = $('#password-section', main);
    const passwordHome = passwordSection.parentElement;
    const openPassword = () => {
      U.showDialog('Đổi mật khẩu', '<div id="password-dialog-host"></div>', null, 'Xác nhận', 'primary', { dismissible: true, cancelLabel: 'Hủy', icon: 'key' });
      $('#password-dialog-host').append(passwordSection);
      passwordSection.hidden = false;
      pwForm.elements.currentPassword.focus();
      $('#admin-dialog').addEventListener('close', () => {
        pwForm.reset();
        pwFeedback.hidden = true;
        passwordSection.hidden = true;
        passwordHome.append(passwordSection);
      }, { once: true });
    };
    $('#open-password-dialog', main).onclick = openPassword;
    if (query?.get('tab') === 'password') openPassword();
  }

  A.pages = A.pages || {};
  A.pages.auth = { renderLogin, renderForgot, renderForbidden, renderProfile };
  A.router.register('forbidden', renderForbidden);
  A.router.register('profile', renderProfile);
})(window.HunaAdmin);
