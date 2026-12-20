document.documentElement.classList.add('js-ready');

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Trigger hero entrance animation
  const hero = document.querySelector('.hero');
  if (hero) {
    requestAnimationFrame(() => hero.classList.add('is-loaded'));
  }

  // 1b. Hero Photo Carousel (slides every 3.5 seconds seamlessly across 3 photos)
  const carouselTrack = document.getElementById('heroCarouselTrack');
  const heroCredit = document.getElementById('heroCredit');
  const creditItems = heroCredit ? Array.from(heroCredit.querySelectorAll('.hero-credit-item')) : [];

  if (carouselTrack) {
    const slides = Array.from(carouselTrack.querySelectorAll('.hero-slide'));
    if (slides.length > 1) {
      // Clone first slide at the end for seamless forward looping
      const cloneFirst = slides[0].cloneNode(true);
      cloneFirst.setAttribute('aria-hidden', 'true');
      carouselTrack.appendChild(cloneFirst);

      let index = 0;
      let activeLogicalIndex = 0;
      const intervalMs = 3500;

      const updateCredit = (nextLogicalIndex) => {
        if (!creditItems.length || nextLogicalIndex === activeLogicalIndex) return;
        const prevItem = creditItems[activeLogicalIndex];
        const nextItem = creditItems[nextLogicalIndex];

        if (prevItem) {
          prevItem.classList.remove('is-active');
          prevItem.setAttribute('aria-hidden', 'true');
          if (!prefersReducedMotion) {
            prevItem.classList.add('is-leaving');
            setTimeout(() => {
              prevItem.classList.remove('is-leaving');
            }, 780);
          }
        }

        if (nextItem) {
          nextItem.classList.remove('is-leaving');
          nextItem.removeAttribute('aria-hidden');
          // Force reflow if resetting from left so it enters smoothly from right
          void nextItem.offsetWidth;
          nextItem.classList.add('is-active');
        }

        activeLogicalIndex = nextLogicalIndex;
      };

      const nextSlide = () => {
        index += 1;
        carouselTrack.style.transition = prefersReducedMotion
          ? 'none'
          : 'transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)';
        carouselTrack.style.transform = `translate3d(-${index * 100}%, 0, 0)`;

        const logicalIndex = index % slides.length;
        updateCredit(logicalIndex);
      };

      carouselTrack.addEventListener('transitionend', () => {
        if (index >= slides.length) {
          index = 0;
          carouselTrack.style.transition = 'none';
          carouselTrack.style.transform = 'translate3d(0, 0, 0)';
        }
      });

      setInterval(nextSlide, intervalMs);
    }
  }

  // 2. Smooth JS Marquee (with pause on hover)
  const marqueeTrack = document.getElementById('marqueeTrack');
  if (marqueeTrack && !prefersReducedMotion) {
    let offset = 0;
    let paused = false;
    const speed = 0.9; // px per frame (~54px/sec)

    marqueeTrack.parentElement.addEventListener('mouseenter', () => { paused = true; });
    marqueeTrack.parentElement.addEventListener('mouseleave', () => { paused = false; });

    const firstSpan = marqueeTrack.querySelector('.marquee-text');
    const stepMarquee = () => {
      if (!paused && firstSpan) {
        const loopWidth = firstSpan.getBoundingClientRect().width;
        if (loopWidth > 0) {
          offset -= speed;
          if (Math.abs(offset) >= loopWidth) {
            offset += loopWidth;
          }
          marqueeTrack.style.transform = `translate3d(${offset}px, 0, 0)`;
        }
      }
      requestAnimationFrame(stepMarquee);
    };
    requestAnimationFrame(stepMarquee);
  }

  // 3. IntersectionObserver for staggered scroll reveals
  const revealTargets = document.querySelectorAll('[class*="reveal-"]');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.delay || 0);
          setTimeout(() => {
            el.classList.add('is-visible');
          }, delay);
          observer.unobserve(el);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px 60px 0px' }
    );

    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. Number count-up animation for "23 peserta / 7 provinsi"
  const counters = document.querySelectorAll('.counter');
  if (counters.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const animateCounter = (el) => {
      const target = Number(el.dataset.target || 0);
      const duration = 1100;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(eased * target));
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = String(target);
        }
      };

      requestAnimationFrame(tick);
    };

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => counterObserver.observe(el));
  }

  // 5. Scroll-linked parallax (Hero background wrapper & Ribbon waves) + Back-to-top visibility
  const heroParallax = document.getElementById('heroParallax');
  const ribbonWaves = document.getElementById('ribbonWaves');
  const backToTop = document.getElementById('backToTop');
  let ticking = false;

  const updateScrollEffects = () => {
    const scrollY = window.scrollY || window.pageYOffset;

    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 520);
    }

    if (!prefersReducedMotion) {
      if (heroParallax && scrollY < 900) {
        const clampedShift = Math.min(Math.max(scrollY * 0.1, 0), 48);
        heroParallax.style.transform = `translate3d(0, ${clampedShift}px, 0)`;
      }

      if (ribbonWaves) {
        const rect = ribbonWaves.parentElement.getBoundingClientRect();
        const viewH = window.innerHeight;
        if (rect.top < viewH && rect.bottom > 0) {
          const progress = (viewH - rect.top) / (viewH + rect.height);
          const shiftX = (progress - 0.5) * 40;
          const shiftY = (progress - 0.5) * 18;
          ribbonWaves.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0)`;
        }
      }
    }

    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(updateScrollEffects);
        ticking = true;
      }
    },
    { passive: true }
  );

  // 6. Back to top button
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});
