(function () {
  const body = document.body;

  /* ---- menu overlay ---- */
  const btn = document.querySelector('.menu-btn');
  if (btn) {
    btn.addEventListener('click', () => body.classList.toggle('menu-open'));
    document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => body.classList.remove('menu-open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') body.classList.remove('menu-open'); });
  }
  // fill each ticker with repeated [image, label]
  document.querySelectorAll('.ticker').forEach(t => {
    const label = t.dataset.label, img = t.dataset.img;
    const unit = `<img src="${img}" alt=""><span>${label}</span>`;
    t.innerHTML = `<div class="ticker-track">${unit.repeat(8)}</div>`;
  });

  /* ---- rotating word in hero ---- */
  const rot = document.querySelector('.rotator');
  if (rot) {
    const words = rot.querySelectorAll('span');
    let i = 0;
    const h = () => words[0].getBoundingClientRect().height;
    // size the window to the widest word
    rot.style.width = Math.max(...[...words].map(w => w.scrollWidth)) + 'px';
    setInterval(() => {
      i = (i + 1) % words.length;
      words.forEach(w => (w.style.transform = `translateY(${-i * h()}px)`));
    }, 2200);
  }

  /* ---- letter colour reveal ---- */
  document.querySelectorAll('.colortext').forEach(el => {
    const text = el.textContent.trim();
    el.innerHTML = text.split('').map(c => (c === '\n' ? '<br>' : `<span class="ch">${c}</span>`)).join('');
    const chars = el.querySelectorAll('.ch');
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = innerHeight;
      // progress 0 when top hits 85% of viewport, 1 when bottom reaches 45%
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.4)));
      const n = Math.round(p * chars.length);
      chars.forEach((c, k) => c.classList.toggle('on', k < n));
    };
    addEventListener('scroll', update, { passive: true });
    update();
  });

  /* ---- reveal on scroll ---- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---- FAQ accordion ---- */
  document.querySelectorAll('.qa button').forEach(b => b.addEventListener('click', () => {
    const qa = b.closest('.qa');
    const open = qa.classList.contains('open');
    document.querySelectorAll('.qa').forEach(q => q.classList.remove('open'));
    if (!open) qa.classList.add('open');
  }));

  /* ---- hover tip (long project) ---- */
  const tip = document.querySelector('.tip');
  if (tip) {
    document.querySelectorAll('[data-tip]').forEach(el => {
      el.addEventListener('mousemove', e => { tip.textContent = el.dataset.tip; tip.style.left = e.clientX + 16 + 'px'; tip.style.top = e.clientY + 16 + 'px'; tip.classList.add('show'); });
      el.addEventListener('mouseleave', () => tip.classList.remove('show'));
    });
  }

  /* ---- project pages: back to top + active tab ---- */
  const top = document.querySelector('.totop');
  const tabs = [...document.querySelectorAll('.pbar .tabs a')];
  const targets = tabs.map(a => document.querySelector(a.getAttribute('href')));
  if (top || tabs.length) {
    const onScroll = () => {
      if (top) top.classList.toggle('show', scrollY > innerHeight * 2);
      if (tabs.length) {
        let cur = -1;
        targets.forEach((t, k) => { if (t && t.getBoundingClientRect().top <= 90) cur = k; });
        tabs.forEach((a, k) => a.classList.toggle('on', k === cur));
      }
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (top) top.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  }
})();
