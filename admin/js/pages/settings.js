/* HUNA Admin — Bộ điều khiển Cài đặt hệ thống tập trung (5 tab) */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { $, esc } = A.dom;
  const U = A.ui;

  let activeTab = 'general';
  let isDirty = false;

  async function render({ main, data }) {
    main.innerHTML = await A.templates.load('17-settings/settings-overview.html');
    const settings = data.settings || JSON.parse(JSON.stringify(A.seed.settings));
    isDirty = false;

    const drawTab = () => {
      main.querySelectorAll('[data-settings-tab]').forEach(btn => {
        btn.setAttribute('aria-selected', String(btn.dataset.settingsTab === activeTab));
      });

      const body = $('#settings-tab-body', main);
      if (activeTab === 'general') {
        const g = settings.general;
        body.innerHTML = `
          <h2 class="panel-title mb-4">Thông tin chung Website</h2>
          <div class="admin-form">
            <div class="admin-field"><label for="st-site-name">Tên website <span class="field-req">*</span></label><input id="st-site-name" name="site_name" class="admin-input" type="text" required value="${esc(g.site_name)}"></div>
            <div class="admin-field"><label for="st-tagline">Tagline thương hiệu</label><input id="st-tagline" name="tagline" class="admin-input" type="text" value="${esc(g.tagline || '')}"></div>
            <div class="admin-field"><label for="st-phone">Hotline chăm sóc khách hàng <span class="field-req">*</span></label><input id="st-phone" name="phone_number" class="admin-input" type="text" required value="${esc(g.phone_number)}"></div>
            <div class="admin-field"><label for="st-email">Email liên hệ chính thức <span class="field-req">*</span></label><input id="st-email" name="email" class="admin-input" type="email" required value="${esc(g.email)}"></div>
            <div class="admin-field full"><label for="st-hours">Giờ hoạt động</label><input id="st-hours" name="business_hours" class="admin-input" type="text" value="${esc(g.business_hours)}"></div>
            <div class="admin-field full"><label for="st-address">Địa chỉ cửa hàng / Showroom</label><textarea id="st-address" name="address" class="admin-input">${esc(g.address)}</textarea></div>
          </div>
        `;
      } else if (activeTab === 'payment') {
        const p = settings.payment;
        body.innerHTML = `
          <h2 class="panel-title mb-2">Phương thức thanh toán (Checkout)</h2>
          <p class="admin-subtitle mb-4">Cấu hình tập trung các phương thức thanh toán được phép hiển thị ở bước Thanh toán (không hiển thị lặp tại trang chi tiết sản phẩm).</p>
          <div class="flex flex-col">
            ${[
              ['cod', 'Thanh toán khi nhận hàng (COD)', 'Thu hộ tiền mặt trực tiếp qua đơn vị vận chuyển'],
              ['vnpay', 'VNPay QR', 'Thanh toán quét mã QR ngân hàng nội địa (mô phỏng Frontend)'],
              ['momo', 'Ví điện tử MoMo', 'Thanh toán nhanh qua ứng dụng MoMo (mô phỏng Frontend)'],
              ['bankTransfer', 'Chuyển khoản ngân hàng', 'Hiển thị thông tin tài khoản thụ hưởng HUNA'],
              ['cardVisaMaster', 'Thẻ quốc tế Visa / Mastercard', 'Cổng thanh toán thẻ tín dụng (chờ tích hợp Backend)']
            ].map(([k, title, desc]) => `<div class="settings-payment-row"><div><strong class="text-sm">${esc(title)}</strong><p class="text-xs text-secondary">${esc(desc)}</p></div><label class="admin-toggle"><input type="checkbox" name="${k}" ${p[k] ? 'checked' : ''} aria-label="${esc(title)}"></label></div>`).join('')}
          </div>
          <div class="admin-field mt-4">
            <label for="st-bank-info">Thông tin tài khoản ngân hàng thụ hưởng</label>
            <textarea id="st-bank-info" name="bankInfo" class="admin-input">${esc(p.bankInfo || '')}</textarea>
          </div>
        `;
      } else if (activeTab === 'shipping') {
        const s = settings.shipping;
        body.innerHTML = `
          <h2 class="panel-title mb-4">Cấu hình vận chuyển dùng chung</h2>
          <div class="admin-form">
            <div class="admin-field"><label for="st-ship-std">Phí giao tiêu chuẩn (₫)</label><input id="st-ship-std" name="standardFee" class="admin-input" type="number" min="0" value="${esc(s.standardFee)}"></div>
            <div class="admin-field"><label for="st-ship-exp">Phí giao hỏa tốc (₫)</label><input id="st-ship-exp" name="expressFee" class="admin-input" type="number" min="0" value="${esc(s.expressFee)}"></div>
            <div class="admin-field"><label for="st-ship-free">Ngưỡng miễn phí vận chuyển (₫)</label><input id="st-ship-free" name="freeShippingThreshold" class="admin-input" type="number" min="0" value="${esc(s.freeShippingThreshold)}"></div>
            <div class="admin-field"><label for="st-ship-days">Thời gian giao dự kiến</label><input id="st-ship-days" name="estimatedDays" class="admin-input" type="text" value="${esc(s.estimatedDays)}"></div>
            <div class="admin-field full"><label for="st-ship-carriers">Đối tác vận chuyển</label><input id="st-ship-carriers" name="carriers" class="admin-input" type="text" value="${esc(s.carriers)}"></div>
          </div>
        `;
      } else if (activeTab === 'returns') {
        const r = settings.returns;
        body.innerHTML = `
          <h2 class="panel-title mb-4">Cấu hình chính sách đổi trả dùng chung</h2>
          <div class="admin-form">
            <div class="admin-field"><label for="st-ret-days">Thời hạn hỗ trợ đổi trả (ngày)</label><input id="st-ret-days" name="returnWindowDays" class="admin-input" type="number" min="1" max="60" value="${esc(r.returnWindowDays)}"></div>
            <div class="admin-field justify-end">
              <label class="admin-toggle"><input type="checkbox" name="allowSizeExchange" ${r.allowSizeExchange ? 'checked' : ''}><span>Cho phép đổi size trang phục</span></label>
            </div>
            <div class="admin-field full">
              <label class="admin-toggle"><input type="checkbox" name="allowRefundOnDefect" ${r.allowRefundOnDefect ? 'checked' : ''}><span>Hỗ trợ hoàn tiền khi sản phẩm lỗi sản xuất</span></label>
            </div>
            <div class="admin-field full"><label for="st-ret-note">Điều kiện đổi trả hiển thị trên Website</label><textarea id="st-ret-note" name="returnNote" class="admin-input">${esc(r.returnNote)}</textarea></div>
          </div>
        `;
      } else if (activeTab === 'language') {
        const l = settings.language;
        body.innerHTML = `
          <h2 class="panel-title mb-2">Cài đặt ngôn ngữ Website (VI / EN)</h2>
          <p class="admin-hint mb-4">${esc(l.note)}</p>
          <div class="admin-form">
            <div class="admin-field">
              <label for="st-def-lang">Ngôn ngữ mặc định Storefront</label>
              <select id="st-def-lang" name="defaultLang" class="admin-input">
                <option value="vi" ${l.defaultLang === 'vi' ? 'selected' : ''}>Tiếng Việt (VI)</option>
                <option value="en" ${l.defaultLang === 'en' ? 'selected' : ''}>English (EN)</option>
              </select>
            </div>
            <div class="admin-field justify-end">
              <label class="admin-toggle"><input type="checkbox" name="enableEnglish" ${l.enableEnglish ? 'checked' : ''}><span>Bật nút chuyển đổi tiếng Anh (EN)</span></label>
            </div>
            <div class="admin-field full">
              <label class="admin-toggle"><input type="checkbox" name="autoTranslatePlanned" ${l.autoTranslatePlanned ? 'checked' : ''} disabled><span>AI Auto Translation VI → EN (Chờ triển khai ở giai đoạn Backend)</span></label>
            </div>
          </div>
        `;
      }
      isDirty = false;
    };

    const form = $('#settings-form', main);
    form.addEventListener('input', () => { isDirty = true; });
    form.addEventListener('change', () => { isDirty = true; });

    main.querySelectorAll('[data-settings-tab]').forEach(btn => {
      btn.onclick = () => {
        const nextTab = btn.dataset.settingsTab;
        if (nextTab === activeTab) return;
        if (isDirty) {
          U.showDialog('Thay đổi chưa được lưu', '<p>Bạn có thay đổi chưa lưu ở tab hiện tại. Chuyển tab sẽ bỏ qua các chỉnh sửa này?</p>', async () => {
            activeTab = nextTab;
            drawTab();
          }, 'Bỏ thay đổi & Chuyển tab', 'danger');
        } else {
          activeTab = nextTab;
          drawTab();
        }
      };
    });

    form.onsubmit = async e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      await A.service.mutate(d => {
        d.settings = d.settings || JSON.parse(JSON.stringify(A.seed.settings));
        if (activeTab === 'general') {
          d.settings.general = {
            ...d.settings.general,
            site_name: form.elements.site_name.value.trim(),
            tagline: form.elements.tagline.value.trim(),
            phone_number: form.elements.phone_number.value.trim(),
            email: form.elements.email.value.trim(),
            business_hours: form.elements.business_hours.value.trim(),
            address: form.elements.address.value.trim()
          };
          d.siteIdentity.siteName = d.settings.general.site_name;
          d.siteIdentity.tagline = d.settings.general.tagline;
        } else if (activeTab === 'payment') {
          d.settings.payment = {
            cod: form.elements.cod.checked,
            vnpay: form.elements.vnpay.checked,
            momo: form.elements.momo.checked,
            bankTransfer: form.elements.bankTransfer.checked,
            cardVisaMaster: form.elements.cardVisaMaster.checked,
            bankInfo: form.elements.bankInfo.value.trim()
          };
        } else if (activeTab === 'shipping') {
          d.settings.shipping = {
            standardFee: Number(form.elements.standardFee.value || 0),
            expressFee: Number(form.elements.expressFee.value || 0),
            freeShippingThreshold: Number(form.elements.freeShippingThreshold.value || 0),
            estimatedDays: form.elements.estimatedDays.value.trim(),
            carriers: form.elements.carriers.value.trim()
          };
        } else if (activeTab === 'returns') {
          d.settings.returns = {
            returnWindowDays: Number(form.elements.returnWindowDays.value || 7),
            allowSizeExchange: form.elements.allowSizeExchange.checked,
            allowRefundOnDefect: form.elements.allowRefundOnDefect.checked,
            returnNote: form.elements.returnNote.value.trim()
          };
        } else if (activeTab === 'language') {
          d.settings.language = {
            ...d.settings.language,
            defaultLang: form.elements.defaultLang.value,
            enableEnglish: form.elements.enableEnglish.checked
          };
        }
      });
      isDirty = false;
      U.toast('Đã lưu cài đặt hệ thống.');
      A.render();
    };

    drawTab();
  }

  A.pages = A.pages || {};
  A.pages.settings = { render };
  A.router.register('settings', render);
})(window.HunaAdmin);
