/* Kết nối các màn hình overlay độc lập với cùng trạng thái giỏ hàng mẫu. */
(() => {
 const $=id=>document.getElementById(id), api=HunaProto;
 if($('mini-cart-items-list')){
  const list=$('mini-cart-items-list'),template=list.firstElementChild.cloneNode(true);
  function render(){
   const cart=api.getState().cart;
   list.replaceChildren(...cart.map((p,index)=>{
    const row=template.cloneNode(true);row.dataset.stateIndex=index;row.dataset.unitPrice=p.priceNum;
    row.querySelector('img').src=p.image;row.querySelector('img').alt=p.name;
    row.querySelectorAll('a').forEach(a=>{a.href=HunaRouter.url('02.07_chi_ti_t_s_n_ph_m_default_desktop','?id='+encodeURIComponent(p.id));if(!a.querySelector('img'))a.textContent=p.name});
    row.querySelector('.mini-qty-value').textContent=p.qty;
    row.querySelector('.mini-qty-dec').disabled=p.qty<=1;
    const price=[...row.querySelectorAll('span,p')].find(el=>/[\d.]+đ/.test(el.textContent));if(price)price.textContent=p.price;
    return row;
   }));
   const empty=cart.length===0;
   $('mini-cart-empty-state').classList.toggle('hidden',!empty);list.classList.toggle('hidden',empty);
   $('mini-cart-footer').classList.toggle('hidden',empty);$('mini-cart-footer').classList.toggle('flex',!empty);list.classList.toggle('flex',!empty);$('mini-cart-empty-state').classList.toggle('flex',empty);
   $('mini-cart-count').textContent=cart.reduce((s,p)=>s+p.qty,0);
   $('mini-cart-subtotal').textContent=cart.reduce((s,p)=>s+p.priceNum*p.qty,0).toLocaleString('vi-VN')+'₫';
   api.syncBadges();
  }
  list.addEventListener('click',e=>{
   const btn=e.target.closest('.mini-qty-inc,.mini-qty-dec,.mini-item-remove');if(!btn)return;
   e.stopImmediatePropagation();const i=Number(btn.closest('[data-state-index]').dataset.stateIndex),cart=api.getState().cart;
   if(btn.matches('.mini-qty-inc'))cart[i].qty++;else if(btn.matches('.mini-qty-dec'))cart[i].qty=Math.max(1,cart[i].qty-1);else cart.splice(i,1);
   api.saveState(api.getState());render();
  },true);
  $('mini-cart-checkout-btn').addEventListener('click',e=>{e.stopImmediatePropagation();if(api.selectedItems().length)HunaRouter.go('04.03_thanh_to_n_default_desktop');else api.toast('Chọn sản phẩm trong giỏ hàng để thanh toán.','warning')},true);
  render();
 }
 function closeNewsletter(){
  $('newsletter-overlay')?.classList.add('hidden');$('newsletter-popup-wrapper')?.classList.add('hidden');
 }
 $('newsletter-overlay')?.addEventListener('click',closeNewsletter);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   closeNewsletter();
   if($('logout-modal')){$('logout-modal').classList.add('hidden');$('logout-modal').classList.remove('flex');$('logout-overlay')?.classList.add('hidden')}
   const native=$('header-search-panel')||$('search-panel');native?.classList.add('hidden');
  }
 });
})();
