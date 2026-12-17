/* ==========================================================================
   VOYAGE LANKA GROUP — SUBTLE MICRO-EFFECTS (7 ENHANCEMENTS)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  // 2. BACK-TO-TOP BUTTON WITH PROGRESS RING
  const topBtn = document.createElement('button');
  topBtn.className = 'fx-top';
  topBtn.type = 'button';
  topBtn.setAttribute('aria-label', 'Back to top');
  const r = 20;
  const circ = 2 * Math.PI * r;
  topBtn.innerHTML = `
    <svg class="fx-top-ring" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${circ}"></circle>
    </svg>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="18 15 12 9 6 15"></polyline>
    </svg>
  `;
  document.body.appendChild(topBtn);

  const ringCircle = topBtn.querySelector('.fx-top-ring circle');
  let scrollTicking = false;

  const updateTopBtn = () => {
    scrollTicking = false;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
    if (ringCircle) {
      ringCircle.style.strokeDashoffset = String(circ * (1 - progress));
    }
    topBtn.classList.toggle('is-visible', window.scrollY > 600);
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateTopBtn);
      }
    },
    { passive: true }
  );
  updateTopBtn();

  topBtn.addEventListener('click', () => {
    if (window.lenis && typeof window.lenis.scrollTo === 'function') {
      window.lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  // Desktop-only pointer effects (3, 4, 5)
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!canHover) return;

  // 3. BUTTON SHINE SWEEP
  const btnSelectors = [
    '.btn-primary',
    '.btn-outline',
    '.btn-outline-white',
    '.cp-btn-full',
    '.cby-btn-full',
    '.au-btn-dark',
    '.au-btn-dark-outline',
    '.ah-social-btn',
    '.cp-social-btn',
    '.cby-social-btn'
  ];
  document.querySelectorAll(btnSelectors.join(',')).forEach((btn) => {
    const afterContent = window.getComputedStyle(btn, '::after').content;
    if (afterContent && afterContent !== 'none' && afterContent !== 'normal') return;
    btn.classList.add('fx-shine-btn');
  });

  // 4 & 5. CURSOR SPOTLIGHT GLOW & SOFT THEMED GLOW ON CARDS
  const cardSelectors = [
    '.value-card',
    '.highlight-box',
    '.timeline-item',
    '.faq-item',
    '.bh-row',
    '.gc-card',
    '.ah-prog-card',
    '.ah-value-card',
    '.ah-contact-card',
    '.ah-number-box',
    '.ah-day-step',
    '.cp-itinerary-card',
    '.cp-exp-card',
    '.cp-step',
    '.cp-value-card',
    '.cp-role-card',
    '.cp-contact-card',
    '.cby-boat-card',
    '.cby-mould-card',
    '.cby-why-card',
    '.cby-role-card',
    '.cby-contact-card',
    '.au-arrival-card',
    '.au-process-card',
    '.au-contact-card',
    '.info-card'
  ];

  const cards = document.querySelectorAll(cardSelectors.join(','));
  cards.forEach((card) => {
    const style = window.getComputedStyle(card);
    if (style.position === 'static') {
      card.classList.add('fx-card-rel');
    }

    const afterContent = window.getComputedStyle(card, '::after').content;
    if (!afterContent || afterContent === 'none' || afterContent === 'normal') {
      card.classList.add('fx-spotlight-card');
      let rafId = null;
      card.addEventListener('pointermove', (e) => {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = null;
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
      });
    }

    card.classList.add('fx-glow-card');
  });
});
