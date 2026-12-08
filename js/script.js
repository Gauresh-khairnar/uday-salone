/* ============================================
   UDAY BEAUTY SALON & ACADEMY - GLOBAL SCRIPT
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- Mobile Viewport Height Fix (address bar issue) ---- */
  function setVH() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
  }
  setVH();
  window.addEventListener('resize', setVH, { passive: true });


  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }

  /* ---- Mobile Hamburger Menu ---- */
  const hamburger = document.querySelector('.hamburger');
  const navLinks  = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---- Active Nav Link Highlight ---- */
  const currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ---- Hero Parallax ---- */
  const parallaxBg = document.querySelector('.hero-parallax-bg');
  if (parallaxBg) {
    window.addEventListener('scroll', () => {
      parallaxBg.style.transform = `scale(1.1) translateY(${window.scrollY * 0.25}px)`;
    }, { passive: true });
  }

  /* ---- Before & After Slider ---- */
  initBeforeAfterSlider();

  /* ---- Scroll Reveal ---- */
  initScrollReveal();

  /* ---- Services Page Tabs & Smart Search ---- */
  initServicesTabs();
  initServicesSearch();

  /* ---- Hero Slideshow ---- */
  initHeroSlideshow();

});

/* ========================================================
   SERVICES PAGE TABS
   Active tab switching for Salon, Beauty, Makeup, and Packages sections.
======================================================== */
let resetServicesSearchFn = null;

function initServicesTabs() {
  const tabs = document.querySelectorAll('.services-tabs .tab-btn');
  const contents = document.querySelectorAll('.services-tab-content');
  if (!tabs.length || !contents.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      if (typeof resetServicesSearchFn === 'function') {
        resetServicesSearchFn(false);
      }

      const target = tab.getAttribute('data-tab');

      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => {
        c.classList.remove('active');
        c.classList.remove('search-match');
      });

      tab.classList.add('active');
      const targetContent = document.getElementById(target);
      if (targetContent) {
        targetContent.classList.add('active');
        
        // Ensure scroll reveal animations are triggered for elements inside active tab
        const revealItems = targetContent.querySelectorAll('.reveal');
        revealItems.forEach(item => {
          item.classList.add('visible');
        });
      }
    });
  });
}

/* ========================================================
   SMART SERVICES SEARCH
   Cross-tab instant filtering with synonym & price matching.
======================================================== */
function initServicesSearch() {
  const input = document.getElementById('servicesSearchInput');
  const clearBtn = document.getElementById('servicesSearchClear');
  const statusBar = document.getElementById('servicesSearchStatus');
  const summaryEl = document.getElementById('servicesSearchSummary');
  const resetBtn = document.getElementById('servicesSearchReset');
  const emptyBox = document.getElementById('servicesSearchEmpty');
  const emptyResetBtn = document.getElementById('servicesEmptyReset');
  const chips = document.querySelectorAll('.search-chip');
  const contents = document.querySelectorAll('.services-tab-content');
  if (!input || !contents.length) return;

  const SYNONYMS = {
    color: ['colour', 'colouring', 'highlights', 'balayage', 'streaks', 'streaps'],
    colour: ['color', 'colouring', 'highlights', 'balayage', 'streaks', 'streaps'],
    streaks: ['streaps'],
    streaps: ['streaks'],
    mehendi: ['mehndi'],
    mehndi: ['mehendi'],
    sari: ['saree', 'draping'],
    saree: ['sari', 'draping'],
    straightening: ['smoothening', 'nanoplastia', 'botox', 'protein'],
    keratin: ['smoothening', 'protein', 'botox', 'nanoplastia'],
    nanoplastiya: ['nanoplastia'],
    brows: ['eyebrow', 'eyebrows', 'threading'],
    eyebrow: ['eyebrows', 'threading'],
    tan: ['dtan', 'bleach'],
    dtan: ['tan', 'bleach'],
    nail: ['nails', 'manicure', 'pedicure', 'gel', 'acrylic', 'press'],
    nails: ['nail', 'manicure', 'pedicure', 'gel', 'acrylic', 'press'],
    men: ['groom'],
    dulha: ['groom'],
    dulhan: ['bridal', 'bride'],
    bride: ['bridal'],
    hairstyle: ['hairstyling', 'curls', 'blow'],
    hairstyling: ['hairstyle', 'curls', 'blow'],
    clean: ['cleanup', 'cleanups']
  };

  function normalize(str) {
    return (str || '')
      .toLowerCase()
      .replace(/[₹,+’'`]/g, '')
      .replace(/[-–—/()&]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function compact(str) {
    return normalize(str).replace(/\s+/g, '');
  }

  function matchesToken(haystackNorm, haystackCompact, token) {
    if (haystackNorm.includes(token) || haystackCompact.includes(token)) {
      return true;
    }
    const alts = SYNONYMS[token];
    if (!alts) return false;
    return alts.some(alt => haystackNorm.includes(alt) || haystackCompact.includes(alt));
  }

  // Pre-index searchable items across all tabs for fast instant filtering
  const tabMeta = Array.from(contents).map(tabContent => {
    const categories = Array.from(tabContent.querySelectorAll('.services-category-box')).map(box => {
      const catTitleEl = box.querySelector('.services-category-title');
      const catTitle = catTitleEl ? catTitleEl.textContent : '';
      const cards = Array.from(box.querySelectorAll('.service-item-row, .package-glass-card')).map(card => {
        const text = `${catTitle} ${card.textContent}`;
        return {
          el: card,
          norm: normalize(text),
          compact: compact(text)
        };
      });
      return {
        el: box,
        isTermsOrNote: box.classList.contains('terms-box'),
        cards
      };
    });
    const notes = Array.from(tabContent.querySelectorAll(':scope > .service-notes-box'));
    return {
      el: tabContent,
      categories,
      notes
    };
  });

  function updateChips(rawQuery) {
    const qNorm = normalize(rawQuery);
    chips.forEach(chip => {
      chip.classList.toggle('active', qNorm !== '' && normalize(chip.dataset.query) === qNorm);
    });
  }

  function runSearch(rawQuery) {
    const qNorm = normalize(rawQuery);
    const tokens = qNorm ? qNorm.split(' ') : [];

    clearBtn.classList.toggle('visible', rawQuery.trim().length > 0);
    updateChips(rawQuery);

    if (!tokens.length) {
      resetServicesSearchFn(true);
      return;
    }

    let totalMatches = 0;
    let matchedCategories = 0;

    tabMeta.forEach(tab => {
      tab.el.classList.remove('active');
      tab.notes.forEach(n => { n.style.display = 'none'; });

      let tabMatches = 0;

      tab.categories.forEach(cat => {
        if (cat.isTermsOrNote || !cat.cards.length) {
          cat.el.style.display = 'none';
          return;
        }

        let catMatches = 0;
        cat.cards.forEach(card => {
          const isMatch = tokens.every(tok => matchesToken(card.norm, card.compact, tok));
          if (isMatch) {
            card.el.style.display = '';
            card.el.classList.add('visible');
            catMatches += 1;
          } else {
            card.el.style.display = 'none';
          }
        });

        // Hide inner note boxes (like Important Note) inside category when searching
        cat.el.querySelectorAll('.service-notes-box').forEach(n => {
          n.style.display = 'none';
        });

        if (catMatches > 0) {
          cat.el.style.display = '';
          cat.el.classList.add('visible');
          matchedCategories += 1;
          tabMatches += catMatches;
          totalMatches += catMatches;
        } else {
          cat.el.style.display = 'none';
        }
      });

      tab.el.classList.toggle('search-match', tabMatches > 0);
    });

    statusBar.classList.add('visible');
    if (totalMatches > 0) {
      const label = totalMatches === 1 ? 'service' : 'services';
      const catLabel = matchedCategories === 1 ? 'category' : 'categories';
      summaryEl.innerHTML = `Showing <strong>${totalMatches}</strong> matching ${label} across <strong>${matchedCategories}</strong> ${catLabel}`;
      emptyBox.classList.remove('visible');
    } else {
      summaryEl.textContent = `No matching services found for "${rawQuery.trim()}"`;
      emptyBox.classList.add('visible');
    }
  }

  resetServicesSearchFn = function(restoreTabDisplay) {
    input.value = '';
    clearBtn.classList.remove('visible');
    statusBar.classList.remove('visible');
    emptyBox.classList.remove('visible');
    updateChips('');

    tabMeta.forEach(tab => {
      tab.el.classList.remove('search-match');
      tab.notes.forEach(n => { n.style.display = ''; });
      tab.categories.forEach(cat => {
        cat.el.style.display = '';
        cat.el.querySelectorAll('.service-notes-box').forEach(n => {
          n.style.display = '';
        });
        cat.cards.forEach(card => {
          card.el.style.display = '';
        });
      });
    });

    if (restoreTabDisplay) {
      const activeTabBtn = document.querySelector('.services-tabs .tab-btn.active');
      const targetId = activeTabBtn ? activeTabBtn.getAttribute('data-tab') : 'salon-tab';
      contents.forEach(c => {
        const isTarget = c.id === targetId;
        c.classList.toggle('active', isTarget);
        if (isTarget) {
          c.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
        }
      });
    }
  };

  input.addEventListener('input', e => runSearch(e.target.value));
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      resetServicesSearchFn(true);
      input.blur();
    }
  });

  clearBtn.addEventListener('click', () => {
    resetServicesSearchFn(true);
    input.focus();
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      resetServicesSearchFn(true);
      input.focus();
    });
  }

  if (emptyResetBtn) {
    emptyResetBtn.addEventListener('click', () => {
      resetServicesSearchFn(true);
      input.focus();
    });
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const q = chip.dataset.query || '';
      if (normalize(input.value) === normalize(q)) {
        resetServicesSearchFn(true);
      } else {
        input.value = q;
        runSearch(q);
      }
    });
  });
}

/* ========================================================
   BEFORE & AFTER SLIDER
   Touch-friendly, drag-based image comparison.
======================================================== */
function initBeforeAfterSlider() {
  const slider    = document.getElementById('comparisionSlider');
  if (!slider) return;

  const afterImg  = slider.querySelector('.slider-after');
  const line      = slider.querySelector('.slider-overlay-line');
  const handle    = slider.querySelector('.slider-handle');
  let isDragging  = false;

  function setPosition(x) {
    const rect    = slider.getBoundingClientRect();
    let   percent = ((x - rect.left) / rect.width) * 100;
    percent       = Math.min(Math.max(percent, 1), 99);

    afterImg.style.clipPath  = `inset(0 0 0 ${percent}%)`;
    line.style.left          = `${percent}%`;
    handle.style.left        = `${percent}%`;
  }

  /* Mouse */
  slider.addEventListener('mousedown', e => { isDragging = true; setPosition(e.clientX); e.preventDefault(); });
  window.addEventListener('mousemove', e => { if (isDragging) setPosition(e.clientX); });
  window.addEventListener('mouseup',   () => { isDragging = false; });

  /* Touch */
  slider.addEventListener('touchstart', e => { isDragging = true; setPosition(e.touches[0].clientX); }, { passive: true });
  window.addEventListener('touchmove',  e => { if (isDragging) setPosition(e.touches[0].clientX); }, { passive: true });
  window.addEventListener('touchend',   () => { isDragging = false; });
}

/* ========================================================
   SCROLL REVEAL
   Animate elements as they enter the viewport.
======================================================== */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(item => observer.observe(item));
}

/* ========================================================
   HERO SLIDESHOW
   Changes hero image every 5 seconds with fade effect.
======================================================== */
function setupFadingSlideshow(imgElement, imagesArray, bgElement) {
  if (!imgElement || !imagesArray || imagesArray.length === 0) return;
  
  let currentIndex = 0;
  imgElement.style.transition = 'opacity 0.5s ease-in-out';
  if (bgElement) bgElement.style.transition = 'opacity 0.5s ease-in-out';

  let nextImage = new Image();
  nextImage.src = imagesArray[(currentIndex + 1) % imagesArray.length];

  setInterval(() => {
    imgElement.style.opacity = '0';
    if (bgElement) bgElement.style.opacity = '0';
    
    setTimeout(() => {
      currentIndex = (currentIndex + 1) % imagesArray.length;
      imgElement.src = imagesArray[currentIndex];
      imgElement.style.opacity = '1';
      
      if (bgElement) {
        bgElement.style.backgroundImage = `url('${imagesArray[currentIndex]}')`;
        bgElement.style.opacity = '0.15';
      }
      
      nextImage = new Image();
      nextImage.src = imagesArray[(currentIndex + 1) % imagesArray.length];
    }, 500);
  }, 5000);
}

function initHeroSlideshow() {
  const heroImage = document.getElementById('heroImage');
  const heroBg = document.querySelector('.hero-parallax-bg');
  
  const heroImages = [
    'Images/New/Elegant Indian Bridal Portrait.png',
    'Images/New/Radiant Indian Bridal Portrait.png',
    'Images/New/Dreamy Garden Bridal Portrait.png',
    'Images/New/Glamorous Maharashtrian Bridal Portrait (3).png',
    'Images/New/Elegant Indian Bride Behind a Red Veil.png',
    'Images/New/Golden-Hour Indian Bridal Portrait (2).png',
    'Images/New/Sunlit Garden Bridal Portrait.png'
  ];
  
  setupFadingSlideshow(heroImage, heroImages, heroBg);
  
  const academyImage = document.getElementById('academyImage');
  const academyImages = [
    'Images/New/Radiant Indian Bridal Portrait.png',
    'Images/New/Bridal Bun with Gold Pearl Tassels.png',
    'Images/New/Traditional Saree Portrait with Mehndi.png',
    'Images/New/Floral Bridal Bun with Golden Jhumka.png',
    'Images/New/Vibrant Mehndi Saree Portrait.png'
  ];
  
  setupFadingSlideshow(academyImage, academyImages, null);
}



/* ========================================================
   ANIMATED COUNTERS (TRUST SECTION)
======================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const statNumbers = document.querySelectorAll('.badge-num, .stat-num');
  
  if (!statNumbers.length) return;

  const animateValue = (obj, start, end, duration, suffix = '') => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Easing function for smoother animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      let currentVal = Math.floor(easeOutQuart * (end - start) + start);
      
      // Keep decimals if present in original text
      if (end % 1 !== 0) {
          currentVal = (easeOutQuart * (end - start) + start).toFixed(1);
      }

      obj.innerHTML = currentVal + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        obj.innerHTML = end + suffix;
      }
    };
    window.requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const text = el.innerText;
        
        // Don't animate emojis or non-numeric starts
        if(text.includes('🏆') || isNaN(parseFloat(text))) return;
        
        let suffix = '';
        if (text.includes('+')) suffix = '+';
        if (text.includes('★')) suffix = '★';

        const endValue = parseFloat(text.replace(/[^0-9.]/g, ''));
        if(!isNaN(endValue)) {
            el.innerText = '0' + suffix;
            animateValue(el, 0, endValue, 2500, suffix);
        }
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(num => counterObserver.observe(num));
});

/* ========================================================
   ANALYTICS & EVENT TRACKING
======================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Track WhatsApp Clicks
  const waBtns = document.querySelectorAll('a[href*="wa.me"]');
  waBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if(typeof gtag === 'function') {
        gtag('event', 'whatsapp_click', {
          'event_category': 'Engagement',
          'event_label': 'WhatsApp Button'
        });
      }
      if(typeof fbq === 'function') {
        fbq('trackCustom', 'WhatsAppClick');
      }
    });
  });

  // Track Phone Calls
  const callBtns = document.querySelectorAll('a[href*="tel:"]');
  callBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if(typeof gtag === 'function') {
        gtag('event', 'call_click', {
          'event_category': 'Engagement',
          'event_label': 'Phone Number'
        });
      }
    });
  });

  // Track Forms
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formId = form.getAttribute('id') || 'Contact Form';
      
      // Animate button to show success
      const btn = form.querySelector('button[type="submit"]');
      if(btn) {
        const originalText = btn.innerText;
        btn.innerText = "✓ Request Sent!";
        btn.style.background = "#25D366";
        btn.style.color = "#fff";
        setTimeout(() => {
          btn.innerText = originalText;
          btn.style.background = "";
          btn.style.color = "";
          form.reset();
        }, 3000);
      }

      if(typeof gtag === 'function') {
        gtag('event', 'form_submission', {
          'event_category': 'Lead',
          'event_label': formId
        });
      }
      if(typeof fbq === 'function') {
        fbq('track', 'Lead');
      }
    });
  });
});

/* ========================================================
   GALLERY FILTERING
======================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const filterBtns = document.querySelectorAll('.gallery-hero .tab-btn');
  const galleryCards = document.querySelectorAll('.gallery-card');

  if (!filterBtns.length || !galleryCards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all buttons
      filterBtns.forEach(b => b.classList.remove('active'));
      // Add active class to clicked button
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      galleryCards.forEach(card => {
        const categories = (card.getAttribute('data-category') || '').split(/\s+/);
        if (filterValue === 'all' || categories.includes(filterValue)) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
});

