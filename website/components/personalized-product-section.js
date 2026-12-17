(function () {
  'use strict';

  var BEHAVIOR_STORAGE_KEY = 'huna_personalized_behavior_v1';
  var ADMIN_STORAGE_KEY = 'huna_admin_phase01_v1';
  var MAX_SLIDER_PRODUCTS = 8;
  var DEFAULT_LIMIT = MAX_SLIDER_PRODUCTS;

  var STATE_COPY = {
    featured: {
      title: 'Sản phẩm nổi bật',
      description: 'Khám phá những thiết kế nổi bật và được yêu thích tại HUNA.'
    },
    personalized: {
      title: 'Dành riêng cho bạn',
      description: 'Khám phá những thiết kế phù hợp với sở thích và phong cách của bạn.'
    }
  };

  var DISALLOWED_STATUSES = [
    'bản nháp',
    'ẩn',
    'ngừng bán',
    'ngừng kinh doanh',
    'đã xóa',
    'draft',
    'hidden',
    'discontinued',
    'deleted',
    'inactive'
  ];

  var DEFAULT_BEHAVIOR = {
    viewedProducts: [],
    searchHistory: [],
    wishlist: [],
    tryonHistory: [],
    cartHistory: [],
    orderHistory: [],
    apiUnavailable: false,
    mockLabel: ''
  };

  var remoteProvider = null;

  var componentState = {
    enabled: true,
    personalized: null,
    title: null,
    description: null,
    products: null,
    padWithFeatured: true,
    limit: DEFAULT_LIMIT,
    sectionId: 'personalized-product-section',
    containerId: 'personalized-slider-container',
    viewportId: 'personalized-slider-viewport',
    trackId: 'personalized-slider-track',
    prevBtnId: 'personalized-slider-prev',
    nextBtnId: 'personalized-slider-next',
    dotsId: 'personalized-slider-dots',
    titleId: 'personalized-section-title',
    descriptionId: 'personalized-section-description',
    lastSnapshot: null
  };

  var sliderState = {
    items: [],
    currentIndex: 0,
    renderedVisible: 0,
    isTransitioning: false,
    settleTimer: null,
    eventsBound: false,
    touchStartX: 0,
    touchStartY: 0
  };

  function safeParseJson(raw, fallback) {
    if (!raw || typeof raw !== 'string') return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeText(value) {
    return String(value || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function clampLimit(rawLimit) {
    var parsed = Number(rawLimit);
    if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_LIMIT;
    return Math.min(MAX_SLIDER_PRODUCTS, Math.max(1, Math.floor(parsed)));
  }

  function getVisibleCount() {
    var w = window.innerWidth || 1440;
    if (w >= 1024) return 4; // Màn hình Desktop
    if (w >= 640) return 3;  // Màn hình Tablet
    return 2;                // Màn hình Mobile
  }

  function normalizeBehaviorProfile(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    return {
      viewedProducts: Array.isArray(src.viewedProducts) ? src.viewedProducts.slice() : [],
      searchHistory: Array.isArray(src.searchHistory) ? src.searchHistory.slice() : [],
      wishlist: Array.isArray(src.wishlist) ? src.wishlist.slice() : [],
      tryonHistory: Array.isArray(src.tryonHistory) ? src.tryonHistory.slice() : [],
      cartHistory: Array.isArray(src.cartHistory) ? src.cartHistory.slice() : [],
      orderHistory: Array.isArray(src.orderHistory) ? src.orderHistory.slice() : [],
      apiUnavailable: Boolean(src.apiUnavailable),
      mockLabel: src.mockLabel ? String(src.mockLabel) : ''
    };
  }

  function readBehaviorProfile() {
    try {
      var raw = localStorage.getItem(BEHAVIOR_STORAGE_KEY);
      return normalizeBehaviorProfile(safeParseJson(raw, DEFAULT_BEHAVIOR));
    } catch (_) {
      return normalizeBehaviorProfile(DEFAULT_BEHAVIOR);
    }
  }

  function writeBehaviorProfile(profile) {
    var next = normalizeBehaviorProfile(profile);
    try {
      localStorage.setItem(BEHAVIOR_STORAGE_KEY, JSON.stringify(next));
    } catch (_) {
      // Bỏ qua lỗi vượt hạn mức lưu trữ trong chế độ Prototype
    }
    return next;
  }

  function readAdminState() {
    try {
      return safeParseJson(localStorage.getItem(ADMIN_STORAGE_KEY), null);
    } catch (_) {
      return null;
    }
  }

  function readAdminHomepageConfig() {
    var admin = readAdminState();
    if (!admin) return {};
    var hp = admin.homepage && admin.homepage.personalizedSection
      ? admin.homepage.personalizedSection
      : admin.personalizedSection;
    return hp && typeof hp === 'object' ? hp : {};
  }

  function formatCategoryLabel(product) {
    if (product.categoryLabel) return String(product.categoryLabel);
    var group = normalizeText(product.group);
    var cat = String(product.category || '').trim();
    var kind = String(product.kind || '').trim();
    var upperCat = cat ? cat.toUpperCase() : '';
    var groupLabel = group === 'jewelry' || normalizeText(kind).includes('trang sức')
      ? 'TRANG SỨC'
      : 'TRANG PHỤC';

    if (upperCat && upperCat.includes('•')) return upperCat;
    if (upperCat && upperCat !== groupLabel) return upperCat + ' • ' + groupLabel;

    var name = normalizeText(product.name);
    if (groupLabel === 'TRANG SỨC') {
      if (name.includes('nhẫn')) return 'NHẪN • TRANG SỨC';
      if (name.includes('khuyên tai') || name.includes('bông tai')) return 'KHUYÊN TAI • TRANG SỨC';
      if (name.includes('dây chuyền') || name.includes('vòng cổ')) return 'DÂY CHUYỀN • TRANG SỨC';
      if (name.includes('vòng tay') || name.includes('lắc')) return 'VÒNG TAY • TRANG SỨC';
      return 'CHẾ TÁC TINH XẢO • TRANG SỨC';
    }

    if (name.includes('đầm') || name.includes('váy')) return 'ĐẦM & VÁY • TRANG PHỤC';
    if (name.includes('blazer') || name.includes('khoác') || name.includes('trench')) return 'ÁO KHOÁC • TRANG PHỤC';
    if (name.includes('quần')) return 'QUẦN TÂY • TRANG PHỤC';
    if (name.includes('len') || name.includes('dệt kim') || name.includes('cashmere')) return 'ÁO DỆT KIM • TRANG PHỤC';
    return 'THIẾT KẾ CHỌN LỌC • TRANG PHỤC';
  }

  function resolveShortDescription(product) {
    var desc = String(product.description || product.desc || '').trim();
    if (desc) return desc;
    var group = normalizeText(product.group);
    if (group === 'jewelry') {
      return 'Chế tác trang sức tinh xảo, tôn lên nét thanh lịch chuẩn phong cách tối giản HUNA.';
    }
    return 'Thiết kế trang phục tối giản từ chất liệu chọn lọc, dễ dàng phối hợp cho nhiều dịp.';
  }

  function isProductEligible(product) {
    if (!product || typeof product !== 'object') return false;
    if (!product.name || !String(product.name).trim()) return false;
    var priceNum = Number(product.priceNum || String(product.price || '').replace(/[^\d]/g, '') || 0);
    if (!Number.isFinite(priceNum) || priceNum <= 0) return false;
    if (product.deleted === true || product.isDeleted === true) return false;
    if (product.hidden === true || product.isHidden === true) return false;
    if (product.visible === false || product.active === false) return false;

    var status = normalizeText(product.status);
    if (status && DISALLOWED_STATUSES.indexOf(status) >= 0) return false;
    return true;
  }

  function formatVnd(num) {
    if (!Number.isFinite(num) || num <= 0) return '';
    return Number(num).toLocaleString('vi-VN') + '₫';
  }

  function normalizeProduct(raw, adminRecord) {
    var merged = Object.assign({}, raw || {}, adminRecord ? {
      status: adminRecord.status != null ? adminRecord.status : raw.status,
      hidden: adminRecord.hidden != null ? adminRecord.hidden : raw.hidden,
      deleted: adminRecord.deleted != null ? adminRecord.deleted : raw.deleted,
      visible: adminRecord.visible != null ? adminRecord.visible : raw.visible,
      badge: adminRecord.badge || raw.badge,
      oldPrice: adminRecord.oldPrice || raw.oldPrice,
      oldPriceNum: adminRecord.oldPriceNum || raw.oldPriceNum,
      description: adminRecord.description || raw.description,
      category: adminRecord.category || raw.category,
      kind: adminRecord.kind || raw.kind,
      upload: adminRecord.upload != null ? adminRecord.upload : raw.upload,
      camera: adminRecord.camera != null ? adminRecord.camera : raw.camera
    } : {});

    var priceNum = Number(merged.priceNum || String(merged.price || '').replace(/[^\d]/g, '') || 0);
    var oldPriceNum = Number(merged.oldPriceNum || String(merged.oldPrice || '').replace(/[^\d]/g, '') || 0);
    var kindNorm = normalizeText(merged.kind || merged.category);
    var group = normalizeText(merged.group);
    if (group !== 'apparel' && group !== 'jewelry') {
      group = kindNorm.includes('trang sức') || kindNorm.includes('jewelry') ? 'jewelry' : 'apparel';
    }

    var id = String(merged.id || ('huna_' + normalizeText(merged.name).replace(/[^a-z0-9]+/g, '_')));
    var normalized = Object.assign({}, merged, {
      id: id,
      name: String(merged.name || '').trim(),
      priceNum: priceNum,
      price: merged.price ? String(merged.price) : formatVnd(priceNum),
      oldPriceNum: oldPriceNum > priceNum ? oldPriceNum : 0,
      oldPrice: oldPriceNum > priceNum ? (merged.oldPrice ? String(merged.oldPrice) : formatVnd(oldPriceNum)) : '',
      badge: merged.badge ? String(merged.badge).trim() : '',
      group: group,
      image: merged.image || '/assets/images/products/clothing/linen-clothing-pexels-7789137.webp',
      categoryLabel: formatCategoryLabel(merged),
      description: resolveShortDescription(merged)
    });

    if (window.HunaProto && typeof window.HunaProto.registerProduct === 'function') {
      var existsInCatalog = Array.isArray(window.HunaProto.catalog) &&
        window.HunaProto.catalog.some(function (c) { return c && c.id === normalized.id; });
      if (!existsInCatalog) {
        window.HunaProto.registerProduct(Object.assign({}, normalized));
      }
    }
    return normalized;
  }

  function buildCatalog() {
    var sourceList = [];
    if (Array.isArray(window.HunaSourceProducts)) {
      sourceList = sourceList.concat(window.HunaSourceProducts);
    }
    if (window.HunaProto && Array.isArray(window.HunaProto.catalog)) {
      sourceList = sourceList.concat(window.HunaProto.catalog);
    }

    var admin = readAdminState();
    var adminProducts = admin && Array.isArray(admin.products) ? admin.products : [];
    var adminById = Object.create(null);
    var adminByName = Object.create(null);

    adminProducts.forEach(function (ap) {
      if (!ap || !ap.name) return;
      if (ap.id) adminById[String(ap.id)] = ap;
      adminByName[normalizeText(ap.name)] = ap;
    });

    var seenIds = Object.create(null);
    var seenNames = Object.create(null);
    var result = [];

    sourceList.forEach(function (raw) {
      if (!raw || !raw.name) return;
      var adminMatch = (raw.id && adminById[String(raw.id)]) || adminByName[normalizeText(raw.name)] || null;
      var item = normalizeProduct(raw, adminMatch);
      var keyName = normalizeText(item.name);
      if (seenIds[item.id] || seenNames[keyName]) return;
      seenIds[item.id] = true;
      seenNames[keyName] = true;
      result.push(item);
    });

    adminProducts.forEach(function (ap) {
      if (!ap || !ap.name) return;
      var keyName = normalizeText(ap.name);
      if ((ap.id && seenIds[String(ap.id)]) || seenNames[keyName]) return;
      var item = normalizeProduct(ap, ap);
      seenIds[item.id] = true;
      seenNames[keyName] = true;
      result.push(item);
    });

    return result.filter(isProductEligible);
  }

  function getShowcaseRenderedKeys() {
    var track = document.getElementById('product-slider-track');
    var ids = Object.create(null);
    var names = Object.create(null);
    if (!track) return { ids: ids, names: names };

    track.querySelectorAll('article:not([data-slider-clone="true"])').forEach(function (card) {
      var pid = card.getAttribute('data-product-id');
      if (pid) ids[pid] = true;
      var titleEl = card.querySelector('h3, h4, a[data-design-text-token="title-md"]');
      if (titleEl && titleEl.textContent) {
        names[normalizeText(titleEl.textContent)] = true;
      }
    });
    return { ids: ids, names: names };
  }

  function dedupeProducts(list, limit) {
    var maxItems = clampLimit(limit);
    var seenIds = Object.create(null);
    var seenNames = Object.create(null);
    var out = [];

    (list || []).forEach(function (item) {
      if (out.length >= maxItems || !item) return;
      var normalized = item.categoryLabel ? item : normalizeProduct(item, null);
      if (!isProductEligible(normalized)) return;
      var keyName = normalizeText(normalized.name);
      if (seenIds[normalized.id] || seenNames[keyName]) return;
      seenIds[normalized.id] = true;
      seenNames[keyName] = true;
      out.push(normalized);
    });

    return out;
  }

  function selectFeaturedProducts(catalog, showcaseKeys, limit) {
    var maxItems = clampLimit(limit);
    var nonShowcase = catalog.filter(function (item) {
      return !showcaseKeys.ids[item.id] && !showcaseKeys.names[normalizeText(item.name)];
    });
    var pool = nonShowcase.length >= maxItems ? nonShowcase : nonShowcase.concat(catalog);

    var apparel = pool.filter(function (p) { return p.group === 'apparel'; });
    var jewelry = pool.filter(function (p) { return p.group === 'jewelry'; });

    var interleaved = [];
    var maxLen = Math.max(apparel.length, jewelry.length);
    for (var i = 0; i < maxLen; i += 1) {
      if (i < apparel.length) interleaved.push(apparel[i]);
      if (i < jewelry.length) interleaved.push(jewelry[i]);
    }

    return dedupeProducts(interleaved.concat(pool), maxItems);
  }

  function hasSufficientBehaviorData(profile) {
    if (!profile || profile.apiUnavailable) return false;
    var signalWeight =
      (profile.orderHistory.length * 3) +
      (profile.cartHistory.length * 2) +
      (profile.tryonHistory.length * 2) +
      (profile.wishlist.length * 2) +
      (profile.searchHistory.length * 2) +
      (profile.viewedProducts.length * 1);
    return signalWeight >= 2 || Boolean(profile.mockLabel);
  }

  function scoreCatalogByBehavior(catalog, profile) {
    var catalogMap = Object.create(null);
    var catalogByName = Object.create(null);
    catalog.forEach(function (item) {
      catalogMap[item.id] = item;
      catalogByName[normalizeText(item.name)] = item;
    });

    var groupAffinity = { apparel: 0, jewelry: 0 };
    var keywordAffinity = Object.create(null);
    var directBoost = Object.create(null);
    var purchasedIds = Object.create(null);

    function applyRef(entry, weight, isPurchased) {
      if (!entry) return;
      var refId = typeof entry === 'object' ? (entry.id || entry.productId || '') : String(entry);
      var refName = typeof entry === 'object' ? (entry.name || '') : String(entry);
      var refGroup = typeof entry === 'object' ? normalizeText(entry.group) : '';
      var matched = (refId && catalogMap[refId]) || (refName && catalogByName[normalizeText(refName)]) || null;

      if (matched) {
        groupAffinity[matched.group] = (groupAffinity[matched.group] || 0) + weight;
        if (isPurchased) {
          purchasedIds[matched.id] = true;
        } else {
          directBoost[matched.id] = (directBoost[matched.id] || 0) + weight;
        }
        normalizeText(matched.name).split(' ').forEach(function (tok) {
          if (tok.length >= 2) {
            keywordAffinity[tok] = (keywordAffinity[tok] || 0) + weight;
          }
        });
      } else if (refGroup === 'apparel' || refGroup === 'jewelry') {
        groupAffinity[refGroup] += weight * 1.5;
      }
    }

    profile.orderHistory.forEach(function (entry) { applyRef(entry, 5, true); });
    profile.cartHistory.forEach(function (entry) { applyRef(entry, 4, false); });
    profile.tryonHistory.forEach(function (entry) { applyRef(entry, 4, false); });
    profile.wishlist.forEach(function (entry) { applyRef(entry, 3, false); });
    profile.viewedProducts.forEach(function (entry) { applyRef(entry, 2, false); });

    profile.searchHistory.forEach(function (query) {
      var q = normalizeText(query);
      if (!q) return;
      if (q.includes('nhẫn') || q.includes('khuyên') || q.includes('bông tai') || q.includes('dây chuyền') || q.includes('vòng') || q.includes('trang sức')) {
        groupAffinity.jewelry += 4;
      }
      if (q.includes('áo') || q.includes('đầm') || q.includes('váy') || q.includes('quần') || q.includes('blazer') || q.includes('trang phục')) {
        groupAffinity.apparel += 4;
      }
      q.split(' ').forEach(function (tok) {
        if (tok.length >= 2) {
          keywordAffinity[tok] = (keywordAffinity[tok] || 0) + 3;
        }
      });
    });

    var scored = catalog.map(function (item, index) {
      var score = (groupAffinity[item.group] || 0) * 2;
      score += directBoost[item.id] || 0;
      if (purchasedIds[item.id]) {
        score -= 4;
      }
      normalizeText(item.name + ' ' + item.categoryLabel).split(' ').forEach(function (tok) {
        if (keywordAffinity[tok]) {
          score += keywordAffinity[tok];
        }
      });
      return { item: item, score: score, index: index };
    });

    var positive = scored
      .filter(function (entry) { return entry.score > 0; })
      .sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.index - b.index;
      })
      .map(function (entry) { return entry.item; });

    return dedupeProducts(positive, catalog.length);
  }

  function resolveSync(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var limit = clampLimit(opts.limit != null ? opts.limit : componentState.limit);
    var shouldPad = opts.padWithFeatured !== false;
    var catalog = buildCatalog();
    var showcaseKeys = getShowcaseRenderedKeys();
    var featuredFallback = selectFeaturedProducts(catalog, showcaseKeys, limit);
    var profile = opts.profile ? normalizeBehaviorProfile(opts.profile) : readBehaviorProfile();

    if (Array.isArray(opts.products) && opts.products.length > 0) {
      var explicitMode = opts.personalized === true ? 'personalized' : 'featured';
      var explicitCopy = STATE_COPY[explicitMode];
      var baseExplicit = opts.products.map(function (p) { return normalizeProduct(p, null); });
      var listToDedupe = shouldPad ? baseExplicit.concat(featuredFallback) : baseExplicit;
      var merged = dedupeProducts(listToDedupe, limit);
      return {
        state: explicitMode,
        isPersonalized: explicitMode === 'personalized',
        title: opts.title || explicitCopy.title,
        description: opts.description || explicitCopy.description,
        products: merged,
        source: opts.source || 'override-products',
        behaviorSummary: profile
      };
    }

    var forcePersonalized = opts.personalized === true;
    var forceFeatured = opts.personalized === false;

    if (!forceFeatured && (forcePersonalized || hasSufficientBehaviorData(profile))) {
      var ranked = profile.apiUnavailable ? [] : scoreCatalogByBehavior(catalog, profile);
      if (ranked.length > 0 || forcePersonalized) {
        var padded = dedupeProducts(shouldPad ? ranked.concat(featuredFallback) : ranked, limit);
        return {
          state: 'personalized',
          isPersonalized: true,
          title: opts.title || STATE_COPY.personalized.title,
          description: opts.description || STATE_COPY.personalized.description,
          products: padded,
          source: profile.mockLabel ? ('mock:' + profile.mockLabel) : 'behavior-adapter',
          behaviorSummary: profile
        };
      }
    }

    return {
      state: 'featured',
      isPersonalized: false,
      title: opts.title || STATE_COPY.featured.title,
      description: opts.description || STATE_COPY.featured.description,
      products: featuredFallback,
      source: profile.apiUnavailable ? 'fallback:featured-api-unavailable' : 'catalog-featured',
      behaviorSummary: profile
    };
  }

  async function resolveWithProvider(options) {
    var base = resolveSync(options);
    if (typeof remoteProvider !== 'function') {
      return base;
    }

    var opts = options && typeof options === 'object' ? options : {};
    if (opts.personalized === false) {
      return base;
    }

    var catalog = buildCatalog();
    var showcaseKeys = getShowcaseRenderedKeys();
    var limit = clampLimit(opts.limit != null ? opts.limit : componentState.limit);
    var featuredFallback = selectFeaturedProducts(catalog, showcaseKeys, limit);
    var profile = opts.profile ? normalizeBehaviorProfile(opts.profile) : readBehaviorProfile();

    try {
      var apiResult = await remoteProvider({
        profile: profile,
        limit: limit,
        excludeIds: Object.keys(showcaseKeys.ids),
        catalog: catalog
      });

      if (apiResult && apiResult.personalized && Array.isArray(apiResult.products) && apiResult.products.length > 0) {
        var resolvedProducts = dedupeProducts(
          apiResult.products.map(function (p) { return normalizeProduct(p, null); }).concat(featuredFallback),
          limit
        );
        return {
          state: 'personalized',
          isPersonalized: true,
          title: opts.title || apiResult.title || STATE_COPY.personalized.title,
          description: opts.description || apiResult.description || STATE_COPY.personalized.description,
          products: resolvedProducts,
          source: apiResult.source || 'remote-provider',
          behaviorSummary: profile
        };
      }
    } catch (_) {
      return {
        state: 'featured',
        isPersonalized: false,
        title: opts.title || STATE_COPY.featured.title,
        description: opts.description || STATE_COPY.featured.description,
        products: featuredFallback,
        source: 'fallback:featured-provider-error',
        behaviorSummary: profile
      };
    }

    return base;
  }

  function isInWishlist(productId) {
    if (!window.HunaProto || typeof window.HunaProto.getState !== 'function') return false;
    var st = window.HunaProto.getState();
    return Array.isArray(st && st.wishlist) && st.wishlist.indexOf(productId) >= 0;
  }

  function createProductCardMarkup(product, isClone) {
    var detailHref = '../../pages/02-product-catalog/product-detail-clothing.html?id=' + encodeURIComponent(product.id);
    var wishActive = isInWishlist(product.id);
    var badgeHtml = product.badge
      ? '<div class="col-start-1 row-start-1 self-start justify-self-end p-unit-sm flex items-center gap-unit-xs pointer-events-none">' +
          '<span class="bg-light-primary text-light-on-primary px-unit-sm py-unit-xs font-body text-label-sm uppercase tracking-wider rounded-full" data-design-text-token="label-sm">' +
            escapeHtml(product.badge) +
          '</span>' +
        '</div>'
      : '';

    var oldPriceHtml = product.oldPrice
      ? '<span class="font-body text-body-sm text-light-on-surface-variant line-through tabular-nums">' +
          escapeHtml(product.oldPrice) +
        '</span>'
      : '';

    // Desktop: 4 sản phẩm (khoảng cách 24px*3=72px), Tablet: 3 sản phẩm (24px*2=48px), Mobile: 2 sản phẩm (24px*1=24px)
    return (
      '<article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" ' +
      (isClone ? 'data-slider-clone="true" aria-hidden="true" ' : '') +
      'data-product-id="' + escapeHtml(product.id) + '" data-product-group="' + escapeHtml(product.group) + '" ' +
      'class="group/card w-[calc((100%-24px)/2)] sm:w-[calc((100%-48px)/3)] lg:w-[calc((100%-72px)/4)] shrink-0 flex flex-col gap-unit-md bg-light-background">' +
        '<div class="relative grid aspect-square w-full bg-light-surface-container-low overflow-hidden rounded-md">' +
          '<a href="' + escapeHtml(detailHref) + '"' + (isClone ? ' tabindex="-1"' : '') + ' class="col-start-1 row-start-1 w-full h-full block cursor-pointer">' +
            '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.name) + '" ' +
            'class="w-full h-full object-cover transition-transform duration-card-hover ease-card-hover group-hover/card:scale-105" decoding="async" loading="lazy">' +
          '</a>' +
          '<button type="button" aria-label="Thêm vào yêu thích"' + (isClone ? ' tabindex="-1"' : '') + ' class="wishlist-toggle-btn col-start-1 row-start-1 self-start justify-self-start m-unit-sm w-8 h-8 rounded-md bg-light-background/90 ' +
            (wishActive ? 'text-light-primary' : 'text-light-on-surface') +
            ' inline-flex items-center justify-center opacity-0 group-hover/card:opacity-100 group-focus-within/card:opacity-100 transition-opacity duration-300 hover:text-light-primary">' +
            '<span class="material-symbols-outlined text-title-sm" aria-hidden="true"' +
              (wishActive ? ' style="font-variation-settings:\'FILL\' 1, \'wght\' 400"' : '') +
            '>favorite</span>' +
          '</button>' +
          badgeHtml +
        '</div>' +
        '<div class="flex flex-col gap-unit-xs w-full">' +
          '<span class="font-body text-label-sm uppercase tracking-widest text-light-on-surface-variant" data-design-text-token="label-sm">' +
            escapeHtml(product.categoryLabel) +
          '</span>' +
          '<h3 class="w-full font-headline text-title-md text-light-on-surface" data-design-text-token="title-md">' +
            '<a href="' + escapeHtml(detailHref) + '"' + (isClone ? ' tabindex="-1"' : '') + ' class="block w-full no-underline cursor-pointer hover:text-light-primary transition-colors">' +
              escapeHtml(product.name) +
            '</a>' +
          '</h3>' +
          '<p class="w-full font-body text-body-sm text-light-on-surface-variant line-clamp-2 text-pretty" data-design-text-token="body-sm">' +
            escapeHtml(product.description) +
          '</p>' +
          '<div class="flex items-baseline gap-unit-sm pt-unit-xs">' +
            '<span class="font-body text-title-sm text-light-on-surface tabular-nums" data-design-text-token="title-sm">' +
              escapeHtml(product.price) +
            '</span>' +
            oldPriceHtml +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function getSliderEls() {
    return {
      section: document.getElementById(componentState.sectionId),
      container: document.getElementById(componentState.containerId),
      viewport: document.getElementById(componentState.viewportId),
      track: document.getElementById(componentState.trackId),
      prevBtn: document.getElementById(componentState.prevBtnId),
      nextBtn: document.getElementById(componentState.nextBtnId),
      dots: document.getElementById(componentState.dotsId),
      title: document.getElementById(componentState.titleId),
      description: document.getElementById(componentState.descriptionId)
    };
  }

  function getStepWidth(track) {
    if (!track) return 0;
    var firstCard = track.querySelector('article');
    if (!firstCard) return 0;
    var style = getComputedStyle(track);
    var gap = parseFloat(style.columnGap || style.gap) || 24;
    return firstCard.getBoundingClientRect().width + gap;
  }

  function positionNavButtons(els) {
    if (!els.track || !els.prevBtn || !els.nextBtn) return;
    var media = els.track.querySelector('article .aspect-square');
    if (!media) return;
    var height = media.getBoundingClientRect().height;
    if (height > 0) {
      var topPx = Math.round(height / 2 + 4) + 'px';
      els.prevBtn.style.top = topPx;
      els.nextBtn.style.top = topPx;
    }
  }

  function updatePaginationDots(els) {
    if (!els.dots) return;
    var count = sliderState.items.length;
    var visible = sliderState.renderedVisible || getVisibleCount();
    var hideNav = count <= visible;

    if (hideNav) {
      els.dots.innerHTML = '';
      els.dots.classList.add('hidden');
      return;
    }

    els.dots.classList.remove('hidden');
    var activeDot = ((sliderState.currentIndex % count) + count) % count;

    if (els.dots.children.length !== count) {
      var html = '';
      for (var i = 0; i < count; i += 1) {
        var active = i === activeDot;
        html += '<button type="button" role="tab" data-slide-index="' + i + '" ' +
          'aria-label="Đi tới sản phẩm ' + (i + 1) + '" aria-selected="' + String(active) + '" ' +
          'class="' + (active
            ? 'w-6 h-2 rounded-full bg-light-primary transition-all duration-300'
            : 'w-2 h-2 rounded-full bg-light-outline-variant/70 hover:bg-light-primary/60 transition-all duration-300'
          ) + '"></button>';
      }
      els.dots.innerHTML = html;
      return;
    }

    Array.prototype.forEach.call(els.dots.children, function (btn, idx) {
      var isCurrent = idx === activeDot;
      btn.setAttribute('aria-selected', String(isCurrent));
      btn.className = isCurrent
        ? 'w-6 h-2 rounded-full bg-light-primary transition-all duration-300'
        : 'w-2 h-2 rounded-full bg-light-outline-variant/70 hover:bg-light-primary/60 transition-all duration-300';
    });
  }

  function applySliderTransform(els, animate) {
    if (!els.track) return;
    clearTimeout(sliderState.settleTimer);
    if (!animate) {
      els.track.style.transition = 'none';
    }
    var step = getStepWidth(els.track);
    els.track.style.transform = 'translateX(-' + (sliderState.currentIndex * step) + 'px)';
    if (!animate) {
      els.track.getBoundingClientRect();
      els.track.style.transition = '';
    }
  }

  function settleSliderLoop() {
    var els = getSliderEls();
    clearTimeout(sliderState.settleTimer);
    sliderState.isTransitioning = false;
    var count = sliderState.items.length;
    var visible = getVisibleCount();
    if (count > visible && (sliderState.currentIndex >= count || sliderState.currentIndex < 0)) {
      sliderState.currentIndex = ((sliderState.currentIndex % count) + count) % count;
      applySliderTransform(els, false);
      updatePaginationDots(els);
    }
  }

  function syncNavVisibility(els) {
    var count = sliderState.items.length;
    var visible = sliderState.renderedVisible || getVisibleCount();
    var hideNav = count <= visible;

    if (els.prevBtn) {
      els.prevBtn.classList.toggle('hidden', hideNav);
      els.prevBtn.disabled = hideNav;
    }
    if (els.nextBtn) {
      els.nextBtn.classList.toggle('hidden', hideNav);
      els.nextBtn.disabled = hideNav;
    }
    updatePaginationDots(els);
  }

  function goToSlide(targetIndex) {
    var els = getSliderEls();
    var count = sliderState.items.length;
    var visible = getVisibleCount();
    if (!els.track || count <= visible) return;

    if (sliderState.isTransitioning) settleSliderLoop();
    var normalized = ((Number(targetIndex) % count) + count) % count;
    if (normalized === sliderState.currentIndex) return;

    sliderState.currentIndex = normalized;
    sliderState.isTransitioning = true;
    applySliderTransform(els, true);
    updatePaginationDots(els);
    sliderState.settleTimer = setTimeout(settleSliderLoop, 360);
  }

  function slideBy(delta) {
    var els = getSliderEls();
    var count = sliderState.items.length;
    var visible = getVisibleCount();
    if (!els.track || count <= visible) return;

    if (sliderState.isTransitioning) settleSliderLoop();

    if (delta < 0 && sliderState.currentIndex === 0) {
      sliderState.currentIndex = count;
      applySliderTransform(els, false);
    }

    sliderState.currentIndex += delta;
    sliderState.isTransitioning = true;
    applySliderTransform(els, true);
    updatePaginationDots(els);
    sliderState.settleTimer = setTimeout(settleSliderLoop, 360);
  }

  function renderSliderTrack(resetIndex) {
    var els = getSliderEls();
    if (!els.track) return;

    var items = sliderState.items;
    var visible = getVisibleCount();
    sliderState.renderedVisible = visible;
    clearTimeout(sliderState.settleTimer);
    sliderState.isTransitioning = false;

    if (resetIndex || items.length <= visible) {
      sliderState.currentIndex = 0;
    } else {
      sliderState.currentIndex = ((sliderState.currentIndex % items.length) + items.length) % items.length;
    }

    var shouldLoop = items.length > visible;
    var renderPairs = items.map(function (item) { return [item, false]; });
    if (shouldLoop) {
      items.slice(0, visible).forEach(function (item) {
        renderPairs.push([item, true]);
      });
    }

    els.track.innerHTML = renderPairs.map(function (pair) {
      return createProductCardMarkup(pair[0], pair[1]);
    }).join('');

    applySliderTransform(els, false);
    syncNavVisibility(els);
    positionNavButtons(els);
  }

  function bindSliderEvents() {
    if (sliderState.eventsBound) return;
    var els = getSliderEls();
    if (!els.viewport || !els.track) return;
    sliderState.eventsBound = true;

    if (els.prevBtn) {
      els.prevBtn.addEventListener('click', function () {
        slideBy(-1);
      });
    }
    if (els.nextBtn) {
      els.nextBtn.addEventListener('click', function () {
        slideBy(1);
      });
    }
    if (els.dots) {
      els.dots.addEventListener('click', function (e) {
        var dotBtn = e.target.closest('button[data-slide-index]');
        if (!dotBtn) return;
        goToSlide(Number(dotBtn.getAttribute('data-slide-index')));
      });
    }

    els.track.addEventListener('transitionend', function (e) {
      if (e.target === els.track && e.propertyName === 'transform') {
        settleSliderLoop();
      }
    });

    els.viewport.addEventListener('touchstart', function (e) {
      if (!e.changedTouches || !e.changedTouches.length) return;
      sliderState.touchStartX = e.changedTouches[0].screenX;
      sliderState.touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    els.viewport.addEventListener('touchend', function (e) {
      if (!e.changedTouches || !e.changedTouches.length) return;
      var diffX = sliderState.touchStartX - e.changedTouches[0].screenX;
      var diffY = sliderState.touchStartY - e.changedTouches[0].screenY;
      if (Math.abs(diffX) > 36 && Math.abs(diffX) > Math.abs(diffY)) {
        slideBy(diffX > 0 ? 1 : -1);
      }
    }, { passive: true });

    window.addEventListener('resize', function () {
      var currentEls = getSliderEls();
      if (!currentEls.track || sliderState.items.length === 0) return;
      var nextVisible = getVisibleCount();
      if (nextVisible !== sliderState.renderedVisible) {
        renderSliderTrack(false);
      } else {
        applySliderTransform(currentEls, false);
        positionNavButtons(currentEls);
      }
    });
  }

  function renderSectionSnapshot(snapshot) {
    var els = getSliderEls();
    if (!els.section || !els.track) return;

    bindSliderEvents();

    var adminHp = readAdminHomepageConfig();
    var enabled = componentState.enabled !== false && adminHp.enabled !== false;

    if (!enabled || !snapshot || !Array.isArray(snapshot.products) || snapshot.products.length === 0) {
      els.section.classList.add('hidden');
      els.section.setAttribute('aria-hidden', 'true');
      sliderState.items = [];
      els.track.innerHTML = '';
      if (els.dots) els.dots.innerHTML = '';
      componentState.lastSnapshot = snapshot;
      return;
    }

    els.section.classList.remove('hidden');
    els.section.removeAttribute('aria-hidden');
    els.section.setAttribute('data-personalized-state', snapshot.state);
    els.section.setAttribute('data-personalized-source', snapshot.source || 'unknown');

    if (els.title) els.title.textContent = snapshot.title;
    if (els.description) els.description.textContent = snapshot.description;

    sliderState.items = snapshot.products.slice(0, MAX_SLIDER_PRODUCTS);
    renderSliderTrack(true);
    componentState.lastSnapshot = snapshot;

    els.section.dispatchEvent(new CustomEvent('huna:personalized-rendered', {
      bubbles: true,
      detail: {
        state: snapshot.state,
        isPersonalized: snapshot.isPersonalized,
        count: sliderState.items.length,
        source: snapshot.source
      }
    }));
  }

  function recordSignal(field, value, maxLen) {
    if (!value) return readBehaviorProfile();
    var profile = readBehaviorProfile();
    var list = Array.isArray(profile[field]) ? profile[field] : [];
    var normVal = normalizeText(typeof value === 'object' ? (value.id || value.name) : value);
    var filtered = list.filter(function (entry) {
      var entryKey = normalizeText(typeof entry === 'object' ? (entry.id || entry.name) : entry);
      return entryKey !== normVal;
    });
    filtered.unshift(value);
    profile[field] = filtered.slice(0, maxLen || 12);
    profile.apiUnavailable = false;
    return writeBehaviorProfile(profile);
  }

  function refresh(options) {
    var adminHp = readAdminHomepageConfig();
    var resolvedLimit = options && options.limit != null
      ? options.limit
      : (componentState.limit !== DEFAULT_LIMIT ? componentState.limit : (adminHp.limit || componentState.limit));

    var mergedOpts = Object.assign({
      limit: clampLimit(resolvedLimit),
      padWithFeatured: componentState.padWithFeatured !== false,
      personalized: componentState.personalized !== null
        ? componentState.personalized
        : (typeof adminHp.personalized === 'boolean' ? adminHp.personalized : null),
      title: componentState.title || adminHp.title || null,
      description: componentState.description || adminHp.description || null,
      products: componentState.products || adminHp.products || null,
      profile: componentState.ephemeralProfile || null
    }, options || {});

    var syncSnapshot = resolveSync(mergedOpts);
    renderSectionSnapshot(syncSnapshot);

    if (typeof remoteProvider === 'function') {
      resolveWithProvider(mergedOpts).then(function (asyncSnapshot) {
        if (asyncSnapshot) renderSectionSnapshot(asyncSnapshot);
      });
    }
    return syncSnapshot;
  }

  var MOCK_SCENARIOS = {
    featured: function () {
      return normalizeBehaviorProfile(DEFAULT_BEHAVIOR);
    },
    personalized: function () {
      return normalizeBehaviorProfile({
        viewedProducts: ['huna-847bf09b0e43', 'huna-d25dfc08c1d3'],
        searchHistory: ['lụa', 'ngọc trai'],
        wishlist: ['huna-70b0ef3fc189'],
        tryonHistory: ['huna-0217f8ef5707'],
        cartHistory: [],
        orderHistory: [],
        mockLabel: 'personalized-demo'
      });
    },
    'jewelry-lover': function () {
      return normalizeBehaviorProfile({
        viewedProducts: [],
        searchHistory: ['khuyên tai ngọc trai', 'nhẫn vàng 18k'],
        wishlist: [],
        tryonHistory: [],
        cartHistory: [],
        orderHistory: [],
        mockLabel: 'jewelry-lover'
      });
    },
    'apparel-lover': function () {
      return normalizeBehaviorProfile({
        viewedProducts: [],
        searchHistory: ['áo sơ mi linen', 'quần tây wool'],
        wishlist: [],
        tryonHistory: [],
        cartHistory: [],
        orderHistory: [],
        mockLabel: 'apparel-lover'
      });
    },
    'partial-pad': function () {
      return normalizeBehaviorProfile({
        viewedProducts: ['huna-821c0aa666b3'],
        searchHistory: ['quần tây'],
        wishlist: [],
        tryonHistory: [],
        cartHistory: [],
        orderHistory: [],
        mockLabel: 'partial-pad'
      });
    },
    'api-unavailable': function () {
      return normalizeBehaviorProfile({
        viewedProducts: ['huna-847bf09b0e43'],
        searchHistory: ['lụa'],
        apiUnavailable: true,
        mockLabel: 'api-unavailable'
      });
    }
  };

  window.HunaPersonalization = {
    STORAGE_KEY: BEHAVIOR_STORAGE_KEY,
    getBehaviorProfile: readBehaviorProfile,
    setBehaviorProfile: function (nextProfile) {
      var saved = writeBehaviorProfile(nextProfile);
      refresh();
      return saved;
    },
    clearBehavior: function () {
      try { localStorage.removeItem(BEHAVIOR_STORAGE_KEY); } catch (_) {}
      componentState.ephemeralProfile = null;
      componentState.personalized = null;
      componentState.title = null;
      componentState.description = null;
      componentState.products = null;
      componentState.padWithFeatured = true;
      componentState.limit = DEFAULT_LIMIT;
      return refresh();
    },
    recordView: function (productOrId) {
      var next = recordSignal('viewedProducts', productOrId);
      refresh();
      return next;
    },
    recordSearch: function (query) {
      var next = recordSignal('searchHistory', String(query || '').trim());
      refresh();
      return next;
    },
    recordWishlist: function (productOrId) {
      var next = recordSignal('wishlist', productOrId);
      refresh();
      return next;
    },
    recordTryOn: function (productOrId) {
      var next = recordSignal('tryonHistory', productOrId);
      refresh();
      return next;
    },
    recordCart: function (productOrId) {
      var next = recordSignal('cartHistory', productOrId);
      refresh();
      return next;
    },
    recordOrder: function (productOrId) {
      var next = recordSignal('orderHistory', productOrId);
      refresh();
      return next;
    },
    setMockScenario: function (nameOrProfile) {
      componentState.ephemeralProfile = null;
      var profile = typeof nameOrProfile === 'string' && MOCK_SCENARIOS[nameOrProfile]
        ? MOCK_SCENARIOS[nameOrProfile]()
        : normalizeBehaviorProfile(nameOrProfile);
      writeBehaviorProfile(profile);
      return refresh();
    },
    registerProvider: function (fn) {
      remoteProvider = typeof fn === 'function' ? fn : null;
      return refresh();
    },
    resolve: resolveWithProvider,
    resolveSync: resolveSync
  };

  window.PersonalizedProductSection = {
    init: function (options) {
      if (options && typeof options === 'object') {
        Object.assign(componentState, options);
      }
      return refresh();
    },
    configure: function (nextConfig) {
      if (nextConfig && typeof nextConfig === 'object') {
        Object.assign(componentState, nextConfig);
      }
      return refresh();
    },
    setState: function (partialState) {
      if (partialState && typeof partialState === 'object') {
        Object.assign(componentState, partialState);
      }
      return refresh();
    },
    next: function () { slideBy(1); },
    prev: function () { slideBy(-1); },
    goTo: function (index) { goToSlide(index); },
    refresh: refresh,
    getState: function () {
      return {
        enabled: componentState.enabled,
        personalized: componentState.personalized,
        title: componentState.title,
        description: componentState.description,
        limit: clampLimit(componentState.limit),
        slider: {
          currentIndex: sliderState.currentIndex,
          totalItems: sliderState.items.length,
          visibleCount: sliderState.renderedVisible || getVisibleCount()
        },
        snapshot: componentState.lastSnapshot
      };
    }
  };

  function applyUrlPreviewParam() {
    try {
      var params = new URLSearchParams(window.location.search);
      var demo = params.get('personalizedDemo');
      if (demo && MOCK_SCENARIOS[demo]) {
        componentState.ephemeralProfile = MOCK_SCENARIOS[demo]();
      }
    } catch (_) {}
  }

  function boot() {
    applyUrlPreviewParam();
    refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.addEventListener('storage', function (e) {
    if (e.key === BEHAVIOR_STORAGE_KEY || e.key === ADMIN_STORAGE_KEY) {
      refresh();
    }
  });
})();
