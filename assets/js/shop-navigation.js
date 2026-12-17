/* Catalog pagination and menus use existing exported components and tokens. */
(() => {
 const $=id=>document.getElementById(id);
 const grid=$('product-grid'), pagination=$('shop-pagination');
 if(grid && pagination){
  let page=Math.max(1,Number(new URLSearchParams(location.search).get('page'))||1);
  const size=Number(grid.dataset.pageSize)||6;
  const normal='inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-background text-light-on-surface hover:border-light-primary font-body text-label-lg font-medium tabular-nums transition-colors duration-state-change';
  let queued=false;
  function render(){
   const cards=[...grid.querySelectorAll('article')],filtered=cards.filter(c=>!c.classList.contains('hidden')&&!c.hidden);
   const pages=Math.ceil(filtered.length/size);page=Math.max(1,Math.min(page,pages||1));
   cards.forEach(c=>c.style.display='none');filtered.slice((page-1)*size,page*size).forEach(c=>c.style.display='');
   if($('results-count'))$('results-count').textContent=filtered.length ? `Hiển thị ${(page-1)*size+1}–${Math.min(page*size,filtered.length)} trên ${filtered.length} sản phẩm` : 'Không có sản phẩm phù hợp';
   pagination.replaceChildren();pagination.classList.toggle('hidden',pages<=1);
   const add=(n,label,disabled=false,arrow=false)=>{const a=document.createElement('a');const url=new URL(location.href);url.searchParams.set('page',n);a.href=url.href;a.className=normal;a.dataset.hunaPage=String(n);a.textContent=label;
    if(arrow)a.setAttribute('aria-label',label==='‹'?'Trang trước':'Trang tiếp theo');
    if(!arrow&&n===page){a.setAttribute('aria-current','page');a.classList.remove('bg-light-background','text-light-on-surface');a.classList.add('bg-light-on-surface','text-light-background');}
    if(disabled){a.setAttribute('aria-disabled','true');a.tabIndex=-1;a.style.opacity='.4';}pagination.append(a);};
   add(page-1,'‹',page===1,true);for(let n=1;n<=pages;n++)add(n,String(n));add(page+1,'›',page>=pages,true);
   const url=new URL(location.href);url.searchParams.set('page',page);history.replaceState({},'',url);
  }
  const schedule=(reset=false)=>{if(reset)page=1;if(queued)return;queued=true;queueMicrotask(()=>{queued=false;render();});};
  pagination.addEventListener('click',e=>{const a=e.target.closest('[data-huna-page]');if(!a)return;e.preventDefault();if(a.getAttribute('aria-disabled')==='true')return;page=Number(a.dataset.hunaPage);render();grid.scrollIntoView({block:'start'});});
  $('filter-sidebar')?.addEventListener('change',()=>schedule(true));
  $('filter-sidebar')?.addEventListener('input',()=>schedule(true));
  $('sort-select')?.addEventListener('change',()=>schedule(true));
  document.querySelectorAll('#clear-all-filters-btn,#active-clear-all-btn,#active-filter-chips').forEach(el=>el.addEventListener('click',()=>schedule(true)));
  new MutationObserver(records=>{if(records.some(r=>r.type==='childList'&&r.target===grid||r.type==='attributes'&&r.target.matches('article')))schedule();}).observe(grid,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
  window.addEventListener('popstate',()=>{page=Number(new URLSearchParams(location.search).get('page'))||1;schedule();});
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
