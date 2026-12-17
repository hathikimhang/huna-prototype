(function () {
  var list = document.getElementById('wishlist-items-list');
  var filledSection = document.getElementById('wishlist-filled-section');
  var emptyState = document.getElementById('wishlist-empty-state');
  var countPill = document.getElementById('wishlist-count-pill');
  var headerWishlistCount = document.getElementById('header-wishlist-count');
  var headerWishlistBtn = document.getElementById('header-wishlist-btn');
  var headerCartCount = document.getElementById('header-cart-count');
  var toast = document.getElementById('wishlist-toast');
  var toastText = document.getElementById('wishlist-toast-text');
  var cartQty = 0;

  function syncWishlistCount() {
    var rows = list.querySelectorAll('.wishlist-item-row');
    var count = rows.length;
    headerWishlistCount.textContent = String(count);
    headerWishlistBtn.setAttribute('aria-label', 'Danh sách yêu thích (' + count + ' sản phẩm)');
    countPill.textContent = '(' + count + ' sản phẩm)';
    if (count === 0) {
      filledSection.classList.add('hidden');
      emptyState.classList.remove('hidden');
      emptyState.classList.add('flex');
      var heartIcon = headerWishlistBtn.querySelector('.material-symbols-outlined');
      if (heartIcon) heartIcon.style.fontVariationSettings = "'FILL' 0, 'wght' 300";
    }
  }

  list.addEventListener('click', function (e) {
    var removeBtn = e.target.closest('.wishlist-remove');
    var addCartBtn = e.target.closest('.wishlist-add-cart');

    if (removeBtn) {
      var row = removeBtn.closest('.wishlist-item-row');
      if (row) {
        row.remove();
        syncWishlistCount();
      }
    } else if (addCartBtn && !addCartBtn.disabled) {
      var labelSpan = addCartBtn.querySelector('span');
      var productName = addCartBtn.getAttribute('data-product-name') || 'sản phẩm';
      addCartBtn.disabled = true;
      if (labelSpan) labelSpan.textContent = 'Đang thêm...';

      setTimeout(function () {
        cartQty += 1;
        headerCartCount.textContent = String(cartQty);
        addCartBtn.disabled = false;
        if (labelSpan) labelSpan.textContent = 'Thêm vào giỏ hàng';
        toastText.textContent = 'Đã thêm "' + productName + '" vào giỏ hàng.';
        toast.classList.remove('hidden');
        toast.classList.add('inline-flex');
      }, 350);
    }
  });
})();
