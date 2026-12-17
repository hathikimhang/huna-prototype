"""One-off export migration. Audit comes from the immutable backup, never repaired files."""
from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
import re,json,hashlib,tarfile
ROOT=Path(__file__).resolve().parent.parent
files=sorted(ROOT.glob('*/code.html'))
# Ánh xạ tường minh đã đối chiếu theo nội dung trang; mọi đích đến đều là màn hình đã export.
pairs={
'mira-home':'01.01_trang_ch_default_desktop', 'fe02-about-us':'01.02_gi_i_thi_u_default_desktop',
'fe04-shop-clothing':'02.01_danh_s_ch_trang_ph_c_default_desktop','fe09-shop-jewelry':'02.03_danh_s_ch_trang_s_c_default_desktop',
'all-collections':'02.05_danh_s_ch_b_s_u_t_p_default_desktop','collection-detail':'02.06_chi_ti_t_b_s_u_t_p_default_desktop',
'product-detail-clothing':'02.07_chi_ti_t_s_n_ph_m_default_desktop','search-results-empty':'02.08_k_t_qu_t_m_ki_m_empty_desktop','search-results-filled':'02.08_k_t_qu_t_m_ki_m_filled_desktop',
'virtual-tryon-clothing':'03.01_ph_ng_th_o_full_design_desktop','virtual-tryon-guide-full':'03.04_h_ng_d_n_s_d_ng_full_design_desktop','virtual-tryon-guide-mvp':'03.04_h_ng_d_n_s_d_ng_mvp_desktop',
'wishlist-filled':'04.01_s_n_ph_m_y_u_th_ch_filled_desktop','wishlist-empty':'04.01_s_n_ph_m_y_u_th_ch_empty_desktop',
'shopping-cart-filled':'04.02_gi_h_ng_filled_desktop','shopping-cart-empty':'04.02_gi_h_ng_empty_desktop',
'checkout':'04.03_thanh_to_n_default_desktop','order-success':'04.04_t_h_ng_th_nh_c_ng_default_desktop','guest-order-detail':'04.07_xem_n_h_ng_d_nh_cho_guest_valid_access_desktop',
'login':'05.01_ng_nh_p_default_desktop','register':'05.02_ng_k_default_desktop','forgot-password':'05.03_qu_n_m_t_kh_u_default_desktop','forgot-password-otp':'05.04_x_c_th_c_email_otp_default_desktop','reset-password':'05.05_t_l_i_m_t_kh_u_default_desktop','reset-password-success':'05.06_t_l_i_m_t_kh_u_th_nh_c_ng_success_desktop',
'my-account-overview':'06.01_t_ng_quan_t_i_kho_n_default_desktop','my-account-profile':'06.02_th_ng_tin_c_nh_n_default_desktop','my-account-orders':'06.03_danh_s_ch_n_h_ng_filled_desktop','my-account-order-detail':'06.04_chi_ti_t_n_h_ng_default_desktop','my-account-addresses':'06.05_qu_n_l_a_ch_filled_desktop','my-account-password':'06.08_i_m_t_kh_u_default_desktop',
'fe30-01-news-listing':'07.01_danh_s_ch_tin_t_c_default_desktop','contact-us':'07.03_li_n_h_default_desktop','shopping-policy':'07.04_ch_nh_s_ch_mua_h_ng_default_desktop','return-policy':'07.05_ch_nh_s_ch_i_tr_default_desktop','privacy-policy':'07.06_ch_nh_s_ch_b_o_m_t_default_desktop','header-search-open':'02.08_t_m_ki_m_header_suggested_keywords_desktop'}
route_re=re.compile(r'(?:\.\./)+(?:screens/)?([\w-]+)/[\w-]+\.html')
class Audit(HTMLParser):
 def __init__(self): super().__init__(); self.links=[];self.ids=[];self.assets=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  for k in ('href','src','action'):
   if a.get(k):self.links.append((tag,k,a[k]))
backup=tarfile.open(ROOT/'backups/source-original.tar.gz')
rows=[]; broken=[]; anchors=[]; assets=Counter(); engines=Counter(); routes={}; scripts=[]
for f in files:
 rel=f.relative_to(ROOT).as_posix(); s=backup.extractfile('./'+rel).read().decode(); p=Audit();p.feed(s)
 m=re.search(r'<script[^>]*id="huna-prototype-engine"[^>]*>(.*?)</script>',s,re.S)
 if m: engines[hashlib.sha256(m[1].encode()).hexdigest()]+=1
 for t,k,v in p.links:
  if v.startswith('#'):
   if v[1:] not in p.ids: anchors.append({'file':rel,'href':v})
  elif not re.match(r'(?:https?:|data:|mailto:|tel:|javascript:|//)',v):
   dest=v.split('?')[0].split('#')[0]
   if not (f.parent/dest).exists(): broken.append({'file':rel,'attribute':k,'url':v})
  if k=='src' or (t=='link' and k=='href'): assets[v]+=1
 for match in route_re.finditer(s):
  old=match[0]; key=match[1]
  if key not in pairs:raise ValueError(old)
  routes[old]='../'+pairs[key]+'/code.html'
 kind='Archive' if 'archive' in rel else 'Design System' if rel.startswith('09.') else 'UI State' if any(x in rel for x in ['filter_applied','popup','header_','_empty_','_filtered_','_invalid_','_expired_','_resend_','contact_form','mini_cart','_access_','_th_ng_tin_chi','_ch_t_li','_giao_h_ng','_nh_gi_s_n']) else 'Main screen'
 rows.append({'file':rel,'kind':kind,'engine':bool(m),'inlineScripts':len(re.findall(r'<script(?![^>]*src=)',s)),'title':re.search(r'<title>(.*?)</title>',s,re.S)[1]})
 for a,b in re.findall(r'<script([^>]*)>(.*?)</script>',s,re.S):
  if b.strip():scripts.append({'file':rel,'attributes':a,'bytes':len(b)})
(ROOT/'tools/original-audit.json').write_text(json.dumps({'screens':rows,'brokenReferences':broken,'unresolvedAnchors':anchors,'assets':dict(assets),'engineHashes':dict(engines),'scripts':scripts},ensure_ascii=False,indent=2))
(ROOT/'routes.json').write_text(json.dumps({'aliases':routes,'screens':pairs},ensure_ascii=False,indent=2))
(ROOT/'SOURCE_AUDIT.md').write_text('''# Source audit — trước khi sửa

Nguồn: `backups/source-original.tar.gz` (bản sao nguyên trạng, tạo trước lần chỉnh sửa đầu tiên).

- 74 HTML; 57 engine trùng nội dung hoàn toàn (SHA-256 trong JSON).
- Không có index gốc; tất cả màn hình ở `*/code.html`.
- %d tham chiếu HTML/asset tương đối không tồn tại; %d anchor không có ID (bao gồm placeholder). Số đếm phân biệt tham chiếu tĩnh với chuỗi trong JS.
- Không có thư mục images; favicon bị thiếu. Ảnh sản phẩm/banner/logo dùng Googleusercontent; Tailwind CDN và Google Fonts cần mạng.
- Engine có state `huna_proto_state_v1`, catalog 8 sản phẩm, toast, confirm, search, account dropdown, mini cart. Page scripts có filter, sort, gallery, tabs, form validation, OTP và try-on mô phỏng.
- Xung đột: page scripts tự cập nhật số lượng/cart/wishlist trong DOM, không ghi engine; checkout dùng subtotal 8.980.000 cố định và session `mira_latest_order`; login ghi `1` nhưng success kiểm tra `true`.
- Product detail ban đầu luôn là blazer dù URL chứa ID khác. Try-on add-to-cart chỉ hiện toast. Header search/account và mini cart có thể bị gắn handler hai lần trên frame chuyên biệt.
- OTP mặc định kiểm tra 123456; các frame invalid/expired/resend không có JS riêng. Account profile/address chỉ thay đổi DOM. Chưa được xem là chức năng hoàn chỉnh chỉ vì có frame.
- Không thấy gọi AI, backend, gửi email hoặc payment gateway trong script. Camera là mô phỏng.

Chi tiết tất cả href/src/action, assets, anchor và script: `tools/original-audit.json`. Route trong JS, template, location được quét bằng biểu thức riêng; browser crawl là bước bổ sung bắt buộc.

## Toàn bộ màn hình

| File | Nhóm | Engine | Inline scripts |
|---|---|---|---|
'''%(len(broken),len(anchors))+'\n'.join('| `%s` | %s | %s | %s |'%(r['file'],r['kind'],'Có' if r['engine'] else 'Không',r['inlineScripts']) for r in rows)+'\n',encoding='utf8')
# Lưu và ánh xạ bộ xử lý dùng chung trùng khớp một lần duy nhất.
engine=re.search(r'<script[^>]*id="huna-prototype-engine"[^>]*>(.*?)</script>',backup.extractfile('./pages/01-home-brand/home.html').read().decode(),re.S)[1]
def fix(s):
 return route_re.sub(lambda m:routes[m[0]],s)
engine=fix(engine)
(ROOT/'assets/js/prototype-engine.js').write_text(engine)
for f in files:
 s=backup.extractfile('./'+f.relative_to(ROOT).as_posix()).read().decode()
 s=fix(s)
 for name,key in [('ReturnPolicy','return-policy'),('ContactUs','contact-us'),('ShoppingPolicy','shopping-policy'),('PrivacyPolicy','privacy-policy')]:
  s=s.replace('href="'+name+'.html"','href="../'+pairs[key]+'/code.html"')
 s=re.sub(r'<script[^>]*id="huna-prototype-engine"[^>]*>.*?</script>','<script id="huna-prototype-engine" src="../assets/js/prototype-engine.js"></script>',s,flags=re.S)
 # Trạng thái dùng chung phải được nạp trước script màn hình để đảm bảo khởi tạo toàn cục khi DOM sẵn sàng.
 tag='<script id="huna-prototype-engine" src="../assets/js/prototype-engine.js"></script>'
 s=s.replace(tag,'')
 s=s.replace('</head>',tag+'\n<script src="../assets/js/router.js"></script>\n</head>')
 s=s.replace('</body>','<script src="../assets/js/interactions.js"></script>\n</body>')
 f.write_text(s)
(ROOT/'ROUTE_MAPPING.md').write_text('# Route mapping\n\nQuery và fragment được giữ nguyên. Studio mặc định là full design; MVP vẫn truy cập trực tiếp. Không trỏ tới archive.\n\n| Route cũ | HTML thực tế |\n|---|---|\n'+'\n'.join('| `%s` | `%s` |'%(k,v) for k,v in sorted(routes.items()))+'\n')
(ROOT/'index.html').write_text('''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Huna — Fashion & Jewelry</title><script>location.replace('./pages/01-home-brand/home.html'+location.search+location.hash);</script></head><body><a href="./pages/01-home-brand/home.html">Trang chủ Huna</a></body></html>''')
print('Audited and migrated',len(files),'screens;',len(routes),'legacy aliases')
