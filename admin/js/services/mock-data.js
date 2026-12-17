/* HUNA Admin — Nguồn dữ liệu mẫu tập trung duy nhất cho Prototype Phase 02 */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const active = 'Đang hoạt động';
  const apparelImgs = [
    '../../assets/images/products/clothing/linen-clothing-pexels-7789143-600.webp',
    '../../assets/images/products/clothing/woman-blazer-pexels-8483842-600.webp',
    '../../assets/images/products/clothing/linen-clothing-pexels-8198047-600.webp',
    '../../assets/images/products/clothing/woman-blazer-pexels-7578401-600.webp'
  ];
  const jewelryImgs = [
    '../../assets/images/products/jewelry/gold-necklace-pexels-4735885-600.webp',
    '../../assets/images/products/jewelry/pearl-earrings-pexels-9428790-600.webp',
    '../../assets/images/products/jewelry/gold-bracelet-pexels-14509641-600.webp',
    '../../assets/images/products/jewelry/gold-jewelry-pexels-8105129-600.webp'
  ];

  const productNames = [
    'Đầm lụa tơ tằm HUNA Blush',
    'Dây chuyền ngọc trai Vàng hồng 18K',
    'Áo khoác Tweed Rose Cropped',
    'Khuyên tai Lumina',
    'Áo sơ mi lụa Ivory',
    'Nhẫn Rose Gold',
    'Chân váy Pleated'
  ];

  A.seed = {
    /* ===== Các thực thể lõi Phase 01 (giữ nguyên toàn vẹn) ===== */
    cpt: [
      { id: 'cpt-product', name: 'Sản phẩm', slug: 'product', supports: 'Tiêu đề, nội dung, ảnh đại diện', status: active },
      { id: 'cpt-post', name: 'Bài viết', slug: 'post', supports: 'Tiêu đề, nội dung, ảnh đại diện', status: active },
      { id: 'cpt-page', name: 'Trang nội dung', slug: 'page', supports: 'Tiêu đề, nội dung', status: active }
    ],
    taxonomies: [
      { id: 'tax-category', name: 'Danh mục sản phẩm', slug: 'product-category', cpt: 'cpt-product', hierarchical: true, status: active }
    ],
    terms: [
      { id: 'term-dress', name: 'Đầm', slug: 'dam', taxonomy: 'tax-category', parent: '', status: active }
    ],
    categories: [
      { id: 'cat-dress', name: 'Đầm', slug: 'dam', parent: '', kind: 'Trang phục', description: 'Đầm lụa, đầm dự tiệc và đầm công sở cao cấp.', status: active },
      { id: 'cat-necklace', name: 'Dây chuyền', slug: 'day-chuyen', parent: '', kind: 'Trang sức', description: 'Dây chuyền vàng hồng 18K và ngọc trai tự nhiên.', status: active },
      { id: 'cat-outerwear', name: 'Áo khoác & Blazer', slug: 'ao-khoac-blazer', parent: '', kind: 'Trang phục', description: 'Áo khoác Tweed, Blazer dáng croptop thanh lịch.', status: active },
      { id: 'cat-earrings', name: 'Khuyên tai', slug: 'khuyen-tai', parent: '', kind: 'Trang sức', description: 'Khuyên tai ngọc trai và đá quý tối giản.', status: active }
    ],
    audiences: [
      { id: 'aud-women', name: 'Nữ', slug: 'nu', description: 'Thời trang và trang sức nữ', status: active },
      { id: 'aud-men', name: 'Nam', slug: 'nam', description: 'Thời trang nam', status: active }
    ],
    collections: [
      {
        id: 'col-blush',
        name: 'Blush Elegance',
        slug: 'blush-elegance',
        startDate: '2026-12-01',
        endDate: '2027-01-31',
        description: 'Bộ sưu tập Thu Đông mang sắc hồng Dusty Pink dịu nhẹ trên nền lụa tơ tằm và vàng hồng 18K.',
        bannerImage: apparelImgs[0],
        featured: true,
        status: active
      },
      {
        id: 'col-minimal-muse',
        name: 'Minimal Muse',
        slug: 'minimal-muse',
        startDate: '2026-11-15',
        endDate: '2027-02-28',
        description: 'Phong cách tối giản sang trọng dành cho quý cô hiện đại.',
        bannerImage: apparelImgs[1],
        featured: true,
        status: active
      },
      {
        id: 'col-lumina-pearl',
        name: 'Lumina Pearl',
        slug: 'lumina-pearl',
        startDate: '2026-12-05',
        endDate: '2027-03-15',
        description: 'Trang sức ngọc trai ánh hồng chế tác thủ công tinh xảo.',
        bannerImage: jewelryImgs[0],
        featured: false,
        status: active
      }
    ],
    attributes: [
      { id: 'attr-size', name: 'Kích thước', slug: 'size', values: 'S, M, L', variation: true, group: 'Trang phục', status: active },
      { id: 'attr-color', name: 'Màu sắc', slug: 'color', values: 'Hồng, Trắng, Đen', variation: true, group: 'Dùng chung', status: active },
      { id: 'attr-material', name: 'Chất liệu', slug: 'material', values: 'Lụa tơ tằm, Linen, Tweed, Vàng hồng 18K, Bạc S925', variation: false, group: 'Dùng chung', status: active },
      { id: 'attr-ring-size', name: 'Size nhẫn / Dây', slug: 'jewelry-size', values: '40cm, 45cm, Size 10, Size 12', variation: true, group: 'Trang sức', status: active }
    ],
    products: Array.from({ length: 14 }, (_, i) => {
      const isJewelry = i % 2 === 1;
      const basePrice = [1890000, 4450000, 3290000, 1250000][i % 4];
      return {
        id: 'product-' + (i + 1),
        name: productNames[i % 7] + (i > 6 ? ' — Phiên bản ' + (i + 1) : ''),
        sku: 'HN-' + (isJewelry ? 'JWL' : 'CLO') + '-' + String(i + 1).padStart(3, '0'),
        kind: isJewelry ? 'Trang sức' : 'Trang phục',
        category: isJewelry ? 'cat-necklace' : 'cat-dress',
        audience: 'aud-women',
        collection: i % 3 === 0 ? 'col-blush' : i % 3 === 1 ? 'col-minimal-muse' : 'col-lumina-pearl',
        price: basePrice,
        salePrice: i % 3 === 0 ? Math.round(basePrice * 0.9) : '',
        stock: i === 0 ? 8 : i === 3 ? 0 : 12 + i,
        status: i === 5 ? 'Bản nháp' : 'Đang bán',
        upload: i % 2 === 0,
        camera: i % 2 === 1,
        featuredImage: isJewelry ? jewelryImgs[i % jewelryImgs.length] : apparelImgs[i % apparelImgs.length],
        gallery: isJewelry ? [jewelryImgs[i % jewelryImgs.length], jewelryImgs[(i + 1) % jewelryImgs.length]] : [apparelImgs[i % apparelImgs.length], apparelImgs[(i + 1) % apparelImgs.length]],
        shortDescription: isJewelry ? 'Chế tác tinh xảo từ vàng hồng 18K kết hợp ngọc trai nước ngọt.' : 'Thiết kế tối giản chuẩn phom dáng, chất liệu mềm mại thoáng nhẹ.',
        material: isJewelry ? 'Vàng hồng 18K & Ngọc trai tự nhiên' : '100% Lụa tơ tằm cao cấp',
        fit: isJewelry ? '' : 'Dáng suông nhẹ (Soft Tailored)',
        careNote: isJewelry ? 'Tránh tiếp xúc hóa chất mạnh, lau nhẹ bằng khăn mềm sau khi dùng.' : 'Giặt tay nước lạnh hoặc giặt khô nhẹ nhàng, ủi hơi nước ở nhiệt độ thấp.',
        jewelryType: isJewelry ? (i % 4 === 1 ? 'Dây chuyền' : 'Khuyên tai / Nhẫn') : '',
        stone: isJewelry ? 'Ngọc trai Akoya' : '',
        featured: i < 4,
        description: 'Sản phẩm mẫu HUNA — dữ liệu Admin độc lập.'
      };
    }),
    variations: [
      { id: 'var-1', name: 'HUNA Blush / M', product: 'product-1', sku: 'HN-CLO-001-M', attribute: 'attr-size', value: 'M', price: 1890000, stock: 8 }
    ],
    'field-groups': [
      { id: 'group-tryon', name: 'Cấu hình thử ảo sản phẩm', slug: 'product-tryon', cpt: 'cpt-product', status: active }
    ],
    fields: [
      { id: 'field-anchor', name: 'Điểm neo trang sức', slug: 'jewelry-anchor', group: 'group-tryon', inputType: 'select', options: 'Cổ, Tai, Ngón tay', required: true, conditionKey: 'kind', conditionValue: 'Trang sức' }
    ],
    'tryon-assets': [
      { id: 'asset-1', name: 'Blush Garment Mask', product: 'product-1', kind: 'Trang phục', assetType: 'Garment Mask', url: 'https://example.com/demo/blush-mask.png', status: 'Chờ kiểm tra' },
      { id: 'asset-2', name: 'Pearl Neck Anchor', product: 'product-2', kind: 'Trang sức', assetType: '3D Anchor', url: 'https://example.com/demo/pearl-anchor.glb', anchor: 'Cổ', status: 'Sẵn sàng' }
    ],
    customers: [
      {
        id: 'customer-1',
        name: 'Khách Demo 01',
        email: 'customer01@huna.example',
        phone: '0900000001',
        type: 'Thành viên',
        tier: 'Vàng',
        joinedAt: '2026-03-12',
        locked: false,
        lockReason: '',
        addresses: [
          { id: 'addr-1', label: 'Nhà riêng', recipient: 'Khách Demo 01', phone: '0900000001', address: '128 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh', isDefault: true },
          { id: 'addr-2', label: 'Văn phòng', recipient: 'Khách Demo 01', phone: '0900000001', address: 'Tầng 12, Saigon Centre, 65 Lê Lợi, Quận 1, TP. Hồ Chí Minh', isDefault: false }
        ],
        wishlist: ['product-1', 'product-2', 'product-3'],
        tierHistory: [
          { date: '2026-11-20', from: 'Bạc', to: 'Vàng', reason: 'Đạt mốc chi tiêu 10.000.000 ₫ trong năm 2026' },
          { date: '2026-06-15', from: 'Đồng', to: 'Bạc', reason: 'Đạt mốc chi tiêu 3.000.000 ₫' }
        ],
        status: active
      },
      {
        id: 'customer-2',
        name: 'Khách Demo 02',
        email: 'customer02@huna.example',
        phone: '0900000002',
        type: 'Khách không tài khoản',
        tier: 'Đồng',
        joinedAt: '2026-10-08',
        locked: false,
        lockReason: '',
        addresses: [
          { id: 'addr-3', label: 'Địa chỉ giao hàng', recipient: 'Khách Demo 02', phone: '0900000002', address: '42 Phan Đình Phùng, Ba Đình, Hà Nội', isDefault: true }
        ],
        wishlist: ['product-4', 'product-5'],
        tierHistory: [
          { date: '2026-10-08', from: 'Mới', to: 'Đồng', reason: 'Khởi tạo hồ sơ mua hàng đầu tiên' }
        ],
        status: active
      }
    ],
    orders: Array.from({ length: 12 }, (_, i) => {
      const custId = 'customer-' + (i % 2 + 1);
      const subtotal = 1890000 * (i % 3 + 1);
      const statusVal = ['Chờ xác nhận', 'Đang xử lý', 'Đang giao', 'Hoàn thành', 'Đã hủy'][i % 5];
      return {
        id: 'order-' + (i + 1),
        name: '#HN-' + (261214 - i),
        customer: custId,
        date: '2026-12-' + String(14 - i).padStart(2, '0'),
        total: subtotal,
        shippingFee: subtotal >= 2000000 ? 0 : 35000,
        discountAmount: i % 3 === 0 ? 150000 : 0,
        voucherCode: i % 3 === 0 ? 'HUNA12' : '',
        payment: ['VNPay QR', 'COD', 'Ví MoMo'][i % 3],
        paymentStatus: i % 3 === 1 ? 'Chờ thu hộ' : 'Đã thanh toán',
        status: statusVal,
        carrier: statusVal === 'Đang giao' || statusVal === 'Hoàn thành' ? 'Giao Hàng Nhanh (GHN)' : '',
        trackingCode: statusVal === 'Đang giao' || statusVal === 'Hoàn thành' ? 'GHN2612' + String(100 + i) : '',
        shippingAddress: custId === 'customer-1' ? '128 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh' : '42 Phan Đình Phùng, Ba Đình, Hà Nội',
        items: [
          { productId: 'product-' + ((i % 4) + 1), name: productNames[i % 4], sku: 'HN-' + (i % 2 ? 'JWL' : 'CLO') + '-00' + ((i % 4) + 1), variant: i % 2 ? '45cm · Vàng hồng' : 'Size M · Hồng phấn', qty: (i % 2) + 1, unitPrice: Math.round(subtotal / ((i % 2) + 1)) }
        ],
        timeline: [
          { at: '2026-12-' + String(14 - i).padStart(2, '0') + ' 09:15', label: 'Đơn hàng được tạo', actor: 'Hệ thống Storefront' },
          { at: '2026-12-' + String(14 - i).padStart(2, '0') + ' 10:05', label: 'Trạng thái hiện tại: ' + statusVal, actor: 'Nguyễn Ngọc Hân' }
        ],
        internalNotes: [
          { at: '2026-12-' + String(14 - i).padStart(2, '0') + ' 10:10', author: 'Nguyễn Ngọc Hân', text: 'Kiểm tra đóng gói hộp quà Dusty Pink trước khi bàn giao.' }
        ],
        note: 'Đơn mô phỏng, không phát sinh giao dịch.'
      };
    }),
    inventory: [
      { id: 'inv-1', name: 'HUNA Blush — Kho chính', product: 'product-1', variation: 'var-1', quantity: 8, reserved: 2, warehouse: 'Kho chính', reason: 'Tồn đầu kỳ mẫu' }
    ],
    content: [
      {
        id: 'post-1',
        name: 'Bí quyết phối trang sức tinh tế',
        slug: 'phoi-trang-suc',
        cpt: 'cpt-post',
        category: 'Phong cách & Phối đồ',
        author: 'Nguyễn Ngọc Hân',
        publishedAt: '2026-12-10',
        excerpt: 'Gợi ý kết hợp dây chuyền ngọc trai và trang phục lụa tối giản cho tiệc tối thanh lịch.',
        featuredImage: jewelryImgs[0],
        body: 'Nội dung biên tập mẫu của HUNA về nghệ thuật phối trang sức ánh vàng hồng cùng phom dáng tối giản.',
        status: 'Bản nháp'
      },
      {
        id: 'post-2',
        name: 'Xu hướng Soft Minimal Luxury Thu Đông 2026',
        slug: 'xu-huong-soft-minimal-luxury',
        cpt: 'cpt-post',
        category: 'Tạp chí HUNA',
        author: 'Minh Thư',
        publishedAt: '2026-12-06',
        excerpt: 'Khám phá bảng màu Dusty Pink và chất liệu lụa tự nhiên dẫn đầu mùa lễ hội.',
        featuredImage: apparelImgs[0],
        body: 'Soft Minimal Luxury nhấn mạnh sự tinh giản trong đường cắt may, tôn vinh cảm giác thoải mái và nét nữ tính thanh tao.',
        status: 'Đã xuất bản'
      },
      {
        id: 'post-3',
        name: 'Cách bảo quản lụa tơ tằm và ngọc trai bền đẹp',
        slug: 'bao-quan-lua-va-ngoc-trai',
        cpt: 'cpt-post',
        category: 'Chăm sóc sản phẩm',
        author: 'Nguyễn Ngọc Hân',
        publishedAt: '2026-11-28',
        excerpt: 'Hướng dẫn chi tiết giúp trang phục lụa và trang sức luôn giữ độ bóng mịn như mới.',
        featuredImage: apparelImgs[2],
        body: 'Luôn bảo quản trang sức trong hộp nhung riêng biệt và giặt tay lụa với dung dịch trung tính.',
        status: 'Đã xuất bản'
      }
    ],
    promotions: [
      {
        id: 'promo-1',
        name: 'Ưu đãi tháng 12',
        code: 'HUNA12',
        discount: 12,
        discountType: 'percent',
        maxDiscount: 500000,
        minOrderValue: 1500000,
        usageLimit: 200,
        usagePerCustomer: 2,
        usedCount: 48,
        startDate: '2026-12-01',
        endDate: '2026-12-31',
        applyScope: 'Toàn bộ sản phẩm',
        description: 'Giảm 12% tối đa 500.000 ₫ cho đơn từ 1.500.000 ₫ nhân dịp lễ hội cuối năm.',
        usageHistory: [
          { orderId: 'order-1', orderCode: '#HN-261214', customerName: 'Khách Demo 01', discountApplied: 226800, usedAt: '2026-12-14 09:15' },
          { orderId: 'order-4', orderCode: '#HN-261211', customerName: 'Khách Demo 02', discountApplied: 150000, usedAt: '2026-12-11 14:22' },
          { orderId: 'order-7', orderCode: '#HN-261208', customerName: 'Khách Demo 01', discountApplied: 320000, usedAt: '2026-12-08 18:40' }
        ],
        status: active
      },
      {
        id: 'promo-2',
        name: 'Chào thành viên mới',
        code: 'WELCOME10',
        discount: 10,
        discountType: 'percent',
        maxDiscount: 300000,
        minOrderValue: 800000,
        usageLimit: 500,
        usagePerCustomer: 1,
        usedCount: 112,
        startDate: '2026-10-01',
        endDate: '2027-03-31',
        applyScope: 'Khách hàng mới',
        description: 'Ưu đãi chào đón khách hàng lần đầu trải nghiệm mua sắm tại HUNA.',
        usageHistory: [
          { orderId: 'order-2', orderCode: '#HN-261213', customerName: 'Khách Demo 02', discountApplied: 189000, usedAt: '2026-12-13 11:05' }
        ],
        status: active
      }
    ],
    // Dữ liệu menu điều hướng đồng bộ với cấu trúc Header & Footer thực tế trên Website HUNA
    menus: [
      {
        id: 'menu-primary',
        name: 'Header – Primary Menu',
        autoAddPages: false,
        items: [
          { id: 'primary-0', title: 'Về chúng tôi', type: 'page', url: '/pages/01-home-brand/about.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'primary-1', title: 'Trang phục', type: 'page', url: '/pages/02-product-catalog/clothing-list.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'primary-2', title: 'Trang sức', type: 'page', url: '/pages/02-product-catalog/jewelry-list.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'primary-3', title: 'Bộ sưu tập', type: 'page', url: '/pages/02-product-catalog/collection-list.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'primary-4', title: 'Tạp chí HUNA', type: 'page', url: '/pages/07-blog-support/news-list.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'primary-5', title: 'Phòng thử đồ ảo', type: 'page', url: '/pages/03-virtual-tryon/try-on-clothing-mvp.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'primary-5-1', title: 'Thử trang phục', type: 'page', url: '/pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=apparel', parent: 'primary-5', titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'primary-5-2', title: 'Thử trang sức', type: 'page', url: '/pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=jewelry', parent: 'primary-5', titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'primary-6', title: 'Hướng dẫn sử dụng', type: 'page', url: '/pages/03-virtual-tryon/try-on-guide.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' }
        ]
      },
      {
        id: 'menu-mobile',
        name: 'Header – Mobile Menu',
        autoAddPages: false,
        items: [
          { id: 'mobile-0', title: 'Về chúng tôi', type: 'page', url: '/pages/01-home-brand/about.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'mobile-1', title: 'Trang phục', type: 'page', url: '/pages/02-product-catalog/clothing-list.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'mobile-2', title: 'Trang sức', type: 'page', url: '/pages/02-product-catalog/jewelry-list.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'mobile-3', title: 'Bộ sưu tập', type: 'page', url: '/pages/02-product-catalog/collection-list.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'mobile-4', title: 'Tạp chí HUNA', type: 'page', url: '/pages/07-blog-support/news-list.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'mobile-5', title: 'Phòng thử đồ ảo', type: 'page', url: '/pages/03-virtual-tryon/try-on-clothing-mvp.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'mobile-5-1', title: 'Thử trang phục', type: 'page', url: '/pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=apparel', parent: 'mobile-5', titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'mobile-5-2', title: 'Thử trang sức', type: 'page', url: '/pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=jewelry', parent: 'mobile-5', titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'mobile-6', title: 'Hướng dẫn sử dụng', type: 'page', url: '/pages/03-virtual-tryon/try-on-guide.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' }
        ]
      },
      {
        id: 'menu-footer-policy',
        name: 'Footer – Chính sách',
        autoAddPages: false,
        items: [
          { id: 'menu-footer-policy-0', title: 'Chính sách mua hàng', type: 'page', url: '/pages/07-blog-support/shopping-policy.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'menu-footer-policy-1', title: 'Chính sách đổi trả', type: 'page', url: '/pages/07-blog-support/return-policy.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'menu-footer-policy-2', title: 'Chính sách bảo mật', type: 'page', url: '/pages/07-blog-support/privacy-policy.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' }
        ]
      },
      {
        id: 'menu-footer-support',
        name: 'Footer – Hỗ trợ khách hàng',
        autoAddPages: false,
        items: [
          { id: 'menu-footer-support-0', title: 'Giới thiệu', type: 'page', url: '/pages/01-home-brand/about.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'menu-footer-support-1', title: 'Tra cứu đơn hàng', type: 'page', url: '/pages/04-shopping-checkout/order-lookup.html', parent: null, titleAttribute: '', targetBlank: false, classes: '' },
          { id: 'menu-footer-support-2', title: 'Câu hỏi thường gặp', type: 'page', url: '/pages/03-virtual-tryon/try-on-guide.html#faq', parent: null, titleAttribute: '', targetBlank: false, classes: '' }
        ]
      }
    ],
    menuLocations: {
      'header-primary': 'menu-primary',
      'header-mobile': 'menu-mobile',
      'footer-policy': 'menu-footer-policy',
      'footer-support': 'menu-footer-support'
    },
    siteIdentity: { siteName: 'HUNA', tagline: 'Fashion & Jewelry', assets: { header: '', footer: '', mobile: '', favicon: '' } },
    adminBranding: { useSiteIdentity: true, assets: { login: '', sidebarExpanded: '', sidebarCollapsed: '', favicon: '' } },
    media: [
      { id: 'media-1', name: 'huna-logo-transparent.png', alt: 'Logo HUNA nền trong suốt', category: 'Thương hiệu', size: '28 KB', dimensions: '640 × 180', uploadedAt: '2026-12-01', data: '../../assets/images/brand/huna-logo-footer-transparent.png' },
      { id: 'media-2', name: 'blush-silk-dress.webp', alt: 'Đầm lụa tơ tằm HUNA Blush', category: 'Trang phục', size: '142 KB', dimensions: '600 × 600', uploadedAt: '2026-12-04', data: apparelImgs[0] },
      { id: 'media-3', name: 'tweed-rose-blazer.webp', alt: 'Áo khoác Tweed Rose Cropped', category: 'Trang phục', size: '138 KB', dimensions: '600 × 600', uploadedAt: '2026-12-05', data: apparelImgs[1] },
      { id: 'media-4', name: 'pearl-necklace-18k.webp', alt: 'Dây chuyền ngọc trai Vàng hồng 18K', category: 'Trang sức', size: '116 KB', dimensions: '600 × 600', uploadedAt: '2026-12-06', data: jewelryImgs[0] },
      { id: 'media-5', name: 'lumina-pearl-earrings.webp', alt: 'Khuyên tai ngọc trai Lumina', category: 'Trang sức', size: '108 KB', dimensions: '600 × 600', uploadedAt: '2026-12-07', data: jewelryImgs[1] },
      { id: 'media-6', name: 'ivory-silk-shirt.webp', alt: 'Áo sơ mi lụa Ivory HUNA', category: 'Trang phục', size: '129 KB', dimensions: '600 × 600', uploadedAt: '2026-12-09', data: apparelImgs[2] }
    ],
    banners: [
      { id: 'banner-1', name: 'Hero 01 — Blush Elegance Thu Đông 2026', subtitle: 'Khám phá thiết kế lụa tơ tằm & vàng hồng 18K', ctaLabel: 'Khám phá ngay', ctaUrl: '/pages/02-product-catalog/collection-list.html', image: apparelImgs[0], order: 1, active: true },
      { id: 'banner-2', name: 'Hero 02 — Phòng thử đồ ảo AI HUNA', subtitle: 'Trải nghiệm thử trang phục và trang sức ngay tại nhà', ctaLabel: 'Thử đồ ảo ngay', ctaUrl: '/pages/03-virtual-tryon/try-on-guide.html', image: apparelImgs[1], order: 2, active: true },
      { id: 'banner-3', name: 'Hero 03 — Lumina Pearl Jewelry', subtitle: 'Tinh hoa ngọc trai tự nhiên ánh hồng thanh lịch', ctaLabel: 'Xem trang sức', ctaUrl: '/pages/02-product-catalog/jewelry-list.html', image: jewelryImgs[0], order: 3, active: true }
    ],
    config: {
      globalEnabled: true,
      supportedFormats: 'JPG, PNG, WebP',
      maintenanceMessage: 'Tính năng Phòng thử đồ ảo AI hiện đang được bảo trì để nâng cao chất lượng hiển thị. Vui lòng quay lại sau ít phút.',
      privacyPolicy: 'Hình ảnh khách hàng tải lên hoặc chụp qua Camera chỉ được xử lý tạm thời trong phiên thử đồ ảo và không lưu trữ lâu dài trên hệ thống nếu chưa có sự đồng ý của khách hàng.',
      clothing: { enabled: true, upload: true, camera: false, assetType: 'Garment Mask', maxSize: 10 },
      jewelry: { enabled: true, upload: false, camera: true, anchor: 'Cổ', maxSize: 10 }
    },
    sessions: Array.from({ length: 24 }, (_, i) => ({
      id: 'VTO-2026-' + (8421 + i),
      name: 'Phiên ẩn danh ' + (i + 1),
      productId: 'product-' + ((i % 7) + 1),
      productName: productNames[i % 7],
      kind: i % 2 ? 'Trang sức' : 'Trang phục',
      method: i % 3 ? 'Upload Image' : 'Live Camera',
      duration: 0.8 + (i % 5) * 0.23,
      status: i % 7 === 0 ? 'Thất bại' : 'Thành công',
      date: '2026-12-' + String(14 - (i % 14)).padStart(2, '0'),
      reason: i % 7 === 0 ? 'Thiếu sáng' : '',
      consent: false
    })),

    /* ===== Tập dữ liệu tập trung mở rộng Phase 02 ===== */
    customerTiers: [
      { id: 'tier-bronze', name: 'Đồng', minSpend: 0, discountPercent: 0, freeShipThreshold: 1500000, benefits: 'Tích điểm tiêu chuẩn, nhận bản tin bộ sưu tập mới.', color: '#9a7b6c' },
      { id: 'tier-silver', name: 'Bạc', minSpend: 3000000, discountPercent: 5, freeShipThreshold: 1000000, benefits: 'Giảm 5% đơn hàng, miễn phí vận chuyển từ 1.000.000 ₫.', color: '#7b8794' },
      { id: 'tier-gold', name: 'Vàng', minSpend: 10000000, discountPercent: 10, freeShipThreshold: 0, benefits: 'Giảm 10%, miễn phí vận chuyển mọi đơn, ưu tiên đặt trước BST giới hạn.', color: '#b78628' },
      { id: 'tier-diamond', name: 'Kim Cương', minSpend: 25000000, discountPercent: 15, freeShipThreshold: 0, benefits: 'Giảm 15%, tư vấn stylist riêng, quà sinh nhật đặc biệt HUNA.', color: '#965e6e' }
    ],
    personalizationConfig: {
      enabled: true,
      homepageSectionTitleDefault: 'Sản phẩm nổi bật',
      homepageSectionDescDefault: 'Khám phá những thiết kế nổi bật và được yêu thích tại HUNA.',
      homepageSectionTitlePersonalized: 'Dành riêng cho bạn',
      homepageSectionDescPersonalized: 'Khám phá những thiết kế phù hợp với sở thích và phong cách của bạn.',
      minBehaviorEvents: 3,
      maxDisplayItems: 8,
      fallbackToFeatured: true,
      excludeOutOfStock: true,
      mixApparelAndJewelry: true,
      weights: {
        view: 1,
        search: 2,
        wishlist: 4,
        tryon: 5,
        addToCart: 6,
        purchase: 8
      }
    },
    personalizationBehavior: {
      summary: {
        trackedSessions: 1420,
        personalizedRate: 64.5,
        ctrPersonalized: 11.8,
        ctrFallback: 6.4
      },
      signals: [
        { type: 'Xem sản phẩm', key: 'view', events: 4820, share: 42 },
        { type: 'Tìm kiếm từ khóa', key: 'search', events: 1840, share: 16 },
        { type: 'Thêm yêu thích', key: 'wishlist', events: 1510, share: 13 },
        { type: 'Thử đồ ảo (VTO)', key: 'tryon', events: 1390, share: 12 },
        { type: 'Thêm giỏ hàng', key: 'addToCart', events: 1180, share: 10 },
        { type: 'Hoàn tất đơn hàng', key: 'purchase', events: 790, share: 7 }
      ],
      topKeywords: [
        { keyword: 'đầm lụa hồng', count: 312, group: 'Trang phục' },
        { keyword: 'dây chuyền ngọc trai', count: 268, group: 'Trang sức' },
        { keyword: 'áo khoác tweed', count: 194, group: 'Trang phục' },
        { keyword: 'khuyên tai vàng hồng', count: 165, group: 'Trang sức' }
      ]
    },
    staticPages: [
      {
        id: 'page-home',
        slug: 'home',
        name: 'Trang chủ',
        template: 'home',
        route: '/index.html',
        updatedAt: '2026-12-14',
        status: 'Đã xuất bản',
        fields: {
          heroTitle: 'Vẻ đẹp thanh lịch tối giản dành riêng cho bạn',
          heroSubtitle: 'Thời trang cao cấp & trang sức tinh xảo tích hợp Phòng thử đồ ảo AI.',
          tryonTitle: 'Phòng thử đồ ảo AI HUNA',
          tryonDesc: 'Trải nghiệm thử trang phục và trang sức trực quan bằng tải ảnh hoặc camera trực tiếp.',
          exploreTitle: 'Khám phá sản phẩm',
          exploreDesc: 'Tuyển chọn các thiết kế mới nhất theo phong cách Soft Minimal Luxury.',
          collectionTitle: 'Bộ sưu tập nổi bật',
          collectionDesc: 'Mỗi bộ sưu tập là một câu chuyện về chất liệu và cảm xúc.',
          magazineTitle: 'Tạp chí HUNA',
          magazineDesc: 'Cảm hứng phối đồ, xu hướng và bí quyết chăm sóc trang sức.'
        }
      },
      {
        id: 'page-about',
        slug: 'about',
        name: 'Về chúng tôi',
        template: 'about',
        route: '/pages/01-home-brand/about.html',
        updatedAt: '2026-12-12',
        status: 'Đã xuất bản',
        fields: {
          bannerTitle: 'Câu chuyện thương hiệu HUNA',
          bannerSubtitle: 'Nơi sự tối giản giao thoa cùng nét nữ tính tinh tế.',
          storyHeading: 'Khởi nguồn từ sự chỉn chu',
          storyContent: 'HUNA được sáng lập với mong muốn đồng hành cùng người phụ nữ hiện đại qua những thiết kế vượt thời gian và trải nghiệm thử đồ ảo thông minh.',
          valuesHeading: 'Giá trị cốt lõi',
          valuesContent: 'Chất liệu chọn lọc · Chế tác tinh xảo · Trải nghiệm cá nhân hóa · Bền vững cùng phong cách.'
        }
      },
      {
        id: 'page-tryon-guide',
        slug: 'try-on-guide',
        name: 'Hướng dẫn sử dụng (Thử đồ ảo)',
        template: 'try-on-guide',
        route: '/pages/03-virtual-tryon/try-on-guide.html',
        updatedAt: '2026-12-13',
        status: 'Đã xuất bản',
        fields: {
          bannerTitle: 'Hướng dẫn sử dụng Phòng thử đồ ảo',
          bannerSubtitle: 'Mẹo chọn ảnh và ánh sáng giúp kết quả thử ảo chân thực nhất.',
          apparelSteps: '1. Chọn trang phục hỗ trợ Try-On.\n2. Tải ảnh toàn thân rõ nét hoặc mở Live Camera.\n3. Xem kết quả và lưu lại phom dáng yêu thích.',
          jewelrySteps: '1. Chọn dây chuyền, khuyên tai hoặc nhẫn hỗ trợ Try-On.\n2. Giữ khuôn mặt ở nơi đủ ánh sáng tự nhiên.\n3. Thử trực tiếp và so sánh kích thước.',
          tipsNote: 'Không lưu trữ ảnh cá nhân của khách hàng trên máy chủ sau khi kết thúc phiên.'
        }
      },
      {
        id: 'page-listing-apparel',
        slug: 'clothing',
        name: 'Trang phục (Trang danh mục)',
        template: 'listing',
        route: '/pages/02-product-catalog/clothing-list.html',
        updatedAt: '2026-12-11',
        status: 'Đã xuất bản',
        fields: {
          bannerTitle: 'Trang phục nữ HUNA',
          bannerSubtitle: 'Đầm lụa, blazer và thiết kế tối giản thanh lịch.',
          seoDescription: 'Khám phá bộ sưu tập trang phục nữ cao cấp tại HUNA với tính năng thử đồ ảo AI.'
        }
      },
      {
        id: 'page-listing-jewelry',
        slug: 'jewelry',
        name: 'Trang sức (Trang danh mục)',
        template: 'listing',
        route: '/pages/02-product-catalog/jewelry-list.html',
        updatedAt: '2026-12-11',
        status: 'Đã xuất bản',
        fields: {
          bannerTitle: 'Trang sức tinh xảo HUNA',
          bannerSubtitle: 'Dây chuyền, khuyên tai và nhẫn vàng hồng 18K kết hợp ngọc trai.',
          seoDescription: 'Bộ sưu tập trang sức HUNA hỗ trợ thử ảo trực tiếp.'
        }
      },
      {
        id: 'page-listing-collections',
        slug: 'collections',
        name: 'Bộ sưu tập (Trang danh sách)',
        template: 'listing',
        route: '/pages/02-product-catalog/collection-list.html',
        updatedAt: '2026-12-10',
        status: 'Đã xuất bản',
        fields: {
          bannerTitle: 'Bộ sưu tập HUNA',
          bannerSubtitle: 'Khám phá các bộ sưu tập theo mùa được tuyển chọn riêng.',
          seoDescription: 'Danh sách các bộ sưu tập thời trang và trang sức của HUNA.'
        }
      },
      {
        id: 'page-listing-magazine',
        slug: 'magazine',
        name: 'Tạp chí HUNA (Trang danh sách)',
        template: 'listing',
        route: '/pages/07-blog-support/news-list.html',
        updatedAt: '2026-12-10',
        status: 'Đã xuất bản',
        fields: {
          bannerTitle: 'Tạp chí HUNA',
          bannerSubtitle: 'Góc nhìn phong cách, cảm hứng phối đồ và tin tức thương hiệu.',
          seoDescription: 'Tin tức và tạp chí thời trang cao cấp HUNA.'
        }
      },
      {
        id: 'page-contact',
        slug: 'contact',
        name: 'Liên hệ',
        template: 'contact',
        route: '/pages/07-blog-support/contact.html',
        updatedAt: '2026-12-09',
        status: 'Đã xuất bản',
        fields: {
          bannerTitle: 'Liên hệ với HUNA',
          bannerSubtitle: 'Đội ngũ tư vấn luôn sẵn sàng hỗ trợ bạn chọn trang phục và trang sức phù hợp.',
          formHeading: 'Gửi lời nhắn cho chúng tôi',
          formIntro: 'Mọi thắc mắc về đơn hàng, kích cỡ hoặc lịch hẹn showroom sẽ được phản hồi trong 24 giờ làm việc.',
          mapEmbedNote: 'Thông tin Hotline, Email, Địa chỉ và Giờ hoạt động được lấy đồng bộ từ Cài đặt hệ thống.'
        }
      },
      {
        id: 'page-policy-shopping',
        slug: 'shopping-policy',
        name: 'Chính sách mua hàng & vận chuyển',
        template: 'content',
        route: '/pages/07-blog-support/shopping-policy.html',
        updatedAt: '2026-12-08',
        status: 'Đã xuất bản',
        fields: {
          bannerTitle: 'Chính sách mua hàng & vận chuyển',
          body: 'HUNA hỗ trợ đặt hàng trực tuyến 24/7, kiểm tra đơn hàng bằng mã tra cứu và giao hàng toàn quốc.\n\nPhí vận chuyển và ngưỡng miễn phí được đồng bộ từ mục Cài đặt → Vận chuyển.'
        }
      },
      {
        id: 'page-policy-return',
        slug: 'return-policy',
        name: 'Chính sách đổi trả',
        template: 'content',
        route: '/pages/07-blog-support/return-policy.html',
        updatedAt: '2026-12-08',
        status: 'Đã xuất bản',
        fields: {
          bannerTitle: 'Chính sách đổi trả',
          body: 'Khách hàng được hỗ trợ đổi size hoặc đổi sản phẩm lỗi sản xuất trong vòng 7 ngày kể từ ngày nhận hàng với điều kiện còn nguyên tem mác.'
        }
      },
      {
        id: 'page-policy-privacy',
        slug: 'privacy-policy',
        name: 'Chính sách bảo mật',
        template: 'content',
        route: '/pages/07-blog-support/privacy-policy.html',
        updatedAt: '2026-12-08',
        status: 'Đã xuất bản',
        fields: {
          bannerTitle: 'Chính sách bảo mật thông tin',
          body: 'HUNA cam kết bảo vệ tuyệt đối dữ liệu cá nhân của khách hàng. Hình ảnh tải lên trong tính năng Phòng thử đồ ảo chỉ phục vụ xử lý tức thời và không lưu trữ lâu dài.'
        }
      }
    ],
    contacts: [
      { id: 'contact-1', name: 'Trần Minh Anh', email: 'minhanh.tran@example.com', phone: '0912345678', subject: 'Tư vấn size Đầm lụa HUNA Blush', message: 'Chào HUNA, mình cao 1m62 nặng 51kg nên chọn size S hay M cho mẫu Đầm lụa Blush ạ?', createdAt: '2026-12-14 10:20', status: 'Chờ xử lý', internalNote: '' },
      { id: 'contact-2', name: 'Lê Hoàng Yến', email: 'hoangyen.le@example.com', phone: '0987654321', subject: 'Đặt lịch xem trang sức tại showroom', message: 'Mình muốn ghé showroom Quận 1 vào chiều Thứ Bảy lúc 15:00 để xem BST Lumina Pearl.', createdAt: '2026-12-13 16:45', status: 'Đã phản hồi', internalNote: 'Đã gọi điện xác nhận lịch hẹn 15:00 Thứ Bảy với stylist Lan Anh.' },
      { id: 'contact-3', name: 'Phạm Quỳnh Chi', email: 'quynhchi.pham@example.com', phone: '0909112233', subject: 'Hỗ trợ xuất hóa đơn công ty', message: 'Nhờ HUNA hỗ trợ xuất hóa đơn VAT cho đơn hàng #HN-261214 giúp mình nhé.', createdAt: '2026-12-12 09:05', status: 'Đã đóng', internalNote: 'Đã gửi hóa đơn điện tử qua email khách hàng.' }
    ],
    adminUsers: [
      { id: 'admin-1', name: 'HUNA Administrator', email: 'admin@huna.vn', phone: '1900 6868', role: 'Quản trị viên', status: 'Đang hoạt động', lastLogin: '2026-12-14 08:30', createdAt: '2026-01-10' },
      { id: 'admin-2', name: 'Trần Gia Bảo', email: 'store.manager@huna.vn', phone: '0902345678', role: 'Quản lý cửa hàng', status: 'Đang hoạt động', lastLogin: '2026-12-13 17:15', createdAt: '2026-04-05' },
      { id: 'admin-3', name: 'Lê Minh Thư', email: 'editor@huna.vn', phone: '0903456789', role: 'Biên tập viên', status: 'Đang hoạt động', lastLogin: '2026-12-12 14:40', createdAt: '2026-06-18' },
      { id: 'admin-4', name: 'Võ Thanh Tùng', email: 'support@huna.vn', phone: '0904567890', role: 'CSKH', status: 'Tạm khóa', lastLogin: '2026-11-29 11:00', createdAt: '2026-08-01' }
    ],
    adminProfile: {
      name: 'HUNA Administrator',
      email: 'admin@huna.vn',
      phone: '1900 6868',
      role: 'Quản trị viên',
      status: 'Đang hoạt động',
      bio: 'Tài khoản quản trị viên mặc định cho môi trường phát triển & kiểm thử HUNA Admin.'
    },
    settings: {
      general: {
        site_name: 'HUNA',
        tagline: 'Soft Minimal Luxury — Fashion & Jewelry',
        phone_number: '1900 6868',
        email: 'hello@huna.vn',
        business_hours: '09:00 – 21:00 (Thứ 2 – Chủ Nhật)',
        address: '128 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh',
        footerIntro: 'HUNA mang đến những thiết kế thời trang và trang sức tối giản cao cấp cùng trải nghiệm thử đồ ảo AI hiện đại.',
        copyright: '© 2026 HUNA Fashion & Jewelry. All rights reserved.',
        socialFacebook: 'https://facebook.com/huna.official',
        socialInstagram: 'https://instagram.com/huna.official',
        socialTiktok: 'https://tiktok.com/@huna.official'
      },
      payment: {
        cod: true,
        vnpay: true,
        momo: true,
        bankTransfer: true,
        cardVisaMaster: false,
        bankInfo: 'Vietcombank — CN Sài Gòn — STK: 0071001234567 — Chủ TK: CONG TY TNHH HUNA'
      },
      shipping: {
        standardFee: 35000,
        expressFee: 60000,
        freeShippingThreshold: 2000000,
        estimatedDays: '2 – 4 ngày làm việc toàn quốc',
        carriers: 'Giao Hàng Nhanh (GHN), Giao Hàng Tiết Kiệm (GHTK), Viettel Post'
      },
      returns: {
        returnWindowDays: 7,
        allowSizeExchange: true,
        allowRefundOnDefect: true,
        returnNote: 'Sản phẩm đổi trả cần giữ nguyên tem mác, chưa qua sử dụng và kèm hóa đơn mua hàng.'
      },
      language: {
        defaultLang: 'vi',
        enableEnglish: true,
        autoTranslatePlanned: true,
        note: 'Quản trị viên chỉ cần nhập nội dung tiếng Việt; AI Auto Translation sang tiếng Anh sẽ được kết nối ở giai đoạn Backend.'
      }
    }
  };
})(window.HunaAdmin);
