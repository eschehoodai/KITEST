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
    this.magneticTargets = [];
    this.magneticOffset = { x: 0, y: 0 };
    this.smoothMagneticOffset = { x: 0, y: 0 };
    this.magneticStrength = 0.4;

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

  _rebindInteractiveElements() {
    // Re-query all interactive elements (in case DOM changed)
    document.querySelectorAll('a, button, [data-cursor]').forEach((el) => {
      if (el.dataset._cursorBound) return;
      el.dataset._cursorBound = 'true';

      el.addEventListener('mouseenter', () => {
        this.targetSize = 40;
        this.cursor.style.borderColor = 'rgba(0, 242, 255, 0.9)';
        this.cursor.style.background = 'rgba(0, 242, 255, 0.08)';
        this.cursor.style.backdropFilter = 'blur(4px)';
        this.cursor.style.WebkitBackdropFilter = 'blur(4px)';

        // Magnetic target?
        if (el.dataset.cursor === 'magnetic') {
          this.magneticTargets.push(el);
        }
      });

      el.addEventListener('mouseleave', () => {
        this.targetSize = 20;
        this.cursor.style.borderColor = 'rgba(0, 242, 255, 0.6)';
        this.cursor.style.background = 'rgba(0, 242, 255, 0.04)';
        this.cursor.style.backdropFilter = 'blur(2px)';
        this.cursor.style.WebkitBackdropFilter = 'blur(2px)';

        // Remove from magnetic targets
        const idx = this.magneticTargets.indexOf(el);
        if (idx !== -1) this.magneticTargets.splice(idx, 1);
      });
    });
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

    // Initial bind
    this._rebindInteractiveElements();
  }

  _getMagneticAttraction() {
    if (this.magneticTargets.length === 0) {
      return { x: 0, y: 0 };
    }

    // Use the nearest magnetic target
    let nearest = null;
    let nearestDist = Infinity;

    for (const target of this.magneticTargets) {
      const rect = target.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(this.mouse.x - cx, this.mouse.y - cy);

      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = { cx, cy, dist };
      }
    }

    if (!nearest || nearest.dist > 200) return { x: 0, y: 0 };

    // Magnetic pull toward center — stronger when closer
    const strength = (1 - nearest.dist / 200) * this.magneticStrength;
    return {
      x: (nearest.cx - this.mouse.x) * strength,
      y: (nearest.cy - this.mouse.y) * strength,
    };
  }

  _render() {
    // Re-bind interactive elements periodically (for dynamically added ones)
    this._rebindInteractiveElements();

    // Smooth position
    this.smoothPos.x += (this.mouse.x - this.smoothPos.x) * 0.15;
    this.smoothPos.y += (this.mouse.y - this.smoothPos.y) * 0.15;

    // Magnetic offset
    const magnetic = this._getMagneticAttraction();
    this.smoothMagneticOffset.x += (magnetic.x - this.smoothMagneticOffset.x) * 0.1;
    this.smoothMagneticOffset.y += (magnetic.y - this.smoothMagneticOffset.y) * 0.1;

    // Size lerp
    this.size += (this.targetSize - this.size) * 0.1;

    // Update cursor ring with magnetic offset
    const cx = this.smoothPos.x + this.smoothMagneticOffset.x - this.size / 2;
    const cy = this.smoothPos.y + this.smoothMagneticOffset.y - this.size / 2;
    this.cursor.style.width = `${this.size}px`;
    this.cursor.style.height = `${this.size}px`;
    this.cursor.style.transform = `translate(${cx}px, ${cy}px)`;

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