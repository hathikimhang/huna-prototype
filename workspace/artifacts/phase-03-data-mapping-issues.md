# BÁO CÁO AUDIT DỮ LIỆU WEBSITE ↔ ADMIN CHUẨN BỊ DATABASE (PHASE 03)

> **Cập nhật:** 2026-12-17  
> **Phạm vi:** Rà soát toàn bộ biến dữ liệu, nguồn mock, hardcode trong `website/` + `data/` và đối chiếu trực tiếp với mô hình dữ liệu HUNA Admin Phase 02 (`admin/js/services/mock-data.js` & `schema.js`).  
> **Nguyên tắc:** Chỉ audit và ghi nhận phục vụ thiết kế Database ở giai đoạn tiếp theo; **không** tự ý đổi tên field, không phá vỡ `localStorage` key hiện đang vận hành (`huna_proto_state_v1`, `huna_admin_phase01_v1`, `huna_auth_session_v1`, `huna_lang`).

---

## 1. Tổng hợp nguồn dữ liệu & Storage Keys hiện hữu trên Website

| Nguồn / Key | Vị trí định nghĩa | Loại dữ liệu đang lưu | Có đồng bộ với Admin không? |
|---|---|---|---|
| `localStorage['huna_proto_state_v1']` | `website/js/core/prototype-engine.js` | `user`, `wishlist[]`, `cart[]`, `searchQuery`, `tryonProductId`, `lastOrder`, `products{}` (dynamic cache) | **Không** (tách biệt có chủ đích với Admin; riêng Try-On đọc 1 chiều từ `huna_admin_phase01_v1`) |
| `localStorage['huna_admin_phase01_v1']` | `admin/js/services/service.js` | Toàn bộ 17 entity CMS + `settings`, `staticPages`, `personalizationConfig`, `config` | Website chỉ đọc `config.{clothing,jewelry}` và `products[].{id,sku,name,kind,upload,camera}` trong `interactions.js` |
| `localStorage['huna_auth_session_v1']` | `website/js/core/auth-session.js` | Phiên đăng nhập khách hàng mẫu (`userId`, `name`, `email`, `phone`) | **Không** (Admin dùng HttpOnly cookie CMS-01 qua `/api/admin/*`) |
| `localStorage['huna_lang']` | `website/js/i18n/storefront.js` | Ngôn ngữ giao diện khách hàng (`vi` / `en`) | **Không** (chưa đọc `settings.language.defaultLang` / `enableEnglish` từ Admin) |
| `window.HunaSourceProducts` | `website/js/core/prototype-engine.js` & `interactions.js` | Danh mục ~24 sản phẩm storefront (ảnh, giá, nhóm, biến thể, tryon flag) | **Một phần** (ghép tên/SKU để đọc cờ `upload`/`camera` từ Admin) |
| `data/collections.json` | `data/collections.json` | 8 bộ sưu tập tĩnh (`summer`, `studio`, `atelier`, `pearl`, `heritage`, `unisex`, `evening`, `lumina`) | **Không** (Admin có `collections[]` với `col-blush`, `col-minimal-muse`, `col-lumina-pearl`) |
| `website/components/personalized-product-section.js` | Component trang chủ | Danh sách sản phẩm nổi bật / dữ liệu hành vi cá nhân hóa mock (`localStorage` hành vi) | **Không** (chưa đọc `personalizationConfig` từ Admin) |
| Hardcode trong 68 file HTML Website | `website/html/**/*.html` | Thông tin Hotline, Email, Địa chỉ showroom, Giờ mở cửa, nội dung trang Về chúng tôi, Chính sách, Tạp chí HUNA, Banner Hero | **Không** (Admin đã có nguồn tập trung tại `#/settings`, `#/pages`, `#/posts`, `#/website-appearance`) |

---

## 2. Bảng đối chiếu chi tiết Field & Inconsistency giữa Website và Admin

| # | Đối tượng | Field trên Website | Field trên Admin Phase 02 | Mức độ lệch | Đề xuất thiết kế Database |
|---|---|---|---|---|---|
| 1 | **Product ID** | `p1`..`p8` (`CATALOG`), `product_<slug>` (`cardProduct`) | `product-1`..`product-14` | **Cao** (2 hệ ID không khớp) | Chuẩn hóa 1 khóa chính `id` (UUID/BIGINT) + `slug` unique |
| 2 | **Product Group / Kind** | `group: 'apparel' \| 'jewelry'` | `kind: 'Trang phục' \| 'Trang sức'` | **Cao** (enum EN vs VI) | Dùng enum chuẩn `product_group IN ('apparel','jewelry')` |
| 3 | **Product Price** | `price` (chuỗi `'2.950.000₫'`) + `priceNum` (số) | `price` (số `1890000`), `salePrice` (số) | **Trung bình** (Website lưu thừa chuỗi format) | DB chỉ lưu `price_vnd BIGINT`, `sale_price_vnd BIGINT`; format ở tầng UI |
| 4 | **Product Try-On Flags** | `tryon` (bool), `methods` / `tryonMethods`, `data-tryon-upload`, `data-tryon-camera` | `upload` (bool), `camera` (bool) + `config.{clothing,jewelry}` | **Trung bình** (4 kiểu cờ trên Website) | Quy về `tryon_upload_enabled`, `tryon_camera_enabled` ở bảng `products` và `tryon_group_settings` |
| 5 | **Product Variants** | `variant: 'Kem Ngà / S'` (1 chuỗi gộp) | Bảng `attributes` + `variations` (`attribute`, `value`, `attribute2`, `value2`, `sku`, `price`, `stock`) | **Cao** (Website chưa cấu trúc hóa biến thể) | Chuẩn hóa bảng `product_variants` + `variant_attribute_values` |
| 6 | **Collections** | `data/collections.json` key `summer`, `studio`, `pearl`... (lưu ý `Ngọc Trai &amp; Lụa` bị HTML-encode sẵn trong JSON!) | `collections[]` (`id`, `slug`, `name`, `startDate`, `endDate`, `bannerImage`, `status`) | **Cao** (2 nguồn độc lập + dữ liệu JSON bị encode entity `&amp;`) | Bảng `collections` + `collection_products`; lưu plain UTF-8 trong DB |
| 7 | **Orders** | `state.lastOrder` (`id: 'HN-2026-0891'`, `paymentMethod`, `total: '6.200.000₫'`) + `account-orders.js` mock riêng | `orders[]` (`id`, `name: '#HN-261214'`, `customer`, `total` số, `payment`, `paymentStatus`, `status`, `items[]`, `shippingFee`, `discountAmount`, `carrier`, `trackingCode`) | **Cao** (Website và Admin có 2 danh sách đơn tách rời) | Bảng `orders` + `order_items` + `order_status_history` + `order_notes` |
| 8 | **Promotions / Vouchers** | Hardcode mã thử nghiệm trong `checkout.inline-1.js` (`HUNA10`, `FREESHIP`...) | `promotions[]` (`code: 'HUNA12'`, `WELCOME10`, `discount`, `maxDiscount`, `minOrderValue`, `usageLimit`, `usageHistory[]`) | **Cao** (mã hợp lệ khác nhau giữa Admin và Checkout) | Bảng `promotions` + `promotion_usages` kiểm tra server-side |
| 9 | **Customers & Tiers** | `auth-session.js` + `account-addresses` + `wishlist` (chưa có `tier`) | `customers[]` (`tier`, `addresses[]`, `wishlist[]`, `tierHistory[]`, `locked`, `lockReason`) + `customerTiers[]` | **Trung bình** | Bảng `customers`, `customer_addresses`, `customer_wishlists`, `membership_tiers`, `customer_tier_history` |
| 10 | **Personalization** | `personalized-product-section.js` (dữ liệu hành vi cục bộ & fallback tĩnh) | `personalizationConfig` (trọng số 6 hành vi, ngưỡng, số item, tiêu đề 2 trạng thái) | **Trung bình** | Bảng `user_behavior_events` + `personalization_settings` + API `GET /api/recommendations` |
| 11 | **Posts (Tạp chí HUNA)** | Hardcode HTML trong `news-list.html` và `blog-post.html` | `content[]` lọc `cpt === 'cpt-post'` (`name`, `slug`, `category`, `author`, `excerpt`, `featuredImage`, `body`, `status`) | **Cao** | Bảng `posts` + `post_categories` (+ bảng `translations` cho EN) |
| 12 | **Fixed Pages & Policies** | Hardcode HTML trong `home`, `about`, `try-on-guide`, `contact`, `*-policy` | `staticPages[]` (`slug`, `template`, `fields{}`) | **Cao** | Bảng `pages` + `page_field_values` |
| 13 | **Site Settings (Single Source of Truth)** | Hardcode Hotline, Email, Địa chỉ, Giờ mở cửa trong Footer & Contact HTML + `storefront.js` i18n | `settings.{general,payment,shipping,returns,language}` | **Cao** (dễ lệch thông tin khi cập nhật) | Bảng `site_settings` nạp qua `GET /api/public/settings` |
| 14 | **Contacts / Inquiries** | `contact.inline-1.js` mô phỏng submit tại chỗ, không lưu danh sách | `contacts[]` (`name`, `email`, `phone`, `subject`, `message`, `status`, `internalNote`) | **Trung bình** | Bảng `contact_inquiries` nhận từ `POST /api/contacts` |

---

## 3. Lưu ý an toàn & phạm vi giữ nguyên ở Phase 03

1. Toàn bộ 14 hạng mục lệch dữ liệu trên được **ghi nhận nguyên trạng** để làm đầu vào cho giai đoạn thiết kế Database & Backend (Phase 04+).
2. Trong Phase 03, Website vẫn giữ nguyên toàn bộ `localStorage` keys (`huna_proto_state_v1`, `huna_auth_session_v1`, `huna_lang`), `window.HunaProto`, `window.HunaRouter`, `window.HunaI18n`, `window.HunaSourceProducts`, `window.HunaStudio` và tương thích đọc cấu hình Try-On từ `huna_admin_phase01_v1`.
