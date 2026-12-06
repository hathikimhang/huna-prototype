# Missing Image Assets — Huna

Audit chỉ quản lý ảnh. Không sửa HTML layout, object-fit, container, CSS, routing hoặc interaction.

- URL ảnh duy nhất: **70**.
- File ảnh tải local: **0**.
- Ảnh xác nhận decode trong trình duyệt: **0**.
- Chưa hiển thị được trong browser: **70**.
- Màn hình có tham chiếu ảnh bị ảnh hưởng: **74**.

## Phân biệt trạng thái

`google_login_html`: phản hồi là HTML Google sign-in, kể cả khi HTTP cuối là 200. Không coi là tải ảnh thành công. `http_error`, `network_error`, `non_image_response`, `invalid_image_bytes` là lỗi khác, không gộp thành yêu cầu đăng nhập. Chỉ `browser_verified` mới được xem là ảnh đã khôi phục. Chi tiết status/content-type/final URL/redirect chain và naturalWidth/naturalHeight ở `IMAGE_MAPPING.json`.

Số lần sử dụng trong CSV là số tham chiếu literal trong source (không nhân bản shared JavaScript theo số màn hình). Danh sách HTML bao gồm cả màn hình có thể dùng ảnh qua engine chung; không khẳng định ảnh nào cũng đang hiển thị ở trạng thái mặc định. Các binding `${...}`, `.src = ...` và upload/blob được lưu riêng trong mapping để tránh tạo URL ảnh giả. `data-stitch-original-script` chỉ là metadata export, không được đếm như request ảnh.

## Danh sách ảnh thiếu

| Image ID | Loại | Trạng thái | Mô tả | Đích local dự kiến |
|---|---|---|---|---|
| IMG-5A6147B3A8E1 | collections | google_login_html | Bộ sưu tập Dây chuyền / Dây chuyền mặt đá / Dây chuyền vàng 18K | `assets/images/collections/collections-5a6147b3a8e1.png` |
| IMG-0CD03BBA4FA3 | virtual-tryon | google_login_html | Bông Tai Ngọc Trai Nước Ngọt / Hoa Tai Ngọc Trai Akoya / Khuyên Tai Ngọc Trai Lumina | `assets/images/virtual-tryon/jewelry_pearl_earrings-0cd03bba4fa3.jpg` |
| IMG-1EFBA0CF0186 | products/jewelry | google_login_html | Nhẫn vàng chế tác / Nhẫn vàng thiết kế | `assets/images/products/jewelry/jewelry-1efba0cf0186.png` |
| IMG-2B1397FFCE3F | brand | google_login_html | 192x192 / Huna HU Monogram 192px | `assets/images/brand/favicon-2b1397ffce3f.png` |
| IMG-27761D0145B7 | blog | google_login_html | Không gian gương thử đồ ảo thông minh Huna / Minh họa hướng dẫn thử trang phục bằng hình ảnh tại Huna | `assets/images/blog/blog_ai_mirror_studio-27761d0145b7.jpg` |
| IMG-ED750491748C | illustrations | google_login_html | Không gian trưng bày Huna | `assets/images/illustrations/illustrations-ed750491748c.png` |
| IMG-29AD6D2A41FD | collections | google_login_html | Bộ Sưu Tập Tối Giản Unisex | `assets/images/collections/collections-29ad6d2a41fd.png` |
| IMG-F5CFA8C31564 | products/jewelry | google_login_html | Lắc Tay Xích Mảnh Vàng 18K / Vòng tay mảnh vàng 18K | `assets/images/products/jewelry/jewelry-f5cfa8c31564.png` |
| IMG-2B1D59890E61 | collections | google_login_html | Bộ phối trang sức / Dây Chuyền Hai Tầng Lumina / Dây Chuyền Hai Tầng Vàng | `assets/images/collections/prod_layer_necklace-2b1d59890e61.jpg` |
| IMG-D60D895A217F | collections | google_login_html | Bộ sưu tập Vòng tay / Lắc Tay Đính Đá Thanh Mảnh / Vòng Tay Kim Cương Mảnh | `assets/images/collections/prod_diamond_bangle-d60d895a217f.jpg` |
| IMG-245EE68ECF05 | virtual-tryon | google_login_html | Chân Váy Xếp Ly Ngọc Trai / Chân Váy Xếp Ly Satin Ngọc Trai | `assets/images/virtual-tryon/shop_skirt_pleated_pearl-245ee68ecf05.jpg` |
| IMG-9FC9321B513C | illustrations | google_login_html | Phòng thử đồ ảo Huna | `assets/images/illustrations/illustrations-9fc9321b513c.png` |
| IMG-3A4215253DCA | illustrations | google_login_html | Giá treo tủ đồ tối giản tông kem và be | `assets/images/illustrations/illustrations-3a4215253dca.png` |
| IMG-8DD9374EBEF9 | products/clothing | google_login_html | Góc nghiêng đường cắt vai và phom áo blazer / Xem ảnh 3: Góc nghiêng phom dáng / Áo Blazer Linen Pháp — Góc nghiêng phom dáng | `assets/images/products/clothing/clothing-8dd9374ebef9.png` |
| IMG-BA27258D3DB7 | products/jewelry | google_login_html | Bông Tai Khoen Xoắn Vàng Champagne / Khuyên tai vàng điêu khắc | `assets/images/products/jewelry/jewelry-ba27258d3db7.png` |
| IMG-C247FD7EC7C4 | collections | google_login_html | Bộ Sưu Tập Atelier Linen / Bộ Sưu Tập Atelier — Thiết kế may đo và trang sức tối giản / Minh họa hướng dẫn thử kết hợp trang phục và trang sức bằng hình ảnh tại Huna | `assets/images/collections/bst_atelier_collection-c247fd7ec7c4.jpg` |
| IMG-A704DEBBE270 | illustrations | google_login_html | Vải lụa tơ tằm màu kem và kẹp tóc vàng | `assets/images/illustrations/illustrations-a704debbe270.png` |
| IMG-0E1BD2C86966 | products/jewelry | google_login_html | Dây Chuyền Mặt Tròn Tối Giản / Dây Chuyền Mặt Tối Giản | `assets/images/products/jewelry/jewelry_minimal_pendant-0e1bd2c86966.jpg` |
| IMG-2662233BD3DA | illustrations | google_login_html | Cận cảnh trang sức vàng hồng trên khối đá tự nhiên | `assets/images/illustrations/illustrations-2662233bd3da.png` |
| IMG-757CA5CFC9C5 | products/clothing | google_login_html | Áo Polo Dệt Kim Merino Nam | `assets/images/products/clothing/shop_knit_polo_oatmeal-757ca5cfc9c5.jpg` |
| IMG-6F3FB48C8086 | illustrations | google_login_html | Mockup điện thoại trải nghiệm phòng thử đồ ảo AI Huna | `assets/images/illustrations/illustrations-6f3fb48c8086.png` |
| IMG-6899C571D0F4 | virtual-tryon | google_login_html | Chân dung thời trang tối giản cùng vòng tay vàng champagne Huna / Khung hình Camera trực tiếp / Minh họa hướng dẫn thử trang sức bằng hình ảnh tại Huna | `assets/images/virtual-tryon/about_editorial_portrait-6899c571d0f4.jpg` |
| IMG-D42DB0DAE120 | virtual-tryon | google_login_html | Áo Khoác Unisex Charcoal / Áo Khoác Wool Cắt Ngắn Unisex | `assets/images/virtual-tryon/shop_jacket_unisex_charcoal-d42db0dae120.jpg` |
| IMG-1FBE56033501 | products/jewelry | google_login_html | Nhẫn Signet Vàng Khối Unisex | `assets/images/products/jewelry/jewelry-1fbe56033501.png` |
| IMG-5EC34D4119E9 | products/clothing | google_login_html | Quần Tây Len Ống Rộng / Quần Tây Len Ống Suông / Quần Tây Wool Ống Suông | `assets/images/products/clothing/shop_trousers_wool_sand-5ec34d4119e9.jpg` |
| IMG-61C730A7B9B3 | virtual-tryon | google_login_html | Bộ Suit Linen Trắng Ngà Unisex / Bộ Suit Thanh Lịch Ngà / Bộ phối Unisex | `assets/images/virtual-tryon/shop_suit_set_ivory-61c730a7b9b3.jpg` |
| IMG-F2F2D222DDC8 | blog | google_login_html | Vòng tay bản lớn vàng 18K và nhẫn đồng bộ | `assets/images/blog/article_detail_gold_cuff-f2f2d222ddc8.jpg` |
| IMG-77C89FB1B73D | collections | google_login_html | Bộ sưu tập Phụ kiện / Nhẫn Hoa Vàng Hồng Đính Đá | `assets/images/collections/collections-77c89fb1b73d.png` |
| IMG-C94BDA9CFDF6 | collections | google_login_html | Bộ Sưu Tập Lumina / Bộ Sưu Tập Lumina — Trang phục lụa và trang sức vàng 18K / Minh họa hướng dẫn thử kết hợp trang phục và trang sức tại Huna | `assets/images/collections/bst_lumina_collection-c94bda9cfdf6.jpg` |
| IMG-DADCB29D291F | blog | google_login_html | Dây chuyền vàng phối cùng áo lụa trắng | `assets/images/blog/blog-dadcb29d291f.png` |
| IMG-57BFC0597DE2 | products/clothing | google_login_html | Váy lụa tối giản | `assets/images/products/clothing/cat_silk_dress_featured-57bfc0597de2.jpg` |
| IMG-AE3EF74535FB | virtual-tryon | google_login_html | Minh họa hướng dẫn thử trang phục bằng hình ảnh tại Huna / Người mẫu mặc trang phục thời trang thanh lịch tại Huna / Xem ảnh 2: Người mẫu mặc chính diện | `assets/images/virtual-tryon/pdp_blazer_model_front-ae3ef74535fb.jpg` |
| IMG-D62B7C3BEF97 | brand | google_login_html | Huna HU Monogram 512px | `assets/images/brand/brand-d62b7c3bef97.png` |
| IMG-4CBD656EFA79 | collections | google_login_html | Bộ Sưu Tập Di Sản Vàng 18K | `assets/images/collections/collections-4cbd656efa79.png` |
| IMG-6BEE0937E568 | products/jewelry | google_login_html | Người mẫu đeo vòng tay vàng 18K với áo lụa xanh | `assets/images/products/jewelry/jewelry-6bee0937e568.png` |
| IMG-CB5D7A74EF67 | brand | google_login_html | Huna HU Monogram 48px | `assets/images/brand/brand-cb5d7a74ef67.png` |
| IMG-0748E24F4578 | blog | google_login_html | Bộ nhẫn vàng điêu khắc trên khối đá xám | `assets/images/blog/blog-0748e24f4578.png` |
| IMG-47522C95ED0B | products/clothing | google_login_html | Áo Khoác Dáng Dài Camel / Áo Khoác Dạ Camel Tối Giản / Áo Măng Tô Dạ Camel | `assets/images/products/clothing/shop_coat_camel_minimal-47522c95ed0b.jpg` |
| IMG-7B3A8B345313 | products/clothing | google_login_html | Xem trước trang phục / Áo Blazer Linen Cát / Áo Blazer Linen Dáng Suông | `assets/images/products/clothing/apparel_linen_blazer-7b3a8b345313.jpg` |
| IMG-4C4E54A84E02 | collections | google_login_html | Bộ Sưu Tập Lumina — Thời trang & Trang sức Huna | `assets/images/collections/collections-4c4e54a84e02.png` |
| IMG-CFDEA81970EB | banners | google_login_html | Người mẫu Huna với khuyên tai vàng điêu khắc dưới ánh nắng ấm áp | `assets/images/banners/banners-cfdea81970eb.png` |
| IMG-1C638C3F6787 | collections | google_login_html | Bộ Sưu Tập Hè Tối Giản / Bộ Sưu Tập Hè Tối Giản — Linen và trang sức ánh vàng | `assets/images/collections/collections-1c638c3f6787.png` |
| IMG-8B7A96BC0CA3 | virtual-tryon | google_login_html | Đầm Lụa Midi Cổ V / Đầm Lụa Midi Cổ Đổ / Đầm Lụa Midi Ánh Sâm Panh | `assets/images/virtual-tryon/apparel_silk_midi_dress-8b7a96bc0ca3.jpg` |
| IMG-0D4BA88D1B13 | products/clothing | google_login_html | Áo Khoác Trench Lụa Kem | `assets/images/products/clothing/promo_apparel_trench-0d4ba88d1b13.jpg` |
| IMG-969049127810 | collections | google_login_html | Bộ Sưu Tập Dạ Tiệc Champagne | `assets/images/collections/collections-969049127810.png` |
| IMG-1493F3181D42 | collections | google_login_html | Bộ Sưu Tập Studio / Bộ Sưu Tập Studio Tinh Xảo — Blazer và nhẫn vàng khối | `assets/images/collections/collections-1493f3181d42.png` |
| IMG-D966006C0E77 | virtual-tryon | google_login_html | Áo Blouse Lụa Champagne / Áo Blouse Lụa Champagne Lumina / Áo Kiểu Lụa Champagne | `assets/images/virtual-tryon/shop_blouse_silk_champagne-d966006c0e77.jpg` |
| IMG-A8DDD4051D11 | virtual-tryon | google_login_html | Áo Sơ Mi Linen Cổ Đức / Áo Sơ Mi Linen Trắng / Áo Sơ Mi Linen Trắng Ngà | `assets/images/virtual-tryon/shop_shirt_linen_white-a8ddd4051d11.jpg` |
| IMG-F12AD7FC52C7 | illustrations | google_login_html | Bộ Sưu Tập Mùa Hạ | `assets/images/illustrations/illustrations-f12ad7fc52c7.png` |
| IMG-409AC15B622F | products/jewelry | google_login_html | Lắc Tay Bạc Thanh Mảnh / Vòng tay chế tác | `assets/images/products/jewelry/jewelry_chain_bracelet-409ac15b622f.jpg` |
| IMG-73231FDE2B27 | products/jewelry | google_login_html | Vòng tay tennis kim cương và nhẫn cưới | `assets/images/products/jewelry/jewelry-73231fde2b27.png` |
| IMG-EC75BBD8C6D8 | illustrations | google_login_html | Bông tai tinh xảo | `assets/images/illustrations/illustrations-ec75bbd8c6d8.png` |
| IMG-4E54BCA657E2 | collections | google_login_html | Bộ sưu tập Nhẫn / Nhẫn Bản Phẳng Vàng 18K | `assets/images/collections/prod_slice_ring-4e54bca657e2.jpg` |
| IMG-D54E42EAE068 | products/jewelry | google_login_html | Bông Tai Ngọc Trai Nước Ngọt / Khuyên tai ngọc trai baroque trên đá tự nhiên | `assets/images/products/jewelry/jewelry-d54e42eae068.png` |
| IMG-109D625F9F3D | blog | google_login_html | Cặp Nhẫn Đôi Chế Tác Lumina / Cặp nhẫn xoắn vàng 18K và bạch kim trên bục đá xám | `assets/images/blog/article_detail_duo_rings-109d625f9f3d.jpg` |
| IMG-BAF8725A298E | brand | google_login_html | Huna — Fashion & Jewelry | `assets/images/brand/brand-baf8725a298e.png` |
| IMG-BDF37FB01D08 | banners | google_login_html | Người mẫu đeo trang sức vàng tinh xảo tại Huna | `assets/images/banners/hero_jewelry_editorial-bdf37fb01d08.jpg` |
| IMG-A63EBE7DF45B | blog | google_login_html | Vòng tay và nhẫn kim cương trên khay gốm | `assets/images/blog/blog-a63ebe7df45b.png` |
| IMG-17EBA5E3CCE9 | products/clothing | google_login_html | Xem ảnh 1: Mặt trước / Áo Blazer Linen Pháp / Áo Blazer Linen Pháp phóng to | `assets/images/products/clothing/pdp_blazer_front-17eba5e3cce9.jpg` |
| IMG-E181B7B67628 | products/jewelry | google_login_html | Vòng Tay Bản Cuff Vàng Champagne / Vòng Tay Bản Vàng Điêu Khắc / Vòng Tay Vàng 18K Chế Tác | `assets/images/products/jewelry/jewelry_gold_cuff-e181b7b67628.jpg` |
| IMG-D6397808B129 | blog | google_login_html | Nhẫn vàng tối giản trên tay | `assets/images/blog/blog-d6397808b129.png` |
| IMG-5714EA8E19BB | virtual-tryon | google_login_html | Áo Dệt Kim Cashmere Kem / Áo Len Cashmere Cổ Tròn / Áo Len Cashmere Kem | `assets/images/virtual-tryon/apparel_cashmere_knit-5714ea8e19bb.jpg` |
| IMG-127E4A725917 | products/clothing | google_login_html | Cận cảnh ve áo và khuy đồi mồi thủ công / Xem ảnh 4: Cận cảnh chất liệu / Áo Blazer Linen Pháp — Cận cảnh chất liệu và khuy áo | `assets/images/products/clothing/clothing-127e4a725917.png` |
| IMG-F359579C7306 | collections | google_login_html | Bộ Sưu Tập Ngọc Trai & Lụa | `assets/images/collections/collections-f359579c7306.png` |
| IMG-C00F5937A319 | products/jewelry | google_login_html | Mặt dây chuyền tròn vàng hồng với váy trắng | `assets/images/products/jewelry/jewelry-c00f5937a319.png` |
| IMG-A7C3026E0540 | products/jewelry | google_login_html | Phối vòng tay vàng và nhẫn cho trang phục dạ tiệc | `assets/images/products/jewelry/jewelry-a7c3026e0540.png` |
| IMG-48F93493B81F | brand | google_login_html | 32x32 / Huna HU Monogram 32px | `assets/images/brand/favicon-48f93493b81f.png` |
| IMG-55F945B40919 | products/jewelry | google_login_html | Bộ Nhẫn Đôi Solitaire / Cặp Nhẫn Đôi Chế Tác Vàng 18K / Nhẫn Bạc Đính Đá Solitaire | `assets/images/products/jewelry/jewelry_duo_rings-55f945b40919.jpg` |
| IMG-E7BB58700A08 | brand | google_login_html | 16x16 / Huna HU Monogram 16px | `assets/images/brand/favicon-e7bb58700a08.png` |
| IMG-89EAD076FB55 | collections | google_login_html | Bộ sưu tập Khuyên tai / Hoa Tai Dây Leo Ánh Kim / Khuyên Tai Lá Vàng Hồng | `assets/images/collections/prod_vine_earrings-89ead076fb55.jpg` |

## Các màn hình bị ảnh hưởng

| HTML | Tên màn hình |
|---|---|
| `pages/01-home-brand/home.html` | Huna — Thời Trang & Trang Sức Cao Cấp / AI Virtual Try-On |
| `pages/01-home-brand/newsletter-popup.html` | Huna — Thời Trang & Trang Sức Cao Cấp / AI Virtual Try-On |
| `pages/01-home-brand/about.html` | Huna — Về Chúng Tôi / Thời Trang & Trang Sức AI Virtual Try-On (FE02) |
| `pages/02-product-catalog/clothing-list.html` | Huna — Cửa Hàng Trang Phục / Thời Trang Nam, Nữ & Unisex (FE04) |
| `pages/02-product-catalog/clothing-list-filter-applied.html` | Huna — Cửa Hàng Trang Phục / Thời Trang Nam, Nữ & Unisex (FE04) |
| `pages/02-product-catalog/jewelry-list.html` | Huna — Cửa Hàng Trang Sức / Nhẫn, Vòng Tay, Dây Chuyền & Bông Tai (FE09) |
| `pages/02-product-catalog/jewelry-list-filter-applied.html` | Huna — Cửa Hàng Trang Sức / Nhẫn, Vòng Tay, Dây Chuyền & Bông Tai (FE09) |
| `pages/02-product-catalog/collection-list.html` | Huna — Bộ Sưu Tập / Thời Trang & Trang Sức Cao Cấp |
| `pages/02-product-catalog/collection-detail.html` | Huna — Chi Tiết Bộ Sưu Tập Lumina / Thời Trang & Trang Sức Cao Cấp |
| `pages/02-product-catalog/product-detail-care.html` | Huna — Áo Blazer Linen Pháp / Chi Tiết Sản Phẩm |
| `pages/02-product-catalog/product-detail-clothing.html` | Huna — Áo Blazer Linen Pháp / Chi Tiết Sản Phẩm |
| `pages/02-product-catalog/product-detail-shipping.html` | Huna — Áo Blazer Linen Pháp / Chi Tiết Sản Phẩm |
| `pages/02-product-catalog/product-detail-reviews.html` | Huna — Áo Blazer Linen Pháp / Chi Tiết Sản Phẩm |
| `pages/02-product-catalog/product-detail-information.html` | Huna — Áo Blazer Linen Pháp / Chi Tiết Sản Phẩm |
| `pages/02-product-catalog/search-results-empty.html` | Huna — Kết Quả Tìm Kiếm (Không Tìm Thấy) / Huna |
| `pages/02-product-catalog/search-results.html` | Huna — Kết Quả Tìm Kiếm / Huna |
| `pages/02-product-catalog/search-results-filtered-empty.html` | Huna — Kết Quả Tìm Kiếm (Bộ Lọc Trống) / Huna |
| `pages/02-product-catalog/header-search-closed.html` | Huna — Header Search (Default / Closed) / Huna |
| `pages/02-product-catalog/header-search-loading.html` | Huna — Header Search (Loading) / Huna |
| `pages/02-product-catalog/header-search-multiple-results.html` | Huna — Header Search (Multiple Product Results) / Huna |
| `pages/02-product-catalog/header-search-no-results.html` | Huna — Header Search (No Results) / Huna |
| `pages/02-product-catalog/header-search-one-result.html` | Huna — Header Search (One Product Result) / Huna |
| `pages/02-product-catalog/header-search-suggested-keywords.html` | Huna — Header Search (Open / Suggested Keywords) / Huna |
| `pages/03-virtual-tryon/try-on-clothing.html` | Huna — Phòng Thử Đồ Ảo (Full Design) / AI Virtual Try-On Studio |
| `pages/03-virtual-tryon/try-on-clothing-mvp.html` | Huna — Phòng Thử Đồ Ảo (MVP) / AI Virtual Try-On Studio |
| `pages/03-virtual-tryon/try-on-guide.html` | Huna — Hướng Dẫn Sử Dụng (Full Design) / Phòng Thử Đồ Ảo AI |
| `pages/03-virtual-tryon/try-on-guide-mvp.html` | Huna — Hướng Dẫn Sử Dụng (MVP) / Phòng Thử Đồ Ảo AI |
| `pages/04-shopping-checkout/wishlist-empty.html` | Huna — Danh Sách Yêu Thích Trống / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/04-shopping-checkout/wishlist.html` | Huna — Danh Sách Yêu Thích / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/04-shopping-checkout/shopping-cart-empty.html` | Huna — Giỏ Hàng Trống / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/04-shopping-checkout/shopping-cart.html` | Huna — Giỏ Hàng / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/04-shopping-checkout/mini-cart-empty.html` | Huna — Thời Trang & Trang Sức Cao Cấp / AI Virtual Try-On |
| `pages/04-shopping-checkout/mini-cart-filled.html` | Huna — Thời Trang & Trang Sức Cao Cấp / AI Virtual Try-On |
| `pages/04-shopping-checkout/checkout.html` | Huna — Thanh Toán / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/04-shopping-checkout/order-success.html` | Huna — Đặt Hàng Thành Công / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/04-shopping-checkout/guest-order-expired.html` | Huna — Liên Kết Đơn Hàng Đã Hết Hạn / Huna Fashion & Fine Jewelry |
| `pages/04-shopping-checkout/guest-order-invalid.html` | Huna — Liên Kết Đơn Hàng Không Hợp Lệ / Huna Fashion & Fine Jewelry |
| `pages/04-shopping-checkout/guest-order-detail.html` | Huna — Chi Tiết Đơn Hàng (Guest) / Huna Fashion & Fine Jewelry |
| `pages/05-authentication/login.html` | Huna — Đăng Nhập / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/05-authentication/register.html` | Huna — Đăng Ký / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/05-authentication/forgot-password.html` | Huna — Quên Mật Khẩu / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/05-authentication/email-otp.html` | Huna — Xác Thực Email OTP / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/05-authentication/email-otp-expired.html` | Huna — OTP Expired Code |
| `pages/05-authentication/email-otp-invalid.html` | Huna — OTP Invalid Code |
| `pages/05-authentication/email-otp-resend.html` | Huna — OTP Resend State |
| `pages/05-authentication/reset-password.html` | Huna — Đặt Lại Mật Khẩu / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/05-authentication/reset-password-success.html` | Huna — Đặt Lại Mật Khẩu Thành Công / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/06-my-account/account-overview.html` | Huna — Tổng Quan Tài Khoản / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/06-my-account/account-profile.html` | Huna — Thông Tin Cá Nhân / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/06-my-account/account-orders.html` | Huna — Đơn Hàng Của Tôi / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/06-my-account/account-order-detail.html` | Huna — Chi Tiết Đơn Hàng / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/06-my-account/account-addresses.html` | Huna — Sổ Địa Chỉ / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/06-my-account/account-password.html` | Huna — Đổi Mật Khẩu / Thời Trang & Trang Sức AI Virtual Try-On |
| `pages/07-blog-support/news-list.html` | Huna — Tạp Chí & Tin Tức (FE30.01) |
| `pages/07-blog-support/blog-post.html` | Huna — Tuyệt Tác Vàng Khối 2025 / Chi Tiết Tin Tức (FE30.02) |
| `pages/07-blog-support/contact-form-default.html` | Contact Form State — Default |
| `pages/07-blog-support/contact-form-error.html` | Contact Form State — Error |
| `pages/07-blog-support/contact-form-submitting.html` | Contact Form State — Submitting |
| `pages/07-blog-support/contact-form-success.html` | Contact Form State — Success |
| `pages/07-blog-support/contact-form-validation-error.html` | Contact Form State — Validation Error |
| `pages/07-blog-support/contact.html` | Huna — Liên Hệ / Huna Fashion & Fine Jewelry |
| `pages/07-blog-support/shopping-policy.html` | Huna — Chính Sách Mua Hàng / Huna Fashion & Fine Jewelry |
| `pages/07-blog-support/return-policy.html` | Huna — Chính Sách Đổi Trả / Huna Fashion & Fine Jewelry |
| `pages/07-blog-support/privacy-policy.html` | Huna — Chính Sách Bảo Mật / Huna Fashion & Fine Jewelry |
| `pages/08-system-states/not-found.html` | Huna — 404 Không Tìm Thấy Trang / Huna Fashion & Fine Jewelry |
| `design-system/brand-identity.html` | Logo & Brand Assets — Huna Design System |
| `design-system/typography-quicksand.html` | Typography — Huna Design System |
| `design-system/button-system.html` | Button — Huna Design System |
| `design-system/form-components.html` | Input Field — Huna Design System |
| `design-system/content-cards.html` | Card — Huna Design System |
| `design-system/status-badges.html` | Badge — Huna Design System |
| `design-system/global-navigation.html` | Page Title Banner — Huna Design System |
| `archive/try-on-landing-full.html` | Huna — Phòng Thử Đồ Ảo (Full Design) / AI Virtual Try-On |
| `archive/try-on-landing-mvp.html` | Huna — Phòng Thử Đồ Ảo (MVP) / AI Virtual Try-On |

## Cung cấp và áp dụng ảnh gốc

Xem `IMAGE_ASSETS.md`. Dùng Image ID thay vì đoán ảnh từ tên file. Audit không áp dụng mapping khi chưa có ảnh hợp lệ. Không dùng random image, placeholder hoặc ảnh thay thế. Import phải được decode thực tế trong Chromium trước khi ghi source. Sau apply, reset dữ liệu demo để bỏ URL cũ đã nằm trong LocalStorage; chạy lại 33 checks, visual regression và build.
