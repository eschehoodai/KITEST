// ═══════════════════════════════════════════
// VisualFlow Studio — Main Entry
// ═══════════════════════════════════════════

import FluidBackground from './effects/fluidBackground.js';
import CursorEffect from './effects/cursorEffect.js';
import ChromTextEffect from './effects/chromText.js';
import ScrollIndicator from './components/scrollIndicator.js';
import ShowreelSection from './components/showreel.js';

// ── Initialise only when DOM is ready ──
document.addEventListener('DOMContentLoaded', () => {
  console.log('✨ VisualFlow Studio — Engineering Art in Motion');
  console.log('📡 Effects: Fluid WebGL | Chrom Typography | Custom Cursor');

  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    // Graceful degradation: just show styled hero, no heavy effects
    document.body.classList.add('reduced-motion');
    return;
  }

  // ── Fluid Background (WebGL Three.js Shader) ──
  const canvas = document.getElementById('fluid-canvas');
  let fluidBg = null;
  if (canvas) {
    fluidBg = new FluidBackground(canvas);
  }

  // ── Custom Cursor ──
  const cursor = new CursorEffect();

  // ── Chrom-Text Effect ──
  const chromText = new ChromTextEffect();

  // ── Scroll Indicator ──
  const scrollIndicator = new ScrollIndicator();

  // ── CTA Button Click ──
  const ctaBtn = document.getElementById('hero-cta-btn');
  if (ctaBtn) {
    ctaBtn.addEventListener('click', () => {
      window.scrollTo({
        top: window.innerHeight,
        behavior: 'smooth',
      });
    });
  }

  // ── Showreel Section (GSAP Horizontal Scroll) ──
  const showreel = new ShowreelSection();

  // ── Expose for cleanup (if needed) ──
  window.__VFS_EFFECTS = { fluidBg, cursor, chromText, scrollIndicator, showreel };
});