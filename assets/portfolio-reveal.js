(() => {
  if (!('IntersectionObserver' in window)) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const selector = 'main > section, main .skills-card, main #projects .section-placeholder, main #certificates .community-card, main figure';

  function initialize() {
    if (!document.querySelector('main') || motion.matches) return false;

    const reveal = (element, animate) => {
      observer.unobserve(element);
      element.classList.remove('portfolio-reveal-pending');
      if (animate) element.classList.add('portfolio-revealed');
    };

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) reveal(target, true);
      }
    }, { threshold: 0 });

    for (const element of document.querySelectorAll(selector)) {
      if (element.getBoundingClientRect().top <= window.innerHeight) continue;
      element.classList.add('portfolio-reveal-pending');
      observer.observe(element);
    }

    document.addEventListener('focusin', ({ target }) => {
      for (let node = target; node instanceof Element; node = node.parentElement) {
        if (node.classList.contains('portfolio-reveal-pending')) reveal(node, false);
      }
    });

    return true;
  }

  if (motion.matches || initialize()) return;
  const waitForHomepage = new MutationObserver(() => {
    if (motion.matches || initialize()) waitForHomepage.disconnect();
  });
  waitForHomepage.observe(document.body, { childList: true, subtree: true });
})();
