/* Bộ điều khiển mở rộng hành vi trang mà không làm thay đổi bố cục hay design token. */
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
    // Bảo toàn đúng sản phẩm hiển thị trên thẻ nguồn, bao gồm hình ảnh và giá bán gốc.
    return register({ ...(known || {}), id: known?.id || slug(name), name, image, price,
      priceNum: Number(price.replace(/[^\d]/g, '')), variant: known?.variant || 'Tiêu chuẩn',
      group: known?.group || (/vòng|nhẫn|khuyên|hoa tai|dây chuyền/i.test(name) ? 'jewelry' : 'apparel'), category: known?.category || (/vòng|nhẫn|khuyên|hoa tai|dây chuyền/i.test(name) ? 'Trang sức' : 'Trang phục'), inStock: true });
  }
  const normalizeName = s => String(s || '').trim().toLocaleLowerCase('vi-VN');
  function readAdminTryOnState() {
    try {
      const raw = localStorage.getItem('huna_admin_phase01_v1');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
  function resolveTryOnSupport(p, card) {
    const admin = readAdminTryOnState();
    const adminProducts = Array.isArray(admin?.products) ? admin.products : [];
    const matchedAdmin = adminProducts.find(item =>
      (p.id && item.id === p.id) ||
      (p.sku && item.sku && normalizeName(item.sku) === normalizeName(p.sku)) ||
      (p.name && item.name && normalizeName(item.name) === normalizeName(p.name))
    );
    const group = matchedAdmin?.kind === 'Trang sức' ? 'jewelry'
      : matchedAdmin?.kind === 'Trang phục' ? 'apparel'
      : (p.group === 'jewelry' || p.group === 'apparel' ? p.group : null);
    if (!group) return { group: null, enabled: false, upload: false, camera: false };

    const groupCfg = admin?.config?.[group === 'jewelry' ? 'jewelry' : 'clothing'];
    if (groupCfg && groupCfg.enabled === false) {
      return { group, enabled: false, upload: false, camera: false };
    }

    let upload = false;
    let camera = false;
    if (matchedAdmin) {
      upload = Boolean(matchedAdmin.upload);
      camera = Boolean(matchedAdmin.camera);
    } else if (typeof p.upload === 'boolean' || typeof p.camera === 'boolean') {
      upload = Boolean(p.upload);
      camera = Boolean(p.camera);
    } else if (Array.isArray(p.methods) || Array.isArray(p.tryonMethods)) {
      const methods = p.methods || p.tryonMethods;
      upload = methods.includes('image') || methods.includes('upload');
      camera = methods.includes('camera');
    } else if (card?.dataset?.tryonUpload !== undefined || card?.dataset?.tryonCamera !== undefined) {
      upload = card.dataset.tryonUpload === 'true';
      camera = card.dataset.tryonCamera === 'true';
    } else if (p.tryon === true) {
      upload = true;
      camera = true;
    }

    return { group, enabled: upload || camera, upload, camera };
  }
  function annotateCardLayout(card) {
    const media = card.querySelector('.aspect-square');
    if (media) {
      media.classList.add('huna-card-media');
      if (media.parentElement && media.parentElement !== card) {
        media.parentElement.classList.add('huna-card-body');
      }
    }
    const title = card.querySelector('h3, h4, a[data-design-text-token="title-md"]');
    if (title) {
      title.classList.add('huna-card-title');
      if (title.classList.contains('line-clamp-1') || card.closest('#live-search-grid')) {
        title.classList.add('huna-card-title--single');
      }
      const info = title.parentElement;
      if (info && info !== card) {
        info.classList.add('huna-card-info');
        const category = info.querySelector('span.uppercase');
        if (category) category.classList.add('huna-card-category');
        const desc = info.querySelector('p');
        if (desc) {
          desc.classList.add('huna-card-desc');
          if (desc.classList.contains('line-clamp-3')) desc.classList.add('huna-card-desc--3');
        }
        const priceEl = [...info.querySelectorAll('span,p')].find(el => /^\s*[\d.,]+\s*[₫đ]\s*$/.test(el.textContent));
        if (priceEl?.parentElement && priceEl.parentElement !== info) {
          priceEl.parentElement.classList.add('huna-card-price');
        }
      }
    }
  }
  function renderCardActions(card,p) {
    if (card.matches('[data-component-type="wishlist-item"],.wishlist-item-row') || card.closest('#wishlist-items-list,#cart-items-list,#checkout-items-list,#huna-global-mini-cart')) return;
    card.querySelectorAll('a,button,span').forEach(el=>{if(el.closest('.huna-card-actions'))return;const label=el.textContent.trim();if(['Thử đồ ảo','Thử ảo ngay','Thử trang phục ảo','Thử trang sức ảo','Xem chi tiết'].includes(label)&&!el.querySelector('a,button')){const control=el.closest('a,button')||el;control.remove();}});
    annotateCardLayout(card);
    const href=detailURL(p);
    card.classList.add('huna-product-card','huna-product-card--unified');

    const media=card.querySelector('.huna-card-media');
    if(media){
      const img=media.querySelector('img');
      if(img){
        const existingMediaLink=img.closest('a');
        if(existingMediaLink){
          existingMediaLink.href=href;
          existingMediaLink.classList.add('huna-card-media-link');
        }else{
          const link=document.createElement('a');
          link.href=href;
          link.className='huna-card-media-link huna-card-media-link--overlay';
          img.before(link);
          link.append(img);
        }
      }
      media.querySelectorAll('.wishlist-toggle-btn, button[aria-label*="yêu thích"], button[title*="yêu thích"]').forEach(w=>{w.style.zIndex='10';});
    }

    const titleEl=card.querySelector('.huna-card-title');
    if(titleEl){
      if(titleEl.tagName==='A'){
        titleEl.href=href;
        titleEl.classList.add('huna-card-title-link');
      }else{
        let titleLink=titleEl.querySelector('a');
        if(!titleLink){
          titleLink=document.createElement('a');
          titleLink.href=href;
          titleLink.textContent=titleEl.textContent.trim();
          titleEl.replaceChildren(titleLink);
        }else{
          titleLink.href=href;
        }
        titleLink.classList.add('huna-card-title-link');
      }
    }

    card.querySelectorAll('[aria-label="Tùy chọn màu sắc"] > *').forEach(sw=>{sw.classList.add('huna-card-swatch');});

    let area=card.querySelector('.huna-card-actions');
    const tryOn=resolveTryOnSupport(p,card);
    const group=tryOn.group||p.group;
    const enabled=tryOn.enabled;
    const methodParam=tryOn.upload?'image':(tryOn.camera?'camera':'image');
    const tryURL=router.url('virtual-tryon-clothing','?product='+encodeURIComponent(p.id)+'&type='+(group==='jewelry'?'jewelry':'clothing')+'&tab='+group+'&method='+methodParam);
    const tryLabel=group==='jewelry'?'Thử trang sức ảo':'Thử trang phục ảo';

    if(!enabled){
      if(area) area.remove();
    }else{
      if(!area){area=document.createElement('div');area.className='huna-card-actions huna-card-actions--single';card.append(area);}
      else{area.className='huna-card-actions huna-card-actions--single';}
      const stateKey=[p.id,group,methodParam].join(':');
      if(area.dataset.cardState!==stateKey){
        area.dataset.cardState=stateKey;
        area.innerHTML='<a class="huna-card-tryon" href="'+tryURL+'"><span class="material-symbols-outlined" aria-hidden="true">auto_awesome</span>'+tryLabel+'</a>';
      }
    }
    card.querySelectorAll('footer').forEach(f=>{if(!f.textContent.trim()&&!f.querySelector('a,button'))f.remove();});
  }
  const cardStyle=document.createElement('style');cardStyle.textContent='.huna-product-card{display:flex;flex-direction:column;height:100%;align-self:stretch;min-height:0!important}#product-slider-track>.huna-product-card,#personalized-slider-track>.huna-product-card{height:auto}.huna-card-body{display:flex;flex-direction:column;flex:1 1 auto;min-height:0}.huna-card-media{position:relative;flex-shrink:0;width:100%}.huna-card-media-link{cursor:pointer}.huna-card-media-link--overlay{position:absolute;inset:0;z-index:0;display:block;width:100%;height:100%}.huna-card-media .wishlist-toggle-btn,.huna-card-media button[aria-label*="yêu thích"]{position:relative;z-index:10;cursor:pointer}.huna-card-media > div.absolute,.huna-card-media > .self-start.justify-self-end{z-index:10;pointer-events:none}.huna-card-info{display:flex;flex-direction:column;flex:1 1 auto;min-height:0}.huna-card-category{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:16px;min-height:16px}.huna-card-title{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:24px;min-height:48px;width:100%;max-width:none;white-space:normal;word-break:normal;overflow-wrap:normal}.huna-card-title--single{-webkit-line-clamp:1;min-height:24px}.huna-card-title-link{display:block;width:100%;cursor:pointer;color:inherit;text-decoration:none!important;transition:color .2s ease}.huna-card-title-link:hover{color:#965e6e;text-decoration:none!important}.huna-card-desc{line-height:24px;min-height:48px;width:100%;max-width:none;white-space:normal;word-break:normal;overflow-wrap:normal}.huna-card-desc--3{min-height:72px}.huna-card-price{min-height:24px;align-items:baseline}.huna-card-swatch{cursor:pointer;transition:transform .15s ease}.huna-card-swatch:hover{transform:scale(1.12)}.huna-card-actions{display:grid;grid-template-rows:52px;gap:0;padding-top:12px;margin-top:auto;width:100%}.huna-card-actions a{display:flex;justify-content:center;align-items:center;gap:6px;width:100%;box-sizing:border-box;height:52px;min-height:52px;padding:0 16px;border-radius:var(--radius-default,10px);font-size:14px;font-weight:600;text-align:center;line-height:20px;text-decoration:none}.huna-card-tryon{grid-row:1;background:#c68e9b;color:#fff;border:1px solid #c68e9b}.huna-card-actions a:hover{filter:brightness(.97)}.huna-card-actions a:focus-visible{outline:2px solid #965e6e;outline-offset:3px}.huna-card-actions .material-symbols-outlined{font-size:18px;flex-shrink:0}@media(max-width:639px){.huna-card-actions a{padding:0 12px;line-height:18px}}';document.head.append(cardStyle);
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
  // Sản phẩm gợi ý ở trang chi tiết dùng chung sổ đăng ký sản phẩm và route theo ID như danh mục.
  if ($('related-products')) {
    $('related-products').querySelectorAll('article').forEach(card => {
      const p = cardProduct(card); if (!p) return;
      const image = card.querySelector('img');
      if (image) {
        image.src = p.image || image.src;
        image.alt = p.name;
      }
      card.dataset.productId=p.id;
    });
  }
  // Chỉ chuẩn hóa thẻ sản phẩm trong bộ nhớ khi tải trang, không ghi localStorage hàng loạt để tránh vòng lặp đồng bộ giữa các tab.
  // Slider và kết quả tìm kiếm tạo Product Card sau khi tải trang; không theo dõi thay đổi style/thuộc tính.
  let pending = false;
  const cardObserver = new MutationObserver(records => {
    if (!records.some(r => [...r.addedNodes].some(n => n.nodeType === 1 && (n.matches?.('article') || n.querySelector?.('article'))))) return;
    if (!pending) { pending = true; queueMicrotask(() => { prepareCards(); pending = false; }); }
  });
  cardObserver.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('pagehide', () => cardObserver.disconnect(), { once: true });

  // Chỉ bắt sự kiện cho các nút vốn chỉ xử lý DOM cục bộ để mỗi click có một hành động duy nhất.
  document.addEventListener('click', e => {
    const swatch = e.target.closest('.huna-card-swatch, [aria-label="Tùy chọn màu sắc"] > *');
    if (swatch && swatch.closest('article[data-product-id]')) {
      e.preventDefault(); e.stopPropagation();
      const group = swatch.parentElement;
      if (group) {
        group.querySelectorAll('.huna-card-swatch, [aria-label="Tùy chọn màu sắc"] > *').forEach(s => s.classList.remove('ring-2', 'ring-offset-1', 'ring-light-on-surface'));
      }
      swatch.classList.add('ring-2', 'ring-offset-1', 'ring-light-on-surface');
      return;
    }
    const btn = e.target.closest('button,a');
    if (!btn) return;
    if (btn.dataset.hunaUnavailable) {
      e.preventDefault(); api.toast('Chức năng này chưa có màn hình trong bản export.', 'warning'); return;
    }
    if (btn.dataset.hunaTop) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const card = btn.closest('article[data-product-id]');
    if (btn.matches('.huna-card-tryon')) {
      e.stopPropagation();
    }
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

  // Trang chi tiết sản phẩm: giữ nguyên thư viện ảnh/biến thể/số lượng/tab; các nút mua hàng dùng chung trạng thái.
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
      $('gallery-main-image').src = p.image; $('gallery-main-image').alt = p.name;
      $('zoom-modal-image').src = p.image;
      // Biến thể dùng bộ chọn sẵn có; ảnh thư viện phải khớp đúng với sản phẩm đang chọn.
      $('gallery-thumbnails')?.querySelectorAll('img').forEach(img => { img.src = p.image; });
      $('gallery-thumbnails')?.querySelectorAll('[data-gallery-src]').forEach(el => el.dataset.gallerySrc = p.image);
      if(p.id.startsWith('huna-')) {
        // Thẻ sản phẩm chỉ chứa thông tin tóm tắt, không kế thừa thông số riêng của sản phẩm mẫu khác.
        const description=$('panel-description');if(description){description.replaceChildren(Object.assign(document.createElement('p'),{className:'font-body text-body-md text-light-on-surface-variant',textContent:p.description||'Chưa có mô tả chi tiết cho sản phẩm này.'}));}
        const material=$('panel-material')||$('panel-care');if(material)material.textContent='Chưa có thông tin chất liệu và bảo quản cho sản phẩm này.';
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
      if ($(id)) {
        const variantObserver = new MutationObserver(() => {
          const next = current();
          const prev = api.getState().productVariant;
          if (JSON.stringify(prev) !== JSON.stringify(next)) {
            api.getState().productVariant = next;
            save();
          }
        });
        variantObserver.observe($(id), { childList: true });
        window.addEventListener('pagehide', () => variantObserver.disconnect(), { once: true });
      }
    });
  }

  // Hiển thị giỏ hàng dùng chung bằng mẫu dòng hiện có; giữ nguyên bộ xử lý số lượng, lọc và mã giảm giá.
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
    window.__HUNA_WISHLIST_MANAGED__ = true;
    const templates = [...wishList.querySelectorAll('.wishlist-item-row')].map(row => row.cloneNode(true));
    const addingLock = new Set();

    // Kiểm tra sản phẩm có biến thể dựa trên dữ liệu biến thể thực tế (không phân biệt cứng Trang phục / Trang sức)
    function getProductVariants(p) {
      if (!p) return { hasVariants: false, attributes: [], variants: [] };
      const catalogItem = api.catalog.find(x => x.id === p.id) || p;
      const variants = Array.isArray(p.variants) ? p.variants : (Array.isArray(catalogItem.variants) ? catalogItem.variants : []);
      const attributes = Array.isArray(p.attributes) ? p.attributes : (Array.isArray(catalogItem.attributes) ? catalogItem.attributes : []);
      return {
        hasVariants: variants.length > 0 && attributes.length > 0,
        attributes,
        variants
      };
    }

    function isProductOutOfStock(p) {
      if (!p || p.inStock === false) return true;
      const { hasVariants, variants } = getProductVariants(p);
      if (hasVariants) return !variants.some(v => Number(v.stock || 0) > 0);
      if (typeof p.stock === 'number') return p.stock <= 0;
      return false;
    }

    function createWishlistButton(p, outOfStock) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wishlist-add-cart huna-wishlist-cta' + (outOfStock ? ' is-out-of-stock' : '');
      btn.dataset.productName = p.name;
      btn.disabled = Boolean(outOfStock);
      btn.textContent = outOfStock ? 'Hết hàng' : 'Thêm vào giỏ hàng';
      return btn;
    }

    function openVariantModal(p) {
      document.getElementById('huna-wishlist-variant-modal')?.remove();
      const { attributes, variants } = getProductVariants(p);
      const selected = {};

      const backdrop = document.createElement('div');
      backdrop.id = 'huna-wishlist-variant-modal';
      backdrop.className = 'huna-variant-modal-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-labelledby', 'huna-variant-modal-title');

      const closeModal = () => backdrop.remove();

      const modal = document.createElement('div');
      modal.className = 'huna-variant-modal';
      modal.innerHTML = `
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <img src="${p.image}" alt="${p.name}" class="w-14 h-16 object-cover rounded-md border border-light-outline-variant shrink-0">
            <div class="min-w-0">
              <h3 id="huna-variant-modal-title" class="font-body text-title-md font-semibold text-light-on-surface truncate">${p.name}</h3>
              <p class="font-body text-body-md font-semibold text-light-primary-container tabular-nums">${p.price}</p>
            </div>
          </div>
          <button type="button" data-variant-close aria-label="Đóng hộp thoại chọn biến thể" class="inline-flex items-center justify-center w-8 h-8 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low">
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
          </button>
        </div>
        <div id="huna-variant-groups" class="flex flex-col gap-4"></div>
        <p id="huna-variant-stock-note" class="font-body text-body-sm text-light-on-surface-variant"></p>
        <p id="huna-variant-error" role="alert" class="hidden font-body text-label-sm text-light-error"></p>
        <div class="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
          <button type="button" data-variant-close class="px-4 h-10 rounded-md border border-light-outline-variant bg-light-background text-light-on-surface font-semibold text-sm hover:bg-light-surface-container-low">Hủy</button>
          <button type="button" id="huna-variant-confirm" class="huna-wishlist-cta">Thêm vào giỏ hàng</button>
        </div>
      `;

      const groupsEl = modal.querySelector('#huna-variant-groups');
      const stockNote = modal.querySelector('#huna-variant-stock-note');
      const errEl = modal.querySelector('#huna-variant-error');

      function findMatchingVariant() {
        if (!attributes.every(a => Boolean(selected[a.key]))) return null;
        return variants.find(v => attributes.every(a => v[a.key] === selected[a.key])) || null;
      }

      function isValueAvailable(attrKey, value) {
        return variants.some(v => {
          if (v[attrKey] !== value || Number(v.stock || 0) <= 0) return false;
          return attributes.every(a => a.key === attrKey || !selected[a.key] || v[a.key] === selected[a.key]);
        });
      }

      function renderGroups() {
        groupsEl.innerHTML = '';
        attributes.forEach(attr => {
          const validValues = attr.values.filter(val => variants.some(v => v[attr.key] === val));
          const section = document.createElement('div');
          section.className = 'flex flex-col gap-2';
          section.innerHTML = `<span class="font-body text-label-md font-semibold text-light-on-surface">${attr.label} <span class="text-light-error">*</span></span>`;
          const row = document.createElement('div');
          row.className = 'flex flex-wrap gap-2';
          validValues.forEach(val => {
            const btn = document.createElement('button');
            btn.type = 'button';
            const available = isValueAvailable(attr.key, val);
            btn.className = 'huna-variant-option-btn' + (selected[attr.key] === val ? ' is-selected' : '');
            btn.textContent = val;
            btn.disabled = !available;
            btn.setAttribute('aria-pressed', String(selected[attr.key] === val));
            btn.onclick = () => {
              selected[attr.key] = selected[attr.key] === val ? '' : val;
              errEl.classList.add('hidden');
              renderGroups();
            };
            row.appendChild(btn);
          });
          section.appendChild(row);
          groupsEl.appendChild(section);
        });

        const matched = findMatchingVariant();
        if (matched) {
          stockNote.textContent = Number(matched.stock || 0) > 0
            ? `Còn ${matched.stock} sản phẩm cho tùy chọn đã chọn.`
            : 'Biến thể này hiện đã hết hàng.';
        } else {
          stockNote.textContent = 'Vui lòng chọn đầy đủ thuộc tính sản phẩm.';
        }
      }

      modal.querySelectorAll('[data-variant-close]').forEach(btn => { btn.onclick = closeModal; });
      backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
      backdrop.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

      modal.querySelector('#huna-variant-confirm').onclick = () => {
        const missing = attributes.filter(a => !selected[a.key]);
        if (missing.length) {
          errEl.textContent = 'Vui lòng chọn ' + missing.map(a => a.label.toLowerCase()).join(' và ') + ' trước khi thêm vào giỏ hàng.';
          errEl.classList.remove('hidden');
          return;
        }
        const matched = findMatchingVariant();
        if (!matched || Number(matched.stock || 0) <= 0) {
          errEl.textContent = 'Biến thể bạn chọn hiện đã hết hàng. Vui lòng chọn tùy chọn khác.';
          errEl.classList.remove('hidden');
          return;
        }
        if (addingLock.has(p.id)) return;
        addingLock.add(p.id);
        const variantLabel = attributes.map(a => selected[a.key]).join(' / ');
        api.addToCart({ ...p, variant: variantLabel, qty: 1, selected: true });
        closeModal();
        setTimeout(() => addingLock.delete(p.id), 400);
      };

      renderGroups();
      backdrop.appendChild(modal);
      document.body.appendChild(backdrop);
    }

    function renderWishlist() {
      wishList.replaceChildren(...api.getState().wishlist.map(id => find(id)).filter(Boolean).map(p => {
        const exact = templates.find(row => row.querySelector('[data-design-text-token="title-md"]')?.textContent.trim() === p.name);
        const outOfStock = isProductOutOfStock(p);
        const template = exact || templates[outOfStock ? 3 : 0];
        const row = template.cloneNode(true);
        row.dataset.wishId = p.id;
        const img = row.querySelector('img');
        img.src = p.image;
        img.alt = p.name;
        img.classList.toggle('grayscale', outOfStock);
        row.querySelectorAll('a').forEach(a => { a.href = detailURL(p); if (a.hasAttribute('data-design-text-token')) a.textContent = p.name; });
        row.querySelector('.wishlist-remove').setAttribute('aria-label', 'Xóa ' + p.name + ' khỏi danh sách yêu thích');
        const category = row.querySelector('[data-design-text-token="label-sm"].uppercase');
        if (category) category.textContent = p.group === 'jewelry' ? 'Trang sức' : 'Trang phục';
        const prices = [...row.querySelectorAll('.tabular-nums')];
        if (prices[0]) prices[0].textContent = p.price;
        if (!exact) {
          prices.slice(1).forEach(el => el.remove());
          row.querySelectorAll('span').forEach(el => { if (/^-[\d]+%$/.test(el.textContent.trim())) el.remove(); });
        }
        const stock = [...row.querySelectorAll('span')].find(el => /•\s*(Còn hàng|Hết hàng)/.test(el.textContent));
        if (stock) stock.textContent = outOfStock ? '• Hết hàng' : '• Còn hàng';
        const action = row.lastElementChild;
        action.className = 'flex items-center justify-end shrink-0 self-center';
        action.replaceChildren(createWishlistButton(p, outOfStock));
        return row;
      }));
      const empty = !wishList.children.length;
      $('wishlist-filled-section').classList.toggle('hidden', empty);
      $('wishlist-empty-state').classList.toggle('hidden', !empty);
      text('wishlist-count-pill', '(' + wishList.children.length + ' sản phẩm)');
      api.syncBadges();
    }

    renderWishlist();
    wishList.addEventListener('click', e => {
      const btn = e.target.closest('.wishlist-remove,.wishlist-add-cart');
      if (!btn || btn.disabled) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const row = btn.closest('[data-wish-id]');
      const p = row ? find(row.dataset.wishId) : null;
      if (!p) return;

      if (btn.matches('.wishlist-remove')) {
        api.toggleWishlist(p.id, p.name);
        renderWishlist();
        return;
      }

      if (isProductOutOfStock(p)) {
        api.toast('Sản phẩm hiện đã hết hàng.', 'warning');
        return;
      }

      const { hasVariants } = getProductVariants(p);
      if (hasVariants) {
        openVariantModal(p);
        return;
      }

      // Chống thêm trùng khi người dùng click liên tục
      if (addingLock.has(p.id)) return;
      addingLock.add(p.id);
      btn.disabled = true;
      api.addToCart({ ...p, qty: 1, selected: true });
      setTimeout(() => {
        addingLock.delete(p.id);
        if (btn.isConnected) btn.disabled = false;
      }, 450);
    }, true);
  }
  // Các màn hình trạng thái trống phản ánh dữ liệu dùng chung khi quay lại nhưng vẫn bảo toàn làm trạng thái nguồn.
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

  // Các trạng thái OTP tái sử dụng bộ điều khiển OTP hiện có; mã chỉ mang tính giả lập và không gửi email thật.
  if ($('otp-form')) {
    const hint = document.createElement('p'); hint.className = 'font-body text-body-sm text-light-on-surface-variant';
    hint.textContent = 'Demo Email OTP: 123456. Không gửi email thật.'; $('otp-form').prepend(hint);
  }
  // Hỗ trợ truy cập bàn phím cho lớp phủ, giữ vị trí cuộn và trả focus về nút mở.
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
  window.addEventListener('storage', e => {
    // Đồng bộ trạng thái giữa các tab trong bộ nhớ, không gọi location.reload() để tránh vòng lặp tải lại trang liên tục
    if (e.key === 'huna_proto_state_v1') {
      api.syncFromStorage?.();
      prepareCards();
    }
    if (e.key === 'huna_admin_phase01_v1') prepareCards();
  });
})();
