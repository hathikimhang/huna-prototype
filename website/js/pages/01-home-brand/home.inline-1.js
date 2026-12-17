(function () {
  const PRODUCTS = [
    {
      id: 'p1',
      group: 'apparel',
      category: 'VÁY LỤA • TRANG PHỤC',
      name: 'Đầm Lụa Midi Cổ Đổ',
      desc: 'Chất liệu lụa tơ tằm mềm mại với phom dáng ôm nhẹ tôn đường nét thanh lịch và bay bổng.',
      price: '2.950.000₫',
      oldPrice: '',
      badge: 'MỚI',
      image: '/assets/images/products/clothing/linen-clothing-pexels-7789137.webp',
      detailHref: '../../pages/02-product-catalog/product-detail-clothing.html',
      tryonHref: '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=apparel'
    },
    {
      id: 'p2',
      group: 'jewelry',
      category: 'VÒNG TAY • TRANG SỨC',
      name: 'Vòng Tay Kim Cương Mảnh',
      desc: 'Lấy cảm hứng từ đường nét tối giản, thiết kế tôn lên vẻ thanh thoát cho cổ tay phái đẹp.',
      price: '4.250.000₫',
      oldPrice: '',
      badge: 'NỔI BẬT',
      image: '/assets/images/products/jewelry/gold-bracelet-pexels-34399115.webp',
      detailHref: '../../pages/02-product-catalog/product-detail-clothing.html',
      tryonHref: '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=jewelry'
    },
    {
      id: 'p3',
      group: 'apparel',
      category: 'ÁO KHOÁC • TRANG PHỤC',
      name: 'Áo Blazer Linen Cát',
      desc: 'Đường cắt may tinh chuẩn trên nền vải linen pha cao cấp, dễ dàng phối cùng trang sức tối giản.',
      price: '3.250.000₫',
      oldPrice: '',
      badge: 'MỚI',
      image: '/assets/images/products/clothing/woman-blazer-pexels-4816596.webp',
      detailHref: '../../pages/02-product-catalog/product-detail-clothing.html',
      tryonHref: '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=apparel'
    },
    {
      id: 'p4',
      group: 'jewelry',
      category: 'KHUYÊN TAI • TRANG SỨC',
      name: 'Khuyên Tai Lá Vàng Hồng',
      desc: 'Đường nét cành lá mềm mại bằng vàng hồng đính đá quý ôm sát vành tai đầy cuốn hút.',
      price: '3.350.000₫',
      oldPrice: '3.750.000₫',
      badge: '-10%',
      image: '/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp',
      detailHref: '../../pages/02-product-catalog/product-detail-clothing.html',
      tryonHref: '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=jewelry'
    },
    {
      id: 'p5',
      group: 'apparel',
      category: 'ÁO LEN • TRANG PHỤC',
      name: 'Áo Dệt Kim Cashmere Kem',
      desc: 'Sợi cashmere dệt mịn nhẹ thoáng với hàng khuy ngọc trai tinh tế, thử phối đồ nhanh qua AI.',
      price: '2.450.000₫',
      oldPrice: '',
      badge: 'MỚI',
      image: '/assets/images/products/clothing/linen-clothing-pexels-22441297.webp',
      detailHref: '../../pages/02-product-catalog/product-detail-clothing.html',
      tryonHref: '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=apparel'
    },
    {
      id: 'p6',
      group: 'jewelry',
      category: 'NHẪN • TRANG SỨC',
      name: 'Nhẫn Bản Phẳng Vàng 18K',
      desc: 'Rèn thủ công từ vàng 18K nguyên khối với bề mặt cắt phẳng hiện đại, phù hợp đeo hằng ngày.',
      price: '3.100.000₫',
      oldPrice: '3.480.000₫',
      badge: '-11%',
      image: '/assets/images/products/jewelry/diamond-ring-pexels-30541171.webp',
      detailHref: '../../pages/02-product-catalog/product-detail-clothing.html',
      tryonHref: '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=jewelry'
    },
    {
      id: 'p7',
      group: 'apparel',
      category: 'ÁO KHOÁC • TRANG PHỤC',
      name: 'Áo Khoác Trench Lụa Kem',
      desc: 'Thiết kế dáng dài thanh lịch với chất liệu lụa pha cao cấp, tôn vinh nét sang trọng tối giản.',
      price: '3.600.000₫',
      oldPrice: '4.800.000₫',
      badge: '-25%',
      image: '/assets/images/products/clothing/woman-blazer-pexels-7970146.webp',
      detailHref: '../../pages/02-product-catalog/product-detail-clothing.html',
      tryonHref: '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=apparel'
    },
    {
      id: 'p8',
      group: 'jewelry',
      category: 'DÂY CHUYỀN • TRANG SỨC',
      name: 'Dây Chuyền Hai Tầng Vàng',
      desc: 'Thiết kế hai tầng mảnh mai kết hợp mặt dây tinh xảo, dễ dàng phối cùng cổ áo chữ V.',
      price: '3.850.000₫',
      oldPrice: '',
      badge: 'MỚI',
      image: '/assets/images/products/jewelry/gold-necklace-pexels-4735885.webp',
      detailHref: '../../pages/02-product-catalog/product-detail-clothing.html',
      tryonHref: '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=jewelry'
    },
    {
      id: 'p9',
      group: 'apparel',
      category: 'ÁO SƠ MI • TRANG PHỤC',
      name: 'Áo Sơ Mi Lụa Champagne',
      desc: 'Bề mặt lụa óng nhẹ tự nhiên, cổ áo may đo tinh tế phù hợp cho cả công sở và dạo phố.',
      price: '2.650.000₫',
      oldPrice: '',
      badge: 'MỚI',
      image: '/assets/images/products/clothing/linen-clothing-pexels-22441297.webp',
      detailHref: '../../pages/02-product-catalog/product-detail-clothing.html',
      tryonHref: '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=apparel'
    },
    {
      id: 'p10',
      group: 'jewelry',
      category: 'KHUYÊN TAI • TRANG SỨC',
      name: 'Khuyên Tai Ngọc Trai Vàng 18K',
      desc: 'Ngọc trai nước ngọt tuyển chọn kết hợp móc vàng 18K thanh mảnh mang lại vẻ đẹp vượt thời gian.',
      price: '2.890.000₫',
      oldPrice: '',
      badge: 'NỔI BẬT',
      image: '/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp',
      detailHref: '../../pages/02-product-catalog/product-detail-clothing.html',
      tryonHref: '../../pages/03-virtual-tryon/try-on-clothing-mvp.html?tab=jewelry'
    }
  ];

  const tabs = document.querySelectorAll('[data-component-type="product-tabs"]');
  const track = document.getElementById('product-slider-track');
  const viewport = document.getElementById('product-slider-viewport');
  const prevBtn = document.getElementById('slider-prev-btn');
  const nextBtn = document.getElementById('slider-next-btn');
  const ctaApparel = document.getElementById('cta-all-apparel');
  const ctaJewelry = document.getElementById('cta-all-jewelry');
  const toastEl = document.getElementById('showcase-toast');
  const toastText = document.getElementById('showcase-toast-text');

  let activeTab = 'all';
  let currentIndex = 0;
  let renderedVisible = getVisibleCount();
  let isTransitioning = false;
  let settleTimer = null;
  let wishlistSet = new Set();
  let cartCount = 0;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl || !toastText) return;
    toastText.textContent = msg;
    toastEl.classList.remove('hidden');
    toastEl.classList.add('flex');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
      toastEl.classList.remove('flex');
    }, 2200);
  }

  function updateHeaderBadge(iconName, count) {
    const btns = document.querySelectorAll('#header-actions button');
    btns.forEach((btn) => {
      const icon = btn.querySelector('.material-symbols-outlined');
      if (icon && icon.textContent.trim() === iconName) {
        const badgeText = btn.querySelector('[data-design-text-token="label-sm"]');
        if (badgeText) badgeText.textContent = String(count);
      }
    });
  }

  function getFilteredProducts() {
    if (activeTab === 'all') return PRODUCTS.slice(0, 8);
    return PRODUCTS.filter((p) => p.group === activeTab);
  }

  function getVisibleCount() {
    const w = window.innerWidth;
    if (w >= 1024) return 4;
    if (w >= 640) return 2;
    return 1;
  }

  function renderCardMarkup(item, isClone) {
    const isWished = wishlistSet.has(item.id);
    return `
      <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated"${isClone ? ' data-slider-clone="true"' : ''} class="group/card w-full sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-72px)/4)] shrink-0 flex flex-col gap-unit-md bg-light-background">
        <div class="relative grid aspect-square w-full bg-light-surface-container-low overflow-hidden">
          <a href="${item.detailHref}" class="col-start-1 row-start-1 w-full h-full block cursor-pointer">
            <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover transition-transform duration-card-hover ease-card-hover group-hover/card:scale-105">
          </a>
          <button type="button" data-wish-id="${item.id}" aria-label="Thêm vào yêu thích" class="wishlist-toggle-btn col-start-1 row-start-1 self-start justify-self-start m-unit-sm w-8 h-8 rounded-full bg-light-background/90 ${isWished ? 'text-light-primary opacity-100' : 'text-light-on-surface opacity-0 group-hover/card:opacity-100 group-focus-within/card:opacity-100'} inline-flex items-center justify-center transition-opacity duration-300 hover:text-light-primary">
            <span class="material-symbols-outlined text-title-sm" style="font-variation-settings: 'FILL' ${isWished ? 1 : 0}, 'wght' 300;" aria-hidden="true">favorite</span>
          </button>
          <div class="col-start-1 row-start-1 self-start justify-self-end p-unit-sm flex items-center gap-unit-xs pointer-events-none">
            <span class="bg-light-primary text-light-on-primary px-unit-sm py-unit-xs font-body text-label-sm uppercase tracking-wider" data-design-text-token="label-sm">${item.badge}</span>
          </div>
          <div class="col-start-1 row-start-1 self-end p-unit-sm flex items-center gap-unit-xs opacity-0 group-hover/card:opacity-100 group-focus-within/card:opacity-100 transition-opacity duration-300">
            <a href="${item.tryonHref.includes('tab=') ? item.tryonHref : item.tryonHref + '?tab=apparel'}" class="flex-1 inline-flex items-center justify-center gap-1 bg-light-background/95 text-light-on-surface px-unit-sm py-unit-xs rounded-xs font-body text-label-sm font-semibold hover:bg-light-primary hover:text-light-on-primary transition-colors">
              <span>Thử ảo ngay</span>
            </a>
            <button type="button" data-cart-name="${item.name}" class="add-to-cart-btn flex-1 inline-flex items-center justify-center gap-1 bg-light-on-surface text-light-background px-unit-sm py-unit-xs rounded-xs font-body text-label-sm font-semibold hover:bg-light-primary hover:text-light-on-primary transition-colors">
              <span>Thêm giỏ hàng</span>
            </button>
          </div>
        </div>
        <div class="flex flex-col gap-unit-xs w-full">
          <span class="font-body text-label-sm uppercase tracking-widest text-light-on-surface-variant" data-design-text-token="label-sm">${item.category}</span>
          <h3 class="w-full font-headline text-title-md text-light-on-surface" data-design-text-token="title-md">
            <a href="${item.detailHref}" class="block w-full no-underline cursor-pointer hover:text-light-primary transition-colors">${item.name}</a>
          </h3>
          <p class="w-full font-body text-body-sm text-light-on-surface-variant line-clamp-3 text-pretty" data-design-text-token="body-sm">${item.desc}</p>
          <div class="flex items-baseline gap-unit-sm pt-unit-xs">
            <span class="font-body text-title-sm text-light-on-surface tabular-nums" data-design-text-token="title-sm">${item.price}</span>
            ${item.oldPrice ? `<span class="font-body text-body-sm text-light-on-surface-variant line-through tabular-nums" data-design-text-token="body-sm">${item.oldPrice}</span>` : ''}
          </div>
        </div>
      </article>
    `;
  }

  function renderCards() {
    const items = getFilteredProducts();
    renderedVisible = getVisibleCount();
    const shouldLoop = items.length > renderedVisible;
    const renderList = shouldLoop ? [...items.map((item) => [item, false]), ...items.slice(0, renderedVisible).map((item) => [item, true])] : items.map((item) => [item, false]);
    track.innerHTML = renderList.map(([item, isClone]) => renderCardMarkup(item, isClone)).join('');
    updateSliderPosition();
  }

  function getStepWidth() {
    const firstCard = track.querySelector('article');
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 24;
    return firstCard ? firstCard.getBoundingClientRect().width + gap : 0;
  }

  function applyTransform(animate) {
    clearTimeout(settleTimer);
    if (!animate) track.style.transition = 'none';
    const step = getStepWidth();
    track.style.transform = `translateX(-${currentIndex * step}px)`;
    if (!animate) {
      track.getBoundingClientRect();
      track.style.transition = '';
    }
  }

  function settleLoop() {
    clearTimeout(settleTimer);
    isTransitioning = false;
    const items = getFilteredProducts();
    if (items.length > getVisibleCount() && currentIndex >= items.length) {
      currentIndex = currentIndex % items.length;
      applyTransform(false);
    }
  }

  function updateSliderPosition() {
    const items = getFilteredProducts();
    const visible = getVisibleCount();
    if (visible !== renderedVisible) {
      currentIndex = currentIndex % Math.max(1, items.length);
      renderCards();
      return;
    }
    const hideNav = items.length <= visible;
    if (hideNav) currentIndex = 0;
    else if (currentIndex > items.length) currentIndex = currentIndex % items.length;
    else if (currentIndex < 0) currentIndex = 0;

    applyTransform(false);
    prevBtn.classList.toggle('hidden', hideNav);
    nextBtn.classList.toggle('hidden', hideNav);
    prevBtn.disabled = hideNav;
    nextBtn.disabled = hideNav;
  }

  function updateCTAs() {
    if (!ctaApparel || !ctaJewelry) return;
    if (activeTab === 'all') {
      ctaApparel.classList.remove('hidden');
      ctaApparel.classList.add('inline-flex');
      ctaJewelry.classList.remove('hidden');
      ctaJewelry.classList.add('inline-flex');
    } else if (activeTab === 'apparel') {
      ctaApparel.classList.remove('hidden');
      ctaApparel.classList.add('inline-flex');
      ctaJewelry.classList.add('hidden');
      ctaJewelry.classList.remove('inline-flex');
    } else {
      ctaApparel.classList.add('hidden');
      ctaApparel.classList.remove('inline-flex');
      ctaJewelry.classList.remove('hidden');
      ctaJewelry.classList.add('inline-flex');
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const nextTab = tab.getAttribute('data-tab');
      if (nextTab === activeTab) return;
      activeTab = nextTab;
      currentIndex = 0;

      tabs.forEach((btn) => {
        const selected = btn === tab;
        btn.setAttribute('aria-selected', String(selected));
        btn.setAttribute('data-component-id', selected ? 'product-tab-active' : 'product-tab-inactive');
        btn.classList.toggle('text-light-primary-container', selected);
        btn.classList.toggle('border-light-primary', selected);
        btn.classList.toggle('text-light-on-surface-variant', !selected);
        btn.classList.toggle('border-transparent', !selected);
      });

      track.classList.add('opacity-0');
      setTimeout(() => {
        renderCards();
        updateCTAs();
        track.classList.remove('opacity-0');
      }, 150);
    });
  });

  track.addEventListener('transitionend', (e) => {
    if (e.target === track && e.propertyName === 'transform') settleLoop();
  });

  function slideBy(delta) {
    const items = getFilteredProducts();
    const visible = getVisibleCount();
    if (items.length <= visible) return;
    if (isTransitioning) settleLoop();
    if (delta < 0 && currentIndex === 0) {
      currentIndex = items.length;
      applyTransform(false);
    }
    currentIndex += delta;
    isTransitioning = true;
    applyTransform(true);
    settleTimer = setTimeout(settleLoop, 360);
  }

  prevBtn.addEventListener('click', () => slideBy(-1));
  nextBtn.addEventListener('click', () => slideBy(1));

  let touchStartX = 0;
  viewport.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  viewport.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextBtn.click();
      else prevBtn.click();
    }
  }, { passive: true });

  track.addEventListener('click', (e) => {
    const wishBtn = e.target.closest('.wishlist-toggle-btn');
    if (wishBtn) {
      const id = wishBtn.getAttribute('data-wish-id');
      if (wishlistSet.has(id)) {
        wishlistSet.delete(id);
        showToast('Đã bỏ khỏi danh sách yêu thích');
      } else {
        wishlistSet.add(id);
        showToast('Đã thêm vào danh sách yêu thích');
      }
      updateHeaderBadge('favorite', wishlistSet.size);
      renderCards();
      return;
    }

    const cartBtn = e.target.closest('.add-to-cart-btn');
    if (cartBtn) {
      const name = cartBtn.getAttribute('data-cart-name') || 'sản phẩm';
      cartCount += 1;
      updateHeaderBadge('shopping_cart', cartCount);
      showToast(`Đã thêm "${name}" vào giỏ hàng`);
    }
  });

  window.addEventListener('resize', updateSliderPosition);
  renderCards();
  updateCTAs();
})();
