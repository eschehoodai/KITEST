// ═══════════════════════════════════════════
// Showreel Section — Horizontal Scroll & Parallax
// GSAP ScrollTrigger pinned horizontal scroll
// ═══════════════════════════════════════════

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default class ShowreelSection {
  constructor() {
    this.track = document.getElementById('showreel-track');
    this.progressFill = document.getElementById('progress-fill');
    this.progressText = document.querySelector('.progress-text');
    this.cards = document.querySelectorAll('.project-card');
    this.imageReveals = document.querySelectorAll('.project-image-reveal');
    this.titles = document.querySelectorAll('.project-title');

    if (!this.track || !this.cards.length) return;

    this._initHorizontalScroll();
    this._initImageReveals();
    this._initTitleParallax();
    this._initCardAnimations();
  }

  _initHorizontalScroll() {
    const trackWidth = this.track.scrollWidth;
    const viewportWidth = window.innerWidth;
    const scrollDistance = -(trackWidth - viewportWidth + 80); // + 2rem padding on each side

    // Set track width so it doesn't wrap
    this.track.style.width = `${trackWidth}px`;

    // Master horizontal scroll timeline
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#showreel',
        start: 'top top',
        end: () => `+=${trackWidth - viewportWidth + 80}`,
        pin: true,
        anticipatePin: 1,
        scrub: 1,
        invalidateOnRefresh: true,
      },
      defaults: { ease: 'none' },
    });

    tl.to(this.track, {
      x: scrollDistance,
      duration: 1,
    });

    // Progress bar
    if (this.progressFill) {
      tl.to(this.progressFill, {
        width: '100%',
        duration: 1,
      }, 0);

      // Update text
      ScrollTrigger.create({
        trigger: '#showreel',
        start: 'top top',
        end: () => `+=${trackWidth - viewportWidth + 80}`,
        scrub: 1,
        onUpdate: (self) => {
          if (this.progressText) {
            this.progressText.textContent = `${Math.round(self.progress * 100)}%`;
          }
        },
      });
    }
  }

  _initImageReveals() {
    this.imageReveals.forEach((reveal, i) => {
      const img = reveal.querySelector('.project-image');
      if (!img) return;

      // Set initial state — clipped
      gsap.set(reveal, {
        clipPath: 'inset(0 100% 0 0)',
      });

      // Reveal on card entering viewport
      ScrollTrigger.create({
        trigger: this.cards[i],
        start: 'right 95%',
        end: 'right 30%',
        scrub: 1.5,
        onUpdate: (self) => {
          const progress = self.progress;
          const insetLeft = (1 - progress) * 100;
          gsap.set(reveal, {
            clipPath: `inset(0 ${insetLeft}% 0 0)`,
          });
        },
      });

      // Parallax on image — subtle movement
      ScrollTrigger.create({
        trigger: this.cards[i],
        start: 'left right',
        end: 'right left',
        scrub: 1,
        onUpdate: (self) => {
          if (img) {
            const x = (self.progress - 0.5) * 30;
            gsap.set(img, { x });
          }
        },
      });
    });
  }

  _initTitleParallax() {
    // Titles move faster than cards for depth effect
    this.titles.forEach((title, i) => {
      ScrollTrigger.create({
        trigger: this.cards[i],
        start: 'left right',
        end: 'right left',
        scrub: 1.5,
        onUpdate: (self) => {
          const offset = (self.progress - 0.5) * 60;
          gsap.set(title, { x: offset, opacity: 0.6 + self.progress * 0.4 });
        },
      });
    });
  }

  _initCardAnimations() {
    // Entrance stagger: cards slide in from below
    this.cards.forEach((card, i) => {
      ScrollTrigger.create({
        trigger: card,
        start: 'right 100%',
        end: 'right 40%',
        scrub: 1.5,
        onUpdate: (self) => {
          const p = self.progress;
          gsap.set(card, {
            y: (1 - p) * 80,
            opacity: 0.3 + p * 0.7,
          });
        },
      });
    });
  }
}