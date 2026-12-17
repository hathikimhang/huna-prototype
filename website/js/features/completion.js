/* Hoàn thiện luồng Desktop MVP: chỉ mô phỏng thanh toán và tra cứu đơn hàng. */
(() => {
 const api=window.HunaProto,router=window.HunaRouter;if(!api||!router)return;
 const state=api.getState(),$=id=>document.getElementById(id),q=new URLSearchParams(location.search);
 if(window.HunaAuth?.isAuthenticated()) state.user.loggedIn=true;
 const save=()=>api.saveState(state),find=()=> (state.orders||[]).find(o=>o.orderCode===q.get('order'));
 const order=find() || (!q.has('order') ? state.lastOrder : null);
 const orderURL=o=>router.url(state.user.loggedIn?'06.04_chi_ti_t_n_h_ng_default_desktop':'04.07_xem_n_h_ng_d_nh_cho_guest_valid_access_desktop','?order='+encodeURIComponent(o.orderCode));
 // Tra cứu đơn hàng từ Footer luôn bắt đầu bằng bước xác minh.
  document.querySelectorAll('footer a').forEach(a=>{if(/tra cứu/i.test(a.textContent))a.href=router.url('order-lookup')});
 if(location.pathname.includes('/06-my-account/')&&!state.user.loggedIn){
  const main=document.querySelector('main');main.innerHTML='<section class="max-w-xl mx-auto p-unit-xl"><h1 class="font-headline text-headline-md">Vui lòng đăng nhập</h1><p>Tài khoản Demo cho phép quản lý hồ sơ, địa chỉ và đơn hàng.</p><a class="underline" href="'+router.url('login')+'">Đăng nhập</a><p><a class="underline" href="'+router.url('order-lookup')+'">Tra cứu đơn Guest</a></p></section>';return;
 }
 if($('lookup-form')){
  let selected;
  $('lookup-form').onsubmit=e=>{e.preventDefault();selected=(state.orders||[]).find(o=>o.orderCode===$('lookup-code').value.trim()&&o.email.toLowerCase()===$('lookup-email').value.trim().toLowerCase());$('lookup-status').textContent=selected?'Mã mô phỏng: 123456 (Email OTP).':'Không tìm thấy đơn hàng với thông tin mẫu này.';$('lookup-verify').hidden=!selected;};
  $('lookup-verify').onsubmit=e=>{e.preventDefault();if(!selected||$('lookup-otp').value!=='123456'){$('lookup-status').textContent='Mã không hợp lệ. Vui lòng thử lại.';return}sessionStorage.setItem('huna_verified_'+selected.orderCode,'true');location.href=orderURL(selected)};
 }
 if($('payment-summary')){
  if(!order){$('payment-summary').textContent='Không tìm thấy đơn hàng. Vui lòng kiểm tra mã đơn.';document.querySelectorAll('[data-pay],#payment-retry').forEach(b=>b.disabled=true);return}
  const labels={success:'Đã thanh toán mô phỏng',failed:'Thanh toán thất bại',pending:'Đang chờ xác nhận'};
  const render=()=>{
   const method=String(order.paymentLabel||order.paymentMethod||'MoMo');
   const provider=/vnpay/i.test(method)?'VNPAY':'MoMo';
   const logo=$('payment-method-logo');if(logo){logo.textContent=provider==='VNPAY'?'VNPAY':'MoMo';logo.className='payment-provider-logo '+(provider==='VNPAY'?'is-vnpay':'is-momo');}
   $('payment-order-code').textContent='#'+order.orderCode;
   $('payment-amount').textContent=Number(order.total||0).toLocaleString('vi-VN')+'₫';
   $('payment-summary').textContent=order.paymentStatus||labels.pending;
   const state=order.paymentState||'pending';const card=$('payment-status-card'),icon=$('payment-status-icon'),title=$('payment-status-title');
   card.dataset.state=state;icon.textContent=state==='success'?'check_circle':state==='failed'?'error':'schedule';
   title.textContent=state==='success'?'Thanh toán thành công':state==='failed'?'Thanh toán thất bại':'Đang chờ xác nhận';
   $('payment-order').href=orderURL(order);
  };
  document.querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>{order.paymentStatus=labels[b.dataset.pay];order.paymentState=b.dataset.pay;if(state.lastOrder?.orderCode===order.orderCode)state.lastOrder=order;save();sessionStorage.setItem('mira_latest_order',JSON.stringify(order));render();if(b.dataset.pay==='success')location.href=router.url('order-success','?order='+order.orderCode)});
  $('payment-retry').onclick=()=>{order.paymentStatus=labels.pending;order.paymentState='pending';save();render()};render();
 }
 if(order&&/order-(success|detail)\.html/.test(location.pathname)){
  const status=document.createElement('p');status.id='shared-payment-status';status.className='p-unit-md bg-light-surface-container-low font-body';status.textContent=order.orderCode+' • '+order.paymentStatus;document.querySelector('main').prepend(status);
  if($('view-order-btn'))$('view-order-btn').addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();location.href=orderURL(order)},true);
 }
 // Chi tiết đơn khách vãng lai lấy từ phiên tra cứu đã xác minh hoặc phiên đặt hàng hiện tại.
 if(location.pathname.endsWith('/guest-order-detail.html')&&(!order||(JSON.parse(sessionStorage.getItem('mira_latest_order')||'null')?.orderCode!==order.orderCode&&!sessionStorage.getItem('huna_verified_'+order.orderCode))))location.replace(router.url('order-lookup'));
 // Cập nhật các màn hình trạng thái trống theo trạng thái dữ liệu dùng chung hiện tại.
 if(location.pathname.endsWith('/wishlist-empty.html')&&state.wishlist.length)location.replace(router.url('wishlist-filled'));
 if(location.pathname.endsWith('/shopping-cart-empty.html')&&state.cart.length)location.replace(router.url('shopping-cart-filled'));

 if(location.pathname.endsWith('/collection-detail.html')&&q.has('collection')){
  fetch(new URL('data/collections.json',router.root)).then(r=>r.json()).then(all=>{
   const item=all[q.get('collection')];if(!item){api.toast('Không tìm thấy bộ sưu tập','warning');return}
   document.querySelectorAll('h1,main h2').forEach(el=>{if(/Lumina/i.test(el.textContent))el.textContent=item.name});
   const hero=document.querySelector('main img');if(hero&&item.image)hero.src=item.image;
   document.querySelectorAll('main p').forEach(el=>{if(/Lumina/i.test(el.textContent))el.textContent='Bộ sưu tập '+item.name+' — nội dung mô phỏng phục vụ đánh giá UI/UX.'});
  });
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('#huna-global-mini-cart a');
  if(a&&a.href.includes('/checkout.html')){state.cart.forEach(p=>p.selected=true);save()}
 },true);



 const collectionStyle=document.createElement('style');collectionStyle.textContent='.huna-collection-card{position:relative}.huna-collection-card > .huna-collection-content{position:absolute!important;grid-area:auto;align-self:auto;top:auto;transform:none;left:0;bottom:0;right:0;display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:24px;box-sizing:border-box;text-align:left;z-index:2}.huna-collection-content h2,.huna-collection-content h3{margin:0;max-width:100%;overflow-wrap:anywhere;font-size:clamp(16px,2vw,24px);line-height:1.25}.huna-collection-content .huna-collection-cta{position:static;transform:none;margin:0;flex-shrink:0;max-width:100%;box-sizing:border-box}@media(min-width:768px) and (max-width:900px){.huna-collection-content{padding:16px}.huna-collection-content .huna-collection-cta{padding:10px 12px}}.huna-collection-cta{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 24px;border:1px solid #c68e9b;border-radius:var(--radius-default,10px);background:#c68e9b;color:#fff;font-family:inherit;font-size:14px;font-weight:600;line-height:20px;text-decoration:none;position:relative;z-index:10}.huna-collection-cta:hover{background:#965e6e;border-color:#965e6e}.huna-collection-cta:focus-visible{outline:2px solid #965e6e;outline-offset:3px}';document.head.append(collectionStyle);
 document.querySelectorAll('article').forEach(card=>{const link=card.querySelector('a[href*="collection-detail.html?collection="]');if(!link)return;const title=card.querySelector('h2,h3');if(!title)return;card.classList.add('huna-collection-card');const wrapper=title.parentElement;wrapper.className='huna-collection-content';if(link.parentElement!==wrapper)wrapper.append(link);link.className='huna-collection-cta';link.textContent='Khám phá ngay';});
})();
