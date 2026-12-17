/* Controllers extend exported page behavior without changing layout or design tokens. */
(() => {
  'use strict';
  if (window.__HUNA_CONTROLLERS__) return;
  window.__HUNA_CONTROLLERS__ = true;
  const api = window.HunaProto, router = window.HunaRouter;
  const $ = id => document.getElementById(id);
  const money = n => Number(n || 0).toLocaleString('vi-VN') + '₫';
  const text = (id, value) => { if ($(id)) $(id).textContent = value; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const save = () => api.saveState(api.getState());
  const getProducts = () => [...(window.HunaSourceProducts || []), ...Object.values(api.getState().products || {}), ...api.catalog];
  const find = id => getProducts().find(p => p.id === id);
  const detailURL = p => router.url('02.07_chi_ti_t_s_n_ph_m_default_desktop', '?id=' + encodeURIComponent(p.id));
  const slug = s => 'product_' + s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  function register(p) {
    const state = api.getState();
    state.products ||= {};
    state.products[p.id] = p;
    api.registerProduct(p);
    return p;
  }
  function cardProduct(card) {
    const name = card.querySelector('h3, h4, a[data-design-text-token="title-md"]')?.textContent.trim();
    if (!name) return null;
    let known;
    const image = card.querySelector('img')?.getAttribute('src');
    const price = [...card.querySelectorAll('span,p')].find(p => /^\s*[\d.,]+\s*[₫đ]\s*$/.test(p.textContent))?.textContent.trim();
    if (!price) return null;
    known = getProducts().find(p => p.name === name && Number(p.priceNum) === Number(price.replace(/[^\d]/g, '')));
    // Preserve the actual product shown on the source card, including its original image and price.
    return register({ ...(known || {}), id: known?.id || slug(name), name, image, price,
      priceNum: Number(price.replace(/[^\d]/g, '')), variant: known?.variant || 'Tiêu chuẩn',
      group: known?.group || (/vòng|nhẫn|khuyên|hoa tai|dây chuyền/i.test(name) ? 'jewelry' : 'apparel'), category: known?.category || (/vòng|nhẫn|khuyên|hoa tai|dây chuyền/i.test(name) ? 'Trang sức' : 'Trang phục'), inStock: true });
  }
  function renderCardActions(card,p) {
    if (card.matches('[data-component-type="wishlist-item"],.wishlist-item-row') || card.closest('#wishlist-items-list,#cart-items-list,#checkout-items-list,#huna-global-mini-cart')) return;
    card.querySelectorAll('a,button,span').forEach(el=>{if(el.closest('.huna-card-actions'))return;const label=el.textContent.trim();if(['Thử đồ ảo','Thử ảo ngay','Xem chi tiết'].includes(label)&&!el.querySelector('a,button')){const control=el.closest('a,button')||el;control.remove();}});
    let area=card.querySelector('.huna-card-actions');if(!area){area=document.createElement('div');area.className='huna-card-actions';card.append(area);}
    const href=detailURL(p);const enabled=p.tryon===true&&['apparel','jewelry'].includes(p.group);
    const tryURL=router.url('virtual-tryon-clothing','?product='+encodeURIComponent(p.id)+'&type='+(p.group==='jewelry'?'jewelry':'clothing')+'&tab='+p.group);
    const tryLabel=p.group==='jewelry'?'Thử trang sức ảo':'Thử trang phục ảo';const html=(enabled?'<a class="huna-card-tryon" href="'+tryURL+'"><span class="material-symbols-outlined" aria-hidden="true">auto_awesome</span>'+tryLabel+'</a>':'')+'<a class="huna-card-detail" href="'+href+'">Xem chi tiết</a>';
    if(area.innerHTML!==html)area.innerHTML=html;
    card.querySelectorAll('footer').forEach(f=>{if(!f.textContent.trim()&&!f.querySelector('a,button'))f.remove();});
    card.classList.add('huna-product-card');
  }
  const cardStyle=document.createElement('style');cardStyle.textContent='.huna-product-card{display:flex;flex-direction:column;height:100%}.huna-card-actions{display:flex;flex-direction:column;gap:12px;padding-top:12px;margin-top:auto;width:100%}.huna-card-actions a{display:flex;justify-content:center;align-items:center;gap:6px;width:100%;box-sizing:border-box;height:52px;min-height:52px;padding:0 16px;border-radius:9999px;font-size:14px;font-weight:600;text-align:center;line-height:20px}.huna-card-detail{background:#fffaf8;border:1px solid #c68e9b;color:#382c32}.huna-card-tryon{background:#c68e9b;color:#fff;border:1px solid #c68e9b}.huna-card-actions a:hover{filter:brightness(.97)}.huna-card-actions a:focus-visible{outline:2px solid #965e6e;outline-offset:3px}.huna-card-actions .material-symbols-outlined{font-size:18px}';document.head.append(cardStyle);
  function prepareCards() {
    document.querySelectorAll('main article, #live-search-grid article').forEach(card => {
      if (card.matches('[data-component-type="wishlist-item"],.wishlist-item-row') || card.closest('#cart-items-list,#wishlist-items-list,#checkout-items-list,#huna-global-mini-cart')) return;
      if (!card.querySelector('a[href*="product-detail-clothing"], .wishlist-toggle-btn, button[aria-label*="yêu thích"]')) return;
      const p = cardProduct(card);
      if (!p) return;
      card.dataset.productId = p.id;
      renderCardActions(card,p);
      card.querySelectorAll('a[href*="product-detail-clothing"]').forEach(a => a.href = detailURL(p));
      card.querySelectorAll('a[href*="try-on-clothing"]').forEach(a => {
        const url = new URL(a.href); url.searchParams.set('product', p.id); a.href = url.href;
      });
    });
  }
  prepareCards();
  // Product detail recommendations use the same product registry and ID based route as catalog cards.
  if ($('related-products')) {
    $('related-products').querySelectorAll('article').forEach(card => {
      const p = cardProduct(card); if (!p) return;
      const image = card.querySelector('img');
      if (image) {
        image.src = p.image || image.src;
        image.alt = p.name;
        if (image.parentElement.tagName !== 'A') {
          const link = document.createElement('a');
          link.href = detailURL(p); link.className = 'absolute inset-0 z-0 block';
          image.before(link); link.append(image);
        } else image.parentElement.href = detailURL(p);
      }
      const title = card.querySelector('h3,h4');
      if (title) { const link=document.createElement('a');link.href=detailURL(p);link.className='text-inherit hover:text-light-primary-container';link.textContent=p.name;title.replaceChildren(link); }
      card.dataset.productId=p.id;
    });
  }
  save();
  // Dynamic sliders/search generate cards after page load. Do not observe style/attribute changes.
  let pending = false;
  new MutationObserver(records => {
    if (!records.some(r => [...r.addedNodes].some(n => n.nodeType === 1 && (n.matches?.('article') || n.querySelector?.('article'))))) return;
    if (!pending) { pending = true; queueMicrotask(() => { prepareCards(); pending = false; }); }
  }).observe(document.body, { childList: true, subtree: true });

  // Capture only controls whose exported handlers were DOM-only. One action owns each click.
  document.addEventListener('click', e => {
    const btn = e.target.closest('button,a');
    if (!btn) return;
    if (btn.dataset.hunaUnavailable) {
      e.preventDefault(); api.toast('Chức năng này chưa có màn hình trong bản export.', 'warning'); return;
    }
    if (btn.dataset.hunaTop) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const card = btn.closest('article[data-product-id]');
    const isWish = btn.matches('.wishlist-toggle-btn, button[aria-label*="yêu thích"], button[title*="yêu thích"]');
    const isAdd = btn.matches('.add-to-cart-btn') || /thêm (vào )?giỏ/i.test(btn.textContent);
    if (card && (isWish || isAdd)) {
      const p = find(card.dataset.productId); if (!p || btn.disabled) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (isWish) {
        const active = api.toggleWishlist(p.id, p.name);
        btn.setAttribute('aria-pressed', String(active));
        const icon = btn.querySelector('.material-symbols-outlined');
        if (icon) icon.style.fontVariationSettings = `'FILL' ${active ? 1 : 0}, 'wght' 400`;
      } else api.addToCart({ ...p, qty: 1, selected: true });
    }
    if (btn.id === 'logout-confirm-btn') {
      window.HunaAuth?.logout(); api.getState().user.loggedIn = false; api.getState().user.userId = null; save();
    }
  }, true);

  // Product detail: native gallery/variant/quantity/tabs are kept; purchase actions share state.
  if ($('product-info-panel')) {
    const id = new URLSearchParams(location.search).get('id');
    if(id&&!find(id)){const panel=$('product-info-panel');document.querySelectorAll('h1').forEach(el=>el.textContent='Không tìm thấy sản phẩm');panel.innerHTML='<h1>Không tìm thấy sản phẩm</h1><p>Sản phẩm này chưa có dữ liệu trong website.</p>';return;}
    const p = find(id) || register(cardProduct(document.querySelector('#product-info-panel')) || {
      id: 'blazer_france', name: 'Áo Blazer Linen Pháp', price: '2.890.000₫', priceNum: 2890000,
      image: $('gallery-main-image').getAttribute('src'), variant: 'Be Cát / M', group: 'apparel'
    });
    if (id && find(id)) {
      document.querySelectorAll('h1').forEach(el=>el.textContent=p.name);
      const panel = $('product-info-panel');
      const title = panel.querySelector('h1,h2'); if (title) title.textContent = p.name;
      const priceNode = [...panel.querySelectorAll('span,p')].find(el => /^[\d.,]+[₫đ]$/.test(el.textContent.trim()));
      if (priceNode) priceNode.textContent = p.price;
      const category=panel.querySelector('span.uppercase');if(category)category.textContent=p.category||(p.group==='jewelry'?'Trang sức':'Trang phục');
      panel.querySelectorAll('.line-through').forEach(el=>el.hidden=true);
      if(p.id.startsWith('huna-')){const summary=panel.querySelector(':scope > p');if(summary)summary.textContent=p.description||'Chưa có mô tả chi tiết cho sản phẩm này.';}
      if($('virtual-tryon-btn'))$('virtual-tryon-btn').hidden=p.tryon!==true;
      if (p.group === 'jewelry') {
        const sizes = /nhẫn/i.test(p.name) ? ['5','6','7','8','9'] : ['Freesize','Freesize','Freesize','Freesize','Freesize'];
        document.querySelectorAll('.size-btn').forEach((btn,i) => {btn.dataset.size=sizes[i] || 'Freesize';btn.textContent=btn.dataset.size;});
        text('selected-size-label', document.querySelector('.size-btn[aria-checked="true"]')?.dataset.size || sizes[0]);
        const materials=['Vàng 18K','Vàng Hồng 18K','Bạc'];
        document.querySelectorAll('.color-swatch').forEach((btn,i)=>{btn.dataset.color=materials[i%materials.length];btn.setAttribute('aria-label',btn.dataset.color);});
        text('selected-color-label','Vàng 18K');
      }
      const desc = $('panel-description')?.querySelector('p');
      if (desc && p.id !== 'blazer_france') desc.textContent = p.description || 'Chưa có mô tả chi tiết cho sản phẩm này.';
      document.querySelectorAll('nav[aria-label="Breadcrumb"] a[href*="clothing-list"]').forEach(a => { if(p.group === 'jewelry') a.href=router.url('02.03_danh_s_ch_trang_s_c_default_desktop'); });
      $('gallery-main-image').src = p.image; $('gallery-main-image').alt = p.name;
      $('zoom-modal-image').src = p.image;
      // Variants use the existing picker; gallery images must belong to the selected product.
      $('gallery-thumbnails')?.querySelectorAll('img').forEach(img => { img.src = p.image; });
      $('gallery-thumbnails')?.querySelectorAll('[data-gallery-src]').forEach(el => el.dataset.gallerySrc = p.image);
      if(p.id.startsWith('huna-')) {
        // Export cards only provide summary fields. Never inherit sample-specific specifications.
        const description=$('panel-description');if(description){description.replaceChildren(Object.assign(document.createElement('p'),{className:'font-body text-body-md text-light-on-surface-variant',textContent:p.description||'Chưa có mô tả chi tiết cho sản phẩm này.'}));}
        const material=$('panel-material')||$('panel-care');if(material)material.textContent='Chưa có thông tin chất liệu và bảo quản cho sản phẩm này.';
        const rating=$('rating-jump-link');if(rating)rating.hidden=true;
        text('stock-status-text','Chưa có thông tin số lượng tồn kho.');
        document.querySelectorAll('.size-btn,.color-swatch').forEach(btn=>{btn.disabled=true;btn.hidden=true;});
        text('selected-color-label','Chưa có dữ liệu');text('selected-size-label','Chưa có dữ liệu');
      }
      document.title = p.name + ' — Huna';
    }
    const current = () => ({ ...p, variant: `${$('selected-color-label')?.textContent.trim() || ''} / ${$('selected-size-label')?.textContent.trim() || ''}`, qty: Number($('qty-value').textContent) || 1, selected: true });
    document.addEventListener('click', e => {
      const btn = e.target.closest('#add-to-cart-btn, #pdp-wishlist-btn, #buy-now-btn, #virtual-tryon-btn');
      if (!btn || btn.disabled) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (btn.id === 'pdp-wishlist-btn') {
        const active = api.toggleWishlist(p.id, p.name);
        btn.setAttribute('aria-pressed', String(active));
        $('pdp-wishlist-icon').style.fontVariationSettings = `'FILL' ${active ? 1 : 0}, 'wght' 400`;
      } else if (btn.id === 'virtual-tryon-btn') {
        api.getState().tryonProductId = p.id; save();
        router.go('03.01_ph_ng_th_o_full_design_desktop', '?tab=' + (p.group === 'jewelry' ? 'jewelry' : 'apparel') + '&product=' + encodeURIComponent(p.id));
      } else {
        if (current().variant.includes('Chưa chọn')) { api.toast('Vui lòng chọn biến thể sản phẩm.', 'warning'); return; }
        api.addToCart(current());
        if (btn.id === 'buy-now-btn') {
          api.getState().cart.forEach(i => { i.selected = i.id === p.id && i.variant === current().variant; }); save();
          router.go('04.03_thanh_to_n_default_desktop');
        }
      }
    }, true);
    ['selected-color-label', 'selected-size-label', 'qty-value'].forEach(id => {
      if ($(id)) new MutationObserver(() => { api.getState().productVariant = current(); save(); }).observe($(id), { childList: true });
    });
  }

  // Render shared cart using the exported row template. Existing quantity/filter/coupon handlers remain.
  const cartList = $('cart-items-list');
  if (cartList) {
    const template = cartList.querySelector('.cart-item-row').cloneNode(true);
    function renderCart() {
      cartList.replaceChildren(...api.getState().cart.map((p, idx) => {
        const row = template.cloneNode(true); row.dataset.stateIndex = idx;
        row.dataset.unitPrice = p.priceNum; row.dataset.itemId = p.id;
        const img = row.querySelector('img'); img.src = p.image; img.alt = p.name;
        row.querySelectorAll('a').forEach(a => { a.href = detailURL(p); if (!a.querySelector('img')) a.textContent = p.name; });
        row.querySelector('p').textContent = p.variant;
        row.querySelector('.qty-value').textContent = p.qty;
        row.querySelector('.cart-item-checkbox').checked = p.selected !== false;
        const columns = row.children; columns[1].lastElementChild.textContent = p.price;
        row.querySelector('.item-subtotal').textContent = money(p.priceNum * p.qty);
        return row;
      }));
      if (!api.getState().cart.length) {
        $('cart-filled-layout').classList.add('hidden'); $('cart-empty-state').classList.remove('hidden'); $('cart-empty-state').classList.add('flex');
      }
      cartList.dispatchEvent(new Event('change', { bubbles: true }));
      api.getState().cart.forEach((p, idx) => { const row = cartList.children[idx]; if (row) row.querySelector('.cart-item-checkbox').checked = p.selected !== false; });
      cartList.querySelector('.cart-item-checkbox')?.dispatchEvent(new Event('change', { bubbles: true }));
    }
    renderCart();
    function persistCart() {
      api.getState().cart = [...cartList.querySelectorAll('.cart-item-row')].map(row => ({
        ...api.getState().cart[Number(row.dataset.stateIndex)],
        qty: Number(row.querySelector('.qty-value').textContent), selected: row.querySelector('.cart-item-checkbox').checked
      }));
      [...cartList.children].forEach((row, i) => row.dataset.stateIndex = i);
      save();
    }
    cartList.addEventListener('click', () => queueMicrotask(persistCart));
    cartList.addEventListener('change', persistCart);
    $('select-all-checkbox').addEventListener('change', persistCart);
    $('remove-selected-btn').addEventListener('click', persistCart);
    $('checkout-btn').addEventListener('click', () => {
      persistCart(); if (api.selectedItems().length) router.go('04.03_thanh_to_n_default_desktop');
    });
  }

  const wishList = $('wishlist-items-list');
  if (wishList) {
    const templates = [...wishList.querySelectorAll('.wishlist-item-row')].map(row => row.cloneNode(true));
    function renderWishlist() {
      wishList.replaceChildren(...api.getState().wishlist.map(id => find(id)).filter(Boolean).map(p => {
        const exact = templates.find(row => row.querySelector('[data-design-text-token="title-md"]')?.textContent.trim() === p.name);
        const needsOptions = p.requiresOptions === true || (p.requiresOptions !== false && (p.group === 'apparel' || /nhẫn/i.test(p.name)));
        const template = exact || templates[p.inStock === false ? 3 : needsOptions ? 1 : 0];
        const row = template.cloneNode(true); row.dataset.wishId = p.id;
        const img = row.querySelector('img'); img.src = p.image; img.alt = p.name;
        row.querySelectorAll('a').forEach(a => { a.href = detailURL(p); if (a.hasAttribute('data-design-text-token')) a.textContent = p.name; });
        row.querySelector('.wishlist-remove').setAttribute('aria-label', 'Xóa ' + p.name + ' khỏi danh sách yêu thích');
        const category = row.querySelector('[data-design-text-token="label-sm"].uppercase');if(category)category.textContent=p.group === 'jewelry' ? 'Trang sức' : 'Trang phục';
        const prices = [...row.querySelectorAll('.tabular-nums')];if(prices[0])prices[0].textContent=p.price;
        if(!exact){prices.slice(1).forEach(el=>el.remove());row.querySelectorAll('span').forEach(el=>{if(/^-[\d]+%$/.test(el.textContent.trim()))el.remove();});}
        const stock = [...row.querySelectorAll('span')].find(el=>/•\s*(Còn hàng|Hết hàng)/.test(el.textContent));if(stock)stock.textContent=p.inStock === false?'• Hết hàng':'• Còn hàng';
        const action = row.lastElementChild;const sourceButton=templates[0].querySelector('.wishlist-add-cart');
        if(p.inStock === false){action.replaceChildren(templates[3].lastElementChild.firstElementChild.cloneNode(true));img.classList.add('grayscale');}
        else if(needsOptions){const link=templates[1].lastElementChild.firstElementChild.cloneNode(true);link.href=detailURL(p);action.replaceChildren(link);img.classList.remove('grayscale');}
        else{const button=sourceButton.cloneNode(true);button.dataset.productName=p.name;action.replaceChildren(button);img.classList.remove('grayscale');}
        return row;
      }));
      const empty = !wishList.children.length;
      $('wishlist-filled-section').classList.toggle('hidden', empty);
      $('wishlist-empty-state').classList.toggle('hidden', !empty);
      text('wishlist-count-pill', '(' + wishList.children.length + ' sản phẩm)'); api.syncBadges();
    }
    renderWishlist();
    wishList.addEventListener('click', e => {
      const btn = e.target.closest('.wishlist-remove,.wishlist-add-cart'); if (!btn) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const p = find(btn.closest('[data-wish-id]').dataset.wishId);
      if (btn.matches('.wishlist-remove')) { api.toggleWishlist(p.id, p.name); renderWishlist(); }
      else api.addToCart({ ...p, qty: 1, selected: true });
    }, true);
  }
  // The explicit empty frames reflect shared data when revisited, while remaining preserved as source states.
  if (/04\.01_.*_empty_/.test(location.pathname) && api.getState().wishlist.length) router.go('04.01_s_n_ph_m_y_u_th_ch_filled_desktop', location.search);
  if (/04\.02_gi_h_ng_empty_/.test(location.pathname) && api.getState().cart.length) router.go('04.02_gi_h_ng_filled_desktop', location.search);

  function renderOrderItems(list, items) {
    if (!list) return;
    const original = list.firstElementChild?.cloneNode(true);
    if (!original) return;
    list.replaceChildren(...items.map(item => {
      const catalogProduct = getProducts().find(p => p.id === item.id) || getProducts().find(p => p.name === item.name);
      const p = { ...(catalogProduct || {}), ...item, image: item.image || catalogProduct?.image || (item.group === 'jewelry' ? api.catalog.find(x=>x.group==='jewelry')?.image : api.catalog.find(x=>x.group!=='jewelry')?.image) };
      const row = original.cloneNode(true);
      const img = row.querySelector('img'); if (img) { img.src = p.image; img.alt = p.name; const link=img.closest('a');if(link)link.href=detailURL(p);else{const a=document.createElement('a');a.href=detailURL(p);a.className='block shrink-0';img.before(a);a.append(img);} }
      const name = row.querySelector('[data-design-text-token="title-sm"],h3,h4'); if (name) { if(name.tagName==='A'){name.href=detailURL(p);name.textContent=p.name;}else{const a=document.createElement('a');a.href=detailURL(p);a.textContent=p.name;a.className='font-body text-title-sm font-semibold text-light-on-surface hover:text-light-primary-container';name.replaceChildren(a);} }
      const texts = [...row.querySelectorAll('span,p')];
      const price = texts.reverse().find(el => /[\d.]+[₫đ]/.test(el.textContent)); if (price) price.textContent = money(p.priceNum * p.qty);
      const qty = texts.find(el => /^(SL|Số lượng)/.test(el.textContent.trim())); if (qty) qty.textContent = 'Số lượng: ' + p.qty;
      const variant = texts.find(el => /Màu:|Size:/.test(el.textContent)); if (variant) variant.textContent = p.variant + ' • SL: ' + p.qty;
      const unit = texts.find(el => /^Đơn giá:/.test(el.textContent.trim())); if (unit) unit.textContent = 'Đơn giá: ' + money(p.priceNum) + ' × ' + p.qty;
      return row;
    }));
  }
  window.HunaViews = { renderOrderItems };
  if ($('checkout-items-list')) {
    renderOrderItems($('checkout-items-list'), api.selectedItems());
    text('summary-subtotal', money(api.selectedItems().reduce((sum, p) => sum + p.priceNum * p.qty, 0)));
    if (!api.selectedItems().length) {
      $('place-order-btn').disabled = true;
      api.toast('Vui lòng chọn sản phẩm trong giỏ hàng trước khi thanh toán.', 'warning');
    }
  }

  // OTP states reuse the real exported OTP controller; values are fictional and no email is sent.
  if ($('otp-form')) {
    const hint = document.createElement('p'); hint.className = 'font-body text-body-sm text-light-on-surface-variant';
    hint.textContent = 'Demo Email OTP: 123456. Không gửi email thật.'; $('otp-form').prepend(hint);
  }
  // Keyboard and overlay accessibility, preserving scroll and returning focus to the opener.
  let lastFocus = null;
  document.addEventListener('click', e => { if (e.target.closest('header button')) lastFocus = e.target.closest('button'); }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('#huna-confirm-modal').forEach(el => el.remove());
      document.querySelectorAll('#zoom-modal,#size-guide-modal').forEach(el => { el.classList.add('hidden'); el.classList.remove('flex'); });
      lastFocus?.focus({ preventScroll: true });
    }
    if (e.key === 'Enter' && e.target.matches('[data-huna-unavailable]')) e.target.click();
    if (e.key === 'Tab') {
      const modal = [...document.querySelectorAll('[aria-modal="true"]')].reverse().find(el => el.getClientRects().length && !el.closest('.hidden'));
      if (!modal) return;
      const controls = [...modal.querySelectorAll('a[href],button,input,select,[tabindex="0"]')].filter(el => !el.disabled && el.getClientRects().length);
      if (!controls.length) return;
      const first = controls[0], last = controls.at(-1);
      if (e.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('storage', e => { if (e.key === 'huna_proto_state_v1') location.reload(); });
})();
