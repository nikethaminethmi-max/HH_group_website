/* ==========================================================================
   HETTIHANDI GROUP — GSAP, SCROLLTRIGGER & LENIS ANIMATION ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || typeof gsap === 'undefined') return;

  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  let lenis = null;

  // ------------------------------------------------------------------------
  // 1. LENIS SMOOTH SCROLL (Desktop / Non-touch only)
  // ------------------------------------------------------------------------
  if (!isTouch && typeof Lenis !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });

      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);

      // Smooth in-page anchor scrolling clearing sticky two-tier header
      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
          const href = anchor.getAttribute('href');
          if (!href || href === '#') return;
          const target = document.querySelector(href);
          if (!target) return;
          e.preventDefault();
          lenis.scrollTo(target, { offset: -120 });
        });
      });
    }

    // Refresh ScrollTrigger after fonts & images settle
    window.addEventListener('load', () => {
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        });
        if(document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        });
      }

      // ------------------------------------------------------------------------
      // 2. TOP SCROLL PROGRESS BAR
      // ------------------------------------------------------------------------
      if (typeof ScrollTrigger !== 'undefined') {
        const bar = document.createElement('div');
        bar.className = 'scroll-progress-bar';
        bar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(bar);

        gsap.to(bar, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true
          }
        });
      }

  // Helper: Split heading text into word masks (preserving child <span> elements)
  function splitIntoWords(el) {
          if(!el || el.dataset.splitDone) return [];
        el.dataset.splitDone = '1';
        const inners = [];
        const walk = (node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            const parts = node.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) {
                frag.appendChild(document.createTextNode(part));
              } else {
                const mask = document.createElement('span');
                mask.className = 'word-mask';
                const inner = document.createElement('span');
                inner.className = 'word-inner';
                inner.textContent = part;
                mask.appendChild(inner);
                frag.appendChild(mask);
                inners.push(inner);
              }
            });
            node.parentNode.replaceChild(frag, node);
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            Array.from(node.childNodes).forEach(walk);
          }
        };
        Array.from(el.childNodes).forEach(walk);
        return inners;
      }

  // ------------------------------------------------------------------------
  // 3. HERO ENTRANCE (Waits for voyage:ready or 2.5s fallback)
  // ------------------------------------------------------------------------
  const heroH1 = document.querySelector('.hero-title, .biz-hero-content h1');
      const heroWords = splitIntoWords(heroH1);
      const heroEyebrow = document.querySelector('.hero-content .eyebrow, .biz-hero-content .eyebrow');
      const heroSub = document.querySelector('.hero-subtitle, .biz-hero-content .section-lead');
      const heroBtns = document.querySelector('.hero-actions');

      if (heroWords.length) gsap.set(heroWords, { yPercent: 115, opacity: 0 });
      if (heroEyebrow) gsap.set(heroEyebrow, { y: 18, opacity: 0 });
      if (heroSub) gsap.set(heroSub, { y: 20, opacity: 0 });
      if (heroBtns) gsap.set(heroBtns, { y: 20, opacity: 0 });

      let heroPlayed = false;
      const playHeroEntrance = () => {
        if (heroPlayed) return;
        heroPlayed = true;
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        if (heroEyebrow) tl.to(heroEyebrow, { y: 0, opacity: 1, duration: 0.6 }, 0);
        if (heroWords.length) {
          tl.to(heroWords, {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.045,
            clearProps: 'transform'
          }, 0.1);
        }
        if (heroSub) tl.to(heroSub, { y: 0, opacity: 1, duration: 0.65, clearProps: 'transform' }, 0.35);
        if (heroBtns) tl.to(heroBtns, { y: 0, opacity: 1, duration: 0.65, clearProps: 'transform' }, 0.48);

        // Trigger Ceylon Peacock shimmer once on hero h1
        if (document.body.classList.contains('theme-peacock') && heroH1) {
          heroH1.classList.add('cp-shimmer-target', 'is-shimmering');
        }
      };

      document.addEventListener('voyage:ready', playHeroEntrance, { once: true });
      setTimeout(playHeroEntrance, 2500);

      // Gentle scroll indicator pulse on index.html
      const scrollInd = document.querySelector('.scroll-indicator');
      if (scrollInd) {
        gsap.to(scrollInd, {
          y: 8,
          duration: 1.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      }

  // ------------------------------------------------------------------------
  // 4. SECTION HEADINGS & UNDERLINE ACCENTS
  // ------------------------------------------------------------------------
  if(typeof ScrollTrigger !== 'undefined') {
    document.querySelectorAll('main section .section-title').forEach((title) => {
      if (title.closest('.hero, .biz-hero')) return;
      const eyebrow = title.previousElementSibling?.classList.contains('eyebrow')
        ? title.previousElementSibling
        : null;
      const words = splitIntoWords(title);

      const line = document.createElement('span');
      line.className = 'title-accent-line';
      line.setAttribute('aria-hidden', 'true');
      title.insertAdjacentElement('afterend', line);

      if (eyebrow) gsap.set(eyebrow, { x: -16, opacity: 0 });
      if (words.length) gsap.set(words, { yPercent: 105, opacity: 0 });
      gsap.set(line, { scaleX: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: title,
          start: 'top 88%',
          once: true
        }
      });

      if (eyebrow) tl.to(eyebrow, { x: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, 0);
      if (words.length) {
        tl.to(words, {
          yPercent: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.035,
          ease: 'power3.out',
          clearProps: 'transform'
        }, 0.08);
      }
      tl.to(line, { scaleX: 1, duration: 0.65, ease: 'power2.out' }, 0.25);

      if (document.body.classList.contains('theme-peacock')) {
        title.classList.add('cp-shimmer-target');
        tl.call(() => title.classList.add('is-shimmering'), null, 0.35);
      }
    });

// ----------------------------------------------------------------------
// 5. CARD BATCH REVEALS (Works on all viewports)
// ----------------------------------------------------------------------
const batchTargets = document.querySelectorAll('.stagger-group > *, .reveal-up');
if (batchTargets.length) {
  gsap.set(batchTargets, { y: 26, opacity: 0 });
  ScrollTrigger.batch(batchTargets, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        y: 0,
        opacity: 1,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      });
    }
  });
}

// ----------------------------------------------------------------------
// 6. IMAGE CLIP-PATH REVEALS (All viewports)
// ----------------------------------------------------------------------
const contentImgs = document.querySelectorAll(
  '.intro-visual img, .about-grid img, .bh-row img, .cp-itinerary-card img, .cp-conservation-img img, .ah-discover-card img, .cby-boat-card img, .cby-collage img, .au-arrival-card img, .au-gallery-item img, .cby-mould-card img'
);
contentImgs.forEach((img, idx) => {
  if (img.closest('.au-gallery-item')) {
    const fromLeft = idx % 2 === 0;
    gsap.set(img, {
      clipPath: fromLeft ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)',
      scale: 1.12
    });
  } else {
    gsap.set(img, { clipPath: 'inset(8% 0 8% 0)', scale: 1.15 });
  }

  gsap.to(img, {
    clipPath: 'inset(0% 0% 0% 0%)',
    scale: 1,
    duration: 0.9,
    ease: 'power3.out',
    clearProps: 'clipPath,transform',
    scrollTrigger: {
      trigger: img,
      start: 'top 88%',
      once: true
    }
  });
});

// ----------------------------------------------------------------------
// 7. DESKTOP-ONLY HEAVY EFFECTS (min-width: 992px & pointer: fine)
// ----------------------------------------------------------------------
const mm = gsap.matchMedia();
mm.add('(min-width: 992px) and (pointer: fine)', () => {
  // Hero exit parallax (Fixed selectors for both index.html and business pages)
  const heroMedia = document.querySelector('.hero-media');
  const heroSection = document.querySelector('.hero');
  const heroContent = document.querySelector('.hero-content');
  if (heroMedia && heroSection) {
    gsap.to(heroMedia, {
      scale: 1.12,
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }
  if (heroContent && heroSection) {
    gsap.to(heroContent, {
      y: -48,
      opacity: 0.25,
      ease: 'none',
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  const bizHeroBg = document.querySelector('.biz-hero-bg');
  const bizHero = document.querySelector('.biz-hero');
  const bizHeroContent = document.querySelector('.biz-hero-content');
  if (bizHeroBg && bizHero) {
    gsap.to(bizHeroBg, {
      scale: 1.12,
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: bizHero,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }
  if (bizHeroContent && bizHero) {
    gsap.to(bizHeroContent, {
      y: -42,
      opacity: 0.3,
      ease: 'none',
      scrollTrigger: {
        trigger: bizHero,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  // Soft parallax drift on large editorial images
  document.querySelectorAll('.intro-visual, .about-grid > div:last-child, .cp-conservation-img, .bh-row').forEach((wrap) => {
    const img = wrap.querySelector('img');
    if (!img) return;
    wrap.classList.add('anim-img-wrap');
    gsap.fromTo(
      img,
      { yPercent: -5 },
      {
        yPercent: 5,
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      }
    );
  });

  // CTA Banners background parallax & text scale
  document.querySelectorAll('.cta-banner-full').forEach((banner) => {
    gsap.fromTo(
      banner,
      { backgroundPosition: '50% 25%' },
      {
        backgroundPosition: '50% 75%',
        ease: 'none',
        scrollTrigger: {
          trigger: banner,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      }
    );
    const inner = banner.querySelector('.container');
    if (inner) {
      gsap.fromTo(
        inner,
        { scale: 0.96 },
        {
          scale: 1,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: { trigger: banner, start: 'top 85%', once: true }
        }
      );
    }
  });

  // Subtle 3D tilt on cards (max 5 deg)
  const tiltCards = document.querySelectorAll(
    '.business-card, .value-card, .ah-prog-card, .ah-discover-card, .cp-itinerary-card, .cby-boat-card, .au-arrival-card, .cby-mould-card'
  );
  tiltCards.forEach((card) => {
    card.style.transformStyle = 'preserve-3d';
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(card, {
        rotateY: x * 8,
        rotateX: -y * 8,
        y: -5,
        transformPerspective: 800,
        duration: 0.35,
        ease: 'power2.out'
      });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateY: 0,
        rotateX: 0,
        y: 0,
        duration: 0.5,
        ease: 'power3.out'
      });
    });
  });

  // Magnetic cursor follow on buttons (~25%)
  document.querySelectorAll('.btn-primary, .btn-outline, .btn-outline-white').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.25;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.25;
      gsap.to(btn, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
    });
  });
});

// ----------------------------------------------------------------------
// 8. PAGE-SPECIFIC ANIMATIONS
// ----------------------------------------------------------------------

// A. INDEX.HTML — Timeline draw, business card fan-in, gold dividers
const timelineTrack = document.querySelector('.timeline-track');
if (timelineTrack) {
  const line = document.createElement('div');
  line.className = 'anim-connector-line';
  line.setAttribute('aria-hidden', 'true');
  
  gsap.set(line, { scaleX: 0 });
  gsap.to(line, {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: timelineTrack,
      start: 'top 78%',
      end: 'bottom 65%',
      scrub: true
    }
  });
}

const bizCards = document.querySelectorAll('.businesses-section .business-card');
if (bizCards.length) {
  gsap.set(bizCards, { rotation: 3, y: 32, opacity: 0 });
  gsap.to(bizCards, {
    rotation: 0,
    y: 0,
    opacity: 1,
    duration: 0.8,
    stagger: 0.12,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: '.businesses-grid',
      start: 'top 85%',
      once: true
    }
  });
}

// Subtle animated gold gradient dividers between major sections on index.html
if (document.querySelector('.hero') && document.querySelector('.businesses-section')) {
  document.querySelectorAll('.businesses-section, .values-section, .leadership-section').forEach((sec) => {
    const div = document.createElement('div');
    div.className = 'section-gold-divider';
    div.setAttribute('aria-hidden', 'true');
    sec.parentNode.insertBefore(div, sec);
    gsap.fromTo(
      div,
      { scaleX: 0, opacity: 0 },
      {
        scaleX: 1,
        opacity: 1,
        duration: 0.9,
        ease: 'power2.out',
        scrollTrigger: { trigger: div, start: 'top 92%', once: true }
      }
    );
  });
}

// B. AHUNGALLA SEA TURTLES — Rays, rising bubbles, floating species, day steps
if (document.body.classList.contains('theme-ahungalla')) {
  const addBubbles = (container, count) => {
    if (!container) return;
    const layer = document.createElement('div');
    layer.className = 'ah-bubble-layer';
    layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < count; i++) {
      const b = document.createElement('span');
      b.className = 'ah-anim-bubble';
      const size = 6 + (i % 5) * 3;
      b.style.width = `${size}px`;
      b.style.height = `${size}px`;
      b.style.left = `${(i * 7 + 5) % 94}%`;
      b.style.animationDuration = `${7 + (i % 5) * 2.2}s`;
      b.style.animationDelay = `${(i % 6) * 1.1}s`;
      layer.appendChild(b);
    }
    container.style.position = 'relative';
    container.prepend(layer);
  };

  const ahHero = document.querySelector('.biz-hero');
  if (ahHero) {
    const rays = document.createElement('div');
    rays.className = 'ah-hero-rays';
    rays.setAttribute('aria-hidden', 'true');
    ahHero.prepend(rays);
    addBubbles(ahHero, 14);
  }

  const ahNumbers = document.querySelector('.ah-numbers-section');
  if (ahNumbers) addBubbles(ahNumbers, 12);

  const speciesCards = document.querySelectorAll('.ah-species-grid .ah-prog-card');
  speciesCards.forEach((card, i) => {
    gsap.to(card, {
      y: -6,
      duration: 2.2 + (i % 3) * 0.4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: i * 0.25
    });
  });

  const daySteps = document.querySelectorAll('#day-at-project .ah-day-step');
  daySteps.forEach((step) => {
    gsap.fromTo(
      step,
      { opacity: 0.65, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        scrollTrigger: { trigger: step, start: 'top 82%', once: true }
      }
    );
  });
}

// C. CEYLON PEACOCK TRAVELS — Alternating slide-ins on Why Travel
if (document.body.classList.contains('theme-peacock')) {
  const whyCards = document.querySelectorAll('#why-travel .cp-exp-card, .cp-values-row .cp-value-card');
  whyCards.forEach((card, i) => {
    gsap.from(card, {
      x: i % 2 === 0 ? -24 : 24,
      opacity: 0,
      duration: 0.7,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: card, start: 'top 88%', once: true }
    });
  });
}

// D. CHALANA BOAT YARD — Animated SVG waves, build-process line, table rows, boat drift
if (document.body.classList.contains('theme-chalana')) {
  const makeWave = (isTop) => {
    const wrap = document.createElement('div');
    wrap.className = isTop ? 'cby-wave-divider cby-wave-divider--top' : 'cby-wave-divider';
    wrap.setAttribute('aria-hidden', 'true');
    const svgPath =
      '<svg viewBox="0 0 1200 60" preserveAspectRatio="none" style="width:50%;height:100%;flex-shrink:0;"><path d="M0,30 C150,55 350,5 600,30 C850,55 1050,5 1200,30 L1200,60 L0,60 Z" fill="rgba(242,246,250,0.22)"/></svg>';
    wrap.innerHTML = `
          <div class="cby-wave-track">${svgPath}${svgPath}</div>
          <div class="cby-wave-track cby-wave-track--slow" style="position:absolute;inset:0;">${svgPath}${svgPath}</div>
        `;
    return wrap;
  };

  const cbyHero = document.querySelector('.biz-hero');
  if (cbyHero) cbyHero.appendChild(makeWave(false));
  document.querySelectorAll('.cta-banner-full, .cby-appointment-banner').forEach((b) => {
    b.style.position = 'relative';
    b.prepend(makeWave(true));
  });

  const buildGrid = document.querySelector('#build-process .cby-roles-grid');
  if (buildGrid) {
    const line = document.createElement('div');
    line.className = 'anim-connector-line';
    line.setAttribute('aria-hidden', 'true');
    
    gsap.set(line, { scaleX: 0 });
    gsap.to(line, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: buildGrid, start: 'top 82%', end: 'bottom 65%', scrub: true }
    });
  }

  const tableRows = document.querySelectorAll('#comparison tbody tr');
  if (tableRows.length) {
    gsap.from(tableRows, {
      x: -20,
      opacity: 0,
      duration: 0.55,
      stagger: 0.1,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '#comparison table', start: 'top 85%', once: true }
    });
  }

  document.querySelectorAll('.cby-boat-card img').forEach((img) => {
    gsap.fromTo(
      img,
      { xPercent: -4 },
      {
        xPercent: 4,
        ease: 'none',
        scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
      }
    );
  });
}

// E. HETTI HANDI AUTO TRADERS — Headlight sweep, trading process connector
if (document.body.classList.contains('theme-auto')) {
  document.querySelectorAll('.au-arrival-card').forEach((card) => {
    const img = card.querySelector('img');
    if (!img) return;
    const wrap = document.createElement('div');
    wrap.className = 'au-arrival-img-wrap';
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    const sweep = document.createElement('span');
    sweep.className = 'au-headlight-sweep';
    sweep.setAttribute('aria-hidden', 'true');
    wrap.appendChild(sweep);

    ScrollTrigger.create({
      trigger: card,
      start: 'top 85%',
      once: true,
      onEnter: () => card.classList.add('is-swept')
    });
  });

  const tradeGrid = document.querySelector('#trading-process .au-process-grid');
  if (tradeGrid) {
    const line = document.createElement('div');
    line.className = 'anim-connector-line';
    line.setAttribute('aria-hidden', 'true');
    
    gsap.set(line, { scaleX: 0 });
    gsap.to(line, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: tradeGrid, start: 'top 82%', end: 'bottom 65%', scrub: true }
    });
  }
}

  // F. TITLE SHIMMER SWEEP FOR AHUNGALLA, CHALANA & HETTI HANDI
  const hasOtherTheme =
    document.body.classList.contains('theme-ahungalla') ||
    document.body.classList.contains('theme-chalana') ||
    document.body.classList.contains('theme-auto');

  if (hasOtherTheme && !prefersReducedMotion) {
    const shimmerHero = document.querySelector('.hero-title, .biz-hero-content h1');
    let shimmerHeroRan = false;
    const triggerHeroShimmer = () => {
      if (shimmerHeroRan || !shimmerHero) return;
      shimmerHeroRan = true;
      shimmerHero.classList.add('cp-shimmer-target', 'is-shimmering');
    };
    document.addEventListener('voyage:ready', triggerHeroShimmer, { once: true });
    setTimeout(triggerHeroShimmer, 2800);

    document.querySelectorAll('main section .section-title').forEach((title) => {
      if (title.closest('.hero, .biz-hero')) return;
      ScrollTrigger.create({
        trigger: title,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          title.classList.add('cp-shimmer-target');
          gsap.delayedCall(0.35, () => title.classList.add('is-shimmering'));
        }
      });
    });
  }
  }
});

