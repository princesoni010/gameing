// ============================================
// NEXUS ARENA - Premium Gaming Zone
// Main JavaScript — Smooth Scroll Fix v2.0
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);

  initPreloader();
  initNavbar();
  initMobileMenu();
  initHeroSlider();
  initMarquee();
  initScrollAnimations();
  initCardTilt();
  initGalleryLightbox();
  initTestimonials();
  initStatsCounter();
  initBookingForm();
  initParallax();
});


// ============================================
// 1. PRELOADER — Gate Intro System
// ============================================

// ---- Smoke / Fog Particle Canvas ----
function initSmokeCanvas() {
  const canvas = document.getElementById('smoke-canvas');
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  let w = canvas.width = window.innerWidth;
  let h = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const particles = [];
  const MAX = 150; // More particles for dense, thick smoke

  class Smoke {
    constructor(randomY) {
      this.reset(randomY);
    }
    reset(randomY) {
      this.x = Math.random() * w;
      this.y = randomY ? Math.random() * h : h + Math.random() * 100;
      this.sz = Math.random() * 280 + 80; // Larger particles for thicker clouds
      this.vy = -(Math.random() * 0.7 + 0.1); // Slower rise for denser feel
      this.vx = (Math.random() - 0.5) * 0.6;
      this.life = 1;
      this.decay = Math.random() * 0.0015 + 0.0006; // Slower decay = longer lasting
      this.wobble = Math.random() * Math.PI * 2; // Turbulence offset
      this.wobbleSpeed = Math.random() * 0.02 + 0.005;
      // Mix of colored fog + white/gray fog for realism
      const roll = Math.random();
      if (roll < 0.3) {
        this.hue = '123,97,255';   // purple
      } else if (roll < 0.5) {
        this.hue = '0,245,255';    // cyan
      } else if (roll < 0.7) {
        this.hue = '80,60,180';    // deep indigo
      } else {
        this.hue = '200,200,220';  // white-ish fog
      }
    }
    update() {
      this.wobble += this.wobbleSpeed;
      this.x += this.vx + Math.sin(this.wobble) * 0.6;
      this.y += this.vy;
      this.life -= this.decay;
      this.sz += 0.4;
      if (this.life <= 0) this.reset(false);
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.life * 0.65; // Much higher opacity for dense smoke
      const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.sz);
      g.addColorStop(0,   `rgba(${this.hue},0.7)`);
      g.addColorStop(0.25, `rgba(${this.hue},0.4)`);
      g.addColorStop(0.5,  `rgba(${this.hue},0.15)`);
      g.addColorStop(0.75, `rgba(${this.hue},0.05)`);
      g.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.sz, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < MAX; i++) particles.push(new Smoke(true));

  // Add dense ground fog layer along the bottom
  function drawGroundFog() {
    const fogGrad = ctx.createLinearGradient(0, h, 0, h * 0.5);
    fogGrad.addColorStop(0, 'rgba(123,97,255,0.15)');
    fogGrad.addColorStop(0.3, 'rgba(80,60,180,0.08)');
    fogGrad.addColorStop(0.6, 'rgba(0,245,255,0.04)');
    fogGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, h * 0.4, w, h * 0.6);
  }

  let raf;
  function loop() {
    ctx.clearRect(0, 0, w, h);
    drawGroundFog();
    particles.forEach(p => { p.update(); p.draw(); });
    raf = requestAnimationFrame(loop);
  }
  loop();

  return { stop: () => cancelAnimationFrame(raf) };
}


// ---- HEAVY BASS DROP Sound (Web Audio API) ----
function playGateSound() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    const now = ctx.currentTime;

    // Master compressor for loudness
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-6, now);
    comp.knee.setValueAtTime(10, now);
    comp.ratio.setValueAtTime(8, now);
    comp.attack.setValueAtTime(0.003, now);
    comp.release.setValueAtTime(0.15, now);
    comp.connect(ctx.destination);

    // 1) MASSIVE sub bass (30Hz sine — chest-shaking)
    const sub1 = ctx.createOscillator();
    const sub1G = ctx.createGain();
    sub1.type = 'sine';
    sub1.frequency.setValueAtTime(30, now);
    sub1.frequency.exponentialRampToValueAtTime(18, now + 3);
    sub1G.gain.setValueAtTime(0.9, now);
    sub1G.gain.setValueAtTime(0.95, now + 0.05);
    sub1G.gain.exponentialRampToValueAtTime(0.001, now + 3);
    sub1.connect(sub1G).connect(comp);
    sub1.start(now); sub1.stop(now + 3);

    // 2) Mid-bass punch (55Hz — the thump)
    const bass = ctx.createOscillator();
    const bassG = ctx.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(55, now);
    bass.frequency.exponentialRampToValueAtTime(28, now + 2.5);
    bassG.gain.setValueAtTime(0.8, now);
    bassG.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
    bass.connect(bassG).connect(comp);
    bass.start(now); bass.stop(now + 2.5);

    // 3) Distorted bass layer (triangle wave for grit)
    const dist = ctx.createOscillator();
    const distG = ctx.createGain();
    const waveshaper = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i / 128) - 1;
      curve[i] = (Math.PI + 200) * x / (Math.PI + 200 * Math.abs(x));
    }
    waveshaper.curve = curve;
    waveshaper.oversample = '4x';
    dist.type = 'triangle';
    dist.frequency.setValueAtTime(45, now);
    dist.frequency.exponentialRampToValueAtTime(20, now + 2);
    distG.gain.setValueAtTime(0.35, now);
    distG.gain.exponentialRampToValueAtTime(0.001, now + 2);
    dist.connect(waveshaper).connect(distG).connect(comp);
    dist.start(now); dist.stop(now + 2);

    // 4) Heavy noise sweep (filtered white noise — the "whoooosh")
    const nLen = 3;
    const buf = ctx.createBuffer(1, ctx.sampleRate * nLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3000, now);
    lp.frequency.exponentialRampToValueAtTime(80, now + 2.8);
    lp.Q.value = 6;
    const nG = ctx.createGain();
    nG.gain.setValueAtTime(0.05, now);
    nG.gain.setValueAtTime(0.25, now + 0.06);
    nG.gain.exponentialRampToValueAtTime(0.001, now + 3);
    noise.connect(lp).connect(nG).connect(comp);
    noise.start(now); noise.stop(now + nLen);

    // 5) Reverse cymbal rise (builds tension)
    const riseLen = 1.8;
    const riseBuf = ctx.createBuffer(1, ctx.sampleRate * riseLen, ctx.sampleRate);
    const riseD = riseBuf.getChannelData(0);
    for (let i = 0; i < riseD.length; i++) riseD[i] = Math.random() * 2 - 1;
    const rise = ctx.createBufferSource();
    rise.buffer = riseBuf;
    const riseHP = ctx.createBiquadFilter();
    riseHP.type = 'highpass';
    riseHP.frequency.setValueAtTime(2000, now);
    riseHP.frequency.exponentialRampToValueAtTime(6000, now + 1.5);
    riseHP.Q.value = 2;
    const riseG = ctx.createGain();
    riseG.gain.setValueAtTime(0.001, now);
    riseG.gain.exponentialRampToValueAtTime(0.2, now + 1.5);
    riseG.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    rise.connect(riseHP).connect(riseG).connect(comp);
    rise.start(now); rise.stop(now + riseLen);

    // 6) Kick transient (sharp attack)
    const kick = ctx.createOscillator();
    const kickG = ctx.createGain();
    kick.type = 'sine';
    kick.frequency.setValueAtTime(150, now);
    kick.frequency.exponentialRampToValueAtTime(30, now + 0.15);
    kickG.gain.setValueAtTime(1, now);
    kickG.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    kick.connect(kickG).connect(comp);
    kick.start(now); kick.stop(now + 0.4);

  } catch (e) {
    // Audio unsupported — silent fallback
  }
}


// ---- Gate Opening Sequence ----
function openGates(smokeRef) {
  playGateSound();

  const tl = gsap.timeline({
    onComplete: () => {
      const pre = document.getElementById('preloader');
      if (pre) pre.style.display = 'none';
      document.body.classList.add('loaded');
      if (smokeRef) smokeRef.stop();
      initLenis();
      animateHeroContent();
    }
  });

  // White flash
  const flash = document.createElement('div');
  flash.className = 'intro-flash';
  document.body.appendChild(flash);
  tl.fromTo(flash, { opacity: 0 }, { opacity: 0.7, duration: 0.12, ease: 'power4.in' });
  tl.to(flash, { opacity: 0, duration: 0.6, ease: 'power2.out' });

  // Intensify letter glow
  tl.to('.preloader-letter', {
    textShadow: '0 0 60px rgba(123,97,255,1), 0 0 120px rgba(123,97,255,0.6), 0 0 180px rgba(0,245,255,0.3)',
    duration: 0.3, ease: 'power2.in'
  }, 0);

  // Seam glow burst
  tl.to('.gate-seam', {
    boxShadow: '0 0 50px rgba(123,97,255,0.9), 0 0 120px rgba(123,97,255,0.5), 0 0 250px rgba(123,97,255,0.3)',
    duration: 0.3, ease: 'power2.in'
  }, 0);

  // Open left gate
  tl.to('.gate-left', {
    x: '-105%', duration: 1.5, ease: 'power4.inOut'
  }, 0.25);

  // Open right gate
  tl.to('.gate-right', {
    x: '105%', duration: 1.5, ease: 'power4.inOut'
  }, 0.25);

  // Fade seam
  tl.to('.gate-seam', {
    opacity: 0, duration: 0.35, ease: 'power2.in'
  }, 0.25);

  // Fade preloader content
  tl.to('.preloader-content', {
    opacity: 0, scale: 1.15, duration: 0.55, ease: 'power2.in'
  }, 0.15);

  // Fade smoke canvas
  tl.to('#smoke-canvas', {
    opacity: 0, duration: 0.9, ease: 'power2.out'
  }, 0.4);

  // Cleanup
  tl.call(() => { flash.remove(); });
}


// ---- Init Preloader ----
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) {
    document.body.classList.add('loaded');
    initLenis();
    animateHeroContent();
    return;
  }

  const enterBtn = document.getElementById('enterArenaBtn');

  // Start smoke
  const smoke = initSmokeCanvas();

  // Intro timeline
  const intro = gsap.timeline();

  // Gaming icon float in
  intro.to('.preloader-icon', { opacity: 1, duration: 0.6, ease: 'power2.out' });

  // Letters slam in
  intro.from('.preloader-letter', {
    opacity: 0, y: 50, rotateX: -90, scale: 0.5,
    duration: 0.55, stagger: 0.09, ease: 'back.out(1.7)'
  }, '-=0.15');

  // Letter glow pulse
  intro.to('.preloader-letter', {
    textShadow: '0 0 30px rgba(123,97,255,0.8), 0 0 60px rgba(123,97,255,0.4)',
    duration: 0.4, stagger: 0.04, ease: 'power2.inOut'
  }, '-=0.25');

  // "ARENA" subtitle
  intro.to('.preloader-arena', {
    opacity: 1, duration: 0.5, ease: 'power2.out'
  }, '-=0.2');

  // Line draw
  intro.to('.preloader-line', {
    width: '220px', duration: 0.7, ease: 'power3.inOut'
  }, '-=0.25');

  // Button appear
  intro.to('.enter-arena-btn', {
    opacity: 1, duration: 0.5, ease: 'power2.out',
    onComplete: () => { if (enterBtn) enterBtn.classList.add('pulse'); }
  }, '-=0.15');

  // Click handler
  if (enterBtn) {
    enterBtn.addEventListener('click', () => {
      enterBtn.disabled = true;
      enterBtn.classList.remove('pulse');
      openGates(smoke);
    });
  }
}


// ============================================
// 2. LENIS SMOOTH SCROLL — Fixed for v1.1+
// ============================================
let lenisInstance = null;

function initLenis() {
  // Skip on touch devices
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    ScrollTrigger.refresh();
    return;
  }

  lenisInstance = new Lenis({
    lerp: 0.08,              // lower = smoother (0.06–0.1 sweet spot)
    duration: 1.2,           // fallback duration for programmatic scrolls
    smoothWheel: true,
    wheelMultiplier: 0.8,    // reduce wheel speed to prevent jank
    touchMultiplier: 1.5,
    syncTouch: false,
    infinite: false,
    prevent: (node) => node.classList.contains('lightbox')
  });

  // ✅ Sync Lenis with GSAP ScrollTrigger via GSAP ticker (single rAF loop)
  lenisInstance.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenisInstance.raf(time * 1000); // GSAP ticker gives seconds, Lenis needs ms
  });
  gsap.ticker.lagSmoothing(0); // disable lag smoothing to prevent scroll stutter

  // Anchor link smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = anchor.getAttribute('href');
      if (!target || target === '#') return;
      const el = document.querySelector(target);
      if (!el) return;
      e.preventDefault();
      lenisInstance.scrollTo(el, {
        offset: -80,
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) // exponential easing
      });
    });
  });
}


// ============================================
// 3. NAVBAR
// ============================================
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        navbar.classList.toggle('navbar--scrolled', window.scrollY > 80);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}


// ============================================
// 4. MOBILE MENU
// ============================================
function initMobileMenu() {
  const toggle = document.querySelector('.mobile-menu-toggle');
  const menu = document.querySelector('.mobile-menu');
  if (!toggle || !menu) return;

  const closeMenu = () => {
    toggle.classList.remove('active');
    menu.classList.remove('active');
    document.body.style.overflow = '';
  };

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('active');
    toggle.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  document.querySelectorAll('.mobile-menu-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}


// ============================================
// 5. HERO SLIDER
// ============================================
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  if (!slides.length) return;

  let current = 0;

  setInterval(() => {
    slides[current].classList.remove('active');
    current = (current + 1) % slides.length;
    slides[current].classList.add('active');
  }, 5000);
}

function animateHeroContent() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  tl.from('.hero-label', { opacity: 0, y: 30, duration: 0.7 })
    .to('.heading-line', {
      clipPath: 'inset(0 0% 0 0)',
      duration: 0.9,
      stagger: 0.18,
      ease: 'power3.inOut'
    }, '-=0.3')
    .from('.hero-buttons', { opacity: 0, y: 20, duration: 0.6 }, '-=0.3')
    .from('.scroll-indicator', { opacity: 0, duration: 0.6 }, '-=0.2');
}


// ============================================
// 6. MARQUEE
// ============================================
function initMarquee() {
  const track = document.querySelector('.marquee-track');
  if (!track) return;

  track.addEventListener('mouseenter', () => track.style.animationPlayState = 'paused');
  track.addEventListener('mouseleave', () => track.style.animationPlayState = 'running');
}


// ============================================
// 7. SCROLL ANIMATIONS — Optimized
// ============================================
function initScrollAnimations() {
  // Shared defaults
  const defaults = { ease: 'power3.out', once: true };

  // Section headers
  document.querySelectorAll('.section-header').forEach((header) => {
    const trigger = header.closest('section') || header.parentElement;
    const tl = gsap.timeline({ scrollTrigger: { trigger, start: 'top 82%', once: true } });
    const label = header.querySelector('.section-label');
    const title = header.querySelector('.section-title');
    if (label) tl.from(label, { y: 20, opacity: 0, duration: 0.5, ease: defaults.ease });
    if (title) tl.from(title, { y: 25, opacity: 0, duration: 0.6, ease: defaults.ease }, '-=0.25');
  });

  // About
  const about = document.getElementById('about');
  if (about) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: about, start: 'top 80%', once: true } });
    tl.from('.about-quote', { x: -80, opacity: 0, duration: 0.8, ease: defaults.ease })
      .from('.about-description', { x: -80, opacity: 0, duration: 0.8, ease: defaults.ease }, '-=0.5')
      .from('.about-image', { x: 80, opacity: 0, duration: 0.8, ease: defaults.ease }, '-=0.6');
  }

  // Setup cards
  const setups = document.getElementById('setups');
  if (setups) {
    gsap.from('.setup-card', {
      scrollTrigger: { trigger: setups, start: 'top 72%', once: true },
      y: 60, opacity: 0, duration: 0.7, stagger: 0.15, ease: defaults.ease
    });
  }

  // Pricing
  const pricing = document.getElementById('pricing');
  if (pricing) {
    gsap.from('.pricing-card', {
      scrollTrigger: { trigger: pricing, start: 'top 72%', once: true },
      y: 50, opacity: 0, duration: 0.6, stagger: 0.12, ease: defaults.ease
    });
  }

  // Esports
  const esports = document.getElementById('esports');
  if (esports) {
    gsap.from('.esports-heading span', {
      scrollTrigger: { trigger: esports, start: 'top 62%', once: true },
      y: 80, opacity: 0, duration: 0.9, stagger: 0.18, ease: 'power4.out'
    });
  }

  // Gallery
  const gallery = document.getElementById('gallery');
  if (gallery) {
    gsap.from('.gallery-item', {
      scrollTrigger: { trigger: gallery, start: 'top 72%', once: true },
      y: 40, opacity: 0, duration: 0.55, stagger: 0.08, ease: defaults.ease
    });
  }

  // Booking
  const booking = document.getElementById('booking');
  if (booking) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: booking, start: 'top 72%', once: true } });
    tl.from('.booking-heading', { x: -50, opacity: 0, duration: 0.7, ease: defaults.ease })
      .from('.booking-contact', { x: -50, opacity: 0, duration: 0.7, ease: defaults.ease }, '-=0.4')
      .from('.booking-form', { x: 50, opacity: 0, duration: 0.7, ease: defaults.ease }, '-=0.5');
  }

  // Footer
  const footer = document.getElementById('footer');
  if (footer) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: footer, start: 'top 88%', once: true } });
    tl.from('.footer-logo, .footer-tagline', { y: 25, opacity: 0, duration: 0.6, ease: defaults.ease })
      .from('.footer-column', { y: 25, opacity: 0, duration: 0.5, stagger: 0.08, ease: defaults.ease }, '-=0.3');
  }
}


// ============================================
// 8. CARD TILT
// ============================================
function initCardTilt() {
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;

  document.querySelectorAll('.setup-card[data-tilt]').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const rotateY = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
      const rotateX = (0.5 - (e.clientY - rect.top) / rect.height) * 14;

      gsap.to(card, {
        rotateX, rotateY,
        transformPerspective: 900,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.55, ease: 'power3.out', overwrite: 'auto' });
    });
  });
}


// ============================================
// 9. GALLERY LIGHTBOX
// ============================================
function initGalleryLightbox() {
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = document.querySelector('.lightbox-img');
  const lightboxClose = document.querySelector('.lightbox-close');
  if (!lightbox || !lightboxImg) return;

  const openLightbox = (src) => {
    lightboxImg.src = src;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (lenisInstance) lenisInstance.stop();

    gsap.fromTo(lightboxImg,
      { scale: 0.88, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.35, ease: 'power3.out' }
    );
  };

  const closeLightbox = () => {
    gsap.to(lightboxImg, {
      scale: 0.88, opacity: 0, duration: 0.22, ease: 'power2.in',
      onComplete: () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        if (lenisInstance) lenisInstance.start();
      }
    });
  };

  document.querySelectorAll('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      const src = item.getAttribute('data-src') || item.querySelector('img')?.src;
      if (src) openLightbox(src);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
  });
}


// ============================================
// 10. TESTIMONIALS
// ============================================
function initTestimonials() {
  const cards = document.querySelectorAll('.testimonial-card');
  const dots = document.querySelectorAll('.testimonial-dot');
  if (!cards.length) return;

  let current = 0;
  let timer = null;

  const show = (i) => {
    cards[current].classList.remove('active');
    dots[current]?.classList.remove('active');
    current = i % cards.length;
    cards[current].classList.add('active');
    dots[current]?.classList.add('active');
  };

  const startAuto = () => {
    clearInterval(timer);
    timer = setInterval(() => show(current + 1), 4000);
  };

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { show(i); startAuto(); });
  });

  startAuto();
}


// ============================================
// 11. STATS COUNTER
// ============================================
function initStatsCounter() {
  const stats = document.querySelectorAll('.stat-number');
  if (!stats.length) return;

  const trigger = document.getElementById('stats') || stats[0]?.closest('section');
  if (!trigger) return;

  stats.forEach((stat) => {
    const target = parseFloat(stat.getAttribute('data-target'));
    if (isNaN(target)) return;

    const isDecimal = target % 1 !== 0;
    const isLarge = target >= 1000;
    const obj = { val: 0 };

    const format = (v) => {
      if (isLarge && !isDecimal) return Math.round(v / 1000) + 'K';
      if (isDecimal) return v.toFixed(1);
      return Math.round(v).toString();
    };

    gsap.to(obj, {
      val: target,
      duration: 2,
      ease: 'power2.out',
      scrollTrigger: { trigger, start: 'top 82%', toggleActions: 'play none none none', once: true },
      onUpdate: () => { stat.textContent = format(obj.val); },
      onComplete: () => { stat.textContent = format(target); }
    });
  });
}


// ============================================
// 12. BOOKING FORM
// ============================================
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    if (!btn || btn.disabled) return;

    const original = btn.textContent;

    gsap.to(btn, {
      scale: 0.95, duration: 0.1, ease: 'power2.in',
      onComplete: () => {
        btn.textContent = 'Booking Confirmed! ✓';
        btn.style.background = 'linear-gradient(135deg, #00F5FF, #7B61FF)';
        btn.disabled = true;

        gsap.to(btn, { scale: 1, duration: 0.3, ease: 'elastic.out(1, 0.5)' });

        setTimeout(() => {
          btn.textContent = original;
          btn.style.background = '';
          btn.disabled = false;
          form.reset();
        }, 3000);
      }
    });
  });
}


// ============================================
// 13. PARALLAX — Lightweight version
//     Removed yPercent scrub (paint-heavy)
//     Using transform3d translateY instead
// ============================================
function initParallax() {
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;

  // About image — subtle parallax
  const aboutImg = document.querySelector('.about-image img');
  if (aboutImg) {
    gsap.to(aboutImg, {
      y: 40,
      ease: 'none',
      scrollTrigger: {
        trigger: '.about-image',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.5    // higher scrub = smoother/less jank
      }
    });
  }

  // Esports bg parallax
  const esportsBg = document.querySelector('.esports-bg');
  if (esportsBg) {
    gsap.fromTo(esportsBg,
      { y: -60 },
      {
        y: 60,
        ease: 'none',
        scrollTrigger: {
          trigger: '#esports',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.5
        }
      }
    );
  }
}

