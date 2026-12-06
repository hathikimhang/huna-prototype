(function () {
  // Gallery thumbnail switching
  const mainImg = document.getElementById('gallery-main-image');
  const thumbs = document.querySelectorAll('.gallery-thumb');
  const zoomModal = document.getElementById('zoom-modal');
  const zoomModalImg = document.getElementById('zoom-modal-image');
  const zoomBtn = document.getElementById('gallery-zoom-btn');
  const zoomCloseBtn = document.getElementById('zoom-close-btn');
  const zoomScaleBtn = document.getElementById('zoom-toggle-scale-btn');

  thumbs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-gallery-src');
      const alt = btn.getAttribute('data-gallery-alt');
      if (mainImg && src) {
        mainImg.src = src;
        mainImg.alt = alt || '';
      }
      if (zoomModalImg && src) {
        zoomModalImg.src = src;
      }
      thumbs.forEach((t) => {
        t.classList.remove('border-2', 'border-light-primary');
        t.classList.add('border', 'border-light-outline-variant');
        t.setAttribute('aria-pressed', 'false');
      });
      btn.classList.remove('border', 'border-light-outline-variant');
      btn.classList.add('border-2', 'border-light-primary');
      btn.setAttribute('aria-pressed', 'true');
    });
  });

  function openZoom() {
    if (!zoomModal) return;
    zoomModal.classList.remove('hidden');
    zoomModal.classList.add('flex');
  }
  function closeZoom() {
    if (!zoomModal) return;
    zoomModal.classList.add('hidden');
    zoomModal.classList.remove('flex');
    if (zoomModalImg) zoomModalImg.classList.remove('pdp-zoom-active');
  }
  if (zoomBtn) zoomBtn.addEventListener('click', openZoom);
  if (mainImg) mainImg.addEventListener('click', openZoom);
  if (zoomCloseBtn) zoomCloseBtn.addEventListener('click', closeZoom);
  if (zoomScaleBtn && zoomModalImg) {
    zoomScaleBtn.addEventListener('click', () => {
      zoomModalImg.classList.toggle('pdp-zoom-active');
    });
    zoomModalImg.addEventListener('click', () => {
      zoomModalImg.classList.toggle('pdp-zoom-active');
    });
  }

  // Color & Size selection
  const colorSwatches = document.querySelectorAll('.color-swatch');
  const selectedColorLabel = document.getElementById('selected-color-label');
  const sizeBtns = document.querySelectorAll('.size-btn');
  const selectedSizeLabel = document.getElementById('selected-size-label');
  const stockStatusText = document.getElementById('stock-status-text');
  const clearVariantBtn = document.getElementById('clear-variant-btn');

  colorSwatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      colorSwatches.forEach((s) => {
        s.classList.remove('ring-2', 'ring-offset-2', 'ring-light-on-surface');
        s.setAttribute('aria-checked', 'false');
      });
      swatch.classList.add('ring-2', 'ring-offset-2', 'ring-light-on-surface');
      swatch.setAttribute('aria-checked', 'true');
      if (selectedColorLabel) {
        selectedColorLabel.textContent = swatch.getAttribute('data-color') || '';
      }
    });
  });

  sizeBtns.forEach((btn) => {
    if (btn.disabled) return;
    btn.addEventListener('click', () => {
      sizeBtns.forEach((b) => {
        if (b.disabled) return;
        b.classList.remove('border-2', 'border-light-on-surface', 'bg-light-surface-container-low', 'font-semibold');
        b.classList.add('border', 'border-light-outline-variant', 'bg-light-background', 'font-medium');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.remove('border', 'border-light-outline-variant', 'bg-light-background', 'font-medium');
      btn.classList.add('border-2', 'border-light-on-surface', 'bg-light-surface-container-low', 'font-semibold');
      btn.setAttribute('aria-checked', 'true');

      const size = btn.getAttribute('data-size') || '';
      const stock = Number(btn.getAttribute('data-stock') || '0');
      if (selectedSizeLabel) selectedSizeLabel.textContent = size;
      if (stockStatusText) {
        stockStatusText.textContent = stock <= 5
          ? `Sắp hết hàng — chỉ còn ${stock} sản phẩm trong kho`
          : `Còn ${stock} sản phẩm trong kho`;
      }
    });
  });

  if (clearVariantBtn) {
    clearVariantBtn.addEventListener('click', () => {
      sizeBtns.forEach((b) => {
        if (b.disabled) return;
        b.classList.remove('border-2', 'border-light-on-surface', 'bg-light-surface-container-low', 'font-semibold');
        b.classList.add('border', 'border-light-outline-variant', 'bg-light-background', 'font-medium');
        b.setAttribute('aria-checked', 'false');
      });
      if (selectedSizeLabel) selectedSizeLabel.textContent = 'Chưa chọn';
    });
  }

  // Quantity stepper & Cart / Wishlist actions
  let qty = 1;
  let cartCount = 0;
  let wishlistActive = false;
  const qtyVal = document.getElementById('qty-value');
  const qtyMinus = document.getElementById('qty-minus-btn');
  const qtyPlus = document.getElementById('qty-plus-btn');
  const addToCartBtn = document.getElementById('add-to-cart-btn');
  const cartBadge = document.getElementById('header-cart-badge');
  const wishlistBtn = document.getElementById('pdp-wishlist-btn');
  const wishlistIcon = document.getElementById('pdp-wishlist-icon');
  const wishlistBadge = document.getElementById('header-wishlist-badge');
  const feedbackRow = document.getElementById('pdp-action-feedback');
  const feedbackText = document.getElementById('pdp-action-feedback-text');

  if (qtyMinus && qtyVal) {
    qtyMinus.addEventListener('click', () => {
      if (qty > 1) {
        qty -= 1;
        qtyVal.textContent = String(qty);
      }
    });
  }
  if (qtyPlus && qtyVal) {
    qtyPlus.addEventListener('click', () => {
      if (qty < 10) {
        qty += 1;
        qtyVal.textContent = String(qty);
      }
    });
  }
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
      cartCount += qty;
      if (cartBadge) cartBadge.querySelector('span').textContent = String(cartCount);
      if (feedbackRow && feedbackText) {
        feedbackText.textContent = `Đã thêm ${qty} Áo Blazer Linen Pháp vào giỏ hàng.`;
        feedbackRow.classList.remove('hidden');
        feedbackRow.classList.add('flex');
      }
    });
  }
  if (wishlistBtn && wishlistIcon) {
    wishlistBtn.addEventListener('click', () => {
      wishlistActive = !wishlistActive;
      wishlistBtn.setAttribute('aria-pressed', String(wishlistActive));
      wishlistIcon.style.fontVariationSettings = wishlistActive ? "'FILL' 1, 'wght' 400" : "'FILL' 0, 'wght' 300";
      wishlistIcon.classList.toggle('text-light-primary-container', wishlistActive);
      if (wishlistBadge) wishlistBadge.querySelector('span').textContent = wishlistActive ? '1' : '0';
    });
  }

  // Tabs
  const tabs = document.querySelectorAll('.pdp-tab');
  const panels = document.querySelectorAll('.pdp-panel');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-tab-target');
      tabs.forEach((t) => {
        t.setAttribute('aria-selected', 'false');
        t.classList.remove('border-light-on-surface', 'font-semibold', 'text-light-on-surface');
        t.classList.add('border-transparent', 'font-medium', 'text-light-on-surface-variant');
      });
      tab.setAttribute('aria-selected', 'true');
      tab.classList.remove('border-transparent', 'font-medium', 'text-light-on-surface-variant');
      tab.classList.add('border-light-on-surface', 'font-semibold', 'text-light-on-surface');

      panels.forEach((p) => {
        if (p.id === targetId) {
          p.classList.remove('hidden');
          p.classList.add('flex');
        } else {
          p.classList.add('hidden');
          p.classList.remove('flex');
        }
      });
    });
  });

  // Size Guide Modal
  const sizeGuideModal = document.getElementById('size-guide-modal');
  const openSizeGuideBtn = document.getElementById('open-size-guide-btn');
  const closeSizeGuideBtn = document.getElementById('size-guide-close-btn');
  if (openSizeGuideBtn && sizeGuideModal) {
    openSizeGuideBtn.addEventListener('click', () => {
      sizeGuideModal.classList.remove('hidden');
      sizeGuideModal.classList.add('flex');
    });
  }
  if (closeSizeGuideBtn && sizeGuideModal) {
    closeSizeGuideBtn.addEventListener('click', () => {
      sizeGuideModal.classList.add('hidden');
      sizeGuideModal.classList.remove('flex');
    });
  }
})();
