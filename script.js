/* ============================================================
   Yatharth Consultancy — Interactive JavaScript
   Vanilla ES6+ · No Dependencies
   ============================================================ */

// ── 1. Sticky Header with Scroll Effect ──────────────────────
const initHeader = () => {
  const header = document.querySelector('.header');
  if (!header) return;

  const SCROLL_THRESHOLD = 100;

  const onScroll = () => {
    if (window.scrollY > SCROLL_THRESHOLD) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // set initial state
};

// ── 2. Mobile Menu ───────────────────────────────────────────
const initMobileMenu = () => {
  const menuBtn = document.querySelector('#mobileMenuBtn');
  const menu = document.querySelector('#mobileMenu');
  const overlay = document.querySelector('#mobileOverlay');
  const closeBtn = document.querySelector('#mobileCloseBtn');

  if (!menuBtn || !menu) return;

  const openMenu = () => {
    menu.classList.add('active');
    overlay?.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    menu.classList.remove('active');
    overlay?.classList.remove('active');
    document.body.style.overflow = '';
  };

  menuBtn.addEventListener('click', openMenu);
  closeBtn?.addEventListener('click', closeMenu);
  overlay?.addEventListener('click', closeMenu);

  // Mobile submenu accordions
  const toggles = document.querySelectorAll('.mobile-nav-toggle');
  toggles.forEach((toggle) => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      const submenu = toggle.nextElementSibling ?? toggle.parentElement.querySelector('.mobile-submenu');
      if (!submenu) return;

      // close other open submenus
      toggles.forEach((t) => {
        if (t !== toggle) {
          const otherSub = t.nextElementSibling ?? t.parentElement.querySelector('.mobile-submenu');
          otherSub?.classList.remove('active');
          t.classList.remove('active');
        }
      });

      submenu.classList.toggle('active');
      toggle.classList.toggle('active');
    });
  });

  // Expose closeMenu for smooth-scroll helper
  window._closeMobileMenu = closeMenu;
};

// ── 3. Mega Menu (Desktop) ───────────────────────────────────
const initMegaMenu = () => {
  const navItems = document.querySelectorAll('.nav-item.has-dropdown');
  if (!navItems.length) return;

  const isTouchDevice = () => 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  navItems.forEach((item) => {
    const megaMenu = item.querySelector('.mega-menu');
    if (!megaMenu) return;

    if (isTouchDevice()) {
      // Touch: toggle on click
      item.addEventListener('click', (e) => {
        const link = item.querySelector('a');
        if (e.target === link || link?.contains(e.target)) {
          e.preventDefault();
        }
        // Close others first
        navItems.forEach((other) => {
          if (other !== item) other.querySelector('.mega-menu')?.classList.remove('active');
        });
        megaMenu.classList.toggle('active');
      });
    } else {
      // Desktop: hover
      item.addEventListener('mouseenter', () => megaMenu.classList.add('active'));
      item.addEventListener('mouseleave', () => megaMenu.classList.remove('active'));
    }
  });

  // Close mega menus when clicking outside
  document.addEventListener('click', (e) => {
    navItems.forEach((item) => {
      if (!item.contains(e.target)) {
        item.querySelector('.mega-menu')?.classList.remove('active');
      }
    });
  });
};

// ── 4. Service Tabs ──────────────────────────────────────────
const initServiceTabs = () => {
  const tabs = document.querySelectorAll('.service-tab');
  const panels = document.querySelectorAll('.service-tab-content');
  if (!tabs.length || !panels.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      if (!target) return;

      // Deactivate all tabs & panels
      tabs.forEach((t) => t.classList.remove('active'));
      panels.forEach((p) => {
        p.classList.remove('active');
        p.classList.remove('fadeIn');
      });

      // Activate selected
      tab.classList.add('active');
      const activePanel = document.querySelector(`[data-tab-content="${target}"]`);
      if (activePanel) {
        activePanel.classList.add('active');
        // Trigger reflow so animation restarts
        void activePanel.offsetWidth;
        activePanel.classList.add('fadeIn');
      }
    });
  });
};

// ── 5. Testimonial Carousel ─────────────────────────────────
const initTestimonialCarousel = () => {
  const track = document.querySelector('.testimonial-track');
  const cards = document.querySelectorAll('.testimonial-card');
  const prevBtn = document.querySelector('#prevBtn');
  const nextBtn = document.querySelector('#nextBtn');
  const dotsContainer = document.querySelector('.carousel-dots') ?? document.querySelector('.carousel-dot')?.parentElement;

  if (!track || !cards.length) return;

  let currentSlide = 0;
  const totalSlides = cards.length;
  let autoplayInterval = null;

  // Build dots dynamically
  const dotsWrapper = dotsContainer ?? (() => {
    const wrapper = document.createElement('div');
    wrapper.classList.add('carousel-dots');
    track.parentElement.appendChild(wrapper);
    return wrapper;
  })();

  // Clear existing dots and rebuild
  if (dotsWrapper) {
    dotsWrapper.innerHTML = '';
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('button');
      dot.classList.add('carousel-dot');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goToSlide(i));
      dotsWrapper.appendChild(dot);
    }
  }

  const updateDots = () => {
    const dots = dotsWrapper?.querySelectorAll('.carousel-dot');
    dots?.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentSlide);
    });
  };

  const goToSlide = (index) => {
    currentSlide = ((index % totalSlides) + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    updateDots();
  };

  const nextSlide = () => goToSlide(currentSlide + 1);
  const prevSlide = () => goToSlide(currentSlide - 1);

  const startAutoplay = () => {
    stopAutoplay();
    autoplayInterval = setInterval(nextSlide, 5000);
  };

  const stopAutoplay = () => {
    if (autoplayInterval) {
      clearInterval(autoplayInterval);
      autoplayInterval = null;
    }
  };

  prevBtn?.addEventListener('click', () => { stopAutoplay(); prevSlide(); startAutoplay(); });
  nextBtn?.addEventListener('click', () => { stopAutoplay(); nextSlide(); startAutoplay(); });

  // Pause on hover
  track.addEventListener('mouseenter', stopAutoplay);
  track.addEventListener('mouseleave', startAutoplay);

  startAutoplay();
};

// ── 6. Counter Animation (Scroll-triggered) ─────────────────
const initCounters = () => {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  // easeOutQuad: decelerating curve
  const easeOutQuad = (t) => t * (2 - t);

  const animateCounter = (el) => {
    if (el.dataset.animated === 'true') return;
    el.dataset.animated = 'true';

    const target = parseInt(el.dataset.target, 10);
    if (isNaN(target)) return;

    const suffix = el.dataset.suffix || '';
    const duration = 2000; // ms
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuad(progress);
      const current = Math.floor(easedProgress * target);

      el.textContent = `${current.toLocaleString()}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target.toLocaleString()}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  counters.forEach((counter) => observer.observe(counter));
};

// ── 7. Scroll Reveal Animations ─────────────────────────────
const initScrollReveal = () => {
  const elements = document.querySelectorAll('.animate-on-scroll');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  elements.forEach((el) => observer.observe(el));
};

// ── 8. Smooth Scroll Navigation ─────────────────────────────
const initSmoothScroll = () => {
  const links = document.querySelectorAll('a[href^="#"]');
  if (!links.length) return;

  const headerHeight = () => {
    const header = document.querySelector('.header');
    return header ? header.offsetHeight : 0;
  };

  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      const offset = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight();

      window.scrollTo({ top: offset, behavior: 'smooth' });

      // Close mobile menu if open
      if (typeof window._closeMobileMenu === 'function') {
        window._closeMobileMenu();
      }
    });
  });
};

// ── 9. Search Bar Functionality ─────────────────────────────
const initSearchBar = () => {
  const searchInput = document.querySelector('#heroSearch');
  if (!searchInput) return;

  const services = [
    'Criminal Law', 'Criminal Defense', 'Bail Applications', 'FIR Quashing',
    'Civil Law', 'Property Disputes', 'Contract Law', 'Money Recovery',
    'Family Law', 'Divorce', 'Child Custody', 'Alimony', 'Domestic Violence',
    'Corporate Law', 'Company Registration', 'Mergers & Acquisitions',
    'Intellectual Property', 'Trademark', 'Patent', 'Copyright',
    'Tax Law', 'GST', 'Income Tax', 'Tax Planning',
    'Real Estate Law', 'Property Registration', 'Title Verification',
    'Labour Law', 'Employment Disputes', 'Workplace Safety',
    'Banking & Finance', 'Loan Agreements', 'Debt Recovery',
    'Cyber Law', 'Data Privacy', 'Online Fraud',
    'Immigration Law', 'Visa Applications', 'Citizenship',
    'Consumer Protection', 'Consumer Complaints', 'Product Liability',
    'Arbitration', 'Mediation', 'Dispute Resolution',
    'Constitutional Law', 'Fundamental Rights', 'PIL',
    'Environmental Law', 'NGT Matters', 'Compliance',
    'Startup Legal Services', 'DPIIT Registration', 'Funding Agreements'
  ];

  // Create dropdown
  let dropdown = document.createElement('div');
  dropdown.classList.add('search-dropdown');
  dropdown.style.cssText = `
    position: absolute; top: 100%; left: 0; right: 0;
    background: #fff; border: 1px solid #e0e0e0; border-radius: 8px;
    max-height: 240px; overflow-y: auto; display: none; z-index: 100;
    box-shadow: 0 8px 24px rgba(0,0,0,.12);
  `;
  searchInput.parentElement.style.position = 'relative';
  searchInput.parentElement.appendChild(dropdown);

  const filterServices = (query) => {
    if (!query.trim()) { dropdown.style.display = 'none'; return; }
    const lowerQuery = query.toLowerCase();
    const matches = services.filter((s) => s.toLowerCase().includes(lowerQuery));

    if (!matches.length) {
      dropdown.innerHTML = `<div style="padding:12px 16px;color:#888;">No services found</div>`;
    } else {
      dropdown.innerHTML = matches
        .slice(0, 8)
        .map((s) => `<div class="search-suggestion" style="padding:10px 16px;cursor:pointer;transition:background .15s;" onmouseenter="this.style.background='#f5f5f5'" onmouseleave="this.style.background='transparent'">${s}</div>`)
        .join('');
    }
    dropdown.style.display = 'block';
  };

  searchInput.addEventListener('input', (e) => filterServices(e.target.value));

  dropdown.addEventListener('click', (e) => {
    const suggestion = e.target.closest('.search-suggestion');
    if (!suggestion) return;

    searchInput.value = suggestion.textContent;
    dropdown.style.display = 'none';

    // Scroll to services section
    const servicesSection = document.querySelector('#services') ?? document.querySelector('.services');
    if (servicesSection) {
      const header = document.querySelector('.header');
      const offset = servicesSection.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight || 0);
      window.scrollTo({ top: offset, behavior: 'smooth' });
    }
  });

  // Close dropdown on outside click
  document.addEventListener('click', (e) => {
    if (!searchInput.parentElement.contains(e.target)) {
      dropdown.style.display = 'none';
    }
  });
};

// ── 10. Contact Form Validation ─────────────────────────────
const initContactForm = () => {
  const form = document.querySelector('#consultationForm');
  if (!form) return;

  const validators = {
    name: (v) => v.trim().length >= 2 ? '' : 'Name must be at least 2 characters.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address.',
    phone: (v) => /^\d{10}$/.test(v.replace(/[\s\-()]/g, '')) ? '' : 'Phone number must be 10 digits.',
    service: (v) => v.trim() ? '' : 'Please select a service.'
  };

  const clearErrors = () => {
    form.querySelectorAll('.error-message').forEach((el) => el.remove());
    form.querySelectorAll('.form-group.error').forEach((el) => el.classList.remove('error'));
  };

  const showError = (field, message) => {
    const group = field.closest('.form-group');
    if (!group) return;
    group.classList.add('error');
    const errorEl = document.createElement('span');
    errorEl.classList.add('error-message');
    errorEl.textContent = message;
    errorEl.style.cssText = 'color:#e74c3c;font-size:0.85rem;margin-top:4px;display:block;';
    group.appendChild(errorEl);
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    let isValid = true;

    Object.keys(validators).forEach((fieldName) => {
      const field = form.querySelector(`[name="${fieldName}"]`);
      if (!field) return;
      const error = validators[fieldName](field.value);
      if (error) {
        isValid = false;
        showError(field, error);
      }
    });

    if (isValid) {
      // Show success feedback
      const successMsg = document.createElement('div');
      successMsg.classList.add('form-success');
      successMsg.style.cssText = `
        background: #d4edda; color: #155724; padding: 16px; border-radius: 8px;
        text-align: center; margin-top: 16px; font-weight: 500;
      `;
      successMsg.textContent = '✅ Thank you! Your consultation request has been submitted. We will contact you shortly.';
      form.appendChild(successMsg);
      form.reset();

      setTimeout(() => successMsg.remove(), 6000);
    }
  });
};

// ── 11. Partner Logo Marquee ─────────────────────────────────
const initPartnerMarquee = () => {
  const track = document.querySelector('.partners-track');
  if (!track) return;

  // Clone children for seamless infinite loop
  const children = [...track.children];
  children.forEach((child) => {
    const clone = child.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  });
};

// ── 12. Back to Top Button ──────────────────────────────────
const initBackToTop = () => {
  const btn = document.querySelector('#backToTop');
  if (!btn) return;

  const SHOW_THRESHOLD = 500;

  const toggleVisibility = () => {
    btn.classList.toggle('visible', window.scrollY > SHOW_THRESHOLD);
  };

  window.addEventListener('scroll', toggleVisibility, { passive: true });
  toggleVisibility();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
};

// ── 13. Phone Number Formatting ─────────────────────────────
const initPhoneFormat = () => {
  const phoneInput = document.querySelector('#consultationForm [name="phone"]')
    ?? document.querySelector('input[type="tel"]');
  if (!phoneInput) return;

  phoneInput.addEventListener('input', (e) => {
    // Strip non-digits
    let digits = e.target.value.replace(/\D/g, '');

    // Limit to 10 digits
    digits = digits.slice(0, 10);

    // Format: XXXXX XXXXX
    if (digits.length > 5) {
      e.target.value = `${digits.slice(0, 5)} ${digits.slice(5)}`;
    } else {
      e.target.value = digits;
    }
  });

  phoneInput.addEventListener('keydown', (e) => {
    // Allow: backspace, delete, tab, escape, enter, arrows
    const allowed = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (allowed.includes(e.key)) return;

    // Allow Ctrl+A / Ctrl+C / Ctrl+V / Ctrl+X
    if ((e.ctrlKey || e.metaKey) && ['a', 'c', 'v', 'x'].includes(e.key.toLowerCase())) return;

    // Block non-digit
    if (!/^\d$/.test(e.key)) e.preventDefault();
  });
};

// ── 14. Navbar Active State ─────────────────────────────────
const initNavActiveState = () => {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${id}`);
          });
        }
      });
    },
    {
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0
    }
  );

  sections.forEach((section) => observer.observe(section));
};

// ── 15. Initialization ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initMegaMenu();
  initServiceTabs();
  initTestimonialCarousel();
  initCounters();
  initScrollReveal();
  initSmoothScroll();
  initSearchBar();
  initContactForm();
  initPartnerMarquee();
  initBackToTop();
  initPhoneFormat();
  initNavActiveState();
});
