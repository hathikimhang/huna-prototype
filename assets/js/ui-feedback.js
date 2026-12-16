/* Shared responsive navigation, footer and catalog drawer. */
(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const responsiveImages = new WeakSet();
  function prepareImage(img) {
    const src = img.getAttribute('src') || '';
    if (!src.includes('/assets/images/')) return;
    const keepEager = Boolean(img.closest('header,#hero-banner')) || /pexels-(7578401|36823005)\.jpg/i.test(src);
    if (!img.hasAttribute('loading')) img.loading = keepEager ? 'eager' : 'lazy';
    if (!img.hasAttribute('decoding')) img.decoding = 'async';
    if (/\.webp(?:\?|$)/i.test(src) && !/\/banners\//i.test(src) && !/\/virtual-tryon\//i.test(src) && !responsiveImages.has(img)) {
      const thumb = src.replace(/\.webp(?=\?|$)/i, '-600.webp');
      img.setAttribute('srcset', `${thumb} 600w, ${src} 1600w`);
      const setSizes = () => { const width = Math.ceil(img.getBoundingClientRect().width); if (width > 0) img.setAttribute('sizes', `${width}px`); };
      setSizes();
      if (window.ResizeObserver) new ResizeObserver(setSizes).observe(img);
      responsiveImages.add(img);
    }
  }
  $$('img').forEach(prepareImage);
  if (window.MutationObserver && document.body) {
    new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType !== 1) return;
      if (node.matches?.('img')) prepareImage(node);
      node.querySelectorAll?.('img').forEach(prepareImage);
    }))).observe(document.body, { childList: true, subtree: true });
  }
  const announcement = $('#announcement-bar');
  if(announcement){
    const text=$('p',announcement), shell=announcement.firstElementChild;
    if(text&&shell){
      const messages=['Khám phá bộ sưu tập Xuân – Hè 2027','Ưu đãi đến 20% cho các sản phẩm chọn lọc','Miễn phí vận chuyển cho đơn hàng từ 500.000đ','Trải nghiệm thử đồ ảo cùng công nghệ AI','Khám phá trang sức và trang phục mới mỗi tuần','Tỏa sáng theo phong cách riêng cùng HUNA','Đặt hàng qua Hotline: (028) 3839 9009','Mua sắm trực tuyến – Giao hàng toàn quốc'];
      text.classList.remove('text-balance');text.classList.add('huna-announcement-track');
      const group=document.createElement('span');group.className='huna-announcement-group';
      messages.forEach(message=>{const item=document.createElement('span');item.textContent=message;const separator=document.createElement('span');separator.textContent='•';separator.setAttribute('aria-hidden','true');group.append(item,separator);});
      const copy=group.cloneNode(true);copy.setAttribute('aria-hidden','true');text.replaceChildren(group,copy);
      announcement.classList.add('huna-announcement');shell.classList.add('huna-announcement-window');
    }
  }
  const nav = $('#primary-nav');
  const path = '../../pages/';
  const route = {
    about:`${path}01-home-brand/about.html`, apparel:`${path}02-product-catalog/clothing-list.html`, jewelry:`${path}02-product-catalog/jewelry-list.html`,
    collections:`${path}02-product-catalog/collection-list.html`, news:`${path}07-blog-support/news-list.html`, tryon:`${path}03-virtual-tryon/try-on-clothing-mvp.html`, guide:`${path}03-virtual-tryon/try-on-guide.html`
  };
  function setLink(a, href, label) { if (!a) return; a.href=href; if(label){const span=a.querySelector('[data-design-text-token]');(span||a).textContent=label;} }
  if(nav){
    const links=$$('a',nav);
    const byLabel=(s)=>links.find(a=>a.textContent.trim().startsWith(s));
    const clothing=byLabel('Trang phục'), jewelry=byLabel('Trang sức'), collection=byLabel('Bộ sưu tập'), guide=byLabel('Hướng dẫn sử dụng');
    setLink(clothing,route.apparel); setLink(jewelry,route.jewelry); setLink(collection,route.collections); setLink(guide,route.guide);
    [clothing,jewelry,collection,guide].forEach(a=>a?.querySelector('.material-symbols-outlined')?.remove());
    let journal=byLabel('Tạp chí HUNA');
    if(!journal){ journal=document.createElement('a'); journal.className=collection?.className||'inline-flex items-center font-body text-body-md text-light-on-surface hover:text-light-primary whitespace-nowrap'; journal.innerHTML='<span data-design-text-token="body-md">Tạp chí HUNA</span>'; if(collection)collection.after(journal); else nav.append(journal); }
    setLink(journal,route.news,'Tạp chí HUNA'); journal.querySelector('.material-symbols-outlined')?.remove();
    const currentPath=location.pathname;
    const active=currentPath.includes('/01-home-brand/about')?'Về chúng tôi':currentPath.includes('clothing-list')?'Trang phục':currentPath.includes('jewelry-list')?'Trang sức':currentPath.includes('collection-')?'Bộ sưu tập':currentPath.includes('/07-blog-support/news-list')||currentPath.includes('/07-blog-support/blog-post')?'Tạp chí HUNA':currentPath.includes('/03-virtual-tryon/try-on-guide')?'Hướng dẫn sử dụng':'';
    const primaryItems=[...nav.querySelectorAll(':scope > a,:scope > div > a,:scope > div > button')];
    primaryItems.forEach(item=>{
      item.removeAttribute('aria-current');
      item.classList.remove('underline','underline-offset-4','border-b-2','border-light-primary','pb-unit-xs','text-light-primary-container','font-semibold','font-bold','text-title-sm','text-title-md');
      item.classList.add('text-body-md','text-light-on-surface','font-medium');
      if(active&&item.textContent.trim().startsWith(active)){
        item.setAttribute('aria-current','page');
        item.classList.remove('text-light-on-surface','font-medium');
        item.classList.add('font-semibold','border-b-2','border-light-primary','pb-unit-xs','text-light-primary-container');
      }
    });
    const wrapper=$$('div',nav).find(d=>d.querySelector('button')?.textContent.includes('Phòng thử đồ ảo'));
    if(wrapper){
      const button=$('button',wrapper), menu=$('[role=menu]',wrapper);
      const setTryonMenuOpen=open=>{menu.classList.toggle('huna-sub-open',open);menu.classList.toggle('hidden',!open);button.setAttribute('aria-expanded',String(open));};
      setTryonMenuOpen(false);
      const items=$$('a',menu); setLink(items[0],route.tryon+'?tab=apparel','Thử trang phục'); setLink(items[1],route.tryon+'?tab=jewelry','Thử trang sức');
      if(currentPath.includes('/03-virtual-tryon/try-on-clothing')){const selected=items[new URLSearchParams(location.search).get('tab')==='jewelry'?1:0];selected?.setAttribute('aria-current','page');selected?.classList.add('huna-submenu-active');}
      const mobileMenu=()=>matchMedia('(max-width:1199px)').matches;
      button.addEventListener('click',e=>{e.preventDefault();setTryonMenuOpen(mobileMenu()?!menu.classList.contains('huna-sub-open'):true);});
      wrapper.addEventListener('mouseenter',()=>{if(!mobileMenu())setTryonMenuOpen(true);});
      wrapper.addEventListener('mouseleave',()=>{if(!mobileMenu()&&!wrapper.contains(document.activeElement))setTryonMenuOpen(false);});
      wrapper.addEventListener('focusin',()=>{if(!mobileMenu())setTryonMenuOpen(true);});
      wrapper.addEventListener('focusout',e=>{if(!wrapper.contains(e.relatedTarget))setTryonMenuOpen(false);});
      wrapper.addEventListener('keydown',e=>{if(e.key==='Escape'){setTryonMenuOpen(false);button.focus();}});
      document.addEventListener('click',e=>{if(!wrapper.contains(e.target))setTryonMenuOpen(false);});
    }
    nav.classList.add('huna-mobile-nav');
    $$('a[aria-haspopup="true"]',nav).filter(a=>!a.closest('.group\\/tryon')).forEach(a=>a.addEventListener('click',e=>{if(matchMedia('(max-width:1199px)').matches){e.preventDefault();const menu=a.parentElement.querySelector('[role=menu]');if(!menu)return;const open=!menu.classList.contains('huna-sub-open');menu.classList.toggle('huna-sub-open',open);menu.classList.toggle('hidden',!open);a.setAttribute('aria-expanded',String(open));}}));
    const header=$('#site-header'), shell=header?.firstElementChild;
    if(shell){
      const toggle=document.createElement('button'); toggle.id='huna-menu-toggle';toggle.type='button';toggle.setAttribute('aria-label','Mở menu');toggle.setAttribute('aria-expanded','false');toggle.innerHTML='<span class="material-symbols-outlined" aria-hidden="true">menu</span>';
      const logo=$('#brand-logo'); if(logo) shell.insertBefore(toggle,logo);
      toggle.addEventListener('click',()=>{const open=!nav.classList.contains('is-open');nav.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Đóng menu':'Mở menu');toggle.firstElementChild.textContent=open?'close':'menu';});
    }
  }
  // Use the engine's single account dropdown everywhere and show its trigger as an avatar when signed in.
  const account=$('#header-account-btn')||$$('#header-actions button,#header-actions a').find(x=>/tài khoản/i.test(x.getAttribute('aria-label')||''));
  if(account){account.id='header-account-btn';account.setAttribute('aria-label','Tài khoản Huna');account.setAttribute('aria-haspopup','true');account.setAttribute('aria-expanded','false');}
  const accountGuestMarkup='<span class="material-symbols-outlined" aria-hidden="true">account_circle</span>';
  if(account){account.innerHTML=accountGuestMarkup;account.classList.add('huna-account-guest');}
  $('#account-dropdown')?.remove();
  function syncAccount(){
    if(!account)return;
    const session=window.HunaAuth?.current?.();
    const user=session;
    if(!user){account.innerHTML=accountGuestMarkup;account.classList.add('huna-account-guest');account.setAttribute('aria-label','Tài khoản');return;}
    account.classList.remove('huna-account-guest');
    const name=(user.name||'').trim();const initials=window.HunaAuth.getAvatarInitials(name);
    account.setAttribute('aria-label',name?`Tài khoản ${name}`:`Tài khoản ${user.email||''}`);
    account.innerHTML=initials?`<span class="huna-account-avatar">${initials}</span>`:accountGuestMarkup;
    $$('[data-auth-name]').forEach(el=>el.textContent=user.name||'');
    $$('[data-auth-email]').forEach(el=>el.textContent=user.email||'');
    $$('[data-auth-phone]').forEach(el=>el.textContent=user.phone||'');
    $$('[data-auth-summary]').forEach(el=>el.textContent=[user.name,user.email].filter(Boolean).join(' • '));
    $$('[data-auth-greeting]').forEach(el=>el.textContent=user.name?`Xin chào, ${user.name}!`:'Xin chào!');
  }
  syncAccount(); window.addEventListener('storage',syncAccount);window.addEventListener('huna:state',syncAccount);window.addEventListener('huna:auth',syncAccount);
  document.addEventListener('click',e=>{if(account&&e.target===account)account.setAttribute('aria-expanded',String($('#huna-global-account-dropdown')?.classList.contains('hidden')??true));});

  const footer=$('#site-footer');
  if(footer){
    const logo=$('#brand-logo img')?.getAttribute('src')||'';
    footer.innerHTML=`<div class="max-w-[1440px] mx-auto px-unit-md md:px-unit-xl xl:px-page-margin"><div class="huna-footer-grid"><section><a href="${path}01-home-brand/home.html" class="huna-footer-logo"><img src="${logo}" alt="Huna — Fashion &amp; Jewelry" class="h-9 w-auto object-contain"></a><p class="font-body text-body-sm text-light-on-surface-variant mt-3">Thời trang &amp; Trang sức</p><p class="font-body text-body-sm text-light-on-surface-variant mt-2">Khám phá phong cách riêng cùng công nghệ thử đồ ảo AI.</p></section><section><h2 class="font-body text-label-lg font-semibold">Chính sách</h2><a href="${path}07-blog-support/shopping-policy.html">Chính sách mua hàng</a><a href="${path}07-blog-support/return-policy.html">Chính sách đổi trả</a><a href="${path}07-blog-support/privacy-policy.html">Chính sách bảo mật</a></section><section><h2 class="font-body text-label-lg font-semibold">Hỗ trợ khách hàng</h2><a href="${path}01-home-brand/about.html">Giới thiệu</a><a href="${path}04-shopping-checkout/order-lookup.html">Tra cứu đơn hàng</a><a href="${path}03-virtual-tryon/try-on-guide.html#faq">Câu hỏi thường gặp</a></section><section class="huna-contact-column"><h2 class="font-body text-label-lg font-semibold">Thông tin liên hệ</h2><p class="huna-contact-row mt-3"><span class="material-symbols-outlined" aria-hidden="true">call</span><span class="huna-contact-text"><a href="tel:+842838399009">(028) 3839 9009</a></span></p><p class="huna-contact-row"><span class="material-symbols-outlined" aria-hidden="true">mail</span><span class="huna-contact-text"><a href="mailto:hello@huna.vn">hello@huna.vn</a></span></p><p class="huna-contact-row huna-contact-address"><span class="material-symbols-outlined" aria-hidden="true">location_on</span><span class="huna-contact-text">502 Nguyễn Huệ, Quận 1, TP. HCM</span></p></section></div><div class="border-t border-light-outline-variant mt-8 pt-5 text-center font-body text-body-sm text-light-on-surface-variant">© 2026 Huna. All rights reserved.</div></div>`;
  }
  const stickyHeader=$('#site-header');
  if(stickyHeader){
    const placeholder=document.createElement('div');placeholder.setAttribute('aria-hidden','true');stickyHeader.before(placeholder);
    const stickyStyle=document.createElement('style');stickyStyle.textContent='#site-header.huna-header-fixed{position:fixed!important;top:0;left:0;right:0;width:100%;z-index:50;background:#faf6f2}html{scroll-padding-top:var(--huna-sticky-height,80px)}';document.head.append(stickyStyle);
    const updateSticky=()=>{const height=stickyHeader.getBoundingClientRect().height;document.documentElement.style.setProperty('--huna-sticky-height',`${height+12}px`);const fixed=placeholder.getBoundingClientRect().top<=0&&scrollY>0;const normalHeight=parseFloat(getComputedStyle(stickyHeader).getPropertyValue('--header-height')) || height; placeholder.style.height=fixed?`${matchMedia('(min-width:1200px)').matches ? 96 : normalHeight}px`:'0px';stickyHeader.classList.toggle('huna-header-fixed',fixed);};
    window.addEventListener('scroll',updateSticky,{passive:true});window.addEventListener('resize',updateSticky,{passive:true});new ResizeObserver(updateSticky).observe(stickyHeader);updateSticky();
  }
  const hero=$('#hero-banner'); if(hero){hero.classList.add('huna-fullscreen-hero');const header=$('#site-header'),announcement=$('#announcement-bar');const measure=()=>document.documentElement.style.setProperty('--huna-header-height',`${(header?.getBoundingClientRect().height||0)+(announcement?.getBoundingClientRect().height||0)}px`);measure();window.addEventListener('resize',measure,{passive:true});if(window.ResizeObserver){const observer=new ResizeObserver(measure);if(header)observer.observe(header);if(announcement)observer.observe(announcement);hero._hunaViewportObserver=observer;}document.fonts?.ready?.then(measure);}
  if(location.pathname.includes('/03-virtual-tryon/try-on-guide')){
    $$('a,button',document).forEach(el=>{
      const label=el.textContent.trim().toLowerCase();
      if(label.includes('thử trang phục'))setLink(el,route.tryon+'?tab=apparel');
      if(label.includes('thử trang sức'))setLink(el,route.tryon+'?tab=jewelry');
      if(label==='thử ngay'&&el.closest('#try-on-apparel'))setLink(el,route.tryon+'?tab=apparel');
      if(label==='thử ngay'&&el.closest('#try-on-jewelry'))setLink(el,route.tryon+'?tab=jewelry');
      if(/thử (cả\s*)?(2|hai|kết hợp)/i.test(label))setLink(el,route.tryon+'?type=combo');
      if(label==='thử ngay'&&el.closest('#try-on-combo'))setLink(el,route.tryon+'?type=combo');
    });
    const cta=$$('section').find(s=>/Trải nghiệm ngay hôm nay/i.test(s.textContent)&&/Sẵn sàng trải nghiệm/i.test(s.textContent));if(cta)cta.remove();
    const faq=$$('#faq-heading')[0]?.closest('section');if(faq)faq.id='faq';
  }
  const sidebar=$('#filter-sidebar'), catalog=$('#shop-catalog');
  if(sidebar&&catalog){
    const trigger=document.createElement('button');trigger.id='huna-filter-trigger';trigger.type='button';trigger.className='hidden items-center gap-2 border border-light-outline-variant rounded-full px-4 py-2';trigger.innerHTML='<span class="material-symbols-outlined">tune</span>Bộ lọc';catalog.prepend(trigger);
    const overlay=document.createElement('div');overlay.id='huna-filter-overlay';overlay.hidden=true;const drawer=document.createElement('div');drawer.id='huna-filter-drawer';drawer.hidden=true;drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');drawer.setAttribute('aria-label','Bộ lọc sản phẩm');const catalogList=!!$('#category-strip');if(catalogList)drawer.classList.add('huna-catalog-filter-drawer');document.body.append(overlay,drawer);trigger.setAttribute('aria-controls','huna-filter-drawer');trigger.setAttribute('aria-expanded','false');
    const placeholder=document.createComment('filter-sidebar');sidebar.before(placeholder);
    let closeTimer,previousOverflow='';
    function close(){clearTimeout(closeTimer);drawer.classList.remove('is-open');overlay.hidden=true;document.body.style.overflow=previousOverflow;trigger.setAttribute('aria-expanded','false');if(catalogList){closeTimer=setTimeout(()=>{if(!drawer.classList.contains('is-open')){placeholder.after(sidebar);drawer.hidden=true;}},matchMedia('(prefers-reduced-motion: reduce)').matches?0:270);}else{drawer.hidden=true;placeholder.after(sidebar);}if(innerWidth<(catalogList?1200:1024))trigger.focus();}
    function open(){clearTimeout(closeTimer);previousOverflow=document.body.style.overflow;drawer.append(sidebar);drawer.hidden=false;overlay.hidden=false;document.body.style.overflow='hidden';trigger.setAttribute('aria-expanded','true');if(catalogList){drawer.getBoundingClientRect();drawer.classList.add('is-open');}closeBtn.focus();}
    trigger.addEventListener('click',open);overlay.addEventListener('click',close);
    const closeBtn=document.createElement('button');closeBtn.type='button';if(catalogList){const heading=document.createElement('div');heading.className='flex items-center justify-between mb-4';heading.innerHTML='<h2 class="font-body text-title-sm font-semibold text-light-on-surface">Bộ lọc</h2>';closeBtn.className='inline-flex items-center justify-center w-10 h-10 text-light-on-surface';closeBtn.setAttribute('aria-label','Đóng bộ lọc');closeBtn.innerHTML='<span class="material-symbols-outlined" aria-hidden="true">close</span>';heading.append(closeBtn);drawer.prepend(heading);}else{closeBtn.className='mb-4 flex items-center gap-2';closeBtn.innerHTML='<span class="material-symbols-outlined">close</span>Đóng';drawer.prepend(closeBtn);}closeBtn.addEventListener('click',close);
    drawer.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
    window.addEventListener('resize',()=>{if(innerWidth>=(catalogList?1200:1024)&&!drawer.hidden)close()});
  }
})();
