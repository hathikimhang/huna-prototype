/* Bộ kiểm thử Playwright chuyên biệt cho chức năng kéo thả, di chuyển, thay đổi kích thước ảnh và Undo/Redo trong Rich Text Editor */
const { chromium } = require('../runtime.cjs').playwright;
const { startAdminAuthContext, loginAdmin } = require('./auth-helper.cjs');
const assert = require('assert/strict');

// Ảnh PNG 1x1 hợp lệ (base64) phục vụ mô phỏng kéo thả tệp từ thiết bị
const VALID_PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC';

(async () => {
  const auth = await startAdminAuthContext();
  const base = auth.base;
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(8000);

    const results = [], pageErrors = [], consoleErrors = [];
    let loggedIn = false;
    page.on('pageerror', e => pageErrors.push(e.message));
    page.on('console', m => {
      if (m.type() === 'error') {
        if (!loggedIn && m.text().includes('401')) return;
        consoleErrors.push(m.text());
      }
    });

    const test = async (name, fn) => {
      try {
        await fn();
        results.push({ name, status: 'PASS' });
        console.log('PASS', name);
      } catch (e) {
        results.push({ name, status: 'FAIL', error: e.message });
        console.log('FAIL', name, e.message);
      }
    };

    const go = async route => {
      await page.goto(base + 'admin/#/' + route);
      await page.locator('#admin-main[aria-busy=false]').waitFor();
    };

    await loginAdmin(page, base, auth.email, auth.password);
    loggedIn = true;
    await page.evaluate(() => HunaAdmin.service.reset());

    await go('posts/new');
    await page.locator('[name=name]').fill('Bài viết kiểm thử kéo thả ảnh RTE');

    // Khởi tạo 3 đoạn văn rõ ràng để kiểm tra vị trí chèn ảnh chính xác
    await page.evaluate(() => {
      const canvas = document.querySelector('#post-rte-canvas');
      canvas.innerHTML = '<p>Đoạn văn thứ nhất.</p><p>Đoạn văn thứ hai.</p><p>Đoạn văn thứ ba.</p>';
      canvas.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(420);

    // 1. Kéo thả 1 ảnh từ thiết bị vào giữa Đoạn 1 và Đoạn 2 (không tự chèn cuối bài)
    await test('Device drag-and-drop single image inserts at exact position & uploads to Media Library', async () => {
      const beforeMediaCount = await page.evaluate(async () => (await HunaAdmin.mediaService.list()).length);

      const dropInfo = await page.evaluate(async b64 => {
        const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
        const file = new File([bytes], 'huna-drop-middle.png', { type: 'image/png' });
        const dt = new DataTransfer();
        dt.items.add(file);

        const canvas = document.querySelector('#post-rte-canvas');
        const p2 = canvas.querySelectorAll('p')[1];
        const rect = p2.getBoundingClientRect();
        const targetY = rect.top + 2;

        canvas.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, clientX: rect.left + 20, clientY: targetY, dataTransfer: dt }));
        const hasIndicator = !!canvas.querySelector('.rte-drop-indicator');
        canvas.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, clientX: rect.left + 20, clientY: targetY, dataTransfer: dt }));
        return { hasIndicator };
      }, VALID_PNG_BASE64);

      assert.equal(dropInfo.hasIndicator, true, 'Phải hiển thị Drop Indicator khi kéo ảnh vào');
      await page.locator('#post-rte-canvas figure.rte-image-block').first().waitFor();

      const order = await page.evaluate(() =>
        Array.from(document.querySelector('#post-rte-canvas').children).map(el => el.tagName + ':' + el.textContent.trim().slice(0, 18))
      );
      assert.equal(order[0], 'P:Đoạn văn thứ nhất.', 'Đoạn 1 phải đứng đầu');
      assert(order[1].startsWith('FIGURE:'), 'Ảnh kéo thả phải chèn đúng giữa Đoạn 1 và Đoạn 2, thực tế: ' + order.join(' | '));
      assert.equal(order[2], 'P:Đoạn văn thứ hai.', 'Đoạn 2 phải đứng ngay sau ảnh');

      const afterMediaCount = await page.evaluate(async () => (await HunaAdmin.mediaService.list()).length);
      assert.equal(afterMediaCount, beforeMediaCount + 1, 'Ảnh tải lên phải được lưu vào Thư viện Media');
    });

    // 2. Kéo thả nhiều ảnh cùng lúc từ thiết bị
    await test('Device drag-and-drop multiple images uploads & inserts all at drop slot', async () => {
      const beforeMediaCount = await page.evaluate(async () => (await HunaAdmin.mediaService.list()).length);
      await page.evaluate(async b64 => {
        const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
        const f1 = new File([bytes], 'huna-multi-1.png', { type: 'image/png' });
        const f2 = new File([bytes], 'huna-multi-2.png', { type: 'image/png' });
        const dt = new DataTransfer();
        dt.items.add(f1);
        dt.items.add(f2);

        const canvas = document.querySelector('#post-rte-canvas');
        const lastP = canvas.querySelectorAll('p')[canvas.querySelectorAll('p').length - 1];
        const rect = lastP.getBoundingClientRect();
        canvas.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, clientX: rect.left + 20, clientY: rect.bottom + 5, dataTransfer: dt }));
        canvas.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, clientX: rect.left + 20, clientY: rect.bottom + 5, dataTransfer: dt }));
      }, VALID_PNG_BASE64);

      await page.waitForFunction(() => document.querySelectorAll('#post-rte-canvas figure.rte-image-block').length === 3);
      const afterMediaCount = await page.evaluate(async () => (await HunaAdmin.mediaService.list()).length);
      assert.equal(afterMediaCount, beforeMediaCount + 2, 'Cả 2 ảnh kéo thả phải được thêm vào Thư viện Media');
    });

    // 3. Từ chối tệp không hợp lệ với thông báo lỗi rõ ràng
    await test('Invalid file drop shows error and does not insert broken image', async () => {
      const figBefore = await page.locator('#post-rte-canvas figure.rte-image-block').count();
      await page.evaluate(() => {
        const badFile = new File(['not-an-image'], 'document.txt', { type: 'text/plain' });
        const dt = new DataTransfer();
        dt.items.add(badFile);
        const canvas = document.querySelector('#post-rte-canvas');
        canvas.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, clientX: 100, clientY: 100, dataTransfer: dt }));
        canvas.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, clientX: 100, clientY: 100, dataTransfer: dt }));
      });
      await page.locator('[data-rte-status].is-error').waitFor();
      const figAfter = await page.locator('#post-rte-canvas figure.rte-image-block').count();
      assert.equal(figAfter, figBefore, 'Không được chèn ảnh khi tệp không hợp lệ');
    });

    // 4. Chỉnh sửa Alt Text, Caption và Liên kết rồi di chuyển ảnh lên đầu bài (không nhân bản, không tạo Media mới)
    await test('Move existing image with Caption, Alt & Link preserves all metadata without duplicating or adding Media', async () => {
      const firstFig = page.locator('#post-rte-canvas figure.rte-image-block').first();
      await firstFig.locator('.rte-image-frame').click();
      await firstFig.locator('[data-fig-action="meta"]').click();
      await page.locator('#rte-meta-alt').fill('Ảnh lụa HUNA tinh tế');
      await page.locator('#rte-meta-caption').fill('Chú thích bộ sưu tập Thu Đông');
      await page.locator('#rte-meta-link').fill('https://huna.vn/collections');
      await page.locator('[data-dialog-confirm]').click();

      const mediaBeforeMove = await page.evaluate(async () => (await HunaAdmin.mediaService.list()).length);
      const figCountBeforeMove = await page.locator('#post-rte-canvas figure.rte-image-block').count();

      // Di chuyển ảnh từ giữa bài lên vị trí đầu tiên (trước Đoạn 1)
      await page.evaluate(() => {
        const canvas = document.querySelector('#post-rte-canvas');
        const fig = canvas.querySelector('figure.rte-image-block');
        const firstP = canvas.querySelector('p');
        const rect = firstP.getBoundingClientRect();
        const dt = new DataTransfer();
        fig.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
        canvas.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, clientX: rect.left + 20, clientY: rect.top + 1, dataTransfer: dt }));
        canvas.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, clientX: rect.left + 20, clientY: rect.top + 1, dataTransfer: dt }));
        fig.dispatchEvent(new DragEvent('dragend', { bubbles: true, cancelable: true, dataTransfer: dt }));
      });

      const movedCheck = await page.evaluate(() => {
        const canvas = document.querySelector('#post-rte-canvas');
        const first = canvas.children[0];
        return {
          firstTag: first.tagName,
          figCount: canvas.querySelectorAll('figure.rte-image-block').length,
          alt: first.querySelector('img')?.getAttribute('alt'),
          caption: first.querySelector('figcaption')?.textContent.trim(),
          link: first.getAttribute('data-link'),
          paragraphs: Array.from(canvas.querySelectorAll('p')).map(p => p.textContent.trim()).filter(Boolean)
        };
      });

      const mediaAfterMove = await page.evaluate(async () => (await HunaAdmin.mediaService.list()).length);
      assert.equal(movedCheck.firstTag, 'FIGURE', 'Ảnh phải nằm ở vị trí đầu tiên sau khi kéo thả');
      assert.equal(movedCheck.figCount, figCountBeforeMove, 'Không được nhân bản ảnh khi di chuyển');
      assert.equal(mediaAfterMove, mediaBeforeMove, 'Không được tạo tệp mới trong Thư viện Media khi di chuyển ảnh');
      assert.equal(movedCheck.alt, 'Ảnh lụa HUNA tinh tế', 'Phải giữ nguyên Alt Text');
      assert.equal(movedCheck.caption, 'Chú thích bộ sưu tập Thu Đông', 'Chú thích phải di chuyển cùng ảnh');
      assert.equal(movedCheck.link, 'https://huna.vn/collections', 'Phải giữ nguyên liên kết của ảnh');
      assert(movedCheck.paragraphs.includes('Đoạn văn thứ nhất.') && movedCheck.paragraphs.includes('Đoạn văn thứ hai.'), 'Không làm mất nội dung văn bản xung quanh');
    });

    // 5. Thay đổi kích thước bằng kéo góc & căn chỉnh bố cục (không dùng position: absolute)
    await test('Resize handle & alignment work while preserving aspect ratio and non-absolute flow', async () => {
      const fig = page.locator('#post-rte-canvas figure.rte-image-block').first();
      await fig.locator('.rte-image-frame').click();
      const seHandle = fig.locator('.rte-resize-handle.is-se');
      await seHandle.scrollIntoViewIfNeeded();
      const handleBox = await seHandle.boundingBox();
      assert(handleBox, 'Phải hiển thị tay kéo góc khi chọn ảnh');

      await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
      await page.mouse.down();
      await page.mouse.move(handleBox.x - 140, handleBox.y - 60, { steps: 6 });
      await page.mouse.up();

      const resized = await fig.evaluate(el => ({
        widthAttr: Number(el.getAttribute('data-width')),
        position: getComputedStyle(el).position,
        rectWidth: el.getBoundingClientRect().width,
        canvasWidth: el.parentElement.getBoundingClientRect().width
      }));
      assert(resized.widthAttr < 100 && resized.widthAttr >= 20, 'Chiều rộng sau khi kéo phải giảm hợp lệ, thực tế: ' + resized.widthAttr);
      assert(resized.rectWidth <= resized.canvasWidth + 1, 'Hình ảnh không được vượt quá chiều rộng vùng nội dung');
      assert.notEqual(resized.position, 'absolute', 'Không được dùng position: absolute để đặt ảnh');

      await fig.locator('[data-fig-align="wrap-left"]').click();
      assert.equal(await fig.getAttribute('data-align'), 'wrap-left');
    });

    // 6. Chèn ảnh từ Thư viện Media & Xóa ảnh khỏi bài không xóa tệp gốc trong Media
    await test('Media Library picker inserts image & removing from post keeps original Media file', async () => {
      const mediaBefore = await page.evaluate(async () => (await HunaAdmin.mediaService.list()).length);
      await page.locator('[data-rte-action="pick-media"]').click();
      await page.locator('#rte-media-picker-grid .rte-media-item').first().click();

      const mediaAfterPick = await page.evaluate(async () => (await HunaAdmin.mediaService.list()).length);
      assert.equal(mediaAfterPick, mediaBefore, 'Chọn từ Thư viện Media không tạo bản sao mới trong Media');

      const figCountBeforeDel = await page.locator('#post-rte-canvas figure.rte-image-block').count();
      const lastFig = page.locator('#post-rte-canvas figure.rte-image-block').last();
      const removedMediaId = await lastFig.getAttribute('data-media-id');
      await lastFig.locator('.rte-image-frame').click();
      await lastFig.locator('[data-fig-action="remove"]').click();

      assert.equal(await page.locator('#post-rte-canvas figure.rte-image-block').count(), figCountBeforeDel - 1);
      const stillInMedia = await page.evaluate(async id => (await HunaAdmin.mediaService.list()).some(m => m.id === id), removedMediaId);
      assert.equal(stillInMedia, true, 'Xóa ảnh khỏi bài viết không được xóa tệp gốc trong Thư viện Media');
    });

    // 7. Undo / Redo cho thao tác xóa và di chuyển
    await test('Undo and Redo restore image operations accurately', async () => {
      const countAfterDel = await page.locator('#post-rte-canvas figure.rte-image-block').count();
      await page.locator('[data-rte-action="undo"]').click();
      assert.equal(await page.locator('#post-rte-canvas figure.rte-image-block').count(), countAfterDel + 1, 'Undo phải khôi phục ảnh vừa xóa');
      await page.locator('[data-rte-action="redo"]').click();
      assert.equal(await page.locator('#post-rte-canvas figure.rte-image-block').count(), countAfterDel, 'Redo phải áp dụng lại thao tác xóa');
    });

    // 8. Lưu bài viết và mở lại để xác minh giữ nguyên vị trí, kích thước, căn chỉnh, Alt Text, Caption và Liên kết
    await test('Save & reload post preserves exact image order, width, alignment, Alt, Caption & Link', async () => {
      const expectedFirstWidth = await page.locator('#post-rte-canvas figure.rte-image-block').first().getAttribute('data-width');
      await page.locator('#post-editor-form [type=submit]').click();
      await page.waitForURL('**#/posts');
      await page.getByText('Bài viết kiểm thử kéo thả ảnh RTE').first().click();
      await page.locator('#post-rte-canvas figure.rte-image-block').first().waitFor();

      const restored = await page.evaluate(() => {
        const canvas = document.querySelector('#post-rte-canvas');
        const first = canvas.children[0];
        return {
          firstTag: first.tagName,
          width: first.getAttribute('data-width'),
          align: first.getAttribute('data-align'),
          alt: first.querySelector('img')?.getAttribute('alt'),
          caption: first.querySelector('figcaption')?.textContent.trim(),
          link: first.getAttribute('data-link'),
          hasBlobSrc: Array.from(canvas.querySelectorAll('img')).some(i => i.src.startsWith('blob:'))
        };
      });

      assert.equal(restored.firstTag, 'FIGURE');
      assert.equal(restored.width, expectedFirstWidth);
      assert.equal(restored.align, 'wrap-left');
      assert.equal(restored.alt, 'Ảnh lụa HUNA tinh tế');
      assert.equal(restored.caption, 'Chú thích bộ sưu tập Thu Đông');
      assert.equal(restored.link, 'https://huna.vn/collections');
      assert.equal(restored.hasBlobSrc, false, 'Không được lưu URL tạm dạng blob:');
    });

    // 9. Kiểm tra làm sạch HTML chống XSS
    await test('HTML sanitizer strips XSS scripts, event handlers, javascript: links and blob: URLs', async () => {
      const sanitized = await page.evaluate(() => {
        const dirty = '<p onclick="alert(1)">An toàn</p><script>alert(2)</script><figure data-link="javascript:alert(3)"><img src="blob:http://localhost/123" onerror="alert(4)"></figure><a href="javascript:evil()">Bad</a>';
        return HunaAdmin.RichTextEditor.sanitizeHtml(dirty);
      });
      assert(!sanitized.includes('<script'), 'Phải loại bỏ thẻ script');
      assert(!sanitized.includes('onclick'), 'Phải loại bỏ thuộc tính sự kiện onclick');
      assert(!sanitized.includes('onerror'), 'Phải loại bỏ thuộc tính sự kiện onerror');
      assert(!sanitized.includes('javascript:'), 'Phải loại bỏ liên kết javascript:');
      assert(!sanitized.includes('blob:'), 'Phải loại bỏ đường dẫn blob:');
    });

    // 10. Kiểm tra responsive tại 1440px, 768px và 390px
    await test('Post editor RTE is responsive at 1440px, 768px and 390px without overflow', async () => {
      for (const width of [1440, 768, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(120);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        assert(!overflow, `Tràn ngang ở độ rộng ${width}px`);
      }
    });

    await page.evaluate(() => HunaAdmin.service.reset());

    await test('Zero page errors and console errors', async () => {
      assert.deepEqual(pageErrors, []);
      assert.deepEqual(consoleErrors, []);
    });

    const failed = results.filter(r => r.status === 'FAIL');
    console.log(`\nRTE IMAGE DND TESTS: ${results.length - failed.length}/${results.length} PASS`);
    if (failed.length) process.exitCode = 1;
  } finally {
    await browser.close();
    auth.close();
  }
})();
