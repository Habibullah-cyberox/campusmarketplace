/**
 * Campus Marketplace - Main JavaScript
 * Handles: Lenis smooth scroll, GSAP animations, custom cursor, page loader
 */

import { showToast } from './core-interactions.js';

// ============================================
// LENIS SMOOTH SCROLL
// ============================================
let lenis = null;

function initLenis() {
  if (typeof Lenis !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // GSAP ScrollTrigger integration
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      ScrollTrigger.scrollerProxy(document.body, {
        scrollTop(value) {
          return arguments.length ? lenis.scrollTo(value, { immediate: true }) : lenis.scroll;
        },
        getBoundingClientRect() {
          return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
        },
        pinType: document.body.style.transform ? 'transform' : 'fixed'
      });
      ScrollTrigger.addEventListener('refresh', () => lenis.resize());
      ScrollTrigger.refresh();
    }
  }
}

// ============================================
// CUSTOM CURSOR
// ============================================
function initCustomCursor() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 768) return;

  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  cursor.innerHTML = `
    <div class="cursor-dot"></div>
    <div class="cursor-ring"></div>
  `;
  document.body.appendChild(cursor);

  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');

  let mouseX = 0, mouseY = 0;
  let dotX = 0, dotY = 0;
  let ringX = 0, ringY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    dotX += (mouseX - dotX) * 0.3;
    dotY += (mouseY - dotY) * 0.3;
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;

    dot.style.transform = `translate(${dotX}px, ${dotY}px)`;
    ring.style.transform = `translate(${ringX}px, ${ringY}px)`;

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Cursor interactions
  const interactiveElements = 'a, button, .btn, .card, .category-card, .featured-card, .testimonial-card, .stat-card, input, select, textarea, [role="button"]';

  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactiveElements)) {
      cursor.classList.add('cursor-hover');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactiveElements)) {
      cursor.classList.remove('cursor-hover');
    }
  });

  document.addEventListener('mousedown', () => cursor.classList.add('cursor-click'));
  document.addEventListener('mouseup', () => cursor.classList.remove('cursor-click'));

  // Add cursor styles
  if (!document.getElementById('cursor-styles')) {
    const style = document.createElement('style');
    style.id = 'cursor-styles';
    style.textContent = `
      .custom-cursor {
        position: fixed;
        top: 0; left: 0;
        pointer-events: none;
        z-index: 9999;
        mix-blend-mode: difference;
      }
      .cursor-dot {
        position: absolute;
        width: 8px; height: 8px;
        background: #ff3d81;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        transition: width 0.2s, height 0.2s;
      }
      .cursor-ring {
        position: absolute;
        width: 40px; height: 40px;
        border: 2px solid #8b3dff;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        transition: width 0.3s, height 0.3s, border-color 0.3s;
      }
      .custom-cursor.cursor-hover .cursor-dot {
        width: 12px; height: 12px;
        background: #8b3dff;
      }
      .custom-cursor.cursor-hover .cursor-ring {
        width: 60px; height: 60px;
        border-color: #ff3d81;
      }
      .custom-cursor.cursor-click .cursor-dot {
        width: 6px; height: 6px;
      }
      .custom-cursor.cursor-click .cursor-ring {
        width: 30px; height: 30px;
      }
      @media (max-width: 767px) {
        .custom-cursor { display: none !important; }
      }
    `;
    document.head.appendChild(style);
  }
}

// ============================================
// GSAP ANIMATIONS
// ============================================
function initGSAPAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // Hero title word-by-word animation
  gsap.utils.toArray('.hero-title .word').forEach((word, i) => {
    gsap.fromTo(word,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay: i * 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.hero-title',
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  // Hero subtitle
  gsap.fromTo('.hero-subtitle',
    { opacity: 0, y: 30 },
    {
      opacity: 1,
      y: 0,
      duration: 0.8,
      delay: 0.3,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.hero-subtitle',
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      }
    }
  );

  // Search bar entrance
  gsap.fromTo('.search-bar-glass',
    { opacity: 0, y: 40, scale: 0.95 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 1,
      delay: 0.6,
      ease: 'elastic.out(1, 0.5)',
      scrollTrigger: {
        trigger: '.search-bar-floating',
        start: 'top 90%',
        toggleActions: 'play none none reverse'
      }
    }
  );

  // Category cards stagger
  gsap.utils.toArray('.category-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, y: 40, scale: 0.9 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.6,
        delay: i * 0.08,
        ease: 'back.out(1.5)',
        scrollTrigger: {
          trigger: '.category-row',
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  // Section headers
  gsap.utils.toArray('.section-header').forEach(header => {
    gsap.fromTo(header,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: header,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  // Featured cards
  gsap.utils.toArray('.featured-card, .listing-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        delay: i * 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  // Stat cards with counter animation
  gsap.utils.toArray('.stat-card').forEach((card, i) => {
    const valueEl = card.querySelector('.stat-value');
    const targetValue = parseFloat(valueEl?.dataset.target || '0');

    gsap.fromTo(card,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        delay: i * 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
          onEnter: () => animateCounter(valueEl, targetValue)
        }
      }
    );
  });

  // How it works steps
  gsap.utils.toArray('.step-item').forEach((step, i) => {
    gsap.fromTo(step,
      { opacity: 0, y: 60 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay: i * 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: step,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  // Testimonial cards
  gsap.utils.toArray('.testimonial-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, y: 50, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        delay: i * 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  // FAQ items
  gsap.utils.toArray('.faq-item').forEach((item, i) => {
    gsap.fromTo(item,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        delay: i * 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  // Newsletter
  gsap.fromTo('.newsletter-content > *',
    { opacity: 0, y: 30 },
    {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.newsletter',
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      }
    }
  );

  // Footer
  gsap.utils.toArray('.footer-brand, .footer-links-column').forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        delay: i * 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  // Parallax elements
  gsap.utils.toArray('[data-parallax]').forEach(el => {
    const speed = parseFloat(el.dataset.parallax) || 0.5;
    gsap.to(el, {
      yPercent: -50 * speed,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });
}

function animateCounter(element, target) {
  if (!element || element.dataset.animated === 'true') return;
  element.dataset.animated = 'true';

  const duration = 2000;
  const startTime = performance.now();
  const isDecimal = target % 1 !== 0;
  const suffix = element.dataset.suffix || '';

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    const current = target * eased;
    element.textContent = isDecimal ? current.toFixed(1) + suffix : Math.floor(current).toLocaleString() + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = isDecimal ? target.toFixed(1) + suffix : target.toLocaleString() + suffix;
    }
  }
  requestAnimationFrame(update);
}

// ============================================
// VANILLA TILT INIT
// ============================================
function initVanillaTilt() {
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
      max: 15,
      speed: 400,
      glare: true,
      'max-glare': 0.3,
      perspective: 1000,
      scale: 1.02,
      transition: true,
      reset: true
    });
  }
}

// ============================================
// SEARCH BAR INTERACTIONS
// ============================================
function initSearchBar() {
  const searchBar = document.querySelector('.search-bar-glass');
  const searchInput = document.querySelector('.search-input');

  if (!searchBar || !searchInput) return;

  searchInput.addEventListener('focus', () => {
    searchBar.style.transform = 'scale(1.01)';
  });

  searchInput.addEventListener('blur', () => {
    searchBar.style.transform = '';
  });

  // Keyboard navigation for selects
  document.querySelectorAll('.search-select').forEach(select => {
    select.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select.click();
      }
    });
  });
}

// ============================================
// FAQ ACCORDION
// ============================================
function initFAQAccordion() {
  document.querySelectorAll('.faq-question').forEach(button => {
    button.addEventListener('click', () => {
      const item = button.closest('.faq-item');
      const isActive = item.classList.contains('active');

      // Close all other items
      document.querySelectorAll('.faq-item.active').forEach(activeItem => {
        if (activeItem !== item) {
          activeItem.classList.remove('active');
        }
      });

      // Toggle current item
      item.classList.toggle('active', !isActive);
    });
  });
}

// ============================================
// LOADING STATE
// ============================================
function showPageLoader() {
  const loader = document.createElement('div');
  loader.id = 'page-loader';
  loader.innerHTML = `
    <div class="loader-cube">
      <div class="loader-face loader-front"></div>
      <div class="loader-face loader-back"></div>
      <div class="loader-face loader-right"></div>
      <div class="loader-face loader-left"></div>
      <div class="loader-face loader-top"></div>
      <div class="loader-face loader-bottom"></div>
    </div>
  `;
  document.body.appendChild(loader);

  if (!document.getElementById('loader-styles')) {
    const style = document.createElement('style');
    style.id = 'loader-styles';
    style.textContent = `
      #page-loader {
        position: fixed;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--color-bg-primary);
        z-index: 10000;
        transition: opacity 0.5s, visibility 0.5s;
      }
      #page-loader.hidden { opacity: 0; visibility: hidden; }
      .loader-cube {
        width: 60px;
        height: 60px;
        position: relative;
        transform-style: preserve-3d;
        animation: cubeRotate 2s ease-in-out infinite;
      }
      .loader-face {
        position: absolute;
        width: 60px;
        height: 60px;
        border: 2px solid var(--color-primary-start);
        border-radius: 8px;
        background: linear-gradient(135deg, rgba(255,61,129,0.1), rgba(139,61,255,0.1));
        backdrop-filter: blur(10px);
      }
      .loader-front  { transform: rotateY(0deg) translateZ(30px); }
      .loader-back   { transform: rotateY(180deg) translateZ(30px); }
      .loader-right  { transform: rotateY(90deg) translateZ(30px); }
      .loader-left   { transform: rotateY(-90deg) translateZ(30px); }
      .loader-top    { transform: rotateX(90deg) translateZ(30px); }
      .loader-bottom { transform: rotateX(-90deg) translateZ(30px); }
      @keyframes cubeRotate {
        0%, 100% { transform: rotateX(0) rotateY(0); }
        25% { transform: rotateX(90deg) rotateY(0); }
        50% { transform: rotateX(90deg) rotateY(90deg); }
        75% { transform: rotateX(0) rotateY(90deg); }
      }
    `;
    document.head.appendChild(style);
  }

  return loader;
}

function hidePageLoader() {
  const loader = document.getElementById('page-loader');
  if (loader) {
    loader.classList.add('hidden');
    setTimeout(() => loader.remove(), 500);
  }
}

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  // Show loader immediately
  showPageLoader();

  // Initialize all components
  initLenis();
  initCustomCursor();
  initSearchBar();
  initFAQAccordion();
  initVanillaTilt();

  // Initialize GSAP after a short delay to ensure DOM is ready
  setTimeout(() => {
    initGSAPAnimations();
    hidePageLoader();
  }, 100);

  // Handle resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (lenis) lenis.resize();
      ScrollTrigger?.refresh();
    }, 250);
  });
});

// Export for use in other modules
export { showToast, showPageLoader, hidePageLoader, lenis };