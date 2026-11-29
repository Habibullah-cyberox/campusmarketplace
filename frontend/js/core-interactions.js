/**
 * Core Interactions - Shared across all pages
 * Handles: Theme toggle, User dropdown, Mobile menu, Search toggle, Modals, Toast notifications
 */

// ============================================
// THEME TOGGLE
// ============================================
function initThemeToggle() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  // Check for saved theme or system preference
  const savedTheme = localStorage.getItem('theme');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (systemDark ? 'dark' : 'light');

  document.documentElement.setAttribute('data-theme', initialTheme);
  updateThemeIcon(initialTheme);

  toggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);

    // Animate toggle
    toggle.style.transform = 'scale(0.9) rotate(180deg)';
    setTimeout(() => toggle.style.transform = '', 300);
  });

  function updateThemeIcon(theme) {
    const sunIcon = toggle.querySelector('.sun-icon');
    const moonIcon = toggle.querySelector('.moon-icon');
    if (sunIcon && moonIcon) {
      if (theme === 'dark') {
        sunIcon.style.display = 'block';
        moonIcon.style.display = 'none';
      } else {
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
      }
    }
  }

  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
      const newTheme = e.matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', newTheme);
      updateThemeIcon(newTheme);
    }
  });
}

// ============================================
// USER DROPDOWN
// ============================================
function initUserDropdown() {
  const avatarBtn = document.getElementById('avatar-btn');
  const userDropdown = document.getElementById('user-dropdown');
  const userMenu = document.getElementById('user-menu');
  const logoutBtn = document.getElementById('logout-btn');

  if (!avatarBtn || !userDropdown) return;

  // Toggle dropdown
  avatarBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isExpanded = avatarBtn.getAttribute('aria-expanded') === 'true';
    avatarBtn.setAttribute('aria-expanded', !isExpanded);
    userDropdown.style.display = isExpanded ? 'none' : 'grid';
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!userMenu?.contains(e.target)) {
      avatarBtn.setAttribute('aria-expanded', 'false');
      userDropdown.style.display = 'none';
    }
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      avatarBtn.setAttribute('aria-expanded', 'false');
      userDropdown.style.display = 'none';
    }
  });

  // Logout handler
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      window.location.href = 'index.html';
    });
  }
}

// ============================================
// MOBILE MENU
// ============================================
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('navbar-menu');
  const overlay = document.getElementById('menu-overlay');

  if (!menuBtn || !menu) return;

  function openMenu() {
    menu.classList.add('open');
    menuBtn.classList.add('active');
    if (overlay) overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    menuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    menu.classList.remove('open');
    menuBtn.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
    menuBtn.setAttribute('aria-expanded', 'false');

    // Close any open mega dropdowns
    document.querySelectorAll('.navbar-item.open').forEach(item => {
      item.classList.remove('open');
    });
  }

  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (menu.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  if (overlay) {
    overlay.addEventListener('click', closeMenu);
  }

  // Close on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      closeMenu();
    }
  });

  // Close on link click (mobile)
  menu.querySelectorAll('.navbar-link').forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth < 768) closeMenu();
    });
  });

  // Mega dropdown toggle on mobile
  document.querySelectorAll('.navbar-item.has-dropdown > .navbar-link').forEach(link => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth < 768) {
        e.preventDefault();
        const parent = link.parentElement;
        parent.classList.toggle('open');
      }
    });
  });
}

// ============================================
// SEARCH TOGGLE (Mobile)
// ============================================
function initSearchToggle() {
  const searchToggle = document.getElementById('search-toggle');
  const hero = document.querySelector('.hero');

  if (!searchToggle || !hero) return;

  searchToggle.addEventListener('click', () => {
    hero.classList.toggle('search-open');
    searchToggle.setAttribute('aria-expanded', hero.classList.contains('search-open'));
  });
}

// ============================================
// MODAL HANDLERS
// ============================================
function initModals() {
  // Generic modal open/close
  document.addEventListener('click', (e) => {
    // Open modal triggers
    const openTrigger = e.target.closest('[data-modal-open]');
    if (openTrigger) {
      e.preventDefault();
      const modalId = openTrigger.dataset.modalOpen;
      openModal(modalId);
    }

    // Close modal triggers
    const closeTrigger = e.target.closest('[data-modal-close]');
    if (closeTrigger) {
      const modal = closeTrigger.closest('.modal-overlay');
      closeModal(modal);
    }

    // Close on backdrop click
    if (e.target.classList.contains('modal-overlay')) {
      closeModal(e.target);
    }
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const openModal = document.querySelector('.modal-overlay.open');
      if (openModal) closeModal(openModal);
    }
  });
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  modal.classList.add('open');
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  // Focus first focusable element
  setTimeout(() => {
    const focusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable) focusable.focus();
  }, 100);
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove('open');
  modal.classList.add('hidden');
  document.body.style.overflow = '';
}

// Make globally accessible
window.openModal = openModal;
window.closeModal = closeModal;

// ============================================
// TOAST NOTIFICATIONS
// ============================================
function showToast(message, type = 'info', duration = 4000) {
  const container = getOrCreateToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div class="toast-icon">
      ${getToastIcon(type)}
    </div>
    <div class="toast-message">${message}</div>
    <button class="toast-close" aria-label="Close">&times;</button>
  `;

  container.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  // Auto remove
  const timeout = setTimeout(() => removeToast(toast), duration);

  // Close button
  toast.querySelector('.toast-close').addEventListener('click', () => {
    clearTimeout(timeout);
    removeToast(toast);
  });
}

function getOrCreateToastContainer() {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);

    // Add styles if not exist
    if (!document.getElementById('toast-styles')) {
      const style = document.createElement('style');
      style.id = 'toast-styles';
      style.textContent = `
        .toast-container {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 9999;
          display: flex;
          flex-direction: column;
          gap: 12px;
          pointer-events: none;
        }
        .toast {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          background: var(--color-bg-glass-strong);
          backdrop-filter: blur(var(--glass-blur));
          border: 1px solid var(--color-border-medium);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-xl);
          min-width: 280px;
          max-width: 400px;
          transform: translateX(120%);
          opacity: 0;
          transition: all var(--transition-base);
          pointer-events: auto;
        }
        .toast.show { transform: translateX(0); opacity: 1; }
        .toast-hiding { transform: translateX(120%); opacity: 0; }
        .toast-icon { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .toast-success .toast-icon { color: var(--color-accent-green); }
        .toast-error .toast-icon { color: var(--color-accent-red); }
        .toast-warning .toast-icon { color: var(--color-accent-amber); }
        .toast-info .toast-icon { color: var(--color-primary-start); }
        .toast-message { flex: 1; font-size: var(--text-sm); color: var(--color-text-primary); line-height: 1.5; }
        .toast-close { background: none; border: none; color: var(--color-text-muted); font-size: 1.25rem; cursor: pointer; padding: 0; line-height: 1; }
        .toast-close:hover { color: var(--color-text-primary); }
        @media (max-width: 480px) {
          .toast-container { left: 16px; right: 16px; bottom: 16px; }
          .toast { min-width: auto; max-width: none; }
        }
      `;
      document.head.appendChild(style);
    }
  }
  return container;
}

function getToastIcon(type) {
  const icons = {
    success: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    error: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    warning: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    info: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
  };
  return icons[type] || icons.info;
}

function removeToast(toast) {
  toast.classList.add('toast-hiding');
  setTimeout(() => toast.remove(), 300);
}

// Make globally accessible
window.showToast = showToast;

// ============================================
// DROPDOWN HANDLERS (Generic)
// ============================================
function initDropdowns() {
  // Close all dropdowns on click outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown-toggle, .dropdown-menu')) {
      document.querySelectorAll('.dropdown-menu.show').forEach(menu => {
        menu.classList.remove('show');
      });
      document.querySelectorAll('[aria-expanded="true"]').forEach(btn => {
        btn.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // Toggle dropdowns
  document.addEventListener('click', (e) => {
    const toggle = e.target.closest('.dropdown-toggle');
    if (toggle) {
      e.preventDefault();
      e.stopPropagation();
      const menu = toggle.nextElementSibling;
      if (menu && menu.classList.contains('dropdown-menu')) {
        const isOpen = menu.classList.toggle('show');
        toggle.setAttribute('aria-expanded', isOpen);
      }
    }
  });
}

// ============================================
// NAVBAR SCROLL EFFECT
// ============================================
function initNavbarScroll() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
  }, { passive: true });
}

// ============================================
// AUTH STATE HANDLER
// ============================================
function initAuthState() {
  const authButtons = document.getElementById('auth-buttons');
  const userMenu = document.getElementById('user-menu');
  const userAvatar = document.getElementById('user-avatar');

  if (!authButtons || !userMenu) return;

  const token = localStorage.getItem('accessToken');
  const user = localStorage.getItem('user');

  if (token && user) {
    try {
      const userData = JSON.parse(user);
      authButtons.classList.add('hidden');
      userMenu.classList.remove('hidden');

      if (userAvatar) {
        userAvatar.textContent = userData.full_name?.charAt(0)?.toUpperCase() || 'U';
      }
    } catch (e) {
      // Invalid user data, show auth buttons
      authButtons.classList.remove('hidden');
      userMenu.classList.add('hidden');
    }
  } else {
    authButtons.classList.remove('hidden');
    userMenu.classList.add('hidden');
  }
}

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initUserDropdown();
  initMobileMenu();
  initSearchToggle();
  initModals();
  initDropdowns();
  initNavbarScroll();
  initAuthState();

  // Initialize VanillaTilt for elements with data-tilt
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
});

// Handle resize
let resizeTimeout;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    // Re-initialize VanillaTilt
    if (typeof VanillaTilt !== 'undefined') {
      VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
        max: 15, speed: 400, glare: true, 'max-glare': 0.3, perspective: 1000, scale: 1.02
      });
    }
  }, 250);
});

// Export for use in other modules
export { showToast, openModal, closeModal, initThemeToggle, initUserDropdown, initMobileMenu };