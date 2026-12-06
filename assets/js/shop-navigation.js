/* Catalog pagination and menus use existing exported components and tokens. */
(() => {
 const $=id=>document.getElementById(id);
 const grid=$('product-grid'), pagination=$('shop-pagination');
 if(grid && pagination){
  let page=Math.max(1,Number(new URLSearchParams(location.search).get('page'))||1);
  const size=6;
  function render(){
   const cards=[...grid.querySelectorAll('article')], filtered=cards.filter(c=>!c.classList.contains('hidden'));
   const pages=Math.max(1,Math.ceil(filtered.length/size));page=Math.min(page,pages);
   cards.forEach(c=>c.style.display='');filtered.forEach((c,i)=>{c.style.display=Math.floor(i/size)+1===page?'':'none'});
   if($('results-count'))$('results-count').textContent=filtered.length ? `Hiển thị ${(page-1)*size+1}–${Math.min(page*size,filtered.length)} trên ${filtered.length} sản phẩm` : 'Không có sản phẩm phù hợp';
   pagination.querySelectorAll('[data-huna-page]').forEach(a=>{
    const n=Number(a.dataset.hunaPage);a.hidden=n>pages;
    if(n===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
   });
  }
  pagination.addEventListener('click',e=>{
   const a=e.target.closest('[data-huna-page]');if(!a)return;e.preventDefault();page=Number(a.dataset.hunaPage);
   const url=new URL(location.href);url.searchParams.set('page',page);history.pushState({},'',url);render();grid.scrollIntoView({block:'start'});
  });
  $('filter-sidebar')?.addEventListener('change',()=>{page=1;render()});
  $('filter-sidebar')?.addEventListener('input',()=>{page=1;render()});
  $('sort-select')?.addEventListener('change',render);
  document.querySelectorAll('#clear-all-filters-btn,#active-clear-all-btn,#active-filter-chips').forEach(el=>el.addEventListener('click',()=>{page=1;queueMicrotask(render)}));
  window.addEventListener('popstate',()=>{page=Number(new URLSearchParams(location.search).get('page'))||1;render()});
  render();
 }
 // The exported down-arrow navigation opens a matching menu using the existing try-on menu styles.
 const nav=$('primary-nav');
 if(nav){
  nav.querySelectorAll(':scope > a').forEach(a=>{
   const label=a.textContent.trim();
   const options=label.startsWith('Trang phục') ? [['Tất cả trang phục',''],['Áo','Áo'],['Áo khoác','Áo khoác'],['Váy/Đầm','Váy/Đầm'],['Quần','Quần']] : label.startsWith('Trang sức') ? [['Tất cả trang sức',''],['Nhẫn','Nhẫn'],['Dây chuyền','Dây chuyền'],['Vòng tay','Vòng tay'],['Khuyên tai','Khuyên tai']] : null;
   if(!options || !a.href)return;
   const wrapper=document.createElement('div');wrapper.className='relative';a.replaceWith(wrapper);wrapper.append(a);
   a.setAttribute('aria-haspopup','true');a.setAttribute('aria-expanded','false');
   const menu=document.createElement('div');menu.setAttribute('role','menu');menu.setAttribute('aria-label',label.replace('keyboard_arrow_down','').trim());
   menu.className='hidden flex-col absolute top-full left-0 z-30 min-w-[192px] bg-light-background border border-light-outline-variant/40 rounded-lg shadow-md py-unit-xs';
   options.forEach(([label,category])=>{
    const link=document.createElement('a');const url=new URL(a.href);if(category)url.searchParams.set('category',category);link.href=url.href;link.textContent=label;link.setAttribute('role','menuitem');
    link.className='flex items-center gap-unit-sm px-unit-md py-unit-sm font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary';menu.append(link);
   });
   wrapper.append(menu);
   const show=()=>{menu.classList.remove('hidden');menu.classList.add('flex');a.setAttribute('aria-expanded','true')};
   const close=()=>{menu.classList.add('hidden');menu.classList.remove('flex');a.setAttribute('aria-expanded','false')};
   wrapper.addEventListener('mouseenter',show);wrapper.addEventListener('mouseleave',close);
   wrapper.addEventListener('focusin',show);wrapper.addEventListener('focusout',e=>{if(!wrapper.contains(e.relatedTarget))close()});
   a.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();show();menu.firstElementChild.focus()}if(e.key==='Escape')close()});
   menu.addEventListener('keydown',e=>{if(e.key==='Escape'){close();a.focus()}});
  });
 }
 const category=new URLSearchParams(location.search).get('category');
 if(category && $('filter-sidebar')){
  const aliases={shirts:'Áo',blazers:'Áo khoác',dresses:'Váy/Đầm',trousers:'Quần',rings:'Nhẫn',bracelets:'Vòng tay',necklaces:'Dây chuyền',earrings:'Khuyên tai'};
  const box=[...$('filter-sidebar').querySelectorAll('input[name="category"]')].find(x=>x.value===(aliases[category]||category));
  if(box){box.checked=true;box.dispatchEvent(new Event('change',{bubbles:true}))}
 }
})();
