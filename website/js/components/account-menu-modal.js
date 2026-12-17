(function () {
  // Đóng/mở menu thả xuống Tài khoản
  const wrapper = document.getElementById('account-menu-wrapper');
  const accBtn = document.getElementById('header-account-btn');
  const accDropdown = document.getElementById('account-dropdown');
  if (accBtn && accDropdown) {
    accBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = accDropdown.classList.contains('hidden');
      accDropdown.classList.toggle('hidden', !open);
      accDropdown.classList.toggle('flex', open);
      accBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (wrapper && !wrapper.contains(e.target)) {
        accDropdown.classList.add('hidden');
        accDropdown.classList.remove('flex');
        accBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Hộp thoại xác nhận đăng xuất
  const overlay = document.getElementById('logout-overlay');
  const modal = document.getElementById('logout-modal');
  const closeBtn = document.getElementById('logout-close-btn');
  const cancelBtn = document.getElementById('logout-cancel-btn');
  const confirmBtn = document.getElementById('logout-confirm-btn');

  function openLogoutModal() {
    if (accDropdown) { accDropdown.classList.add('hidden'); accDropdown.classList.remove('flex'); }
    if (overlay) overlay.classList.remove('hidden');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
  }
  function closeLogoutModal() {
    if (overlay) overlay.classList.add('hidden');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
  }

  document.querySelectorAll('.logout-trigger').forEach((btn) => btn.addEventListener('click', openLogoutModal));
  if (closeBtn) closeBtn.addEventListener('click', closeLogoutModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeLogoutModal);
  if (overlay) overlay.addEventListener('click', closeLogoutModal);
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      try { window.HunaAuth?.logout(); HunaProto.getState().user.loggedIn = false; HunaProto.getState().user.userId = null; HunaProto.saveState(HunaProto.getState()); } catch (err) {}
      window.location.href = '../../pages/01-home-brand/home.html';
    });
  }

  // Nút hiện/ẩn mật khẩu
  document.querySelectorAll('.toggle-password').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const icon = btn.querySelector('.material-symbols-outlined');
      if (!input) return;
      const isPwd = input.type === 'password';
      input.type = isPwd ? 'text' : 'password';
      if (icon) icon.textContent = isPwd ? 'visibility_off' : 'visibility';
    });
  });
})();
