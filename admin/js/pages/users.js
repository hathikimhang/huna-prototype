/* HUNA Admin — Bộ điều khiển Quản lý người dùng và Phân quyền */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;

  const ROLE_MATRIX = {
    'Quản trị viên': { products: [1, 1, 1], orders: [1, 1, 1], customers: [1, 1, 1], content: [1, 1, 1], settings: [1, 1, 1], users: [1, 1, 1] },
    'Super Admin': { products: [1, 1, 1], orders: [1, 1, 1], customers: [1, 1, 1], content: [1, 1, 1], settings: [1, 1, 1], users: [1, 1, 1] },
    'Quản lý cửa hàng': { products: [1, 1, 1], orders: [1, 1, 0], customers: [1, 1, 0], content: [1, 1, 0], settings: [1, 0, 0], users: [0, 0, 0] },
    'Biên tập viên': { products: [1, 0, 0], orders: [0, 0, 0], customers: [0, 0, 0], content: [1, 1, 1], settings: [0, 0, 0], users: [0, 0, 0] },
    'CSKH': { products: [1, 0, 0], orders: [1, 1, 0], customers: [1, 1, 0], content: [1, 0, 0], settings: [0, 0, 0], users: [0, 0, 0] }
  };

  async function renderUserDetail(main, data, id) {
    const users = data.adminUsers || A.seed.adminUsers;
    const user = users.find(u => u.id === id);
    if (!user) {
      main.innerHTML = U.state('error', 'Không tìm thấy tài khoản quản trị.');
      return;
    }

    main.innerHTML = await A.templates.load('16-users-roles/user-detail.html');
    $('#user-detail-header', main).innerHTML = U.title(
      'Chi tiết người dùng: ' + user.name,
      `${user.email} · Vai trò: ${user.role}`,
      U.link('Quay lại danh sách', 'users')
    );

    $('#user-detail-dl', main).innerHTML = [
      ['Họ tên', user.name],
      ['Email', user.email],
      ['Số điện thoại', user.phone || '—'],
      ['Vai trò', user.role],
      ['Trạng thái', U.badge(user.status)],
      ['Đăng nhập gần nhất', user.lastLogin || '—']
    ].map(([dt, dd]) => `<div><dt>${esc(dt)}</dt><dd>${dd}</dd></div>`).join('');

    const details = [...$('#user-detail-dl', main).children];
    $('#user-account-dl', main).append(...details.slice(3));

    const isLocked = user.status === 'Tạm khóa';
    $('#user-security-actions', main).innerHTML =
      U.button(U.icon('lock_reset') + 'Gửi yêu cầu đặt lại mật khẩu (Mô phỏng)', 'id="usr-reset-pw"', 'soft w-full') +
      U.button(U.icon(isLocked ? 'lock_open' : 'lock') + (isLocked ? 'Mở khóa tài khoản' : 'Tạm khóa tài khoản'), 'id="usr-toggle-lock"', isLocked ? 'primary w-full' : 'danger w-full');

    $('#usr-reset-pw', main).onclick = () => {
      U.showDialog('Đặt lại mật khẩu quản trị viên', `<p>Hệ thống sẽ gửi liên kết đặt lại mật khẩu tới <strong>${esc(user.email)}</strong> khi kết nối dịch vụ email Backend (hiện mô phỏng Frontend).</p>`, async () => {
        U.toast('Đã ghi nhận yêu cầu đặt lại mật khẩu (mô phỏng).');
      }, 'Xác nhận');
    };

    $('#usr-toggle-lock', main).onclick = () => {
      U.showDialog(isLocked ? 'Mở khóa tài khoản' : 'Tạm khóa tài khoản', `<p>Xác nhận thay đổi trạng thái tài khoản <strong>${esc(user.name)}</strong>?</p>`, async () => {
        await A.service.mutate(d => {
          const target = d.adminUsers.find(u => u.id === id);
          if (target) target.status = isLocked ? 'Đang hoạt động' : 'Tạm khóa';
        });
        U.toast('Đã cập nhật trạng thái tài khoản.');
        A.render();
      }, 'Xác nhận', isLocked ? 'primary' : 'danger');
    };

    const matrix = ROLE_MATRIX[user.role] || ROLE_MATRIX['CSKH'];
    const labels = [
      ['products', 'Sản phẩm & Bộ sưu tập'],
      ['orders', 'Đơn hàng & Vận đơn'],
      ['customers', 'Khách hàng & Hạng thành viên'],
      ['content', 'Bài viết, Trang nội dung & Media'],
      ['settings', 'Cài đặt hệ thống'],
      ['users', 'Người dùng & Phân quyền']
    ];
    $('#user-permissions-table', main).innerHTML = `<thead><tr><th>Phân hệ</th><th>Xem</th><th>Tạo / Sửa</th><th>Xóa / Quản trị</th></tr></thead><tbody>${labels.map(([k, lbl]) => `<tr><td><strong>${esc(lbl)}</strong></td>${matrix[k].map(ok => `<td>${ok ? U.badge('Cho phép') : U.badge('Không')}</td>`).join('')}</tr>`).join('')}</tbody>`;
  }

  async function render({ main, data, parts }) {
    if (parts[1]) {
      await renderUserDetail(main, data, parts[1]);
      return;
    }

    main.innerHTML = await A.templates.load('16-users-roles/user-list.html');
    const users = data.adminUsers || A.seed.adminUsers;
    let currentPage = 1;

    const draw = () => {
      const q = ($('#user-search', main).value || '').toLocaleLowerCase('vi');
      const role = $('#user-role-filter', main).value;
      const filtered = users.filter(u =>
        (!role || u.role === role) &&
        (!q || (u.name + ' ' + u.email).toLocaleLowerCase('vi').includes(q))
      );

      const pageInfo = U.paginate(filtered, currentPage, A.PAGE_SIZE);
      currentPage = pageInfo.currentPage;
      const usersTable = $('#admin-users-table', main);
      usersTable.classList.add('table-light-head');
      usersTable.innerHTML = pageInfo.rows.length
        ? `<thead><tr><th>Avatar</th><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th>Lần đăng nhập gần nhất</th><th>Thao tác</th></tr></thead><tbody>${pageInfo.rows.map(u => `<tr><td><span class="admin-avatar">${esc(A.format.initials(u.name))}</span></td><td class="name-cell"><a href="#/users/${esc(u.id)}">${esc(u.name)}</a></td><td class="text-secondary">${esc(u.email)}</td><td><span class="admin-badge neutral">${esc(u.role)}</span></td><td>${U.badge(u.status)}</td><td class="text-xs text-secondary tabular-nums">${esc(u.lastLogin || '—')}</td><td>${U.link('Chi tiết & Quyền', 'users/' + u.id, 'small soft')}</td></tr>`).join('')}</tbody>`
        : '<tbody><tr><td class="admin-empty">Không tìm thấy quản trị viên nào.</td></tr></tbody>';

      U.renderPagination($('#users-pagination', main), pageInfo, nextPage => {
        currentPage = nextPage;
        draw();
      });
    };

    $('#add-admin-user-btn', main).onclick = () => {
      U.showDialog(
        'Thêm tài khoản quản trị mới',
        `<div class="flex flex-col gap-3">
          <div class="admin-field"><label for="nu-name">Họ và tên <span class="field-req">*</span></label><input id="nu-name" class="admin-input" type="text" required></div>
          <div class="admin-field"><label for="nu-email">Email <span class="field-req">*</span></label><input id="nu-email" class="admin-input" type="email" required></div>
          <div class="admin-field"><label for="nu-phone">Số điện thoại</label><input id="nu-phone" class="admin-input" type="tel"></div>
          <div class="admin-field"><label for="nu-role">Vai trò</label><select id="nu-role" class="admin-input"><option>Quản trị viên</option><option>Quản lý cửa hàng</option><option>Biên tập viên</option><option>CSKH</option></select></div>
        </div>`,
        async dlg => {
          const name = dlg.querySelector('#nu-name').value.trim();
          const email = dlg.querySelector('#nu-email').value.trim().toLowerCase();
          if (!name || !A.validators.isEmail(email)) {
            U.toast('Nhập đầy đủ họ tên và email hợp lệ.', true);
            return false;
          }
          await A.service.mutate(d => {
            d.adminUsers.push({
              id: 'admin-' + Date.now(),
              name,
              email,
              phone: dlg.querySelector('#nu-phone').value.trim(),
              role: dlg.querySelector('#nu-role').value,
              status: 'Đang hoạt động',
              lastLogin: 'Chưa đăng nhập',
              createdAt: new Date().toISOString().slice(0, 10)
            });
          });
          U.toast('Đã thêm tài khoản quản trị mới.');
          A.render();
        },
        'Tạo tài khoản'
      );
    };

    $('#user-search', main).oninput = () => { currentPage = 1; draw(); };
    $('#user-role-filter', main).onchange = () => { currentPage = 1; draw(); };
    draw();
  }

  A.pages = A.pages || {};
  A.pages.users = { render };
  A.router.register('users', render);
})(window.HunaAdmin);
