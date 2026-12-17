/* HUNA Admin — Trình soạn thảo văn bản đa phương tiện (Rich Text Editor) hỗ trợ kéo thả, di chuyển, thay đổi kích thước ảnh và Undo/Redo */
window.HunaAdmin = window.HunaAdmin || {};
(function (A) {
  'use strict';

  const { esc } = A.dom;
  const U = A.ui;

  const INTERNAL_DRAG_MIME = 'application/x-huna-rte-figure';
  const ALLOWED_ALIGNS = ['left', 'center', 'right', 'wrap-left', 'wrap-right'];
  const ALLOWED_TAGS = new Set([
    'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'H2', 'H3', 'H4',
    'UL', 'OL', 'LI', 'BLOCKQUOTE', 'A', 'FIGURE', 'IMG', 'FIGCAPTION', 'SPAN'
  ]);
  const BLOCKED_TAGS = new Set([
    'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'FORM', 'INPUT',
    'BUTTON', 'TEXTAREA', 'SELECT', 'SVG', 'LINK', 'META', 'BASE'
  ]);

  let figureCounter = 0;

  function nextFigureId() {
    figureCounter += 1;
    return 'rte-fig-' + Date.now() + '-' + figureCounter;
  }

  function clampWidth(value) {
    const num = Number.parseInt(String(value || '100'), 10);
    if (!Number.isFinite(num)) return 100;
    return Math.min(100, Math.max(20, num));
  }

  function sanitizeAlign(value) {
    return ALLOWED_ALIGNS.includes(value) ? value : 'center';
  }

  function sanitizeHref(url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    if (/^(https?:\/\/|mailto:|\/|#)/i.test(raw)) return raw;
    return '';
  }

  function sanitizeImageSrc(src) {
    const raw = String(src || '').trim();
    if (!raw) return '';
    if (/^blob:/i.test(raw) || /^javascript:/i.test(raw)) return '';
    if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(raw)) return raw;
    if (/^(https?:\/\/|\.\.?\/|\/)/i.test(raw)) return A.dom.normalizeAssetPath(raw);
    return '';
  }

  /* Làm sạch HTML theo danh sách thẻ/thuộc tính cho phép để chống XSS và loại bỏ URL tạm */
  function sanitizeHtml(rawHtml) {
    const template = document.createElement('template');
    template.innerHTML = String(rawHtml || '');

    const cleanNode = node => {
      if (node.nodeType === Node.TEXT_NODE) {
        return document.createTextNode(node.nodeValue || '');
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return null;

      const tag = node.tagName.toUpperCase();
      if (BLOCKED_TAGS.has(tag)) return null;

      // Bỏ qua các phần tử điều khiển giao diện tạm thời của trình soạn thảo
      if (
        node.classList.contains('rte-resize-handle') ||
        node.classList.contains('rte-img-toolbar') ||
        node.classList.contains('rte-drag-badge') ||
        node.classList.contains('rte-drop-indicator')
      ) {
        return null;
      }

      // Chuyển đổi thẻ div thông thường thành đoạn văn p
      if (tag === 'DIV') {
        if (node.classList.contains('rte-image-frame')) {
          const frag = document.createDocumentFragment();
          Array.from(node.childNodes).forEach(ch => {
            const c = cleanNode(ch);
            if (c) frag.appendChild(c);
          });
          return frag;
        }
        const p = document.createElement('p');
        Array.from(node.childNodes).forEach(ch => {
          const c = cleanNode(ch);
          if (c) p.appendChild(c);
        });
        return p.childNodes.length ? p : null;
      }

      if (!ALLOWED_TAGS.has(tag)) {
        const frag = document.createDocumentFragment();
        Array.from(node.childNodes).forEach(ch => {
          const c = cleanNode(ch);
          if (c) frag.appendChild(c);
        });
        return frag;
      }

      if (tag === 'FIGURE') {
        const imgEl = node.querySelector('img');
        const src = sanitizeImageSrc(imgEl?.getAttribute('src'));
        if (!src) return null;

        const figure = document.createElement('figure');
        figure.className = 'rte-image-block';
        const mediaId = String(node.getAttribute('data-media-id') || '').trim();
        const align = sanitizeAlign(node.getAttribute('data-align'));
        const width = clampWidth(node.getAttribute('data-width') || node.style?.width);
        const linkHref = sanitizeHref(node.getAttribute('data-link') || node.querySelector('a')?.getAttribute('href'));

        if (mediaId) figure.setAttribute('data-media-id', mediaId);
        figure.setAttribute('data-align', align);
        figure.setAttribute('data-width', String(width));
        if (linkHref) figure.setAttribute('data-link', linkHref);
        figure.style.width = width + '%';

        const img = document.createElement('img');
        img.setAttribute('src', src);
        img.setAttribute('alt', String(imgEl?.getAttribute('alt') || '').trim());

        if (linkHref) {
          const a = document.createElement('a');
          a.setAttribute('href', linkHref);
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener noreferrer');
          a.appendChild(img);
          figure.appendChild(a);
        } else {
          figure.appendChild(img);
        }

        const capEl = node.querySelector('figcaption');
        const capText = (capEl?.textContent || '').trim();
        if (capText) {
          const figcaption = document.createElement('figcaption');
          figcaption.className = 'rte-image-caption';
          figcaption.textContent = capText;
          figure.appendChild(figcaption);
        }
        return figure;
      }

      if (tag === 'IMG') {
        const src = sanitizeImageSrc(node.getAttribute('src'));
        if (!src) return null;
        const img = document.createElement('img');
        img.setAttribute('src', src);
        img.setAttribute('alt', String(node.getAttribute('alt') || '').trim());
        return img;
      }

      const el = document.createElement(tag.toLowerCase());
      if (tag === 'A') {
        const href = sanitizeHref(node.getAttribute('href'));
        if (href) {
          el.setAttribute('href', href);
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        }
      } else if (tag === 'FIGCAPTION') {
        el.className = 'rte-image-caption';
      }

      Array.from(node.childNodes).forEach(ch => {
        const c = cleanNode(ch);
        if (c) el.appendChild(c);
      });
      return el;
    };

    const out = document.createElement('div');
    Array.from(template.content.childNodes).forEach(ch => {
      const c = cleanNode(ch);
      if (c) out.appendChild(c);
    });
    return out.innerHTML;
  }

  /* Chuyển đổi văn bản thuần cũ sang cấu trúc đoạn văn HTML an toàn */
  function normalizeInitialContent(raw) {
    const text = String(raw || '').trim();
    if (!text) return '<p><br></p>';
    const hasHtmlBlock = /<(p|h[2-4]|ul|ol|blockquote|figure|div)\b/i.test(text);
    if (hasHtmlBlock) {
      const cleaned = sanitizeHtml(text);
      return cleaned.trim() ? cleaned : '<p><br></p>';
    }
    const paragraphs = text.split(/\n{2,}/).map(part => part.trim()).filter(Boolean);
    return paragraphs.map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('') || '<p><br></p>';
  }

  function create({ root, hiddenField, initialValue = '' }) {
    const canvas = root.querySelector('[data-rte-canvas]');
    const statusBar = root.querySelector('[data-rte-status]');
    const fileInput = root.querySelector('[data-rte-file-input]');
    const undoBtn = root.querySelector('[data-rte-action="undo"]');
    const redoBtn = root.querySelector('[data-rte-action="redo"]');

    let selectedFigure = null;
    let draggingFigure = null;
    let lastDropBeforeNode = null;
    let savedRange = null;
    let autoScrollRaf = 0;
    let autoScrollVelocity = 0;
    let inputDebounceTimer = 0;

    const history = [];
    let historyIndex = -1;
    const MAX_HISTORY = 60;

    const dropIndicator = document.createElement('div');
    dropIndicator.className = 'rte-drop-indicator';
    dropIndicator.setAttribute('aria-hidden', 'true');
    dropIndicator.innerHTML = '<span>Thả hình ảnh tại đây</span>';

    function setStatus(message, tone = '') {
      if (!statusBar) return;
      if (!message) {
        statusBar.hidden = true;
        statusBar.textContent = '';
        statusBar.className = 'rte-status';
        return;
      }
      statusBar.hidden = false;
      statusBar.textContent = message;
      statusBar.className = 'rte-status' + (tone ? ' is-' + tone : '');
    }

    function updateHistoryButtons() {
      if (undoBtn) undoBtn.disabled = historyIndex <= 0;
      if (redoBtn) redoBtn.disabled = historyIndex >= history.length - 1;
    }

    function getSerializedHtml() {
      return sanitizeHtml(canvas.innerHTML);
    }

    function syncHiddenField() {
      if (hiddenField) {
        hiddenField.value = getSerializedHtml();
      }
    }

    function commitHistory(force = false) {
      const snap = getSerializedHtml();
      if (!force && historyIndex >= 0 && history[historyIndex] === snap) {
        syncHiddenField();
        return;
      }
      if (historyIndex < history.length - 1) {
        history.splice(historyIndex + 1);
      }
      history.push(snap);
      if (history.length > MAX_HISTORY) {
        history.shift();
      }
      historyIndex = history.length - 1;
      updateHistoryButtons();
      syncHiddenField();
    }

    function selectFigure(fig) {
      canvas.querySelectorAll('.rte-image-block.is-selected').forEach(el => {
        if (el !== fig) el.classList.remove('is-selected');
      });
      selectedFigure = fig || null;
      if (selectedFigure) {
        selectedFigure.classList.add('is-selected');
        updateFigureToolbarState(selectedFigure);
      }
    }

    function updateFigureToolbarState(fig) {
      if (!fig) return;
      const align = sanitizeAlign(fig.getAttribute('data-align'));
      const width = clampWidth(fig.getAttribute('data-width'));
      fig.querySelectorAll('[data-fig-align]').forEach(btn => {
        const active = btn.dataset.figAlign === align;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      const sizeLabel = fig.querySelector('[data-fig-size-label]');
      if (sizeLabel) sizeLabel.textContent = width + '%';
    }

    /* Xây dựng khối ảnh tương tác đầy đủ (tay kéo đổi kích thước, thanh công cụ căn chỉnh, chú thích) */
    function enhanceFigure(fig) {
      if (!fig || fig.tagName !== 'FIGURE') return fig;
      const img = fig.querySelector('img');
      if (!img) return fig;

      const src = sanitizeImageSrc(img.getAttribute('src'));
      const alt = img.getAttribute('alt') || '';
      const mediaId = fig.getAttribute('data-media-id') || '';
      const align = sanitizeAlign(fig.getAttribute('data-align'));
      const width = clampWidth(fig.getAttribute('data-width') || fig.style.width);
      const linkHref = sanitizeHref(fig.getAttribute('data-link') || fig.querySelector('a')?.getAttribute('href'));
      const captionText = (fig.querySelector('figcaption')?.textContent || '').trim();

      fig.className = 'rte-image-block';
      fig.setAttribute('data-rte-id', fig.getAttribute('data-rte-id') || nextFigureId());
      if (mediaId) fig.setAttribute('data-media-id', mediaId);
      fig.setAttribute('data-align', align);
      fig.setAttribute('data-width', String(width));
      if (linkHref) fig.setAttribute('data-link', linkHref);
      else fig.removeAttribute('data-link');
      fig.style.width = width + '%';
      fig.setAttribute('draggable', 'true');
      fig.setAttribute('contenteditable', 'false');

      const imgHtml = `<img src="${esc(src)}" alt="${esc(alt)}" draggable="false">`;
      const wrappedImg = linkHref
        ? `<a class="rte-image-link" href="${esc(linkHref)}" target="_blank" rel="noopener noreferrer" draggable="false">${imgHtml}</a>`
        : imgHtml;

      fig.innerHTML = `
        <div class="rte-image-frame">
          ${wrappedImg}
          <span class="rte-drag-badge" title="Kéo để di chuyển ảnh đến vị trí khác" aria-hidden="true">${U.icon('drag_indicator')}</span>
          <span class="rte-resize-handle is-nw" data-handle="nw" draggable="false" title="Kéo góc để thay đổi kích thước" aria-hidden="true"></span>
          <span class="rte-resize-handle is-ne" data-handle="ne" draggable="false" title="Kéo góc để thay đổi kích thước" aria-hidden="true"></span>
          <span class="rte-resize-handle is-sw" data-handle="sw" draggable="false" title="Kéo góc để thay đổi kích thước" aria-hidden="true"></span>
          <span class="rte-resize-handle is-se" data-handle="se" draggable="false" title="Kéo góc để thay đổi kích thước" aria-hidden="true"></span>
        </div>
        <figcaption class="rte-image-caption ${captionText ? 'has-caption' : ''}" contenteditable="true" data-placeholder="Nhập chú thích ảnh (tùy chọn)…">${esc(captionText)}</figcaption>
        <div class="rte-img-toolbar" role="toolbar" aria-label="Tùy chỉnh hình ảnh">
          <button type="button" class="rte-img-btn" data-fig-align="left" title="Căn trái">${U.icon('format_align_left')}</button>
          <button type="button" class="rte-img-btn" data-fig-align="center" title="Căn giữa">${U.icon('format_align_center')}</button>
          <button type="button" class="rte-img-btn" data-fig-align="right" title="Căn phải">${U.icon('format_align_right')}</button>
          <button type="button" class="rte-img-btn" data-fig-align="wrap-left" title="Chữ bao quanh bên phải">${U.icon('wrap_text')}</button>
          <button type="button" class="rte-img-btn" data-fig-align="wrap-right" title="Chữ bao quanh bên trái">${U.icon('format_indent_decrease')}</button>
          <span class="rte-img-sep" aria-hidden="true"></span>
          <span class="rte-img-size" data-fig-size-label>${width}%</span>
          <button type="button" class="rte-img-btn" data-fig-action="meta" title="Chỉnh sửa Alt Text, chú thích và liên kết">${U.icon('edit')}</button>
          <button type="button" class="rte-img-btn is-danger" data-fig-action="remove" title="Xóa ảnh khỏi bài viết">${U.icon('delete')}</button>
        </div>
      `;

      bindFigureEvents(fig);
      updateFigureToolbarState(fig);
      return fig;
    }

    function createFigureElement({ src, alt = '', mediaId = '', caption = '', align = 'center', width = 100, link = '' }) {
      const fig = document.createElement('figure');
      fig.className = 'rte-image-block';
      if (mediaId) fig.setAttribute('data-media-id', mediaId);
      fig.setAttribute('data-align', sanitizeAlign(align));
      fig.setAttribute('data-width', String(clampWidth(width)));
      if (link) fig.setAttribute('data-link', sanitizeHref(link));
      const img = document.createElement('img');
      img.setAttribute('src', sanitizeImageSrc(src));
      img.setAttribute('alt', alt);
      fig.appendChild(img);
      if (caption) {
        const cap = document.createElement('figcaption');
        cap.textContent = caption;
        fig.appendChild(cap);
      }
      return enhanceFigure(fig);
    }

    function openImageMetaDialog(fig) {
      const img = fig.querySelector('img');
      const cap = fig.querySelector('figcaption');
      const currentAlt = img?.getAttribute('alt') || '';
      const currentCap = (cap?.textContent || '').trim();
      const currentLink = fig.getAttribute('data-link') || '';

      U.showDialog(
        'Thông tin hình ảnh',
        `
          <div class="flex flex-col gap-3">
            <div class="admin-field">
              <label for="rte-meta-alt">Văn bản thay thế (Alt Text)</label>
              <input id="rte-meta-alt" type="text" class="admin-input" value="${esc(currentAlt)}" placeholder="Mô tả nội dung hình ảnh…">
            </div>
            <div class="admin-field">
              <label for="rte-meta-caption">Chú thích ảnh (Caption)</label>
              <input id="rte-meta-caption" type="text" class="admin-input" value="${esc(currentCap)}" placeholder="Hiển thị bên dưới hình ảnh…">
            </div>
            <div class="admin-field">
              <label for="rte-meta-link">Liên kết khi click vào ảnh (tùy chọn)</label>
              <input id="rte-meta-link" type="url" class="admin-input" value="${esc(currentLink)}" placeholder="https://...">
            </div>
          </div>
        `,
        dlg => {
          const nextAlt = dlg.querySelector('#rte-meta-alt').value.trim();
          const nextCap = dlg.querySelector('#rte-meta-caption').value.trim();
          const rawLink = dlg.querySelector('#rte-meta-link').value.trim();
          const nextLink = rawLink ? sanitizeHref(rawLink) : '';
          if (rawLink && !nextLink) {
            U.toast('Liên kết phải bắt đầu bằng https://, http:// hoặc /.', true);
            return false;
          }
          const targetImg = fig.querySelector('img');
          if (targetImg) targetImg.setAttribute('alt', nextAlt);
          const targetCap = fig.querySelector('figcaption');
          if (targetCap) {
            targetCap.textContent = nextCap;
            targetCap.classList.toggle('has-caption', !!nextCap);
          }
          if (nextLink) fig.setAttribute('data-link', nextLink);
          else fig.removeAttribute('data-link');
          enhanceFigure(fig);
          selectFigure(fig);
          commitHistory();
          U.toast('Đã cập nhật thông tin hình ảnh.');
        },
        'Áp dụng'
      );
    }

    function bindFigureEvents(fig) {
      // Ngăn mở liên kết ngoài khi đang chọn ảnh trong trình soạn thảo
      const linkEl = fig.querySelector('.rte-image-link');
      if (linkEl) {
        linkEl.addEventListener('click', e => e.preventDefault());
      }

      // Cho phép gõ chú thích trực tiếp mà không kích hoạt kéo thả khối ảnh
      const captionEl = fig.querySelector('figcaption');
      if (captionEl) {
        captionEl.addEventListener('focus', () => {
          fig.setAttribute('draggable', 'false');
          selectFigure(fig);
        });
        captionEl.addEventListener('blur', () => {
          fig.setAttribute('draggable', 'true');
          const text = captionEl.textContent.trim();
          captionEl.classList.toggle('has-caption', !!text);
          commitHistory();
        });
        captionEl.addEventListener('input', () => {
          const text = captionEl.textContent.trim();
          captionEl.classList.toggle('has-caption', !!text);
          syncHiddenField();
        });
        captionEl.addEventListener('keydown', e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            captionEl.blur();
          }
        });
      }

      fig.addEventListener('click', e => {
        if (e.target.closest('.rte-img-toolbar') || e.target.closest('figcaption')) return;
        e.stopPropagation();
        selectFigure(fig);
      });

      // Xử lý thanh công cụ căn chỉnh, sửa thông tin và xóa ảnh khỏi bài viết
      fig.querySelectorAll('[data-fig-align]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          const nextAlign = sanitizeAlign(btn.dataset.figAlign);
          fig.setAttribute('data-align', nextAlign);
          if ((nextAlign === 'wrap-left' || nextAlign === 'wrap-right') && clampWidth(fig.getAttribute('data-width')) > 70) {
            fig.setAttribute('data-width', '48');
            fig.style.width = '48%';
          }
          updateFigureToolbarState(fig);
          commitHistory();
        });
      });

      fig.querySelector('[data-fig-action="meta"]')?.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        openImageMetaDialog(fig);
      });

      fig.querySelector('[data-fig-action="remove"]')?.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        // Chỉ xóa ảnh khỏi nội dung bài viết, giữ nguyên tệp gốc trong Thư viện Media
        if (selectedFigure === fig) selectedFigure = null;
        fig.remove();
        ensureEditableParagraph();
        commitHistory();
        U.toast('Đã gỡ ảnh khỏi bài viết (tệp gốc vẫn được giữ trong Thư viện Media).');
      });

      // Kéo góc ảnh để thay đổi kích thước theo tỷ lệ gốc
      fig.querySelectorAll('.rte-resize-handle').forEach(handle => {
        handle.addEventListener('mousedown', e => {
          e.preventDefault();
          e.stopPropagation();
        });
        handle.addEventListener('dragstart', e => {
          e.preventDefault();
          e.stopPropagation();
        });
        handle.addEventListener('pointerdown', e => {
          e.preventDefault();
          e.stopPropagation();
          selectFigure(fig);
          fig.setAttribute('draggable', 'false');
          fig.classList.add('is-resizing');
          try { handle.setPointerCapture(e.pointerId); } catch {}

          const corner = handle.dataset.handle || 'se';
          const startX = e.clientX;
          const startWidthPx = fig.getBoundingClientRect().width;
          const cs = getComputedStyle(canvas);
          const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
          const maxContainerPx = Math.max(200, canvas.clientWidth - padX);
          const initialPct = clampWidth(fig.getAttribute('data-width'));
          const align = sanitizeAlign(fig.getAttribute('data-align'));
          const dir = (corner === 'nw' || corner === 'sw') ? -1 : 1;
          const scaleFactor = align === 'center' ? 2 : 1;
          let latestPct = initialPct;

          const onMove = ev => {
            const deltaX = (ev.clientX - startX) * dir * scaleFactor;
            const targetPx = Math.min(maxContainerPx, Math.max(maxContainerPx * 0.2, startWidthPx + deltaX));
            latestPct = clampWidth(Math.round((targetPx / maxContainerPx) * 100));
            fig.setAttribute('data-width', String(latestPct));
            fig.style.width = latestPct + '%';
            updateFigureToolbarState(fig);
          };

          const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            try { handle.releasePointerCapture(e.pointerId); } catch {}
            fig.classList.remove('is-resizing');
            fig.setAttribute('draggable', 'true');
            if (latestPct !== initialPct) {
              commitHistory();
            }
          };

          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
          window.addEventListener('pointercancel', onUp);
        });
      });

      // Kéo thả khối ảnh để di chuyển vị trí trong nội dung bài viết
      fig.addEventListener('dragstart', e => {
        if (fig.classList.contains('is-resizing') || document.activeElement === captionEl) {
          e.preventDefault();
          return;
        }
        draggingFigure = fig;
        selectFigure(fig);
        fig.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData(INTERNAL_DRAG_MIME, fig.getAttribute('data-rte-id') || '');
          e.dataTransfer.setData('text/plain', fig.querySelector('img')?.getAttribute('alt') || 'image');
        }
      });

      fig.addEventListener('dragend', () => {
        fig.classList.remove('is-dragging');
        draggingFigure = null;
        clearDropState();
      });
    }

    function hydrateFigures() {
      canvas.querySelectorAll('figure').forEach(fig => enhanceFigure(fig));
      ensureEditableParagraph();
    }

    function ensureEditableParagraph() {
      const blocks = Array.from(canvas.children).filter(el => !el.classList.contains('rte-drop-indicator'));
      if (!blocks.length) {
        const p = document.createElement('p');
        p.innerHTML = '<br>';
        canvas.appendChild(p);
      } else if (blocks[blocks.length - 1].tagName === 'FIGURE') {
        // Luôn bảo đảm có đoạn văn phía dưới ảnh cuối cùng để người dùng tiếp tục gõ
        const p = document.createElement('p');
        p.innerHTML = '<br>';
        canvas.appendChild(p);
      }
    }

    /* Tính toán chính xác vị trí chèn khối dựa theo tọa độ chuột clientY */
    function computeDropBeforeNode(clientY) {
      const blocks = Array.from(canvas.children).filter(
        el => el !== dropIndicator && el !== draggingFigure
      );
      for (const block of blocks) {
        const rect = block.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if (clientY < midY) return block;
      }
      return null;
    }

    function showDropIndicatorAt(beforeNode) {
      lastDropBeforeNode = beforeNode || null;
      if (beforeNode && beforeNode.parentNode === canvas) {
        if (dropIndicator.nextSibling !== beforeNode) {
          canvas.insertBefore(dropIndicator, beforeNode);
        }
      } else if (dropIndicator.parentNode !== canvas || dropIndicator.nextSibling !== null) {
        canvas.appendChild(dropIndicator);
      }
    }

    function stopAutoScroll() {
      autoScrollVelocity = 0;
      if (autoScrollRaf) {
        cancelAnimationFrame(autoScrollRaf);
        autoScrollRaf = 0;
      }
    }

    function tickAutoScroll() {
      if (!autoScrollVelocity) {
        autoScrollRaf = 0;
        return;
      }
      if (canvas.scrollHeight > canvas.clientHeight + 2) {
        canvas.scrollTop += autoScrollVelocity;
      } else {
        window.scrollBy(0, autoScrollVelocity);
      }
      autoScrollRaf = requestAnimationFrame(tickAutoScroll);
    }

    function updateAutoScroll(clientY) {
      const edge = 56;
      const rect = canvas.getBoundingClientRect();
      const useCanvas = canvas.scrollHeight > canvas.clientHeight + 2;
      const topBound = useCanvas ? rect.top : 0;
      const bottomBound = useCanvas ? rect.bottom : window.innerHeight;

      if (clientY - topBound < edge) {
        autoScrollVelocity = -10;
      } else if (bottomBound - clientY < edge) {
        autoScrollVelocity = 10;
      } else {
        stopAutoScroll();
        return;
      }
      if (!autoScrollRaf) {
        autoScrollRaf = requestAnimationFrame(tickAutoScroll);
      }
    }

    function clearDropState() {
      canvas.classList.remove('is-drag-over');
      if (dropIndicator.parentNode) dropIndicator.remove();
      stopAutoScroll();
    }

    function getCursorBlockAnchor() {
      const sel = window.getSelection();
      const range = savedRange || (sel && sel.rangeCount ? sel.getRangeAt(0) : null);
      if (range && canvas.contains(range.commonAncestorContainer)) {
        let node = range.commonAncestorContainer;
        if (node.nodeType === Node.TEXT_NODE) node = node.parentNode;
        while (node && node.parentNode !== canvas) {
          node = node.parentNode;
        }
        if (node && node.parentNode === canvas) {
          return node.nextSibling;
        }
      }
      return null;
    }

    function insertNodesAt(nodes, beforeNode) {
      const list = Array.isArray(nodes) ? nodes : [nodes];
      const anchor = beforeNode && beforeNode.parentNode === canvas ? beforeNode : null;
      list.forEach(node => {
        if (anchor) canvas.insertBefore(node, anchor);
        else canvas.appendChild(node);
      });
      ensureEditableParagraph();
    }

    async function handleDeviceFilesUpload(fileList, beforeNode) {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      setStatus(`Đang tải ${files.length} hình ảnh lên Thư viện Media…`, 'loading');

      const { uploaded, errors } = await A.mediaService.uploadFiles(files, { category: 'Bài viết' });

      if (uploaded.length) {
        const figures = uploaded.map(item => createFigureElement({
          src: item.data,
          alt: item.alt || item.name,
          mediaId: item.id,
          align: 'center',
          width: 100
        }));
        insertNodesAt(figures, beforeNode);
        selectFigure(figures[figures.length - 1]);
        commitHistory();
      }

      if (errors.length && uploaded.length) {
        setStatus(`Đã chèn ${uploaded.length} ảnh. Lỗi: ${errors[0]}`, 'error');
        U.toast(errors[0], true);
      } else if (errors.length) {
        setStatus(errors[0], 'error');
        U.toast(errors[0], true);
      } else {
        setStatus(`Đã tải lên Thư viện Media và chèn ${uploaded.length} hình ảnh vào bài viết.`, 'success');
        U.toast(uploaded.length > 1 ? `Đã chèn ${uploaded.length} hình ảnh vào bài viết.` : 'Đã chèn hình ảnh vào bài viết.');
        setTimeout(() => setStatus(''), 3500);
      }
    }

    /* Hộp thoại chọn hình ảnh có sẵn từ Thư viện Media */
    async function openMediaLibraryPicker() {
      const anchor = getCursorBlockAnchor();
      const mediaItems = await A.mediaService.list();
      const renderItems = items => items.length
        ? items.map(m => `
            <button type="button" class="rte-media-item" data-pick-media="${esc(m.id)}">
              <img src="${esc(m.data)}" alt="${esc(m.alt || m.name)}">
              <span>${esc(m.name)}</span>
            </button>
          `).join('')
        : '<p class="admin-empty">Không có hình ảnh phù hợp trong Thư viện Media.</p>';

      U.showDialog(
        'Chọn ảnh từ Thư viện Media',
        `
          <div class="flex flex-col gap-3">
            <input id="rte-media-search" type="search" class="admin-input" placeholder="Tìm theo tên tệp hoặc Alt Text…">
            <div id="rte-media-picker-grid" class="rte-media-picker-grid">${renderItems(mediaItems)}</div>
          </div>
        `,
        null,
        'Đóng'
      );

      const dlg = document.getElementById('admin-dialog');
      const grid = dlg.querySelector('#rte-media-picker-grid');
      const search = dlg.querySelector('#rte-media-search');

      const bindPickers = () => {
        grid.querySelectorAll('[data-pick-media]').forEach(btn => {
          btn.onclick = () => {
            const item = mediaItems.find(m => m.id === btn.dataset.pickMedia);
            if (!item) return;
            const fig = createFigureElement({
              src: item.data,
              alt: item.alt || item.name,
              mediaId: item.id,
              align: 'center',
              width: 100
            });
            insertNodesAt([fig], anchor);
            selectFigure(fig);
            commitHistory();
            U.closeDialog();
            U.toast('Đã chèn hình ảnh từ Thư viện Media.');
          };
        });
      };

      search.oninput = () => {
        const q = search.value.trim().toLocaleLowerCase('vi');
        const filtered = mediaItems.filter(m => !q || `${m.name} ${m.alt || ''}`.toLocaleLowerCase('vi').includes(q));
        grid.innerHTML = renderItems(filtered);
        bindPickers();
      };
      bindPickers();
    }

    function applyFormatCommand(cmd) {
      canvas.focus();
      if (savedRange && canvas.contains(savedRange.commonAncestorContainer)) {
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(savedRange);
      }
      if (cmd === 'bold') document.execCommand('bold');
      else if (cmd === 'italic') document.execCommand('italic');
      else if (cmd === 'h2') document.execCommand('formatBlock', false, 'h2');
      else if (cmd === 'h3') document.execCommand('formatBlock', false, 'h3');
      else if (cmd === 'ul') document.execCommand('insertUnorderedList');
      else if (cmd === 'quote') document.execCommand('formatBlock', false, 'blockquote');
      else if (cmd === 'p') document.execCommand('formatBlock', false, 'p');
      else if (cmd === 'link') {
        U.showDialog(
          'Chèn liên kết',
          '<div class="admin-field"><label for="rte-link-url">Địa chỉ URL</label><input id="rte-link-url" type="url" class="admin-input" placeholder="https://huna.vn/..."></div>',
          dlg => {
            const href = sanitizeHref(dlg.querySelector('#rte-link-url').value);
            if (!href) {
              U.toast('Vui lòng nhập URL hợp lệ (https://, http:// hoặc /).', true);
              return false;
            }
            canvas.focus();
            if (savedRange && canvas.contains(savedRange.commonAncestorContainer)) {
              const sel = window.getSelection();
              sel.removeAllRanges();
              sel.addRange(savedRange);
            }
            document.execCommand('createLink', false, href);
            commitHistory();
          },
          'Chèn liên kết'
        );
        return;
      }
      commitHistory();
    }

    function undo() {
      if (historyIndex <= 0) return;
      historyIndex -= 1;
      canvas.innerHTML = history[historyIndex];
      selectedFigure = null;
      hydrateFigures();
      updateHistoryButtons();
      syncHiddenField();
    }

    function redo() {
      if (historyIndex >= history.length - 1) return;
      historyIndex += 1;
      canvas.innerHTML = history[historyIndex];
      selectedFigure = null;
      hydrateFigures();
      updateHistoryButtons();
      syncHiddenField();
    }

    // Lưu vùng chọn hiện tại khi tương tác trong vùng soạn thảo
    const captureSelection = () => {
      const sel = window.getSelection();
      if (sel && sel.rangeCount && canvas.contains(sel.anchorNode)) {
        savedRange = sel.getRangeAt(0).cloneRange();
      }
    };

    canvas.addEventListener('mouseup', captureSelection);
    canvas.addEventListener('keyup', captureSelection);

    canvas.addEventListener('click', e => {
      if (!e.target.closest('.rte-image-block')) {
        selectFigure(null);
      }
    });

    canvas.addEventListener('input', () => {
      syncHiddenField();
      clearTimeout(inputDebounceTimer);
      inputDebounceTimer = setTimeout(() => commitHistory(), 350);
    });

    canvas.addEventListener('keydown', e => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedFigure && document.activeElement?.tagName !== 'FIGCAPTION') {
        e.preventDefault();
        const target = selectedFigure;
        selectedFigure = null;
        target.remove();
        ensureEditableParagraph();
        commitHistory();
      }
    });

    // Kéo thả hình ảnh từ thiết bị hoặc di chuyển ảnh có sẵn trong bài viết
    canvas.addEventListener('dragover', e => {
      const types = Array.from(e.dataTransfer?.types || []);
      const isInternal = !!draggingFigure || types.includes(INTERNAL_DRAG_MIME);
      const isFiles = types.includes('Files');
      if (!isInternal && !isFiles) return;

      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = isInternal ? 'move' : 'copy';
      }
      canvas.classList.add('is-drag-over');
      const beforeNode = computeDropBeforeNode(e.clientY);
      showDropIndicatorAt(beforeNode);
      updateAutoScroll(e.clientY);
    });

    canvas.addEventListener('dragleave', e => {
      if (!canvas.contains(e.relatedTarget)) {
        clearDropState();
      }
    });

    canvas.addEventListener('drop', async e => {
      const types = Array.from(e.dataTransfer?.types || []);
      const internalId = e.dataTransfer?.getData(INTERNAL_DRAG_MIME) || '';
      const isInternal = !!draggingFigure || !!internalId;
      const files = Array.from(e.dataTransfer?.files || []);

      if (!isInternal && !files.length) {
        clearDropState();
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const beforeNode = dropIndicator.parentNode === canvas
        ? dropIndicator.nextSibling
        : computeDropBeforeNode(e.clientY);
      clearDropState();

      if (isInternal) {
        const fig = draggingFigure || canvas.querySelector(`[data-rte-id="${CSS.escape(internalId)}"]`);
        draggingFigure = null;
        if (!fig) return;
        fig.classList.remove('is-dragging');
        // Di chuyển trực tiếp node DOM gốc để không nhân bản ảnh và không tạo tệp Media mới
        if (beforeNode !== fig) {
          insertNodesAt([fig], beforeNode);
          selectFigure(fig);
          commitHistory();
        }
        return;
      }

      if (files.length) {
        await handleDeviceFilesUpload(files, beforeNode);
      }
    });

    // Gắn sự kiện cho các nút trên thanh công cụ trình soạn thảo
    root.querySelectorAll('[data-rte-cmd]').forEach(btn => {
      btn.addEventListener('click', () => applyFormatCommand(btn.dataset.rteCmd));
    });

    root.querySelector('[data-rte-action="upload-image"]')?.addEventListener('click', () => {
      captureSelection();
      fileInput?.click();
    });

    fileInput?.addEventListener('change', async e => {
      const files = Array.from(e.target.files || []);
      e.target.value = '';
      if (!files.length) return;
      const anchor = getCursorBlockAnchor();
      await handleDeviceFilesUpload(files, anchor);
    });

    root.querySelector('[data-rte-action="pick-media"]')?.addEventListener('click', () => {
      captureSelection();
      openMediaLibraryPicker();
    });

    undoBtn?.addEventListener('click', undo);
    redoBtn?.addEventListener('click', redo);

    // Khởi tạo nội dung ban đầu và lịch sử Undo/Redo
    canvas.innerHTML = normalizeInitialContent(initialValue);
    hydrateFigures();
    commitHistory(true);

    return {
      getValue: getSerializedHtml,
      getPlainText: () => (canvas.textContent || '').trim(),
      hasContent: () => Boolean((canvas.textContent || '').trim() || canvas.querySelector('figure img')),
      setValue(html) {
        canvas.innerHTML = normalizeInitialContent(html);
        selectedFigure = null;
        hydrateFigures();
        commitHistory();
      },
      undo,
      redo,
      focus: () => canvas.focus()
    };
  }

  A.RichTextEditor = {
    create,
    sanitizeHtml,
    normalizeInitialContent
  };
})(window.HunaAdmin);
