// ═══════════════════════════════════════════
// Custom Cursor Effect
// Liquid trail circle cursor with hover scaling
// ═══════════════════════════════════════════

export default class CursorEffect {
  constructor() {
    this.cursor = null;
    this.trail = [];
    this.trailCount = 12;
    this.mouse = { x: -100, y: -100 };
    this.prevMouse = { x: -100, y: -100 };
    this.smoothPos = { x: -100, y: -100 };
    this.size = 20;
    this.targetSize = 20;
    this.hovered = false;

    this._init();
  }

  _init() {
    // Cursor ring
    this.cursor = document.createElement('div');
    this.cursor.className = 'custom-cursor';
    Object.assign(this.cursor.style, {
      position: 'fixed',
      pointerEvents: 'none',
      zIndex: '99999',
      width: '20px',
      height: '20px',
      borderRadius: '50%',
      border: '1.5px solid rgba(0, 242, 255, 0.6)',
      background: 'rgba(0, 242, 255, 0.04)',
      transform: 'translate(-50%, -50%)',
      transition: 'width 0.3s cubic-bezier(0.19, 1, 0.22, 1), height 0.3s cubic-bezier(0.19, 1, 0.22, 1), border-color 0.3s ease, background 0.3s ease',
      willChange: 'transform',
      backdropFilter: 'blur(2px)',
      WebkitBackdropFilter: 'blur(2px)',
    });
    document.body.appendChild(this.cursor);

    // Hide default cursor on body
    document.body.style.cursor = 'none';

    // Trail dots
    for (let i = 0; i < this.trailCount; i++) {
      const dot = document.createElement('div');
      const scale = 1 - (i / this.trailCount) * 0.7;
      Object.assign(dot.style, {
        position: 'fixed',
        pointerEvents: 'none',
        zIndex: '99998',
        width: `${4 * scale}px`,
        height: `${4 * scale}px`,
        borderRadius: '50%',
        background: `rgba(0, 242, 255, ${0.15 * scale})`,
        transform: 'translate(-50%, -50%)',
        willChange: 'transform',
        transition: 'opacity 0.3s ease',
      });
      document.body.appendChild(dot);
      this.trail.push({ el: dot, x: -100, y: -100 });
    }

    // Events
    this._bindEvents();

    // Start render loop
    this._render();
  }

  _bindEvents() {
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
      this.mouse.x = -100;
      this.mouse.y = -100;
    });

    // Hover targets — interactive elements
    document.querySelectorAll('a, button, [data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        this.targetSize = 40;
        this.cursor.style.borderColor = 'rgba(0, 242, 255, 0.9)';
        this.cursor.style.background = 'rgba(0, 242, 255, 0.08)';
        this.cursor.style.backdropFilter = 'blur(4px)';
        this.cursor.style.WebkitBackdropFilter = 'blur(4px)';
      });
      el.addEventListener('mouseleave', () => {
        this.targetSize = 20;
        this.cursor.style.borderColor = 'rgba(0, 242, 255, 0.6)';
        this.cursor.style.background = 'rgba(0, 242, 255, 0.04)';
        this.cursor.style.backdropFilter = 'blur(2px)';
        this.cursor.style.WebkitBackdropFilter = 'blur(2px)';
      });
    });
  }

  _render() {
    // Smooth position
    this.smoothPos.x += (this.mouse.x - this.smoothPos.x) * 0.15;
    this.smoothPos.y += (this.mouse.y - this.smoothPos.y) * 0.15;

    // Size lerp
    this.size += (this.targetSize - this.size) * 0.1;

    // Update cursor ring
    this.cursor.style.width = `${this.size}px`;
    this.cursor.style.height = `${this.size}px`;
    this.cursor.style.transform = `translate(${this.smoothPos.x - this.size / 2}px, ${this.smoothPos.y - this.size / 2}px)`;

    // Update trail — each dot follows the previous
    this.trail[0].x = this.mouse.x;
    this.trail[0].y = this.mouse.y;

    for (let i = 1; i < this.trail.length; i++) {
      const prev = this.trail[i - 1];
      const curr = this.trail[i];
      curr.x += (prev.x - curr.x) * 0.08;
      curr.y += (prev.y - curr.y) * 0.08;
    }

    // Render trail dots
    for (let i = 0; i < this.trail.length; i++) {
      const dot = this.trail[i];
      if (this.mouse.x === -100) {
        dot.el.style.opacity = '0';
      } else {
        dot.el.style.opacity = '';
        dot.el.style.transform = `translate(${dot.x}px, ${dot.y}px)`;
      }
    }

    this.rafId = requestAnimationFrame(() => this._render());
  }

  dispose() {
    document.body.style.cursor = '';
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.cursor) this.cursor.remove();
    this.trail.forEach((t) => t.el.remove());
  }
}