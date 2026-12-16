(() => {
  const root = document.documentElement;
  const btn = document.getElementById('theme');
  const saved = localStorage.getItem('theme') ||
    (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  const set = t => { root.dataset.theme = t; localStorage.setItem('theme', t); btn.textContent = t === 'dark' ? '☀' : '☾'; };
  set(saved);
  btn.onclick = () => set(root.dataset.theme === 'dark' ? 'light' : 'dark');

  const menu = document.getElementById('menu'), links = document.querySelector('.links');
  menu.onclick = () => { links.classList.toggle('open'); menu.setAttribute('aria-expanded', links.classList.contains('open')); };
  links.addEventListener('click', e => e.target.tagName === 'A' && links.classList.remove('open'));

  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  const nav = [...document.querySelectorAll('.links a')];
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) nav.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach(s => spy.observe(s));

  document.querySelectorAll('[data-count]').forEach(el => {
    const end = +el.dataset.count;
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      const t0 = performance.now();
      const tick = t => { const p = Math.min((t - t0) / 1500, 1); el.textContent = Math.round(p * end) + '+'; p < 1 && requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }).observe(el);
  });
})();
