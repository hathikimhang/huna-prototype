(function () {
  const SECTION_MEDIA = {
    apparel: {
      image: {
        src: 'https://lh3.googleusercontent.com/aida/ALJJyrBhY4yivTzyI5jPGa-8uLL5u2mTNwgonflv0jnyE6_fOuVEPgqDnDtzKuh31XjR8f-D9Q6Cf8RLfnE9faq1zR8_pVycs30fBtQIA9GfhO4UXVcr9a9lU2b4X3TjD9xMwzweBt5uudO6CAj-yxSXHgjY8Uf5n1qlZUeRvjQgndpcqRHIubB-lW5thAnM4EYEsZkR9gwnnfCmqg27mPrMG2WI5tXcRpg6a1g-wMO2loyct0d2UKDKcaNMYM10JZixsA',
        alt: 'Minh họa hướng dẫn thử trang phục bằng hình ảnh tại Huna'
      },
      camera: {
        src: 'https://lh3.googleusercontent.com/aida/ALJJyrAFYoIVBqF8RZSijDjwo8qnWvL_AV2lLYVwMXlS4ENJSfjygD5XYO3aR4gD11bytTEU0rtGtkeuE5URO5f4lOqdPPKLOuQB6NM8wHlLPaiGMD4-nb_0mgYWXAt5t7w68t0CDh9tjA1kjHKBhKXoWsOWtTCoOu2P59AWFM--wcGx3aclCDFZUctkwqJYz5qhfgiCUNx4KJgVq5f7rF3uP15dm9Xr1rFTO1fJMiU6PfCuZYMH-ONTdHxGYH3wyu8n',
        alt: 'Minh họa hướng dẫn thử trang phục bằng Camera tại Huna'
      }
    },
    jewelry: {
      image: {
        src: 'https://lh3.googleusercontent.com/aida/ALJJyrA1kxYGVWcvvp09IE_e0t1mgznZmCE9Pp3b4eKvNDbCIGC-JRL-mf29JxtJ5mG2w4_rZ2zIDYAVMIMbsWFNL9KWMok_X0cT5VUKXoIwH6j8pgbxICB4JYZw8xYjwSSyWM866xhVZ99LkBZfJJx-ao5YM7vntV6DayxdvvuDV41ZzbstWa1_VrzKwe9rgoWKPXpmitSbGor3hoH2UOq1Lh0cVK7JWGHm4ci1FLqT49MAQzyNtsPqjRw-TJAlPX_T2zg',
        alt: 'Minh họa hướng dẫn thử trang sức bằng hình ảnh tại Huna'
      },
      camera: {
        src: 'https://lh3.googleusercontent.com/aida/ALJJyrBCE48bnb4c5R81aoA1F-V6AWT-ZCdJ1yjFN3VzW0Gz8C7MAeElcFlnaTc6eQU9soPC-caG8dT3K4LxIMwAmeBCZHiMe0mQt1xgE7mz13hxEr7W1zMY-_8e6piC4m3mDIpFNDlIdEb10ujT3C7R7e8nEjjGP4HRfdyz1GRf7G5jQhb_82-1wineBnnH69qifhvjaVaT7_GCHWj6i3R6o8wefeGn_DkV3zv-XLaSPzBfbSJcXk8bKNiRB4aFuTU1m56Ohw',
        alt: 'Minh họa hướng dẫn thử trang sức bằng Camera tại Huna'
      }
    },
    combo: {
      image: {
        src: 'https://lh3.googleusercontent.com/aida/ALJJyrB_oor0EmghArChDrRd9CzUiA9ZSCkC-c43XuHClqdWeoDTqyyzKGpFf0YoAesRRZSRnnGamQj2uWBjeDXbktaUPyN3NmCWdmWy3UmMrT-ZGAYig9ebWT9-opFDACVYplkvYdwkN-nBz5rdeF163OnDRnT0_kcpPx_7RzZCR-6H-q0q2_CSnPd87xXOA49n687EQR0TZH0MaONiJY_4--_EuJI7X9LS1gNETn17fcB0zJ-pIN_n6cD2gi0VBuT9',
        alt: 'Minh họa hướng dẫn thử kết hợp trang phục và trang sức bằng hình ảnh tại Huna'
      },
      camera: {
        src: 'https://lh3.googleusercontent.com/aida/ALJJyrAmh7R7EQGLvbqE_0knfEmyx4aEmyaZhZGkZlbJquaLoeyeBo-MeAjrovP-S18amohxThnKMWUiWG4SALF4j0deMfIs3UssJ6mS1r7FZXtSl-A64Z1tkl0vao_ciQbIktrOns28aHocIo7fIxCwQr-lkDHS3aLgjB3pnh3MZi0q6aB1b4wK44B2r8V-IJp_uQNGXC0F1UDgkRP_mEsPGIGKGd9KXODiAUSm7D6UgZXf7vQNy0iTR1kv2f-4DJmQq9g',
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
