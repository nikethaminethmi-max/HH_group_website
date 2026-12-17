/* ==========================================================================
   VOYAGE LANKA GROUP — NAVIGATION & BUSINESS PAGE TRANSITIONS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  // Sticky header background on scroll
  const handleScroll = () => {
    if (!header) return;
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Sub-navigation active link highlight on scroll
  const subNavLinks = document.querySelectorAll('.biz-subnav-links a[href^="#"]');
  if (subNavLinks.length) {
    const sections = Array.from(subNavLinks)
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    const updateActiveSubNav = () => {
      const scrollPos = window.scrollY + 160;
      let currentId = sections[0]?.id;
      sections.forEach((sec) => {
        if (sec.offsetTop <= scrollPos) currentId = sec.id;
      });
      subNavLinks.forEach((a) => {
        a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
      });
    };

    window.addEventListener('scroll', updateActiveSubNav, { passive: true });
    updateActiveSubNav();
  }

  // Mobile drawer toggle
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.textContent = isOpen ? 'Close' : 'Menu';
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.textContent = 'Menu';
      });
    });
  }

  // Cinematic Business Page Transitions
  let isTransitioning = false;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Clean up any leftover overlay if user returns via browser Back/Forward (bfcache)
  window.addEventListener('pageshow', () => {
    isTransitioning = false;
    document.querySelectorAll('.cinematic-transition-overlay').forEach((el) => el.remove());
  });

  const BUSINESS_ROUTES = [
    { key: 'ahungalla', match: 'ahungalla-sea-turtles.html' },
    { key: 'peacock', match: 'ceylon-peacock-travels.html' },
    { key: 'chalana', match: 'chalana-boat-yard.html' },
    { key: 'auto', match: 'hettihandi-auto-traders.html' }
  ];

  const prefetchUrl = (href) => {
    if (!href || document.querySelector(`link[rel="prefetch"][href="${href}"]`)) return;
    const linkEl = document.createElement('link');
    linkEl.rel = 'prefetch';
    linkEl.href = href;
    linkEl.as = 'document';
    document.head.appendChild(linkEl);
  };

  BUSINESS_ROUTES.forEach(({ key, match }) => {
    const links = document.querySelectorAll(`a[href*="${match}"]`);
    links.forEach((link) => {
      // Preload target HTML on hover/focus for instant post-animation navigation
      const rawHref = link.getAttribute('href');
      if (rawHref) {
        link.addEventListener('mouseenter', () => prefetchUrl(rawHref), { once: true });
        link.addEventListener('focus', () => prefetchUrl(rawHref), { once: true });
      }

      link.addEventListener('click', (e) => {
        const targetHref = link.getAttribute('href');
        if (!targetHref) return;

        // Preserve Ctrl-click, Cmd-click, Shift-click, middle-click & target="_blank"
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.ctrlKey ||
          e.metaKey ||
          e.shiftKey ||
          e.altKey ||
          link.target === '_blank'
        ) {
          return;
        }

        // Allow normal anchor scrolling if already on that business page
        if (window.location.pathname.includes(match) && targetHref.includes('#')) {
          return;
        }

        // Respect reduced motion or fallback if engine unavailable
        if (prefersReducedMotion || !window.VoyageTransitions) {
          return;
        }

        e.preventDefault();
        if (isTransitioning) return;
        isTransitioning = true;

        window.VoyageTransitions.play(key, targetHref);
      });
    });
  });
});
