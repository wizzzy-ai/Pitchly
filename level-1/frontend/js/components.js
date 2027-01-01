// Pitchly Component Scripts
// ====================================

// Navigation logic
export function initNavigation() {
  const nav = document.querySelector('.main-nav');
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const authButtons = document.querySelectorAll('.auth-btn');

  // Mobile menu toggle
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
      mobileToggle.classList.toggle('active');
    });
  }

  // Close mobile menu when clicking a link
  const mobileLinks = mobileMenu?.querySelectorAll('a');
  mobileLinks?.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('active');
      mobileToggle.classList.remove('active');
    });
  });

  // Sticky navigation with shadow
  if (nav) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    });
  }

  // Coming soon modal for auth buttons
  authButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      showModal('Coming Soon', 'Authentication will be available in a future update.');
    });
  });

  // Set active page indicator
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// Modal functions
export function showModal(title, message) {
  const existingModal = document.querySelector('.modal');
  if (existingModal) {
    existingModal.remove();
  }

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <button class="modal-close" aria-label="Close modal">&times;</button>
      <h3>${title}</h3>
      <p>${message}</p>
      <button class="btn btn-primary btn-close-modal">Got it</button>
    </div>
  `;

  document.body.appendChild(modal);

  const closeBtn = modal.querySelector('.modal-close');
  const gotItBtn = modal.querySelector('.btn-close-modal');

  const closeModal = () => {
    modal.classList.remove('active');
    setTimeout(() => modal.remove(), 300);
  };

  closeBtn.addEventListener('click', closeModal);
  gotItBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Trigger animation
  requestAnimationFrame(() => {
    modal.classList.add('active');
  });
}

// FAQ accordion
export function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      // Close all
      faqItems.forEach(i => i.classList.remove('active'));
      // Open clicked if it wasn't active
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

// Smooth scroll for anchor links
export function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// Scroll reveal animation
export function initScrollReveal() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.section-header, .card, .step-card, .match-card').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
  });
}

// Dynamic copyright year
export function updateCopyrightYear() {
  const yearSpan = document.querySelector('.copyright-year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
}

export function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

export function formatPrice(price) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

export function safeImageUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return 'assets/images/pitch-placeholder.svg';
  try {
    return ['http:', 'https:'].includes(url.protocol) ? url.href : 'assets/images/pitch-placeholder.svg';
  } catch {
    return 'assets/images/pitch-placeholder.svg';
  }
}

export function bindImageFallbacks(root) {
  root.querySelectorAll('img[data-fallback]').forEach((image) => {
    image.addEventListener('error', () => {
      image.src = image.dataset.fallback;
      image.removeAttribute('data-fallback');
    }, { once: true });
  });
}

export function teamBadge(teamName) {
  const palettes = {
    lagos: ['#00854A', '#D7F2E5'],
    abuja: ['#005C32', '#E6F4EC'],
    enugu: ['#64746B', '#EEF1EF'],
    port: ['#00854A', '#E0F2E8'],
    kaduna: ['#005C32', '#E6F4EC'],
    ibadan: ['#00854A', '#D7F2E5'],
    default: ['#64746B', '#EEF1EF'],
  };
  const name = String(teamName || '').toLowerCase();
  const [color, background] = Object.entries(palettes).find(([key]) =>
    key !== 'default' && name.includes(key))?.[1] || palettes.default;
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="${background}"/><path d="M12 3 19 8v8l-7 5-7-5V8l7-5Z" fill="${color}"/><circle cx="12" cy="12" r="3" fill="white"/></svg>`;
}

export function showApiError(container, message, retry) {
  container.innerHTML = `
    <div class="api-state" role="alert">
      <h3 class="empty-state-title">We couldn't load this right now</h3>
      <p class="empty-state-description">${escapeHTML(message)}</p>
      <button class="btn btn-primary" type="button" data-retry>Try again</button>
    </div>
  `;
  container.querySelector('[data-retry]').addEventListener('click', retry);
}
