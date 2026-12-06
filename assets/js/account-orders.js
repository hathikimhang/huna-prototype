/* Mock order/account views reuse exported DOM templates. Persist only fictional account records. */
(() => {
 const api=HunaProto, state=api.getState();
 const $=id=>document.getElementById(id), money=n=>Number(n||0).toLocaleString('vi-VN')+'₫';
 const set=(id,value)=>{if($(id))$(id).textContent=value};
 const params=new URLSearchParams(location.search);
 const order=(state.orders||[]).find(o=>o.orderCode===params.get('order')) || state.lastOrder;
 if (order?.items && $('shared-order-items')) {
  HunaViews.renderOrderItems($('shared-order-items'),order.items);
  document.querySelectorAll('main h2,main h3').forEach(el=>{
   if(el.textContent.includes('#KM-'))el.textContent=el.textContent.replace(/#KM-[\d-]+/,'#'+order.orderCode);
   if(el.textContent.includes('Sản phẩm đã đặt'))el.textContent='Sản phẩm đã đặt ('+order.items.length+')';
  });
  const guest={ 'guest-order-code':order.orderCode,'guest-subtotal':money(order.subtotal),'guest-shipping-fee':money(order.shippingFee),'guest-order-total':money(order.total),'guest-fullname':order.fullname,'guest-phone':order.phone,'guest-email':order.email,'guest-address':order.fullAddress,'guest-shipping-method':order.shippingLabel,'guest-note':order.note };
  Object.entries(guest).forEach(([id,value])=>set(id,value));
  const walk=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
  while(walk.nextNode()){
   const n=walk.currentNode;
   if(n.parentElement.closest('script,style,#shared-order-items'))continue;
   n.textContent=n.textContent.replace(/KM-20261204-892/g,order.orderCode).replace(/8\.980\.000đ/g,money(order.subtotal)).replace(/9\.010\.000đ/g,money(order.total));
  }
  if(location.pathname.includes('/account-order-detail.html')){
   const rows=$('shared-order-items').nextElementSibling.children;
   const totals=[money(order.subtotal),money(order.shippingFee),order.paymentStatus,money(order.total)];
   [...rows].forEach((row,i)=>{if(row.lastElementChild)row.lastElementChild.textContent=totals[i]});
  }
 }
 if(location.pathname.includes('/account-orders.html') && state.orders?.length){
  const list=document.querySelector('.order-card')?.parentElement, template=list?.querySelector('.order-card')?.cloneNode(true);
  if(template){
   list.replaceChildren(...[...state.orders].reverse().map(order=>{
    const card=template.cloneNode(true);card.dataset.status='pending';
    const texts=[...card.querySelectorAll('span')];
    texts.find(el=>el.textContent.startsWith('#')).textContent='#'+order.orderCode;
    texts.find(el=>/Ngày đặt/.test(el.textContent)).textContent='Ngày đặt: '+order.orderDate+' • '+order.paymentStatus;
    texts.find(el=>/[\d.]+đ/.test(el.textContent)).textContent=money(order.total);
    card.querySelector('a').href=HunaRouter.url('06.04_chi_ti_t_n_h_ng_default_desktop','?order='+order.orderCode);
    return card;
   }));
  }
 }
 // Mock profile values: no entered identity, password or address is persisted.
 if($('profile-form')){
  if(state.profileSaved){set('profile-success','Thông tin tài khoản Demo đã được lưu.');}
  $('profile-form').addEventListener('submit',()=>{
   if($('prof-name').value.trim().length>=2 && HunaValidation.isValidPhone($('prof-phone').value)){state.profileSaved=true;api.saveState(state);}
  });
 }
 if($('address-cards-list')){
  const list=$('address-cards-list'), form=$('new-address-form');
  const template=list.firstElementChild.cloneNode(true);
  let editing=null;
  if(state.addressesHTML)list.innerHTML=state.addressesHTML;
  const persist=()=>{state.addressesHTML=list.innerHTML;api.saveState(state)};
  form?.addEventListener('submit',e=>{
   e.preventDefault();e.stopImmediatePropagation();
   const phoneField=$('addr-phone'),phoneError=$('addr-phone-err');
   const normalizedPhone=HunaValidation.normalizePhone(phoneField?.value||'');
   phoneError?.classList.toggle('hidden',Boolean(normalizedPhone));
   if(!form.reportValidity()||!normalizedPhone){phoneField?.classList.toggle('border-light-error',!normalizedPhone);return;}
   phoneField.value=normalizedPhone;
   const card=template.cloneNode(true);
   card.querySelectorAll('.default-badge').forEach(el=>el.remove());
   card.querySelector('span').textContent='Khách hàng Demo';
   const phone=card.querySelector('.tabular-nums');if(phone)phone.textContent=normalizedPhone;
   card.querySelector('p').textContent='Địa chỉ mẫu — không giao hàng thật';
   if(editing?.isConnected)editing.replaceWith(card);else list.append(card);
   editing=null;persist();form.reset();form.classList.add('hidden');form.classList.remove('flex');api.toast('Đã lưu địa chỉ mẫu.');
  },true);
  list.addEventListener('click',e=>{
   const card=e.target.closest('.address-card'),btn=e.target.closest('button');if(!card||!btn)return;
   const label=btn.textContent.trim();
   if(btn.matches('.delete-addr-btn'))queueMicrotask(persist);
   if(label.includes('mặc định')){
    list.querySelectorAll('.default-badge').forEach(el=>el.remove());
    const badge=document.createElement('span');badge.className='default-badge px-unit-sm py-unit-xs bg-light-primary text-light-on-primary rounded-full font-body text-label-sm font-semibold';badge.textContent='Mặc định';card.firstElementChild.append(badge);
    persist();api.toast('Đã cập nhật địa chỉ mặc định của tài khoản Demo.');
   }
   if(label.includes('sửa')){
    editing=card;form.classList.remove('hidden');form.classList.add('flex');
    $('addr-name').value='Khách hàng Demo';$('addr-phone').value='0901234567';$('addr-street').value='Địa chỉ mẫu';$('addr-name').focus();
   }
  });
  $('toggle-new-address-btn')?.addEventListener('click',()=>{editing=null});
 }
})();
