(function(A){
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=name=>`<span class="material-symbols-outlined" aria-hidden="true">${esc(name)}</span>`;
  const button=(text,attrs='',kind='')=>`<button type="button" class="admin-button ${kind}" ${attrs}>${text}</button>`;
  const link=(text,to,kind='')=>`<a class="admin-button ${kind}" href="#/${to}">${text}</a>`;
  const money=n=>Number(n||0).toLocaleString('vi-VN')+' ₫';
  const badge=value=>{const v=String(value);return `<span class="admin-badge ${/Đang bán|hoạt động|Thành công|Hoàn thành|Sẵn sàng|Đã thanh toán|xuất bản/.test(v)?'good':/Thất bại|hủy|Ngừng|chỉnh sửa/.test(v)?'bad':/Chờ|nháp|Tạm/.test(v)?'warn':''}">${esc(v)}</span>`;};
  const title=(text,desc,actions='')=>`<div class="row-between"><div><h1 class="admin-title" tabindex="-1">${esc(text)}</h1><p class="admin-subtitle">${esc(desc)}</p></div><div class="flex flex-wrap gap-2">${actions}</div></div>`;
  const state=(mode,message)=>`<section class="admin-panel admin-state" role="${mode==='error'?'alert':'status'}">${icon(mode==='error'?'error':mode==='loading'?'hourglass_top':'inbox')}<h2 class="text-title-lg mt-3">${esc(message)}</h2>${mode==='error'?button('Thử lại','data-action="retry"','mt-4'):''}</section>`;
  function shell(route){
    let group='';
    const nav=A.navigation.map(([key,label,symbol])=>{
      const next=['cpt','taxonomies','terms','field-groups','fields'].includes(key)?'Mô hình dữ liệu':['tryon','tryon-config','tryon-assets','analytics'].includes(key)?'AI Virtual Try-On':['orders','inventory','customers'].includes(key)?'Vận hành':['content','promotions'].includes(key)?'Nội dung':['appearance-menus','site-identity','admin-branding','banners','customize'].includes(key)?'Giao diện':'Kinh doanh';
      const divider=group!==next?`<div class="nav-divider">${next}</div>`:'';group=next;
      if(key==='appearance-menus')return `<details class="admin-nav-group" open><summary>${icon('palette')}<span class="nav-text">Giao diện</span></summary><a href="#/appearance-menus" ${route==='appearance-menus'?'aria-current="page"':''}>${icon('menu')}<span class="nav-text">Menu</span></a><a href="#/site-identity" ${route==='site-identity'?'aria-current="page"':''}>${icon('branding_watermark')}<span class="nav-text">Nhận diện website</span></a><a href="#/admin-branding" ${route==='admin-branding'?'aria-current="page"':''}>${icon('admin_panel_settings')}<span class="nav-text">Nhận diện Admin</span></a><a href="#/banners" ${route==='banners'?'aria-current="page"':''}>${icon('image')}<span class="nav-text">Banner</span></a><a href="#/customize" ${route==='customize'?'aria-current="page"':''}>${icon('palette')}<span class="nav-text">Tùy chỉnh giao diện</span></a></details>`;
      if(['site-identity','admin-branding','banners','customize'].includes(key))return '';
      return `${divider}<a href="#/${key}" title="${esc(label)}" ${route===key?'aria-current="page"':''}>${icon(symbol)}<span class="nav-text">${esc(label)}</span></a>`;
    }).join('');
    return `<div class="admin-shell"><button type="button" id="admin-backdrop" class="admin-backdrop" aria-label="Đóng menu" hidden></button><aside class="admin-sidebar" id="admin-sidebar" ${innerWidth<1024?'inert aria-hidden="true"':''}><div class="admin-brand"><a href="#/dashboard" aria-label="HUNA Dashboard"><span class="text-primary-dark">H</span><span class="brand-word">UNA</span></a>${button(icon('close'),'data-action="sidebar-close" aria-label="Đóng menu"','mobile-close small')}</div><nav class="admin-nav" aria-label="Menu quản trị HUNA">${nav}</nav><p class="p-4 text-label-sm text-text-secondary nav-text">HUNA ADMIN · PHASE 01</p></aside><div class="admin-column"><header class="admin-header"><div class="flex items-center gap-3">${button(icon('menu'),'data-action="sidebar" aria-label="Mở hoặc thu gọn menu" aria-expanded="false"','small')}<nav class="text-body-sm text-text-secondary desktop-only" aria-label="Breadcrumb">HUNA Admin / <span id="admin-breadcrumb"></span></nav></div><div class="header-actions"><form id="admin-global-search" class="desktop-only"><input class="admin-input" type="search" name="q" aria-label="Tìm sản phẩm hoặc SKU" placeholder="Tìm sản phẩm, SKU…"></form><a class="admin-button small desktop-only" href="../01-home-brand/home.html">${icon('open_in_new')} Xem website</a>${button(icon('notifications'),'data-action="notifications" aria-label="Thông báo"','small')}<div class="admin-profile">${button('<span class="admin-avatar">NH</span><span class="desktop-only">Ngọc Hân</span>'+icon('expand_more'),'data-action="profile" aria-expanded="false" aria-controls="admin-profile-menu"','small')}<div class="admin-dropdown" id="admin-profile-menu" hidden><p class="p-2 text-body-sm">Quản trị viên · Phiên demo</p><button type="button" data-action="reset">Khôi phục dữ liệu Admin mẫu</button><button type="button" data-action="logout">Đăng xuất</button></div></div></div></header><main id="admin-main" class="admin-main" aria-busy="true"></main><footer class="admin-footer"><span>© 2026 HUNA. All rights reserved.</span><span>Admin demo · Dữ liệu độc lập với Website</span></footer></div></div>`;
  }
  function field(f,row,data,readonly=false){
    const id='field-'+f.key;const val=row[f.key]??'';const common=`id="${id}" name="${f.key}" ${f.required?'required':''} ${readonly?'disabled':''} aria-describedby="error-${f.key}"`;
    const options=f.type==='relation'?[{id:'',name:'— Chọn '+f.label.toLowerCase()+' —'},...data[f.source].filter(r=>!(r.id===row.id&&f.source===A.entity))].map(r=>`<option value="${esc(r.id)}" ${r.id===val?'selected':''}>${esc(r.name)}</option>`).join(''):f.options?.map(v=>`<option ${v===val?'selected':''}>${esc(v)}</option>`).join('');
    let input;
    if(f.type==='select'||f.type==='relation')input=`<select class="admin-input" ${common}>${options}</select>`;
    else if(f.type==='textarea')input=`<textarea class="admin-input" ${common}>${esc(val)}</textarea>`;
    else if(f.type==='checkbox')input=`<span class="admin-check"><input type="checkbox" ${common} ${val?'checked':''}> Bật</span>`;
    else input=`<input class="admin-input" type="${f.type}" ${common} ${f.type==='file'?'accept="image/png,image/jpeg,image/webp"':`value="${esc(val)}"`} ${f.min!==undefined?`min="${f.min}"`:''} ${f.max!==undefined?`max="${f.max}"`:''} ${f.pattern?`pattern="${f.pattern}"`:''}>`;
    return `<div class="admin-field ${f.type==='textarea'?'full':''}" data-field="${f.key}"><label for="${id}">${esc(f.label)}${f.required?' <span aria-hidden="true">*</span>':''}</label>${input}<small id="error-${f.key}"></small></div>`;
  }
  function value(f,row,data){
    const v=row[f.key];if(f.type==='relation')return esc(A.service.label(data,f.source,v));
    if(f.type==='checkbox')return badge(v?'Bật':'Tắt');
    if(f.key==='status'||f.key==='paymentStatus')return badge(v);
    if(['price','total'].includes(f.key))return money(v);
    return esc(v||v===0?v:'—');
  }
  A.ui={esc,icon,button,link,money,badge,title,state,shell,field,value};
})(window.HunaAdmin);
