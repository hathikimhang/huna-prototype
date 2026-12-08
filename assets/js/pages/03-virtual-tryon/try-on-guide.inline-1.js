(function () {
  const SECTION_MEDIA = {
    apparel: {
      image: {
        src: '/assets/images/products/clothing/woman-blazer-pexels-7578401.webp',
        alt: 'Minh họa hướng dẫn thử trang phục bằng hình ảnh tại Huna'
      },
      camera: {
        src: '/assets/images/virtual-tryon/online-shopping-pexels-7007174.webp',
        alt: 'Minh họa hướng dẫn thử trang phục bằng Camera tại Huna'
      }
    },
    jewelry: {
      image: {
        src: '/assets/images/products/jewelry/pearl-earrings-pexels-36823005.webp',
        alt: 'Minh họa hướng dẫn thử trang sức bằng hình ảnh tại Huna'
      },
      camera: {
        src: '/assets/images/virtual-tryon/jewelry-model-pexels-14030665.webp',
        alt: 'Minh họa hướng dẫn thử trang sức bằng Camera tại Huna'
      }
    },
    combo: {
      image: {
        src: '/assets/images/virtual-tryon/jewelry-model-pexels-14030665.webp',
        alt: 'Minh họa hướng dẫn thử kết hợp trang phục và trang sức bằng hình ảnh tại Huna'
      },
      camera: {
        src: '/assets/images/collections/linen-clothing-pexels-6461325.webp',
        alt: 'Minh họa hướng dẫn thử kết hợp trang phục và trang sức bằng Camera tại Huna'
      }
    }
  };

  const methodTabs = document.querySelectorAll('[data-component-variant="method-switch"]');
  methodTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const section = tab.getAttribute('data-section');
      const method = tab.getAttribute('data-method');

      const siblingTabs = document.querySelectorAll(`[data-component-variant="method-switch"][data-section="${section}"]`);
      siblingTabs.forEach((btn) => {
        const isSelected = btn === tab;
        btn.setAttribute('aria-selected', String(isSelected));
        btn.setAttribute('data-component-id', isSelected ? 'method-tab-active' : 'method-tab-inactive');
        btn.classList.toggle('bg-light-on-surface', isSelected);
        btn.classList.toggle('text-light-on-primary-container', isSelected);
        btn.classList.toggle('bg-transparent', !isSelected);
        btn.classList.toggle('text-light-on-surface-variant', !isSelected);
      });

      const imgPanel = document.getElementById(`${section}-panel-image`);
      const camPanel = document.getElementById(`${section}-panel-camera`);
      if (imgPanel && camPanel) {
        if (method === 'image') {
          imgPanel.classList.remove('hidden');
          imgPanel.classList.add('flex');
          camPanel.classList.add('hidden');
          camPanel.classList.remove('flex');
        } else {
          camPanel.classList.remove('hidden');
          camPanel.classList.add('flex');
          imgPanel.classList.add('hidden');
          imgPanel.classList.remove('flex');
        }
      }

      const guideImg = document.getElementById(`${section}-guide-image`);
      if (guideImg && SECTION_MEDIA[section] && SECTION_MEDIA[section][method]) {
        guideImg.src = SECTION_MEDIA[section][method].src;
        guideImg.alt = SECTION_MEDIA[section][method].alt;
      }
    });
  });

  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const answerId = trigger.getAttribute('aria-controls');
      const answerEl = document.getElementById(answerId);
      const chevron = trigger.querySelector('.faq-chevron');

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (answerEl) {
        answerEl.classList.toggle('hidden', isExpanded);
      }
      if (chevron) {
        chevron.classList.toggle('rotate-180', !isExpanded);
      }
    });
  });
})();
