(function () {
  const overlay = document.getElementById('mini-cart-overlay');
  const drawer = document.getElementById('mini-cart-drawer');
  const closeBtn = document.getElementById('mini-cart-close-btn');
  const continueBtn = document.getElementById('mini-cart-continue-btn');
  const headerCartBtn = document.getElementById('header-cart-btn');
  const headerBadgeCount = document.getElementById('header-cart-badge-count');
  const miniCartCount = document.getElementById('mini-cart-count');
  const emptyState = document.getElementById('mini-cart-empty-state');
  const itemsList = document.getElementById('mini-cart-items-list');
  const footer = document.getElementById('mini-cart-footer');
  const subtotalEl = document.getElementById('mini-cart-subtotal');
  const viewCartBtn = document.getElementById('mini-cart-view-cart-btn');
  const checkoutBtn = document.getElementById('mini-cart-checkout-btn');
  const checkoutLabel = document.getElementById('mini-cart-checkout-label');

  if (!overlay || !drawer) return;

  let isOpen = true;
  document.body.classList.add('overflow-hidden');

  function formatVND(amount) {
    return amount.toLocaleString('vi-VN') + 'đ';
  }

  function openMiniCart() {
    if (isOpen) return;
    isOpen = true;
    document.body.classList.add('overflow-hidden');
    overlay.classList.remove('hidden');
    drawer.classList.remove('hidden');
    requestAnimationFrame(() => {
      overlay.classList.remove('opacity-0');
      overlay.classList.add('opacity-100');
      drawer.classList.remove('translate-x-full');
      drawer.classList.add('translate-x-0');
    });
    if (headerCartBtn) headerCartBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMiniCart() {
    if (!isOpen) return;
    isOpen = false;
    overlay.classList.remove('opacity-100');
    overlay.classList.add('opacity-0');
    drawer.classList.remove('translate-x-0');
    drawer.classList.add('translate-x-full');
    document.body.classList.remove('overflow-hidden');
    if (headerCartBtn) headerCartBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => {
      if (!isOpen) {
        overlay.classList.add('hidden');
        drawer.classList.add('hidden');
      }
    }, 300);
  }

  function syncCartTotals() {
    const isCurrentlyEmpty = emptyState && !emptyState.classList.contains('hidden');
    const rows = itemsList && !isCurrentlyEmpty ? Array.from(itemsList.querySelectorAll('.mini-cart-item')) : [];
    let totalQty = 0;
    let subtotal = 0;

    rows.forEach((row) => {
      const qtyEl = row.querySelector('.mini-qty-value');
      const qtyLabelEl = row.querySelector('.mini-item-qty-label');
      const decBtn = row.querySelector('.mini-qty-dec');
      const unitPrice = parseInt(row.dataset.unitPrice || '0', 10);
      const qty = parseInt(qtyEl ? qtyEl.textContent : '1', 10) || 1;
      if (qtyLabelEl) qtyLabelEl.textContent = String(qty);
      if (decBtn) decBtn.disabled = qty <= 1;
      totalQty += qty;
      subtotal += unitPrice * qty;
    });

    if (miniCartCount) miniCartCount.textContent = String(totalQty);
    if (headerBadgeCount) headerBadgeCount.textContent = String(totalQty);
    if (headerCartBtn) headerCartBtn.setAttribute('aria-label', `Giỏ hàng (${totalQty} sản phẩm)`);
    if (subtotalEl) subtotalEl.textContent = formatVND(subtotal);

    const emptyNow = totalQty === 0;
    drawer.setAttribute('data-component-variant', emptyNow ? 'empty' : 'filled');
    if (emptyState) {
      emptyState.classList.toggle('hidden', !emptyNow);
      emptyState.classList.toggle('flex', emptyNow);
    }
    if (itemsList) {
      itemsList.classList.toggle('hidden', emptyNow);
      itemsList.classList.toggle('flex', !emptyNow);
    }
    if (footer) {
      footer.classList.toggle('hidden', emptyNow);
      footer.classList.toggle('flex', !emptyNow);
    }
    if (viewCartBtn) {
      viewCartBtn.href = emptyNow
        ? '../../pages/04-shopping-checkout/shopping-cart-empty.html'
        : '../../pages/04-shopping-checkout/shopping-cart.html';
    }
  }

  if (itemsList) {
    itemsList.addEventListener('click', (e) => {
      const row = e.target.closest('.mini-cart-item');
      if (!row) return;
      const qtyEl = row.querySelector('.mini-qty-value');
      let qty = parseInt(qtyEl ? qtyEl.textContent : '1', 10) || 1;

      if (e.target.closest('.mini-qty-inc')) {
        qty += 1;
        if (qtyEl) qtyEl.textContent = String(qty);
        syncCartTotals();
      } else if (e.target.closest('.mini-qty-dec')) {
        if (qty > 1) {
          qty -= 1;
          if (qtyEl) qtyEl.textContent = String(qty);
          syncCartTotals();
        }
      } else if (e.target.closest('.mini-item-remove')) {
        row.remove();
        syncCartTotals();
      }
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', closeMiniCart);
  if (continueBtn) continueBtn.addEventListener('click', closeMiniCart);
  overlay.addEventListener('click', closeMiniCart);
  if (headerCartBtn) headerCartBtn.addEventListener('click', openMiniCart);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeMiniCart();
  });

  if (checkoutBtn && checkoutLabel) {
    checkoutBtn.addEventListener('click', () => {
      checkoutBtn.disabled = true;
      checkoutLabel.textContent = 'Đang chuyển thanh toán...';
      setTimeout(() => {
        checkoutBtn.disabled = false;
        checkoutLabel.textContent = 'Thanh toán';
      }, 1200);
    });
  }

  syncCartTotals();
})();
