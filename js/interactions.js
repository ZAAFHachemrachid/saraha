/* =========================================================
   Page interactions:
   - Scroll-triggered reveals
   - Hash/deep-link activation
   - Deck keyboard navigation
   - Navigation progress
   - Mission toggle, AI detection loop, counters
   ========================================================= */

(function () {
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const sections = Array.from(document.querySelectorAll('section[data-section]'));
  const navIdx = document.querySelector('[data-nav-index]');
  const navName = document.querySelector('[data-nav-name]');
  const total = sections.length;
  let activeSectionIndex = 0;

  const sectionIndex = (section) => Math.max(0, sections.indexOf(section));

  const setNav = (section) => {
    if (!section) return;
    activeSectionIndex = sectionIndex(section);
    const idx = section.dataset.section || String(activeSectionIndex + 1);
    const name = section.dataset.title || '';
    if (navIdx) {
      navIdx.textContent = `${String(idx).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }
    if (navName) navName.textContent = name;
  };

  const revealElement = (el) => {
    el.classList.add('in-view');
    if (el.classList.contains('typing-reveal')) el.style.animationDelay = el.style.getPropertyValue('--delay') || '0s';
  };

  const revealSection = (section) => {
    if (!section) return;
    if (section.classList.contains('reveal')) revealElement(section);
    section.querySelectorAll('.reveal').forEach(revealElement);
    section.querySelectorAll('.reveal-item').forEach((item) => item.classList.add('item-visible'));
  };

  const targetFromHash = () => {
    if (!window.location.hash || window.location.hash.length < 2) return null;
    try {
      return document.querySelector(window.location.hash);
    } catch (_) {
      return null;
    }
  };

  const containingSection = (target) => {
    if (!target) return null;
    return target.matches('section[data-section]') ? target : target.closest('section[data-section]');
  };

  const scrollToSection = (section, behavior = 'smooth') => {
    if (!section) return;
    section.scrollIntoView({ behavior, block: 'start' });
    setNav(section);
    revealSection(section);
  };

  const activateHashTarget = (behavior = 'auto') => {
    const target = targetFromHash();
    const section = containingSection(target);
    if (!section) return false;
    scrollToSection(section, behavior);
    return true;
  };

  // Force-activate anything already visible at page load.
  const revealVisible = () => {
    const viewportH = window.innerHeight;
    revealEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < viewportH * 0.92 && r.bottom > 0) revealElement(el);
    });
  };

  revealVisible();

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        revealElement(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  revealEls.forEach((el) => {
    if (!el.classList.contains('in-view')) obs.observe(el);
  });

  // Section progress.
  const sObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setNav(entry.target);
    });
  }, { threshold: 0.45 });
  sections.forEach((section) => sObs.observe(section));
  setNav(sections[0]);

  // Mission toggle (Chapter III).
  const missionBtns = document.querySelectorAll('.mission-toggle button');
  const missionPanels = document.querySelectorAll('.mission-panel');
  missionBtns.forEach((button) => {
    button.addEventListener('click', () => {
      const target = button.dataset.target;
      missionBtns.forEach((item) => item.classList.toggle('active', item === button));
      missionPanels.forEach((panel) => panel.classList.toggle('active', panel.dataset.panel === target));
    });
  });

  // AI detection box animation (Chapter VII).
  const detectionFrames = document.querySelectorAll('.ai-detection-frame');
  detectionFrames.forEach((frame) => {
    const boxes = frame.querySelectorAll('.detection-box');
    let running = false;
    const animate = () => {
      if (!running) return;
      boxes.forEach((box, i) => {
        box.style.opacity = '0';
        setTimeout(() => {
          box.style.transition = 'opacity 0.4s ease';
          box.style.opacity = '1';
        }, 300 + i * 250);
      });
      setTimeout(() => {
        boxes.forEach((box) => {
          box.style.transition = 'opacity 0.3s ease';
          box.style.opacity = '0';
        });
        setTimeout(animate, 400);
      }, 3500);
    };

    const obsAi = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !running) {
          running = true;
          animate();
          obsAi.unobserve(frame);
        }
      });
    }, { threshold: 0.3 });
    obsAi.observe(frame);
  });

  // Number count-up on view.
  const counters = document.querySelectorAll('[data-count]');
  const cObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || '0', 10);
      const dur = 1300;
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const v = target * eased;
        el.textContent = dec ? v.toFixed(dec) : Math.round(v).toLocaleString('fr-FR');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cObs.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach((counter) => cObs.observe(counter));

  // Anchor smooth scroll with hash/nav synchronization.
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const id = anchor.getAttribute('href');
      if (!id || id.length <= 1) return;
      const target = document.querySelector(id);
      const section = containingSection(target);
      if (!section) return;
      event.preventDefault();
      history.pushState(null, '', id);
      scrollToSection(section);
    });
  });

  // Staggered reveal: list items, timeline items, table rows.
  const STAGGER_DELAY = 120;
  document.querySelectorAll('section').forEach((section) => {
    const items = [];

    section.querySelectorAll('ul li, ol li').forEach((li) => {
      if (!li.closest('.mission-panel')) items.push(li);
    });

    section.querySelectorAll('.timeline-item').forEach((item) => items.push(item));

    section.querySelectorAll('tbody').forEach((tbody) => {
      const rows = tbody.querySelectorAll('tr');
      if (rows.length >= 3) rows.forEach((row) => items.push(row));
    });

    if (items.length < 2) return;
    items.forEach((item) => item.classList.add('reveal-item'));

    const staggerObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        items.forEach((item, i) => {
          setTimeout(() => item.classList.add('item-visible'), i * STAGGER_DELAY);
        });
        staggerObs.unobserve(section);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });

    staggerObs.observe(section);
  });

  const revealVisibleItems = () => {
    sections.forEach((section) => {
      const r = section.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.85 && r.bottom > 0) {
        section.querySelectorAll('.reveal-item:not(.item-visible)').forEach((item, i) => {
          setTimeout(() => item.classList.add('item-visible'), i * STAGGER_DELAY);
        });
      }
    });
  };

  setTimeout(() => {
    if (!activateHashTarget('auto')) revealVisible();
    revealVisibleItems();
  }, 120);

  window.addEventListener('hashchange', () => {
    setTimeout(() => {
      activateHashTarget('auto');
      revealVisibleItems();
    }, 0);
  });

  // Keyboard deck navigation.
  const isTypingTarget = (target) => {
    if (!target) return false;
    const tag = target.tagName;
    return target.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  };

  const goToIndex = (index) => {
    const next = Math.max(0, Math.min(sections.length - 1, index));
    scrollToSection(sections[next]);
  };

  document.addEventListener('keydown', (event) => {
    if (isTypingTarget(event.target)) return;

    const nextKeys = ['ArrowDown', 'ArrowRight', 'PageDown', ' '];
    const prevKeys = ['ArrowUp', 'ArrowLeft', 'PageUp'];

    if (nextKeys.includes(event.key)) {
      event.preventDefault();
      goToIndex(activeSectionIndex + 1);
    } else if (prevKeys.includes(event.key)) {
      event.preventDefault();
      goToIndex(activeSectionIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      goToIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      goToIndex(sections.length - 1);
    }
  });
})();
