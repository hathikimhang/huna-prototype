(function () {
  const tocToggle = document.getElementById('toc-mobile-toggle');
  const tocNav = document.getElementById('toc-nav');
  const tocLinks = document.querySelectorAll('.toc-link');

  tocToggle.addEventListener('click', () => {
    if (window.innerWidth >= 1024) return;
    const expanded = tocToggle.getAttribute('aria-expanded') === 'true';
    tocToggle.setAttribute('aria-expanded', String(!expanded));
    tocNav.classList.toggle('hidden', expanded);
  });

  tocLinks.forEach((link) => {
    link.addEventListener('click', () => {
      tocLinks.forEach((l) => {
        l.classList.remove('border-light-primary', 'font-semibold', 'text-light-on-surface');
        l.classList.add('border-transparent', 'text-light-on-surface-variant');
      });
      link.classList.remove('border-transparent', 'text-light-on-surface-variant');
      link.classList.add('border-light-primary', 'font-semibold', 'text-light-on-surface');
    });
  });
})();
