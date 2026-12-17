from pathlib import Path
for p in Path('.').glob('03.01_*/code.html'):
 s=p.read_text()
 # Cầu nối gọn nhẹ giúp chia sẻ controller cục bộ hiện có, không tạo bản xử lý trùng lặp.
 s=s.replace("function renderSelectedItems() {", """function renderSelectedItems() {
        const shared = HunaProto.getState();
        shared.tryonSelection = { tryonType: state.tryonType, selectedClothing: state.selectedClothing, selectedJewelry: state.selectedJewelry };
        HunaProto.saveState(shared);""")
 s=s.replace("const qType = params.get('type');", "const qType = params.get('type') || (params.get('tab') === 'apparel' ? 'clothing' : params.get('tab'));")
 s=s.replace("if (qType === 'jewelry' || qType === 'clothing')", "if (qType === 'jewelry' || qType === 'clothing' || qType === 'combo')")
 # Khôi phục trạng thái trước khi giao diện khởi tạo; không bao giờ lưu byte ảnh người dùng.
 s=s.replace("const params = new URLSearchParams(window.location.search);", """const previousSelection = HunaProto.getState().tryonSelection;
      if (previousSelection) { state.selectedClothing = previousSelection.selectedClothing || []; state.selectedJewelry = previousSelection.selectedJewelry || []; }
      window.HunaStudio = { getActiveItems, state, renderSelectedItems, renderWorkspace };
      const params = new URLSearchParams(window.location.search);
      const requested = params.get('product');
      const product = HunaProto.catalog.find(p => p.id === requested);
      if (product) {
        const item = { id: product.id, name: product.name, price: product.priceNum, slot: product.group === 'jewelry' ? 'earrings' : 'top', slotLabel: product.group === 'jewelry' ? 'Trang sức' : 'Trang phục', color: product.variant, size: '', thumb: product.image, resultImg: product.image, kind: product.group === 'jewelry' ? 'jewelry' : 'clothing' };
        if (item.kind === 'jewelry') state.selectedJewelry = [item]; else state.selectedClothing = [item];
      }""")
 s=s.replace("el('hidden-file-input').addEventListener('change', () => applyPhoto((state.sampleIdx + 1) % SAMPLES.length));", """el('hidden-file-input').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!/^image\\/(jpeg|png|webp)$/.test(file.type) || file.size > 10*1024*1024) { state.workspaceState='error'; renderWorkspace(); showToast('Chọn ảnh JPG, PNG, WebP dưới 10MB.'); return; }
        const reader = new FileReader();
        reader.onload = () => { SAMPLES.push({ src: reader.result, name: file.name }); applyPhoto(SAMPLES.length-1); };
        reader.onerror = () => { state.workspaceState='error'; renderWorkspace(); };
        reader.readAsDataURL(file);
      });""")
 # Thay thế toast thêm giỏ hàng tĩnh bằng cập nhật trạng thái giỏ hàng mẫu thực tế.
 s=s.replace("btn.addEventListener('click', () => showToast(`Đã thêm \"${btn.getAttribute('data-cart-name')}\" vào giỏ hàng!`));", "btn.addEventListener('click', () => addStudioItems(getActiveItems().filter(p => p.name === btn.getAttribute('data-cart-name'))));")
 s=s.replace("el('btn-add-all-cart').addEventListener('click', () => showToast(`Đã thêm ${getActiveItems().length} sản phẩm vào giỏ hàng!`));", "el('btn-add-all-cart').addEventListener('click', () => addStudioItems(getActiveItems()));")
 s=s.replace("// Result Controls", """function addStudioItems(items) {
        items.forEach(item => {
          const product = { id: item.id, name: item.name, priceNum: item.price, price: formatVND(item.price), image: item.thumb, variant: item.color+' / '+item.size, qty: 1, selected: true };
          const shared = HunaProto.getState(); shared.products ||= {}; shared.products[product.id] = product;
          HunaProto.registerProduct(product); HunaProto.addToCart(product);
        });
      }
      // Result Controls""")
 s=s.replace("el('btn-download-result').addEventListener('click', () => showToast('Đã lưu ảnh kết quả thử ảo về thiết bị!'));", """el('btn-download-result').addEventListener('click', async () => {
        const src=el('zoom-modal-img').src;
        try { const blob=await (await fetch(src)).blob(); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='huna-mock-result.png'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000); } catch(e) { showToast('Không tải được ảnh mẫu. Vui lòng thử lại.'); }
      });""")
 p.write_text(s)
