(function () {
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---- smooth scrolling (Lenis, like the Framer site) ---- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const goTo = target => {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    const off = body.classList.contains('proj') ? -64 : 0;
    if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.2 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + off, behavior: 'smooth' });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2 || !document.querySelector(id)) return;
    e.preventDefault();
    body.classList.remove('menu-open');
    if (lenis) lenis.start();
    setTimeout(() => goTo(id), 60);
    history.replaceState(null, '', id);
  });
  // arriving with a #hash from another page
  if (location.hash && document.querySelector(location.hash)) {
    addEventListener('load', () => setTimeout(() => goTo(location.hash), 150));
  }

  /* ---- intro ---- */
  requestAnimationFrame(() => requestAnimationFrame(() => body.classList.add('loaded')));
  setTimeout(() => body.classList.add('loaded'), 120);

  /* ---- menu overlay ---- */
  const btn = document.querySelector('.menu-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      const open = body.classList.toggle('menu-open');
      if (lenis) open ? lenis.stop() : lenis.start();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && body.classList.contains('menu-open')) { body.classList.remove('menu-open'); if (lenis) lenis.start(); }
    });
  }
  document.querySelectorAll('.ticker').forEach(t => {
    const unit = `<img src="${t.dataset.img}" alt=""><span>${t.dataset.label}</span>`;
    t.innerHTML = `<div class="ticker-track">${unit.repeat(8)}</div>`;
  });

  /* ---- rotating word in hero ---- */
  const rot = document.querySelector('.rotator');
  if (rot) {
    // append a copy of the first word so the list can keep moving up and loop seamlessly
    rot.appendChild(rot.querySelector('span').cloneNode(true));
    const words = [...rot.querySelectorAll('span')];
    const last = words.length - 1;
    let i = 0;
    const fit = () => (rot.style.width = Math.max(...words.map(w => w.scrollWidth)) + 'px');
    fit(); addEventListener('resize', fit);
    document.fonts && document.fonts.ready.then(fit);
    const move = (n, animate) => {
      const h = words[0].getBoundingClientRect().height;
      words.forEach(w => { w.style.transition = animate ? '' : 'none'; w.style.transform = `translateY(${-n * h}px)`; });
    };
    setInterval(() => {
      i += 1;
      move(i, true);
      if (i === last) {
        // landed on the copy of the first word: jump back to the real one without animating
        setTimeout(() => { i = 0; move(0, false); }, 850);
      }
    }, 2400);
  }

  /* ---- letter colour reveal: words light up from #666 to white while scrolling ---- */
  const colorBlocks = [...document.querySelectorAll('.colortext')].map(el => {
    const text = el.textContent.trim();
    el.innerHTML = text.split('').map(c => (c === '\n' ? '<br>' : `<span class="ch">${c}</span>`)).join('');
    return { el, chars: el.querySelectorAll('.ch') };
  });

  /* ---- appear-on-view (.ap / .reveal), stats replay ---- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0, rootMargin: '0px 0px -14% 0px' });
  document.querySelectorAll('.ap, .reveal').forEach(el => io.observe(el));
  const stats = document.querySelector('.stats');
  if (stats) new IntersectionObserver(es => es.forEach(e => stats.classList.toggle('in', e.isIntersecting)), { threshold: 0.35 }).observe(stats);

  /* ---- FAQ accordion ---- */
  // each question opens and closes on its own; opening one leaves the others as they are
  document.querySelectorAll('.qa button').forEach(b => b.addEventListener('click', () => {
    b.closest('.qa').classList.toggle('open');
  }));

  /* ---- hover tip on the long GATE project ---- */
  const tip = document.querySelector('.tip');
  if (tip) {
    document.querySelectorAll('[data-tip]').forEach(el => {
      el.addEventListener('mousemove', e => {
        tip.textContent = el.dataset.tip;
        const flip = e.clientX > innerWidth - 400;
        tip.style.left = (flip ? e.clientX - 16 : e.clientX + 16) + 'px';
        tip.style.top = e.clientY + 20 + 'px';
        tip.style.transform = flip ? 'translateX(-100%)' : 'none';
        tip.classList.add('show');
      });
      el.addEventListener('mouseleave', () => tip.classList.remove('show'));
    });
  }

  /* ---- scroll-driven effects ---- */
  const hero = document.querySelector('.hero');
  const about = document.querySelector('#about-logos');
  // logo start offsets from the Framer file: [x, y, final rotation]
  const LOGO_FROM = { 'logo-gate': [316, 160, 14], 'logo-weibo': [348, 0, 14], 'logo-jd': [303, -200, -14], 'logo-tencent': [-336, 160, -9], 'logo-baidu': [-336, 0, -9], 'logo-xiaomi': [-344, -200, 14] };
  const logos = [...document.querySelectorAll('.logos .lg')].map(img => {
    const key = (img.getAttribute('src').match(/(logo-[a-z]+)/) || [])[1];
    return { img, from: LOGO_FROM[key] || [0, 0, 0] };
  });
  const ptitle = document.querySelector('.portfolio .title img');
  const top = document.querySelector('.totop');
  const tabs = [...document.querySelectorAll('.pbar .tabs a')];
  const tabTargets = tabs.map(a => document.querySelector(a.getAttribute('href')));
  const riseRows = [...document.querySelectorAll('.rise')];
  let lastY = scrollY, anchorY = scrollY, dir = 0;

  function onScroll() {
    const y = scrollY, vh = innerHeight;

    // nav: hide on scroll down, show on scroll up
    // measured from where the scroll direction last changed, so slow trackpad scrolls
    // (a couple of pixels per frame) still count
    if (y !== lastY) {
      const d = y > lastY ? 1 : -1;
      if (d !== dir) { dir = d; anchorY = lastY; }
    }
    if (!body.classList.contains('menu-open')) {
      if (y <= 120) body.classList.remove('nav-hidden');
      else if (dir > 0 && y - anchorY > 10) body.classList.add('nav-hidden');
      else if (dir < 0 && anchorY - y > 10) body.classList.remove('nav-hidden');
    }
    lastY = y;

    if (!reduce) {
      // hero parallax (Framer speed 40)
      if (hero) hero.style.transform = `translate3d(0,${Math.min(y, vh * 1.5) * 0.4}px,0)`;

      // logos fly from the centre to their spots
      if (about && logos.length) {
        const r = about.getBoundingClientRect();
        // linear, like Framer's scroll transform: starts when the section enters at the bottom,
        // finishes when the section's bottom reaches the bottom of the screen
        // linear: starts as the section enters at the bottom,
        // every logo is in place by the time the section reaches the top of the screen
        const e = clamp((vh - r.top) / vh); // done once the section fills the screen
        logos.forEach(({ img, from }) => {
          img.style.transform = `translate(${lerp(from[0], 0, e)}px,${lerp(from[1], 0, e)}px) scale(${lerp(0.5, 1, e)}) rotate(${lerp(0, from[2], e)}deg)`;
        });
      }

      // "Portfolio" title reveal: from its top at the screen bottom until 35% from the top
      if (ptitle) {
        const r = ptitle.parentElement.getBoundingClientRect();
        const p = clamp((vh - r.top) / (vh * 0.65));
        const o = p < 0.15 ? p : 0.15 + (p - 0.15) * (0.85 / 0.85);
        ptitle.style.setProperty('--o', o.toFixed(3));
        ptitle.style.setProperty('--y', (240 * (1 - p)).toFixed(1) + 'px');
        ptitle.style.setProperty('--s', (0.78 + 0.22 * p).toFixed(3));
        ptitle.style.setProperty('--b', (18 * clamp(1 - p / 0.8)).toFixed(1) + 'px');
      }
    }

    // work rows rise into place as they travel from the bottom to the middle of the screen
    if (!reduce) riseRows.forEach(el => {
      const r = el.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh * 0.5));
      el.style.transform = `translate3d(0,${(1 - p) * 50}px,0)`;
      el.style.opacity = (0.15 + 0.85 * p).toFixed(3);
    });

    // letter colour reveal (start at 75% of screen, done at 15%)
    colorBlocks.forEach(({ el, chars }) => {
      const r = el.getBoundingClientRect();
      const p = clamp((vh * 0.75 - r.top) / (vh * 0.6));
      const n = Math.round(p * chars.length);
      chars.forEach((c, k) => c.classList.toggle('on', k < n));
    });

    // project pages
    if (top) top.classList.toggle('show', y > vh * 2);
    if (tabs.length) {
      let cur = -1;
      tabTargets.forEach((t, k) => { if (t && t.getBoundingClientRect().top <= 90) cur = k; });
      tabs.forEach((a, k) => a.classList.toggle('on', k === cur));
    }
  }
  if (lenis) lenis.on('scroll', onScroll);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  if (top) top.addEventListener('click', () => (lenis ? lenis.scrollTo(0, { duration: 1.4 }) : scrollTo({ top: 0, behavior: 'smooth' })));

  /* ---- slide videos: load when close, play only while on screen ---- */
  const vids = document.querySelectorAll('.vslide video');
  if (vids.length) {
    const vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.src) v.src = v.dataset.src;
        v.play().catch(() => {});
      } else v.pause();
    }), { rootMargin: '300px 0px' });
    vids.forEach(v => vio.observe(v));
  }
})();
