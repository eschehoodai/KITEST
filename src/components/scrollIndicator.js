// ═══════════════════════════════════════════
// Scroll Indicator Component
// Handles fade-out on scroll and interactivity
// ═══════════════════════════════════════════

export default class ScrollIndicator {
  constructor() {
    this.el = document.getElementById('scroll-indicator');
    if (!this.el) return;

    this._bindEvents();
  }

  _bindEvents() {
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const heroHeight = window.innerHeight;
          const progress = Math.min(scrollY / (heroHeight * 0.5), 1);

          this.el.style.opacity = `${1 - progress}`;
          this.el.style.transform = `translateX(-50%) translateY(${progress * 20}px)`;

          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    // Click to scroll
    this.el.addEventListener('click', () => {
      window.scrollTo({
        top: window.innerHeight,
        behavior: 'smooth',
      });
    });

    this.el.style.cursor = 'pointer';
  }
}