/* ==========================================================================
   HETTIHANDI GROUP — MAIN APPLICATION SCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Preloader dismissal + voyage:ready event
  const preloader = document.querySelector('.preloader');
  let readyDispatched = false;
  const dispatchReady = () => {
    if (readyDispatched) return;
    readyDispatched = true;
    document.dispatchEvent(new Event('voyage:ready'));
  };

  if (preloader) {
    const hidePreloader = () => {
      if (!preloader.classList.contains('is-hidden')) {
        preloader.classList.add('is-hidden');
        dispatchReady();
      }
    };
    window.addEventListener('load', () => setTimeout(hidePreloader, 350));
    setTimeout(hidePreloader, 1500);
  } else {
    dispatchReady();
  }

  // 2. Contact / CV Form Frontend Validation
  const forms = document.querySelectorAll('.js-validated-form');
  forms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const notice = form.querySelector('.form-notice');
      const requiredFields = form.querySelectorAll('[required]');
      let isValid = true;

      requiredFields.forEach((field) => {
        if (!field.value.trim()) {
          isValid = false;
          field.style.borderColor = '#e06c75';
        } else {
          field.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }
      });

      if (notice) {
        notice.classList.add('is-visible');
        if (!isValid) {
          notice.textContent = 'Please complete all required fields before submitting.';
        } else {
          notice.textContent =
            'Validation passed. Note: Backend or email service integration (e.g., Formspree, EmailJS, or Java/SMTP API) is required to deliver this submission.';
          form.reset();
        }
      }
    });
  });

  // 3. Guest Book Testimonial Slider (Ceylon Peacock Travels)
  const slider = document.querySelector('[data-slider]');
  if (slider) {
    const slides = slider.querySelectorAll('.cp-slide');
    const dots = slider.querySelectorAll('.cp-dot');
    const prevBtn = slider.querySelector('[data-prev]');
    const nextBtn = slider.querySelector('[data-next]');
    let current = 0;

    const showSlide = (idx) => {
      current = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    };

    prevBtn?.addEventListener('click', () => showSlide(current - 1));
    nextBtn?.addEventListener('click', () => showSlide(current + 1));
    dots.forEach((dot) => {
      dot.addEventListener('click', () => showSlide(Number(dot.dataset.slide)));
    });
  }

  // 4. Animated Counter (e.g., 1,847 nests protected, 2005, 400+)
  const counters = document.querySelectorAll('[data-target]');
  if (counters.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.target);
          const start = performance.now();
          const duration = 1200;
          const formatNumber = (value) => el.dataset.format === 'plain'
            ? String(value)
            : value.toLocaleString();
          const step = (now) => {
            const p = Math.min((now - start) / duration, 1);
            el.textContent = formatNumber(Math.floor(p * target));
            if (p < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = formatNumber(target);
              if (typeof gsap !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                gsap.fromTo(el, { scale: 1 }, { scale: 1.08, duration: 0.18, yoyo: true, repeat: 1, ease: 'power1.out' });
              }
            }
          };
          requestAnimationFrame(step);
          observer.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => observer.observe(c));
  }

  // 5. Lightbox for Happy Customers Gallery (Hetti Handi Auto Traders)
  const lightbox = document.getElementById('au-lightbox');
  if (lightbox) {
    const lbImg = lightbox.querySelector('img');
    const lbClose = lightbox.querySelector('.au-lightbox-close');

    document.querySelectorAll('.au-gallery-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        lbImg.src = btn.dataset.lightboxSrc || '';
        lbImg.alt = btn.dataset.lightboxAlt || '';
        lightbox.hidden = false;
      });
    });

    const closeLb = () => {
      lightbox.hidden = true;
      lbImg.src = '';
    };

    lbClose?.addEventListener('click', closeLb);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !lightbox.hidden) closeLb();
    });
  }

  // 6. Universal FAQ Accordion (with smooth GSAP height tween)
  const reduceMotionFAQ = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const panel = btn.nextElementSibling;
      btn.setAttribute('aria-expanded', String(!expanded));
      if (!panel) return;

      if (typeof gsap === 'undefined' || reduceMotionFAQ) {
        panel.hidden = expanded;
        return;
      }

      gsap.killTweensOf(panel);
      if (!expanded) {
        panel.hidden = false;
        gsap.fromTo(
          panel,
          { height: 0, opacity: 0, overflow: 'hidden' },
          {
            height: 'auto',
            opacity: 1,
            duration: 0.35,
            ease: 'power2.out',
            clearProps: 'height,overflow,opacity'
          }
        );
      } else {
        gsap.to(panel, {
          height: 0,
          opacity: 0,
          overflow: 'hidden',
          duration: 0.28,
          ease: 'power2.in',
          onComplete: () => {
            panel.hidden = true;
            gsap.set(panel, { clearProps: 'height,overflow,opacity' });
          }
        });
      }
    });
  });
});

document.addEventListener('DOMContentLoaded', () => {
  const slides = document.querySelectorAll('.hero-slideshow .hero-slide');
  if (slides.length < 2) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let i = 0;
  setInterval(() => {
    slides[i].classList.remove('is-active');
    i = (i + 1) % slides.length;
    slides[i].classList.add('is-active');
  }, 4000);
});
