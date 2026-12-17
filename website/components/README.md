# HUNA Website — Shared Component Registry (`website/components/`)

Danh mục tập trung toàn bộ 15 nhóm component dùng chung của Website Storefront (kết hợp build-time HTML partials qua `<!-- @include ... -->` trong `tools/build.py` và runtime JS/CSS components).

| # | Component | Cơ chế tái sử dụng | Vị trí định nghĩa |
|---|---|---|---|
| 1 | **Header & Navigation** | Build-time HTML partials + runtime nav/mega-menu | `website/components/header-*.html` (7 biến thể chuẩn) + `website/js/features/shop-navigation.js` + `website/js/components/account-menu-modal.js` |
| 2 | **Footer** | Build-time HTML partials | `website/components/footer-*.html` (5 biến thể chuẩn, dùng logo trong suốt `huna-logo-footer-transparent.png`) |
| 3 | **Breadcrumb** | Shared runtime JS component | `website/components/breadcrumb.js` |
| 4 | **Product Card** | Shared runtime controller + CSS | `website/js/features/interactions.js` + `website/css/components/interactions.css` |
| 5 | **Collection Card** | Shared section markup + `data/collections.json` | `website/html/01-home-brand/home.html`, `02-product-catalog/collection-list.html` + `website/js/features/shop-navigation.js` |
| 6 | **Blog Card** | Shared magazine card markup | `website/html/01-home-brand/home.html`, `07-blog-support/news-list.html` |
| 7 | **Filter Sidebar** | Shared CSS + catalog controllers | `website/css/pages/02-product-catalog/catalog-filters.css` + `website/js/pages/02-product-catalog/{clothing-list,jewelry-list,collection-detail}.js` |
| 8 | **Account Sidebar & Header Menu** | Shared HTML partial + JS controller | `website/components/header-account.html` + `website/js/components/account-menu-modal.js` |
| 9 | **Pagination (Hình tròn chuẩn)** | Centralized External CSS + JS | `website/css/components/pagination.css` + `website/js/features/shop-navigation.js` |
| 10 | **Mini Cart** | Build-time HTML partial (53 trang dùng chung) + runtime JS | `website/components/mini-cart-drawer.html` + `website/js/core/prototype-engine.js` + `website/js/pages/04-shopping-checkout/mini-cart.js` |
| 11 | **Search Overlay** | Build-time HTML partial + External CSS + JS | `website/components/header-search-overlay.html` + `website/css/components/header-search.css` + `website/js/features/shop-navigation.js` |
| 12 | **Modal (Confirm / Logout / Size Guide)** | Shared runtime UI feedback & modal controllers | `website/js/core/prototype-engine.js` (`showConfirm`) + `website/js/components/account-menu-modal.js` |
| 13 | **Drawer (Mobile Nav & Mini Cart)** | Build-time HTML partial + runtime controller | `website/components/mini-cart-drawer.html` + `website/js/features/shop-navigation.js` |
| 14 | **Toast & Inline Validation Feedback** | Shared runtime component + External CSS | `website/components/ui-feedback.js` + `website/css/components/{ui-feedback,global-feedback}.css` + `website/js/core/prototype-engine.js` (`showToast`) |
| 15 | **Newsletter Form & Personalized Section** | Shared runtime component + page controller | `website/components/personalized-product-section.js`, `website/components/hero-slider.js`, `website/js/pages/01-home-brand/newsletter-popup.js` |
