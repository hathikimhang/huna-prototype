(function(A){
  'use strict';
  const U=A.ui,$=s=>document.querySelector(s),esc=U.esc;
  const app=$('#admin-app');
  let data,route,entity,epoch=0,toastTimer,returnFocus,previewUrl;
  let listState={q:'',status:'',page:1,size:6,sort:'name',direction:1};
  let selected=new Set();
  const authRequest=async(path,options={})=>{const response=await fetch('/api/admin/'+path,{credentials:'same-origin',cache:'no-store',...options});const result=await response.json();if(!response.ok)throw Error(result.error||'Không thể xác thực.');return result;};
  const navigate=path=>{location.hash='#/'+path;};
  function toast(message,error=false){const el=$('#admin-toast');el.textContent=message;el.classList.toggle('error',error);el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,5000);}
  function showDialog(title,body,onConfirm,confirmLabel='Xác nhận'){
    const d=$('#admin-dialog');returnFocus=document.activeElement;
    d.innerHTML=`<h2 id="admin-dialog-title">${esc(title)}</h2>${body}<div class="flex justify-end gap-2 mt-5">${U.button('Đóng','data-dialog-close')}${onConfirm?U.button(esc(confirmLabel),'data-dialog-confirm','primary'):''}</div>`;
    d.showModal();d.querySelector('[data-dialog-close]').onclick=()=>d.close();
    if(onConfirm)d.querySelector('[data-dialog-confirm]').onclick=async e=>{e.currentTarget.disabled=true;try{await onConfirm(d);d.close();}catch(err){toast(err.message,true);d.querySelector('[data-dialog-confirm]').disabled=false;}};
  }
  $('#admin-dialog').addEventListener('close',()=>returnFocus?.isConnected&&returnFocus.focus());
  const visible=(f,row)=>(!f.applyCpt||row.cpt===f.applyCpt)&&(!f.showIf||(('not' in f.showIf)?(row[f.showIf.key]??'')!==f.showIf.not:row[f.showIf.key]===f.showIf.value));
  function readForm(form,schema){const row={};for(const f of schema.fields){const el=form.elements.namedItem(f.key);if(!el||f.type==='file')continue;row[f.key]=f.type==='checkbox'?el.checked:f.type==='number'?(el.value===''?'':Number(el.value)):el.value.trim();}for(const f of schema.fields)if(!visible(f,row))delete row[f.key];return row;}
  function updateConditions(form,schema){const row=readForm(form,schema);for(const f of schema.fields){const wrap=form.querySelector(`[data-field="${f.key}"]`),input=form.elements.namedItem(f.key);if(!wrap||!input)continue;const shown=visible(f,row);wrap.hidden=!shown;input.disabled=!shown;input.required=!!f.required&&shown;}}
  function clearErrors(form){form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));form.querySelectorAll('small[id^="error-"]').forEach(el=>el.textContent='');}
  function markErrors(form,errors){for(const [key,message] of Object.entries(errors||{})){const input=form.elements.namedItem(key);if(input){input.setAttribute('aria-invalid','true');$('#error-'+key).textContent=message;}}form.querySelector('[aria-invalid=true]')?.focus();}
  function closeSidebar(){const side=$('#admin-sidebar');if(side){side.classList.remove('open');side.inert=innerWidth<1024;side.setAttribute('aria-hidden',String(innerWidth<1024));$('#admin-backdrop').hidden=true;$('[data-action="sidebar"]').setAttribute('aria-expanded','false');}}
  function main(){return $('#admin-main');}
  function drawTable(){
    const schema=A.schemas[entity];const records=data[entity];
    const filtered=records.filter(row=>(!listState.status||row.status===listState.status)&&(!listState.q||schema.fields.some(f=>{const value=f.type==='relation'?A.service.label(data,f.source,row[f.key]):row[f.key];return String(value??'').toLocaleLowerCase('vi').includes(listState.q.toLocaleLowerCase('vi'));})));
    filtered.sort((a,b)=>{const av=a[listState.sort],bv=b[listState.sort];return listState.direction*(typeof av==='number'?av-bv:String(av??'').localeCompare(String(bv??''),'vi'));});
    const pages=Math.max(1,Math.ceil(filtered.length/listState.size));listState.page=Math.min(listState.page,pages);
    const rows=filtered.slice((listState.page-1)*listState.size,listState.page*listState.size);
    const statusField=schema.fields.find(f=>f.key==='status');
    const fields=schema.columns.map(key=>schema.fields.find(f=>f.key===key));
    main().innerHTML=U.title(schema.title,'Quản lý '+schema.singular+' · Dữ liệu Admin mẫu',(!schema.noCreate?U.link(U.icon('add')+'Thêm '+schema.singular,entity+'/new','primary'):'')+U.button(U.icon('download')+'Xuất CSV','data-action="export"'))+
      (statusField?`<div class="admin-tabs" role="tablist" aria-label="Trạng thái">${['',...statusField.options].map(v=>`<button type="button" class="admin-button small" role="tab" aria-selected="${v===listState.status}" data-status="${esc(v)}">${esc(v||'Tất cả')} (${records.filter(r=>!v||r.status===v).length})</button>`).join('')}</div>`:'')+
      `<section class="admin-panel"><div class="admin-toolbar"><input class="admin-input" id="list-search" type="search" value="${esc(listState.q)}" placeholder="Tìm tên, mã, SKU…" aria-label="Tìm kiếm ${esc(schema.singular)}"><label class="text-body-sm">Mỗi trang <select class="admin-input" id="page-size">${[6,12,24].map(n=>`<option ${n===listState.size?'selected':''}>${n}</option>`).join('')}</select></label>${U.button('Xóa bộ lọc','data-action="clear-filters"','small')}${!schema.noDelete?U.button('Xóa đã chọn ('+selected.size+')','data-action="bulk-delete" '+(!selected.size?'disabled':''),'small danger'):''}<label class="text-body-sm ml-auto">Kiểm tra trạng thái <select id="demo-state" class="admin-input"><option value="normal">Bình thường</option><option value="loading">Loading</option><option value="empty">Empty</option><option value="error">Error</option></select></label></div><div id="table-content">${rows.length?`<div class="admin-table-wrap" tabindex="0" role="region" aria-label="Bảng dữ liệu có thể cuộn ngang"><table class="admin-table"><thead><tr><th><input type="checkbox" id="select-all" aria-label="Chọn trang hiện tại" ${rows.every(r=>selected.has(r.id))?'checked':''}></th>${fields.map(f=>`<th aria-sort="${listState.sort===f.key?(listState.direction===1?'ascending':'descending'):'none'}"><button type="button" data-sort="${f.key}">${esc(f.label)} ${listState.sort===f.key?(listState.direction===1?'↑':'↓'):''}</button></th>`).join('')}<th>Thao tác</th></tr></thead><tbody>${rows.map(r=>`<tr><td><input type="checkbox" data-select="${r.id}" aria-label="Chọn ${esc(r.name)}" ${selected.has(r.id)?'checked':''}></td>${fields.map(f=>`<td class="${f.key==='name'?'name-cell':''}">${f.key==='name'?`<a class="flex items-center gap-3" href="#/${entity}/${r.id}">${entity==='products'?`<span class="admin-product-placeholder" title="Ảnh gốc Stitch chưa khả dụng">${U.icon(r.kind==='Trang phục'?'checkroom':'diamond')}</span>`:''}${U.value(f,r,data)}</a>`:U.value(f,r,data)}</td>`).join('')}<td><div class="flex gap-1">${U.link(U.icon('visibility'),entity+'/'+r.id,'small')}${U.link(U.icon('edit'),entity+'/'+r.id+'/edit','small')}${!schema.noDelete?U.button(U.icon('delete'),`data-delete="${r.id}" aria-label="Xóa ${esc(r.name)}"`,'small danger'):''}</div></td></tr>`).join('')}</tbody></table></div>`:`<div class="admin-empty">${U.icon('inbox')}<h2>${records.length?'Không tìm thấy kết quả':'Chưa có '+schema.singular}</h2><p>Thử đổi bộ lọc hoặc thêm dữ liệu mới.</p></div>`}</div><div class="admin-pagination row-between"><span>${filtered.length?((listState.page-1)*listState.size+1)+'–'+Math.min(listState.page*listState.size,filtered.length):'0'} / ${filtered.length} kết quả</span><div class="flex items-center gap-2">${U.button('Trước','data-page="'+(listState.page-1)+'" '+(listState.page===1?'disabled':''),'small')}<span>Trang ${listState.page}/${pages}</span>${U.button('Sau','data-page="'+(listState.page+1)+'" '+(listState.page>=pages?'disabled':''),'small')}</div></div></section>`;
    main().querySelectorAll('a.admin-button').forEach(a=>{if(a.textContent.trim()==='visibility')a.setAttribute('aria-label','Xem chi tiết');if(a.textContent.trim()==='edit')a.setAttribute('aria-label','Chỉnh sửa');});
    $('#list-search').oninput=e=>{const pos=e.target.selectionStart;listState.q=e.target.value;listState.page=1;selected.clear();drawTable();$('#list-search').focus();try{$('#list-search').setSelectionRange(pos,pos);}catch(err){/* Search fields vary by browser. */}};
    $('#page-size').onchange=e=>{listState.size=Number(e.target.value);listState.page=1;selected.clear();drawTable();};
    $('#select-all')?.addEventListener('change',e=>{rows.forEach(r=>e.target.checked?selected.add(r.id):selected.delete(r.id));drawTable();});
    $('#demo-state').onchange=e=>{const mode=e.target.value;if(mode==='normal'){drawTable();return;}$('#table-content').innerHTML=U.state(mode,mode==='loading'?'Đang tải dữ liệu…':mode==='error'?'Không tải được dữ liệu (mô phỏng)':'Chưa có dữ liệu (mô phỏng)');};
    A.filtered=filtered;
  }
  async function refresh(){data=await A.service.snapshot();}
  function confirmDelete(ids){
    const currentEntity=entity;
    showDialog('Xóa '+ids.length+' '+A.schemas[entity].singular,`<p>Các mục sẽ bị xóa khỏi dữ liệu Admin mẫu. Thao tác bị chặn nếu dữ liệu vẫn đang được tham chiếu.</p>`,async()=>{await A.service.remove(currentEntity,ids);await refresh();selected.clear();drawTable();toast('Đã xóa dữ liệu.');},'Xóa');
  }
  function drawForm(id){
    const schema={...A.schemas[entity],fields:[...A.schemas[entity].fields,...(entity==='products'?A.customProductFields(data,{}):entity==='content'?A.customContentFields(data):[])]},row=id?data[entity].find(r=>r.id===id):{};
    if(!row){main().innerHTML=U.state('error','Không tìm thấy dữ liệu.');return;}
    if(!id&&schema.noCreate){navigate(entity);return;}
    const currentEntity=entity;
    main().innerHTML=U.title((id?'Chỉnh sửa ':'Thêm ')+schema.singular,'Các trường có dấu * là bắt buộc.',U.link('Quay lại',entity))+
      `<section class="admin-panel panel-padding"><form id="record-form" novalidate><div class="admin-form">${schema.fields.map(f=>U.field(f,row,data)).join('')}</div><div id="asset-preview" class="mt-4"></div><div id="form-feedback" role="alert" class="text-error text-body-sm mt-4"></div><div class="flex justify-end gap-2 mt-6">${U.link('Hủy',entity)}<button type="submit" class="admin-button primary">Lưu thay đổi</button></div></form></section>`;
    const form=$('#record-form');updateConditions(form,schema);
    form.onchange=e=>{updateConditions(form,schema);if(e.target.type==='file')previewFile(e.target);};
    form.onsubmit=async e=>{e.preventDefault();clearErrors(form);const changed={...readForm(form,schema),...(id?{id}: {})};
      if(!form.checkValidity()){form.reportValidity();return;}
      const submit=form.querySelector('[type=submit]');submit.disabled=true;$('#form-feedback').textContent='Đang lưu…';
      try{const saved=await A.service.save(currentEntity,changed);toast('Đã lưu '+schema.singular+'.');navigate(currentEntity+'/'+saved.id);}catch(err){$('#form-feedback').textContent=err.message;markErrors(form,err.fields);}finally{submit.disabled=false;}
    };
  }
  function previewFile(input){
    if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=undefined;}
    const el=$('#asset-preview');el.innerHTML='';const file=input.files?.[0];if(!file)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10*1024*1024){input.value='';toast('Chọn ảnh PNG/JPG/WebP dưới 10 MB.',true);return;}
    previewUrl=URL.createObjectURL(file);el.innerHTML=`<img src="${previewUrl}" alt="Xem trước tài nguyên cục bộ" class="admin-preview"><p class="admin-subtitle">Ảnh chỉ được xem trong phiên này. Điền URL để lưu tham chiếu tài nguyên.</p>`;
  }
  function drawDetail(id){
    const schema={...A.schemas[entity],fields:[...A.schemas[entity].fields,...(entity==='products'?A.customProductFields(data,{}):entity==='content'?A.customContentFields(data):[])]},row=data[entity].find(r=>r.id===id);
    if(!row){main().innerHTML=U.state('error','Không tìm thấy dữ liệu.');return;}
    let extra='';
    if(entity==='products'){
      extra=`<section class="admin-panel panel-padding"><h2 class="text-title-lg font-semibold mb-4">Biến thể & tài nguyên</h2><div class="flex gap-2 flex-wrap">${U.link('Quản lý biến thể','variations')}${U.link('Tài nguyên Try-On','tryon-assets')}${U.link('Tồn kho','inventory')}</div><p class="admin-subtitle mt-4">Biến thể: ${data.variations.filter(r=>r.product===id).length} · Tài nguyên AI: ${data['tryon-assets'].filter(r=>r.product===id).length}</p></section>`;
      const groups=data['field-groups'].filter(g=>data.cpt.find(c=>c.id===g.cpt)?.slug==='product'&&g.status==='Đang hoạt động');
      const fields=data.fields.filter(f=>groups.some(g=>g.id===f.group)&&(f.conditionKey==='Luôn hiển thị'||String(row[f.conditionKey])===f.conditionValue));
      if(fields.length)extra+=`<section class="admin-panel panel-padding"><h2 class="text-title-lg mb-3">Trường tùy chỉnh áp dụng</h2><p class="admin-subtitle">${fields.map(f=>esc(f.name)+' ('+esc(f.inputType)+')').join(', ')}</p>${U.link('Quản lý trường','fields','small mt-3')}</section>`;
    }
    if(entity==='orders')extra=`<div class="admin-hint">Luồng mẫu: Chờ xác nhận → Đang xử lý → Đang giao → Hoàn thành. Chỉ hủy trước khi giao. Thanh toán và tổng tiền được mô phỏng độc lập; quy tắc hoàn tiền cần BA xác nhận.</div>`;
    main().innerHTML=U.title(row.name,'Chi tiết '+schema.singular,U.link('Quay lại',entity)+U.link(U.icon('edit')+'Chỉnh sửa',entity+'/'+id+'/edit','primary'))+`<section class="admin-panel panel-padding"><dl class="admin-detail">${schema.fields.filter(f=>f.type!=='file'&&visible(f,row)).map(f=>`<div><dt>${esc(f.label)}</dt><dd>${U.value(f,row,data)}</dd></div>`).join('')}</dl></section>`+extra;
  }
  function configView(){
    const config=data.config;
    main().innerHTML=U.title('Cấu hình Virtual Try-On','Tách biệt cấu hình Trang phục và Trang sức.',U.link('Tổng quan','tryon'))+`<p class="admin-hint">Các công tắc chỉ thay đổi dữ liệu Admin mẫu. Mỗi nhóm có thể bật Upload Image và Live Camera độc lập.</p><form id="config-form"><div class="admin-grid">${[['clothing','Trang phục','apparel'],['jewelry','Trang sức','diamond']].map(([key,label,icon])=>`<section class="admin-panel panel-padding"><h2 class="text-title-lg font-semibold mb-4">${U.icon(icon)} ${label}</h2>${['enabled','upload','camera'].map((f,i)=>`<label class="admin-check text-body-md"><input type="checkbox" name="${key}-${f}" ${config[key][f]?'checked':''}>${['Bật thử ảo '+label,'Upload Image','Live Camera'][i]}</label>`).join('')}<label class="admin-field mt-4">Dung lượng ảnh tối đa (MB)<input class="admin-input" type="number" name="${key}-maxSize" min="1" max="20" required value="${config[key].maxSize}"></label>${key==='clothing'?`<label class="admin-field mt-4">Tài nguyên trang phục<select class="admin-input" name="clothing-assetType">${['Garment Mask','Ảnh tách nền'].map(v=>`<option ${v===config.clothing.assetType?'selected':''}>${v}</option>`).join('')}</select></label>`:`<label class="admin-field mt-4">Điểm neo trang sức<select class="admin-input" name="jewelry-anchor">${['Cổ','Tai','Ngón tay'].map(v=>`<option ${v===config.jewelry.anchor?'selected':''}>${v}</option>`).join('')}</select></label>`}</section>`).join('')}</div><p id="config-feedback" role="alert" class="text-error mt-4"></p><div class="flex justify-end mt-5"><button type="submit" class="admin-button primary">Lưu cấu hình</button></div></form>`;
    const form=$('#config-form');
    const conditional=()=>{for(const key of ['clothing','jewelry']){const enabled=form.elements[key+'-enabled'].checked;for(const f of ['upload','camera','maxSize',key==='clothing'?'assetType':'anchor'])form.elements[key+'-'+f].disabled=!enabled;}};
    form.onchange=conditional;conditional();
    form.onsubmit=async e=>{e.preventDefault();const next=JSON.parse(JSON.stringify(config));for(const key of ['clothing','jewelry']){for(const f of ['enabled','upload','camera'])next[key][f]=form.elements[key+'-'+f].checked;next[key].maxSize=Number(form.elements[key+'-maxSize'].value);next[key][key==='clothing'?'assetType':'anchor']=form.elements[key+'-'+(key==='clothing'?'assetType':'anchor')].value;}
      const btn=form.querySelector('[type=submit]');btn.disabled=true;try{await A.service.saveConfig(next);data.config=next;$('#config-feedback').textContent='';toast('Đã lưu cấu hình Try-On.');}catch(err){$('#config-feedback').textContent=err.message;}finally{btn.disabled=false;}
    };
  }
  function analyticsView(){
    main().innerHTML=U.title('Try-On Analytics','Phiên ẩn danh · Số liệu mô phỏng từ mock data tập trung.',U.button('Xuất CSV','data-action="analytics-export"'))+`<section class="admin-panel admin-toolbar"><label class="admin-field">Nhóm<select id="analytics-kind" class="admin-input"><option value="">Tất cả</option><option>Trang phục</option><option>Trang sức</option></select></label><label class="admin-field">Phương thức<select id="analytics-method" class="admin-input"><option value="">Tất cả</option><option>Upload Image</option><option>Live Camera</option></select></label><label class="admin-field">Từ ngày<input id="analytics-from" type="date" class="admin-input"></label><label class="admin-field">Đến ngày<input id="analytics-to" type="date" class="admin-input"></label></section><div id="analytics-result"></div>`;
    const render=()=>{
      const from=$('#analytics-from').value,to=$('#analytics-to').value;
      if(from&&to&&from>to){$('#analytics-result').innerHTML=U.state('error','Khoảng ngày không hợp lệ.');return;}
      const rows=data.sessions.filter(s=>(!$('#analytics-kind').value||s.kind===$('#analytics-kind').value)&&(!$('#analytics-method').value||s.method===$('#analytics-method').value)&&(!from||s.date>=from)&&(!to||s.date<=to));A.analyticsRows=rows;
      const success=rows.filter(s=>s.status==='Thành công').length;
      $('#analytics-result').innerHTML=`<div class="admin-kpis mb-6">${[['Tổng phiên',rows.length],['Tỷ lệ thành công',rows.length?(success/rows.length*100).toFixed(1)+'%':'—'],['Thời gian TB',rows.length?(rows.reduce((n,s)=>n+s.duration,0)/rows.length).toFixed(2)+' giây':'—'],['Lỗi xử lý',rows.length-success]].map(([k,v])=>`<article class="admin-panel"><p>${k}</p><strong>${v}</strong></article>`).join('')}</div><section class="admin-panel"><div class="admin-table-wrap" tabindex="0" role="region" aria-label="Bảng dữ liệu có thể cuộn ngang"><table class="admin-table"><thead><tr>${['Mã phiên','Ngày','Nhóm','Phương thức','Thời gian','Trạng thái','Lý do'].map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${rows.map(s=>`<tr><td>${esc(s.id)}</td><td>${s.date}</td><td>${s.kind}</td><td>${s.method}</td><td>${s.duration.toFixed(2)} s</td><td>${U.badge(s.status)}</td><td>${esc(s.reason||'—')}</td></tr>`).join('')}</tbody></table></div>${!rows.length?'<p class="admin-empty">Không có phiên phù hợp bộ lọc.</p>':''}</section>`;
    };
    main().querySelectorAll('select,input').forEach(el=>el.onchange=render);render();
  }
  function dashboardView(){
    main().innerHTML=A.templates.dashboard;
    // Retain Stitch's layout, replace all sample totals and links with adapter data.
    const articles=main().querySelectorAll('section[aria-label="Chỉ số tổng quan"] article');
    const metrics=[U.money(data.orders.filter(r=>r.paymentStatus==='Đã thanh toán'&&r.status!=='Đã hủy').reduce((n,r)=>n+r.total,0)),String(data.orders.length),String(data.products.length),String(data.customers.length),String(data.sessions.length),((data.sessions.filter(s=>s.status==='Thành công').length/data.sessions.length)*100).toFixed(1)+'%'];
    articles.forEach((article,i)=>{const number=article.querySelector('p.tabular-nums');if(number)number.textContent=metrics[i];const comparison=article.querySelector('div.flex.items-center.gap-2');if(comparison)comparison.innerHTML='<span class="text-body-sm text-text-secondary">Dữ liệu mẫu Admin</span>';});
    const mapping={'Thêm sản phẩm':'products/new','Tạo bộ sưu tập':'collections/new','Tạo mã giảm giá':'promotions/new','Viết bài mới':'content/new','Tải lên hình ảnh':'tryon-assets/new'};
    main().querySelectorAll('a').forEach(a=>{const text=a.textContent.trim();const old=a.getAttribute('href');a.href='#/'+(mapping[text]||(/order-list/.test(old)?'orders':/product-list/.test(old)?'products':/virtual/.test(old)?'analytics':'customers'));});
    const dateRow=main().querySelector('div.inline-flex.flex-wrap');
    if(dateRow){dateRow.innerHTML=`<label class="text-body-sm px-2">Kỳ báo cáo <select class="admin-input" id="dashboard-range"><option value="30">30 ngày</option><option value="7">7 ngày</option><option value="1">Hôm nay</option></select></label>`;$('#dashboard-range').onchange=updateDashboardRange;}
    // Original small tables refer to unconnected export data; render current entities.
    const tables=main().querySelectorAll('table');
    tables.forEach((t,i)=>{const rows=i===0?data.orders.slice(0,5):data.products.slice(0,5);t.innerHTML=`<thead><tr><th class="px-4 py-3 text-label-md text-text-secondary">${i===0?'Đơn hàng':'Sản phẩm'}</th><th class="px-4 py-3 text-label-md text-text-secondary">Giá trị</th><th class="px-4 py-3 text-label-md text-text-secondary">Trạng thái</th></tr></thead><tbody>${rows.map(r=>`<tr class="border-t border-border"><td class="px-4 py-3 text-body-sm"><a class="text-primary-dark" href="#/${i===0?'orders':'products'}/${r.id}">${esc(r.name)}</a></td><td class="px-4 py-3 text-body-sm">${U.money(r.total||r.price)}</td><td class="px-4 py-3">${U.badge(r.status)}</td></tr>`).join('')}</tbody>`;});
    main().querySelectorAll('img').forEach(img=>{img.replaceWith(Object.assign(document.createElement('span'),{className:'admin-avatar',textContent:'HN'}));});
    // Secondary export cards are replaced by coherent drilldowns into current data.
    const secondary=Array.from(main().querySelectorAll('h2,h3')).find(h=>h.textContent.trim()==='Khách hàng mới');
    if(secondary){const box=secondary.closest('article');if(box)box.innerHTML='<h2 class="text-title-md font-semibold mb-4">Khách hàng mới</h2>'+data.customers.map(r=>`<p class="text-body-sm mb-3"><a href="#/customers/${r.id}">${esc(r.name)} · ${esc(r.type)}</a></p>`).join('');}
    const note=document.createElement('p');note.className='admin-hint';note.textContent='Dashboard sử dụng dữ liệu Admin mẫu. Kỳ báo cáo được tính theo ngày mẫu 14/12/2026.';main().prepend(note);
    updateDashboardRange();
  }
  function renderDashboardCharts(rows,sessions){
    const replace=(heading,html)=>{const h=Array.from(main().querySelectorAll('h2,h3')).find(h=>h.textContent.trim()===heading);if(!h)return;const article=h.closest('article');if(article){const headingHtml=h.outerHTML;article.innerHTML=headingHtml+html;}};
    const chartDays=[...new Set(rows.map(r=>r.date))].sort();
    const totals=chartDays.map(day=>rows.filter(r=>r.date===day&&r.status!=='Đã hủy'&&r.paymentStatus==='Đã thanh toán').reduce((n,r)=>n+r.total,0));
    const chart=(vals,labels)=>`<div class="admin-chart" role="img" aria-label="Biểu đồ dữ liệu mẫu">${vals.map((n,i)=>`<span style="height:${Math.max(2,n/Math.max(1,...vals)*150)}px" title="${esc(labels[i])}: ${n}"></span>`).join('')}</div><div class="admin-chart-labels"><span>${esc(labels[0]||'Không có dữ liệu')}</span><span>${esc(labels[labels.length-1]||'')}</span></div>`;
    replace('Biểu đồ doanh thu theo thời gian',chart(totals,chartDays));
    replace('Số lượng đơn hàng',chart(chartDays.map(day=>rows.filter(r=>r.date===day).length),chartDays));
    const methods=['Upload Image','Live Camera'];
    replace('Phương thức Virtual Try-on',methods.map(m=>`<div class="row-between py-3 text-body-sm"><span>${m}</span><strong>${sessions.filter(s=>s.method===m).length} lượt</strong></div>`).join(''));
    replace('Lượt thử đồ ảo',['Trang phục','Trang sức'].map(k=>`<div class="row-between py-3 text-body-sm"><span>${k}</span><strong>${sessions.filter(s=>s.kind===k).length} lượt</strong></div>`).join(''));
    replace('Doanh thu theo danh mục','<p class="admin-subtitle mt-4">Chờ tích hợp dòng sản phẩm trong đơn hàng để phân bổ doanh thu theo danh mục.</p>'+U.link('Xem đơn hàng','orders','small mt-4'));
    replace('Sản phẩm bán chạy','<p class="admin-subtitle mt-4">Chưa có dữ liệu dòng đơn hàng để xếp hạng bán chạy.</p>'+U.link('Xem sản phẩm','products','small mt-4'));
    replace('Hoạt động gần đây',`<p class="admin-subtitle mt-4">${rows.length} đơn hàng và ${sessions.length} phiên thử ảo trong kỳ mẫu.</p>`+U.link('Xem Analytics','analytics','small mt-4'));
    replace('Hiệu suất Virtual Try-on',`<p class="text-body-sm mt-4">Thành công: <strong>${sessions.length?(sessions.filter(s=>s.status==='Thành công').length/sessions.length*100).toFixed(1)+'%':'—'}</strong></p><p class="text-body-sm mt-3">Xử lý TB: <strong>${sessions.length?(sessions.reduce((n,s)=>n+s.duration,0)/sessions.length).toFixed(2)+' giây':'—'}</strong></p>`+U.link('Chi tiết','analytics','small mt-4'));
  }
  function updateDashboardRange(){
    const days=Number($('#dashboard-range')?.value||30),cutoff=new Date('2026-12-14T00:00:00+07:00');cutoff.setUTCDate(cutoff.getUTCDate()-days+1);const date=cutoff.toLocaleDateString('en-CA',{timeZone:'Asia/Ho_Chi_Minh'});
    const rows=data.orders.filter(o=>o.date>=date),sessions=data.sessions.filter(s=>s.date>=date);const values=[U.money(rows.filter(r=>r.paymentStatus==='Đã thanh toán'&&r.status!=='Đã hủy').reduce((n,r)=>n+r.total,0)),rows.length,data.products.length,data.customers.length,sessions.length,sessions.length?(sessions.filter(s=>s.status==='Thành công').length/sessions.length*100).toFixed(1)+'%':'—'];
    main().querySelectorAll('section[aria-label="Chỉ số tổng quan"] article').forEach((a,i)=>{const p=a.querySelector('p.tabular-nums');if(p)p.textContent=values[i];if(i===5){const label=a.querySelector('p');if(label)label.textContent='Tỷ lệ thử ảo thành công';}});renderDashboardCharts(rows,sessions);
  }
  function tryonView(){
    main().innerHTML=A.templates.tryon;
    const buttons=main().querySelectorAll('button');buttons[0].onclick=()=>navigate('tryon-config');buttons[1].onclick=()=>navigate('tryon-assets');
    const service=Array.from(main().querySelectorAll('span')).find(e=>e.textContent.trim()==='AI Service: Đang kết nối (v3.2)');if(service)service.textContent='AI Service: Mô phỏng';
    const cards=main().querySelectorAll('article');const metrics=[data.sessions.length+' lượt',(data.sessions.filter(s=>s.status==='Thành công').length/data.sessions.length*100).toFixed(1)+'%',(data.sessions.reduce((n,s)=>n+s.duration,0)/data.sessions.length).toFixed(2)+' giây',data.products.filter(p=>p.upload||p.camera).length+' / '+data.products.length];
    cards.forEach((card,i)=>{if(i<4){const p=card.querySelector('p.font-headline');if(p)p.textContent=metrics[i];const last=card.querySelector('p:last-child');if(last)last.textContent='Số liệu từ mock Admin';}});
    if(cards[4])cards[4].innerHTML=`<h2 class="text-title-md font-semibold">Phân bổ theo Nhóm sản phẩm & Phương thức</h2><div class="grid grid-cols-2 gap-4">${['Trang phục','Trang sức'].map(k=>{const rows=data.sessions.filter(s=>s.kind===k);return `<div class="p-4 rounded-sm bg-surface-subtle border border-border"><p class="text-label-md text-on-primary-soft">${k}</p><p class="text-headline-md mt-1">${rows.length} lượt</p><p class="text-body-sm text-text-secondary mt-1">Upload: ${rows.filter(s=>s.method==='Upload Image').length} · Camera: ${rows.filter(s=>s.method==='Live Camera').length}</p></div>`;}).join('')}</div><p class="text-body-sm text-text-secondary">So sánh lượt sử dụng trong phiên mẫu 14 ngày.</p>${U.link('Lọc chi tiết trong Analytics','analytics','small')}`;
    if(cards[5])cards[5].innerHTML=`<h2 class="text-title-md font-semibold">Tài nguyên đầu vào AI Virtual Try-on</h2><p class="text-body-sm text-text-secondary">Ảnh trưng bày và tài nguyên chuyên dụng AI được quản lý riêng.</p><div class="p-4 rounded-sm bg-surface-subtle border border-border text-body-sm">Sản phẩm trong Admin: <strong>${data.products.length}</strong></div><div class="p-4 rounded-sm bg-primary-soft border border-border text-body-sm">Tài nguyên AI: <strong>${data['tryon-assets'].length}</strong> · Sẵn sàng: <strong>${data['tryon-assets'].filter(a=>a.status==='Sẵn sàng').length}</strong></div>${U.link('Quản lý tài nguyên AI','tryon-assets','small')}`;
    main().querySelectorAll('tbody').forEach(body=>{body.innerHTML=data.sessions.slice(0,6).map(s=>`<tr class="border-t border-border"><td class="p-4 text-body-sm">${s.id}</td><td class="p-4 text-body-sm">Sản phẩm mẫu</td><td class="p-4 text-body-sm">${s.kind}</td><td class="p-4 text-body-sm">${s.method}</td><td class="p-4 text-body-sm">${s.duration.toFixed(2)}s</td><td class="p-4">${U.badge(s.status)}</td><td class="p-4 text-body-sm">Không lưu ảnh cá nhân</td><td class="p-4">${U.button('Chi tiết',`data-session="${s.id}"`,'small')}</td></tr>`).join('');});
    main().insertAdjacentHTML('afterbegin','<p class="admin-hint">Tổng quan Try-On sử dụng dữ liệu Admin mẫu. Xem Analytics để lọc theo nhóm, phương thức và khoảng ngày.</p>');
    main().insertAdjacentHTML('beforeend',U.link('Xem Try-On Analytics','analytics','primary'));
  }
  function loginView(){
    app.innerHTML=A.templates.login;const form=$('#login-form');const feedback=$('#login-feedback');feedback.setAttribute('role','alert');
    $('#toggle-password').onclick=()=>{const input=$('#password-input');input.type=input.type==='password'?'text':'password';$('#toggle-password-icon').textContent=input.type==='password'?'visibility':'visibility_off';};
    form.elements.username.value='';form.elements.username.type='email';form.elements.username.autocomplete='username';
    form.onsubmit=async e=>{e.preventDefault();const submit=form.querySelector('[type=submit]');const candidate=form.elements.username.value.trim().toLowerCase();const password=form.elements.password.value;form.elements.username.value=candidate;feedback.hidden=false;feedback.className='admin-hint text-error';
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate)){feedback.textContent='Nhập email hợp lệ, không có khoảng trắng bên trong.';return;}
      if(password.length<8||!/[A-Za-z]/.test(password)||!/[0-9]/.test(password)||/^\s+$/.test(password)){feedback.textContent='Mật khẩu cần ít nhất 8 ký tự, có chữ và số.';return;}
      submit.disabled=true;feedback.textContent='Đang xác thực…';
      try{await authRequest('login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:candidate,password})});form.elements.password.value='';navigate('dashboard');}
      catch(err){feedback.textContent=err.message;}finally{submit.disabled=false;}
    };
    const remember=form.querySelector('input[type=checkbox]');if(remember){remember.checked=false;remember.disabled=true;}

  }
  function forgotView(){app.innerHTML=`<main id="forgot-main" class="max-w-lg mx-auto mt-20 p-6 admin-panel">${U.title('Quên mật khẩu','Khôi phục tài khoản quản trị')}<form id="forgot-form"><label>Email <input name="email" type="email" required class="admin-input"></label><button class="admin-button primary" type="submit">Gửi liên kết</button><p id="forgot-feedback" role="status"></p></form>${U.link('Về đăng nhập','login','primary')}</main>`;$('#forgot-form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;try{await authRequest('forgot-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:f.elements.email.value.trim().toLowerCase()})});$('#forgot-feedback').textContent='Kiểm tra email nếu tài khoản đủ điều kiện.';}catch(err){$('#forgot-feedback').textContent=err.message;}};}
  function exportCsv(rows,fields,filename){
    const cell=v=>'"'+String(v??'').replace(/^[=+@-]/,"'").replace(/"/g,'""')+'"';
    const contents='\uFEFF'+[fields.map(f=>cell(f.label)).join(','),...rows.map(r=>fields.map(f=>cell(f.type==='relation'?A.service.label(data,f.source,r[f.key]):r[f.key])).join(','))].join('\r\n');
    const url=URL.createObjectURL(new Blob([contents],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Đã xuất dữ liệu mẫu.');
  }
  async function render(){
    const token=++epoch;closeSidebar();if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=undefined;}
    const parts=(location.hash.replace(/^#\/?/,'')||'dashboard').split('/').map(s=>{try{return decodeURIComponent(s);}catch(err){return s;}});route=parts[0];entity=route;A.entity=entity;document.title=(A.schemas[route]?.title||A.navigation.find(n=>n[0]===route)?.[1]||'Đăng nhập')+' — HUNA Admin';
    let authed=false;try{authed=(await authRequest('session')).authenticated;}catch(err){authed=false;}
    if(route==='login'){loginView();return;}if(route==='forgot-password'){forgotView();return;}if(!authed){navigate('login');return;}
    app.innerHTML=U.shell(route);$('#admin-breadcrumb').textContent=A.navigation.find(n=>n[0]===route)?.[1]||'Không tìm thấy';main().innerHTML=U.state('loading','Đang tải dữ liệu…');
    try{const snapshot=await A.service.snapshot();if(token!==epoch)return;data=snapshot;A.currentData=data;main().setAttribute('aria-busy','false');
      if(A.schemas[entity]){if(parts[1]==='new')drawForm();else if(parts[2]==='edit')drawForm(parts[1]);else if(parts[1])drawDetail(parts[1]);else{selected.clear();if(A.previousEntity!==entity)listState={q:'',status:'',page:1,size:6,sort:'name',direction:1};A.previousEntity=entity;drawTable();}}
      else if(['appearance-menus','appearance-menu-create','site-identity','admin-branding','media-library','banners','customize'].includes(route)){main().innerHTML=await A.appearance.render(route,parts,data);main().querySelector('h1')?.focus({preventScroll:true});}else if(route==='dashboard')dashboardView();else if(route==='tryon')tryonView();else if(route==='tryon-config')configView();else if(route==='analytics')analyticsView();else main().innerHTML=U.title('Không tìm thấy trang','Đường dẫn Admin không tồn tại.',U.link('Về Dashboard','dashboard'));
      main().querySelector('h1')?.setAttribute('tabindex','-1');main().querySelector('h1')?.focus({preventScroll:true});window.scrollTo(0,0);
    }catch(err){if(token===epoch){main().setAttribute('aria-busy','false');main().innerHTML=U.state('error',err.message);}}
  }
  document.addEventListener('submit',e=>{if(e.target.id==='admin-global-search'){e.preventDefault();listState.q=new FormData(e.target).get('q');A.previousEntity='products';listState.page=1;if(route==='products'){drawTable();}else navigate('products');}});
  document.addEventListener('change',e=>{if(e.target.matches('[data-select]')){e.target.checked?selected.add(e.target.dataset.select):selected.delete(e.target.dataset.select);drawTable();}});
  document.addEventListener('click',async e=>{
    const target=e.target.closest('button,[data-status]');
    if(!target){if(!e.target.closest('.admin-profile')){$('#admin-profile-menu')?.setAttribute('hidden','');$('[data-action=profile]')?.setAttribute('aria-expanded','false');}return;}
    if(target.dataset.status!==undefined){listState.status=target.dataset.status;listState.page=1;selected.clear();drawTable();return;}
    if(target.dataset.page){listState.page=Number(target.dataset.page);selected.clear();drawTable();return;}
    if(target.dataset.sort){if(listState.sort===target.dataset.sort)listState.direction*=-1;else{listState.sort=target.dataset.sort;listState.direction=1;}drawTable();return;}
    if(target.dataset.delete){confirmDelete([target.dataset.delete]);return;}
    if(target.dataset.session){const s=data.sessions.find(s=>s.id===target.dataset.session);showDialog('Session '+s.id,`<dl class="admin-detail">${Object.entries(s).filter(([k])=>k!=='name').map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`);return;}
    switch(target.dataset.action){
      case 'sidebar':{const sidebar=$('#admin-sidebar');if(innerWidth<1024){sidebar.classList.toggle('open');const opened=sidebar.classList.contains('open');sidebar.inert=!opened;sidebar.setAttribute('aria-hidden',String(!opened));$('#admin-backdrop').hidden=!opened;target.setAttribute('aria-expanded',String(opened));if(opened)sidebar.querySelector('a').focus();}else{sidebar.classList.toggle('collapsed');target.setAttribute('aria-expanded',String(!sidebar.classList.contains('collapsed')));}break;}
      case 'sidebar-close':closeSidebar();break;
      case 'profile':{const d=$('#admin-profile-menu');d.hidden=!d.hidden;target.setAttribute('aria-expanded',String(!d.hidden));break;}
      case 'logout':await authRequest('logout',{method:'POST'});navigate('login');break;
      case 'notifications':if(!data){toast('Dữ liệu chưa sẵn sàng. Vui lòng thử tải lại.',true);break;}showDialog('Thông báo Admin',`<p>${data.orders.filter(r=>r.status==='Chờ xác nhận').length} đơn đang chờ xác nhận. ${data['tryon-assets'].filter(r=>r.status==='Chờ kiểm tra').length} tài nguyên đang chờ kiểm tra.</p><div class="flex gap-2">${U.link('Xem đơn hàng','orders')}${U.link('Xem tài nguyên','tryon-assets')}</div>`);break;
      case 'reset':showDialog('Khôi phục dữ liệu Admin',`<p>Thay toàn bộ dữ liệu Admin demo bằng dữ liệu ban đầu. Dữ liệu Website khách hàng được giữ nguyên.</p>`,async()=>{await A.service.reset();await render();toast('Đã khôi phục dữ liệu Admin mẫu.');},'Khôi phục');break;
      case 'retry':if($('#demo-state'))drawTable();else render();break;
      case 'clear-filters':listState.q='';listState.status='';listState.page=1;selected.clear();drawTable();break;
      case 'bulk-delete':if(selected.size)confirmDelete([...selected]);break;
      case 'export':exportCsv(A.filtered,A.schemas[entity].fields.filter(f=>f.type!=='file'),entity+'.csv');break;
      case 'analytics-export':exportCsv(A.analyticsRows,['id','date','kind','method','duration','status','reason'].map(key=>({key,label:key})),'tryon-analytics.csv');break;
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){const wasOpen=$('#admin-sidebar')?.classList.contains('open');closeSidebar();if(wasOpen)$('[data-action=sidebar]')?.focus();if($('#admin-profile-menu'))$('#admin-profile-menu').hidden=true;$('[data-action=profile]')?.setAttribute('aria-expanded','false');}
    if(['ArrowLeft','ArrowRight'].includes(e.key)&&e.target.matches('[role=tab]')){e.preventDefault();const tabs=[...main().querySelectorAll('[role=tab]')],index=tabs.indexOf(e.target),next=(index+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[next].click();main().querySelectorAll('[role=tab]')[next].focus();}
    if(e.key==='Tab'&&$('#admin-sidebar')?.classList.contains('open')){const focusable=[...$('#admin-sidebar').querySelectorAll('a,button')].filter(el=>el.offsetParent!==null);const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
  });
  document.addEventListener('click',e=>{if(e.target.id==='admin-backdrop')closeSidebar();if(e.target.closest('#admin-dialog a'))$('#admin-dialog').close();});
  let wasDesktop=innerWidth>=1024;addEventListener('resize',()=>{const isDesktop=innerWidth>=1024;if(isDesktop!==wasDesktop){closeSidebar();wasDesktop=isDesktop;}});
  addEventListener('hashchange',()=>render().catch(err=>toast(err.message,true)));addEventListener('admin-data-changed',()=>render());
  A.render=render;render().catch(err=>toast(err.message,true));
})(window.HunaAdmin);
