(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* theme */
  const btn = $('#theme');
  const set = t => { root.dataset.theme = t; try { localStorage.setItem('theme', t); } catch (e) {} btn.textContent = t === 'dark' ? '☀' : '☾'; };
  let saved; try { saved = localStorage.getItem('theme'); } catch (e) {}
  set(saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  btn.onclick = () => set(root.dataset.theme === 'dark' ? 'light' : 'dark');

  /* mobile menu */
  const menu = $('#menu'), links = $('.links');
  menu.onclick = () => { links.classList.toggle('open'); menu.setAttribute('aria-expanded', links.classList.contains('open')); };
  links.addEventListener('click', e => e.target.tagName === 'A' && links.classList.remove('open'));

  /* reveal with stagger */
  $$('.projects, .grid-skills').forEach(g => $$('.card, .skill', g).forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--i', i % 8); }));
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: .1 });
  $$('.reveal').forEach(el => io.observe(el));

  /* nav scroll-spy */
  const nav = $$('.links a');
  const spy = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && nav.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id))), { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach(s => spy.observe(s));

  /* count-up */
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count;
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      const t0 = performance.now();
      const tick = t => { const p = Math.min((t - t0) / 1500, 1); el.textContent = Math.round(p * end) + '+'; p < 1 && requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }).observe(el);
  });

  /* scroll progress */
  const bar = $('.progress');
  const onScroll = () => { const h = root.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* back to top */
  const top = $('#totop');
  addEventListener('scroll', () => top.classList.toggle('show', scrollY > 400), { passive: true });
  top.onclick = () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });

  /* badge row arrows */
  const wall = $('#badgeWall');
  const prev = $('#bprev'), next = $('#bnext');
  const by = d => wall.scrollBy({ left: d * wall.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' });
  const sync = () => { prev.disabled = wall.scrollLeft < 8; next.disabled = wall.scrollLeft > wall.scrollWidth - wall.clientWidth - 8; };
  prev.onclick = () => by(-1); next.onclick = () => by(1);
  wall.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();

  /* typing roles */
  const type = $('#type');
  if (!reduce) {
    const roles = ['Senior CloudOps Engineer', 'AWS Solutions Architect', 'Kubernetes & DevOps', 'AIOps Enthusiast'];
    let r = 0, c = 0, del = false;
    (function step() {
      const w = roles[r];
      type.textContent = w.slice(0, c += del ? -1 : 1);
      let d = del ? 35 : 75;
      if (!del && c === w.length) { del = true; d = 1600; }
      else if (del && c === 0) { del = false; r = (r + 1) % roles.length; d = 350; }
      setTimeout(step, d);
    })();
  }

  if (!fine || reduce) return;

  /* cursor glow */
  const glow = $('.glow');
  addEventListener('pointermove', e => { glow.style.opacity = 1; glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
  document.addEventListener('mouseleave', () => glow.style.opacity = 0);

  /* 3D tilt + spotlight */
  $$('.card, .skill, .stat').forEach(el => {
    const max = el.classList.contains('skill') ? 14 : 8;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      el.style.transform = `perspective(700px) rotateX(${(.5 - y) * max}deg) rotateY(${(x - .5) * max}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });

  /* particle network background */
  const cv = $('#bg'), ctx = cv.getContext('2d');
  let W, H, pts = [], mouse = { x: -999, y: -999 }, run = true;
  const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; pts = Array.from({ length: Math.min(70, W / 18 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .12, vy: (Math.random() - .5) * .12 })); };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('visibilitychange', () => { run = !document.hidden; run && draw(); });
  function draw() {
    if (!run) return;
    ctx.clearRect(0, 0, W, H);
    const col = getComputedStyle(root).getPropertyValue('--accent2').trim() || '#38bdf8';
    ctx.fillStyle = ctx.strokeStyle = col;
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120) { p.x += dx / d * .35; p.y += dy / d * .35; }
      ctx.globalAlpha = .5; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < 130) { ctx.globalAlpha = (1 - d / 130) * .25; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
    }
    requestAnimationFrame(draw);
  }
  draw();
})();
