// ═══════════════════════════════════════════
// Chrom-Text Effect Module
// Creates a subtle parallax/wave displacement on
// the hero title based on mouse position
// ═══════════════════════════════════════════

export default class ChromTextEffect {
  constructor() {
    this.lines = document.querySelectorAll('.title-line');
    this.chromTexts = document.querySelectorAll('.chrom-text');
    this.mouse = { x: 0.5, y: 0.5 };

    if (!this.lines.length) return;

    this._bindEvents();
    this._render();
  }

  _bindEvents() {
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      this.mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      if (touch) {
        this.mouse.x = (touch.clientX / window.innerWidth - 0.5) * 2;
        this.mouse.y = (touch.clientY / window.innerHeight - 0.5) * 2;
      }
    }, { passive: true });
  }

  _render() {
    this.chromTexts.forEach((el, i) => {
      // Subtle shift toward mouse
      const speed = 0.02 + i * 0.01;
      const shiftX = this.mouse.x * speed * 30;
      const shiftY = this.mouse.y * speed * 15;
      el.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0)`;
    });

    // Stagger effect on title lines
    this.lines.forEach((line, i) => {
      const speed = 0.01 + i * 0.005;
      const rotateX = -this.mouse.y * speed * 8;
      const rotateY = this.mouse.x * speed * 8;
      line.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    this.rafId = requestAnimationFrame(() => this._render());
  }

  dispose() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }
}