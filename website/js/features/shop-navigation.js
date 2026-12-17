/* Shared pagination component and catalog navigation using unified circular pagination styles. */
(() => {
 const $=id=>document.getElementById(id);

 function initPagination({grid,pagination,itemSelector,pageSize,countEl,scrollTarget,watchFilters}){
  if(!grid||!pagination)return;
  let page=Math.max(1,Number(new URLSearchParams(location.search).get('page'))||1);
  const size=Number(grid.dataset.pageSize||pagination.dataset.pageSize)||pageSize||6;
  let queued=false;
  pagination.classList.add('huna-pagination');

  function makeButton({targetPage,label,disabled=false,arrow=null}){
   const a=document.createElement('a');
   const url=new URL(location.href);
   url.searchParams.set('page',String(Math.max(1,targetPage)));
   a.href=url.href;
   a.className='huna-pagination-item'+(arrow?' huna-pagination-arrow':'');
   if(arrow){
    a.dataset.hunaPageTarget=String(targetPage);
    a.dataset.hunaNav=arrow;
    a.setAttribute('aria-label',arrow==='prev'?'Trang trước':'Trang tiếp theo');
    const icon=document.createElement('span');
    icon.className='material-symbols-outlined';
    icon.setAttribute('aria-hidden','true');
    icon.textContent=arrow==='prev'?'chevron_left':'chevron_right';
    a.append(icon);
   }else{
    a.dataset.hunaPage=String(targetPage);
    a.textContent=label;
    if(targetPage===page){
     a.setAttribute('aria-current','page');
     a.classList.add('is-active');
    }
   }
   if(disabled){
    a.classList.add('is-disabled');
    a.setAttribute('aria-disabled','true');
    a.tabIndex=-1;
   }
   return a;
  }

  function render(){
   const cards=[...grid.querySelectorAll(itemSelector)];
   const filtered=cards.filter(c=>!c.classList.contains('hidden')&&!c.hidden);
   const pages=Math.ceil(filtered.length/size);
   page=Math.max(1,Math.min(page,pages||1));
   cards.forEach(c=>{c.style.display='none';});
   filtered.slice((page-1)*size,page*size).forEach(c=>{c.style.display='';});
   if(countEl){
    countEl.textContent=filtered.length
     ? `Hiển thị ${(page-1)*size+1}–${Math.min(page*size,filtered.length)} trên ${filtered.length} sản phẩm`
     : 'Không có sản phẩm phù hợp';
   }
   pagination.replaceChildren();
   pagination.classList.toggle('hidden',pages<=1);
   pagination.append(makeButton({targetPage:Math.max(1,page-1),disabled:page<=1,arrow:'prev'}));
   for(let n=1;n<=pages;n++){
    pagination.append(makeButton({targetPage:n,label:String(n)}));
   }
   pagination.append(makeButton({targetPage:Math.min(pages||1,page+1),disabled:page>=pages,arrow:'next'}));
   const url=new URL(location.href);
   url.searchParams.set('page',String(page));
   history.replaceState({},'',url);
  }

  const schedule=(reset=false)=>{if(reset)page=1;if(queued)return;queued=true;queueMicrotask(()=>{queued=false;render();});};
  pagination.addEventListener('click',e=>{
   const a=e.target.closest('[data-huna-page],[data-huna-page-target]');
   if(!a)return;
   e.preventDefault();
   if(a.getAttribute('aria-disabled')==='true'||a.classList.contains('is-disabled'))return;
   const next=Number(a.dataset.hunaPage||a.dataset.hunaPageTarget);
   if(!next||next===page)return;
   page=next;
   render();
   (scrollTarget||grid).scrollIntoView({block:'start'});
  });
  if(watchFilters){
   $('filter-sidebar')?.addEventListener('change',()=>schedule(true));
   $('filter-sidebar')?.addEventListener('input',()=>schedule(true));
   $('sort-select')?.addEventListener('change',()=>schedule(true));
   document.querySelectorAll('#clear-all-filters-btn,#active-clear-all-btn,#active-filter-chips').forEach(el=>el.addEventListener('click',()=>schedule(true)));
   new MutationObserver(records=>{
    if(records.some(r=>r.type==='childList'&&r.target===grid||r.type==='attributes'&&r.target.matches('article')))schedule();
   }).observe(grid,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
  }
  window.addEventListener('popstate',()=>{page=Math.max(1,Number(new URLSearchParams(location.search).get('page'))||1);schedule();});
  render();
 }

 // 1. Product catalog & collection detail pagination
 initPagination({
  grid:$('product-grid'),
  pagination:$('shop-pagination'),
  itemSelector:'article',
  pageSize:6,
  countEl:$('results-count'),
  scrollTarget:$('product-grid'),
  watchFilters:true
 });

 // 2. HUNA Journal / News listing pagination
 const newsSection=$('news-listing-grid');
 const newsGrid=newsSection?.querySelector(':scope > div');
 initPagination({
  grid:newsGrid,
  pagination:$('news-pagination'),
  itemSelector:':scope > a, :scope > article',
  pageSize:6,
  countEl:null,
  scrollTarget:newsSection,
  watchFilters:false
 });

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
