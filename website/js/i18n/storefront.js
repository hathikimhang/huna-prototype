/* Bản dịch giao diện Storefront VI/EN. Nội dung sản phẩm, bộ sưu tập và bài viết giữ nguyên ngôn ngữ gốc. */
(() => {
  if (location.pathname.includes('/09-admin/')) return;
  const key='huna_storefront_locale';
  const params=new URLSearchParams(location.search);
  const valid=v=>v==='vi'||v==='en';
  let locale=valid(params.get('lang'))?params.get('lang'):(valid(localStorage.getItem(key))?localStorage.getItem(key):'vi');
  const entries={
    'nav.about':['Về chúng tôi','About Us'],'nav.clothing':['Trang phục','Clothing'],'nav.jewelry':['Trang sức','Jewelry'],'nav.collections':['Bộ sưu tập','Collections'],'nav.journal':['Tạp chí HUNA','HUNA Journal'],'nav.tryOn':['Phòng thử đồ ảo','Virtual Try-On'],'nav.guide':['Hướng dẫn sử dụng','How to Use'],'nav.tryClothing':['Thử trang phục','Try Clothing'],'nav.tryJewelry':['Thử trang sức','Try Jewelry'],
    'product.details':['Xem chi tiết','View Details'],'product.tryOn':['Thử đồ ảo','Virtual Try-On'],'product.tryClothing':['Thử trang phục ảo','Virtual Clothing Try-On'],'product.tryJewelry':['Thử trang sức ảo','Virtual Jewelry Try-On'],'collection.explore':['Khám phá ngay','Explore Now'],
    'checkout.placeOrder':['Đặt hàng','Place Order'],'checkout.method':['Phương thức thanh toán','Payment Method'],'checkout.cod':['Thanh toán khi nhận hàng (COD)','Cash on Delivery (COD)'],'checkout.momo':['Thanh toán qua Ví MoMo','Pay with MoMo'],'checkout.vnpay':['Thanh toán qua VNPAY','Pay with VNPAY'],'checkout.summary':['Thông tin đơn hàng','Order Summary'],'checkout.backCart':['Quay lại giỏ hàng','Back to Cart'],
    'common.home':['Trang chủ','Home'],'common.search':['Tìm kiếm','Search'],'common.account':['Tài khoản','Account'],'common.wishlist':['Danh sách yêu thích','Wishlist'],'common.cart':['Giỏ hàng','Cart'],'common.continue':['Tiếp tục mua sắm','Continue Shopping'],'common.addCart':['Thêm vào giỏ hàng','Add to Cart'],'common.close':['Đóng','Close'],'common.save':['Lưu thay đổi','Save Changes'],'common.submit':['Gửi','Send'],'common.empty':['Không có sản phẩm phù hợp','No matching products'],
    'footer.policy':['Chính sách','Policies'],'footer.shopping':['Chính sách mua hàng','Shopping Policy'],'footer.returns':['Chính sách đổi trả','Return Policy'],'footer.privacy':['Chính sách bảo mật','Privacy Policy'],'footer.support':['Hỗ trợ khách hàng','Customer Support'],'footer.contact':['Thông tin liên hệ','Contact Information'],'footer.order':['Tra cứu đơn hàng','Track Order'],'footer.faq':['Câu hỏi thường gặp','Frequently Asked Questions'],'footer.about':['Giới thiệu','About Us'],
    'auth.login':['Đăng nhập','Sign In'],'auth.register':['Đăng ký','Sign Up'],'auth.forgot':['Quên mật khẩu?','Forgot Password?'],'auth.password':['Mật khẩu','Password'],'auth.email':['Email','Email'],
    'catalog.filter':['Bộ lọc','Filters'],'catalog.sort':['Sắp xếp','Sort'],'catalog.allClothing':['Tất cả trang phục','All Clothing'],'catalog.allJewelry':['Tất cả trang sức','All Jewelry'],'catalog.previous':['Trang trước','Previous Page'],'catalog.next':['Trang tiếp theo','Next Page'],
    'tryon.upload':['Tải ảnh lên','Upload Image'],'tryon.camera':['Camera trực tiếp','Live Camera'],'tryon.start':['Bắt đầu thử đồ ảo','Start Virtual Try-On'],
    'home.hero':['Trang Phục Tối Giản & Trang Sức Tinh Xảo','Minimalist Clothing & Fine Jewelry'],'home.newCollection':['BỘ SƯU TẬP MỚI • CHẾ TÁC 18K','NEW COLLECTION • 18K CRAFTSMANSHIP'],
    'news.title':['Tin tức','News'],'contact.title':['Liên hệ','Contact Us'],'error.notFound':['Không Tìm Thấy Trang','Page Not Found']
  };
  const byVi=new Map(Object.entries(entries).map(([k,v])=>[v[0],k]));
  const originals=new WeakMap();
  const missing=new Set();
  const skip=node=>node.parentElement?.closest('script,style,noscript,svg,.material-symbols-outlined,[data-i18n-skip],#huna-language-desktop,#huna-language-mobile')||false;
  const t=(k,lang=locale)=>{const row=entries[k];if(!row){missing.add(k);return k;}return row[lang==='en'?1:0]||row[0];};
  function translate(root=document.body){
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
    while(node=walker.nextNode()){
      if(skip(node))continue;
      const current=node.nodeValue.trim();if(!current)continue;
      let source=originals.get(node);
      if(!source){source=byVi.has(current)?current:null;if(source)originals.set(node,source);}
      if(source){const value=t(byVi.get(source));if(current!==value)node.nodeValue=node.nodeValue.replace(current,value);}
    }
    root.querySelectorAll?.('[placeholder],[aria-label],input[type=submit]').forEach(el=>{
      for(const attr of ['placeholder','aria-label','value']){
        if(!el.hasAttribute(attr)||attr==='value'&&el.type!=='submit')continue;
        const original=el.dataset['i18nOriginal'+attr.replace('-','') ]||el.getAttribute(attr);
        if(byVi.has(original)){el.dataset['i18nOriginal'+attr.replace('-','')]=original;el.setAttribute(attr,t(byVi.get(original)));}
      }
    });
  }
  const localizedUrl=url=>{try{const u=new URL(url,location.href);if(u.origin!==location.origin||!/^https?:$/.test(u.protocol)||!u.pathname.endsWith('.html'))return url;u.searchParams.set('lang',locale);return u.href;}catch{return url;}};
  const closeMenu=()=>{const menu=document.querySelector('#huna-language-menu');if(menu){menu.hidden=true;document.querySelector('#huna-language-toggle')?.setAttribute('aria-expanded','false');}};
  function syncSwitchers(){document.querySelectorAll('[data-locale-choice]').forEach(b=>{const selected=b.dataset.localeChoice===locale;b.setAttribute('aria-pressed',String(selected));b.classList.toggle('is-active',selected);});const code=document.querySelector('#huna-language-code');if(code)code.textContent=locale.toUpperCase();}
  function setLocale(next){if(!valid(next))return;locale=next;localStorage.setItem(key,locale);document.documentElement.lang=locale;const u=new URL(location.href);u.searchParams.set('lang',locale);history.replaceState(history.state,'',u);translate();syncSwitchers();closeMenu();dispatchEvent(new CustomEvent('huna:localechange',{detail:{locale}}));}
  function install(){const header=document.querySelector('#site-header'),nav=document.querySelector('#primary-nav'),actions=document.querySelector('#header-actions');if(!header||!nav||!actions)return;
    const desktop=document.createElement('div');desktop.id='huna-language-desktop';desktop.innerHTML='<button id="huna-language-toggle" type="button" aria-label="Chọn ngôn ngữ" aria-haspopup="true" aria-expanded="false"><span class="material-symbols-outlined" aria-hidden="true">language</span><span id="huna-language-code">VI</span><span class="material-symbols-outlined" aria-hidden="true">expand_more</span></button><div id="huna-language-menu" hidden role="group" aria-label="Ngôn ngữ"><button type="button" data-locale-choice="vi">Tiếng Việt</button><button type="button" data-locale-choice="en">English</button></div>';
    const search=actions.querySelector('button[aria-label*="Tìm kiếm"],a[aria-label*="Tìm kiếm"],button[aria-label*="Search"],a[aria-label*="Search"]')||actions.firstElementChild;
    if(search)search.after(desktop);else actions.prepend(desktop);
    const mobile=document.createElement('div');mobile.id='huna-language-mobile';mobile.innerHTML='<div class="huna-language-heading"><span class="material-symbols-outlined" aria-hidden="true">language</span><span>Ngôn ngữ / Language</span></div><div class="huna-language-choices"><button type="button" data-locale-choice="vi">VI</button><span aria-hidden="true">|</span><button type="button" data-locale-choice="en">EN</button></div>';
    nav.prepend(mobile);syncSwitchers();
    desktop.querySelector('#huna-language-toggle').onclick=()=>{const menu=desktop.querySelector('#huna-language-menu');menu.hidden=!menu.hidden;desktop.querySelector('#huna-language-toggle').setAttribute('aria-expanded',String(!menu.hidden));};
    document.addEventListener('click',e=>{const choice=e.target.closest('[data-locale-choice]');if(choice){setLocale(choice.dataset.localeChoice);return;}if(!desktop.contains(e.target))closeMenu();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
  }
  document.documentElement.lang=locale;install();translate();
  let queued=false;new MutationObserver(records=>{if(!records.some(r=>r.addedNodes.length))return;if(queued)return;queued=true;queueMicrotask(()=>{queued=false;translate();});}).observe(document.body,{subtree:true,childList:true});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.hasAttribute('download')||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const url=localizedUrl(a.href);if(url!==a.href)a.href=url;},true);
  if(window.HunaRouter){const old=HunaRouter.url;HunaRouter.url=function(...args){return localizedUrl(old.apply(this,args));};}
  window.HunaI18n={get locale(){return locale;},setLocale,t,content:(record,field)=>record?.[`${field}_${locale}`]??record?.[field]?.[locale]??record?.[`${field}_vi`]??record?.[field]?.vi??record?.[field],missing};
})();
