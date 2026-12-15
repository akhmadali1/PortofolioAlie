/* ================= CURSOR SETTINGS: edit these ================= */
const CURSOR_CONFIG = {
  count: 4,                 // how many ghost cursors roam the page (0 = none)
  names: ['Go', 'Java', 'Vue', 'SQL'],   // label on each cursor; repeats if count is larger
  colors: ['#ef4444', '#facc15', '#fb923c', '#06b6d4'], // repeats if count is larger
  me: 'Ali',                // label on your own (blue) cursor
  textCursors: ['Edit', 'Type'],   // blinking I-beams: one per label ([] = none)
  onTouch: true,            // also show the effects on phones/tablets (no mouse); your own cursor stays hidden there
};
/* ================================================================ */

(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- build-in animation: each line wipes in, staggered ---- */
  const lines = $$('.paper header>*, .paper h2, .paper p, .paper .row, .paper li');
  const groups = new Map();
  lines.forEach(el => { const g = el.closest('.item') || el.closest('header') || el.parentElement; const n = (groups.get(g) || 0); groups.set(g, n + 1); el.classList.add('b'); el.style.setProperty('--i', Math.min(n, 10)); });
  // Reveal by layout position, not IntersectionObserver: the clip-path that hides a line also makes
  // the observer treat it as invisible, and Safari is unreliable with masked/clipped targets.
  let pending = lines.slice(), queued = false;
  const reveal = () => {
    queued = false; const vh = innerHeight;
    pending = pending.filter(el => {
      const b = el.getBoundingClientRect(), shown = Math.min(b.bottom, vh) - Math.max(b.top, 0);
      if (shown > Math.min(b.height * .15, 24)) { el.classList.add('in'); return false; }
      return true;
    });
    if (!pending.length) { removeEventListener('scroll', schedule); removeEventListener('resize', schedule); }
  };
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(reveal); } };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('load', schedule);
  reveal();

  /* ---- FX layer ---- */
  const fine = matchMedia('(pointer:fine)').matches, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (reduce || (!fine && !CURSOR_CONFIG.onTouch)) return;
  if (fine) document.body.classList.add('has-fx');
  const fx = $('#fx'), ME = '#3b82f6';
  let W = innerWidth, H = innerHeight; addEventListener('resize', () => { W = innerWidth; H = innerHeight; });
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const arrow = c => `<svg width="18" height="22" viewBox="0 0 18 22"><path d="M2 2v16l4.5-4 3.2 7 2.6-1.2L9 12.8h6.2z" fill="${c}" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  const mkCursor = (color, name, cls = '') => { const d = document.createElement('div'); d.className = 'cur ' + cls; d.innerHTML = arrow(color) + `<span class="tag" style="background:${color}">${name}</span>`; fx.appendChild(d); return d; };
  const ring = (x, y, color) => { const w = document.createElement('div'); w.style.cssText = `position:absolute;left:${x}px;top:${y}px;color:${color}`; w.innerHTML = '<div class="ring"></div>'; fx.appendChild(w); setTimeout(() => w.remove(), 650); };

  const me = mkCursor(ME, CURSOR_CONFIG.me, 'me');
  if (!fine) me.style.display = 'none';
  let mx = W / 2, my = H / 2, cx = mx, cy = my, hoverEl = null;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  addEventListener('pointerdown', e => { mx = e.clientX; my = e.clientY; me.classList.add('down'); ring(mx, my, ME); });
  addEventListener('pointerup', () => me.classList.remove('down'));
  document.addEventListener('pointerover', e => { const c = e.target.closest?.('.item'); if (c) { hoverEl = c; forceSel(c); } });
  document.addEventListener('pointerout', e => { if (e.target.closest?.('.item') === hoverEl) hoverEl = null; });

  const { count, names, colors } = CURSOR_CONFIG;
  const ghosts = Array.from({ length: Math.max(0, count | 0) }, (_, i) => colors[i % colors.length] || '#888').map((c, i) => ({ el: mkCursor(c, names[i % names.length] ?? ''), c, x: rnd(0, W), y: rnd(0, H), tx: rnd(0, W), ty: rnd(0, H), k: rnd(.008, .022), ph: rnd(0, 9), next: 0 }));
  function waypoint(g, now) {
    const r = Math.random(); let x, y;
    if (hoverEl && r < .75) { const b = hoverEl.getBoundingClientRect(); x = rnd(b.left - 30, b.right + 30); y = rnd(b.top - 30, b.bottom + 30); }
    else if (r < .3) { x = mx + rnd(-140, 140); y = my + rnd(-140, 140); }
    else { x = rnd(20, W - 40); y = rnd(20, H - 40); }
    g.tx = Math.max(0, Math.min(W - 20, x)); g.ty = Math.max(0, Math.min(H - 20, y)); g.next = now + rnd(1400, 4200);
    if (Math.random() < .25) setTimeout(() => ring(g.x + 4, g.y + 4, g.c), rnd(500, 1500));
  }

  const sels = Array.from({ length: 4 }, () => { const d = document.createElement('div'); d.className = 'sel'; d.innerHTML = '<i></i><i></i><i></i><i></i><b></b>'; fx.appendChild(d); return { d, lab: $('b', d), el: null, t0: 0, life: 0 }; });
  const targets = $$('[data-sel]');
  const visible = el => { const b = el.getBoundingClientRect(); return b.bottom > 20 && b.top < H - 20 && b.width > 20 && b.height > 12; };
  function forceSel(el) { if (sels.some(s => s.el === el)) return; const s = sels.find(s => !s.el) || sels[0]; s.el = el; s.t0 = performance.now(); s.life = 4000; }
  let nextSel = 0;

  const ibeams = CURSOR_CONFIG.textCursors.map(n => { const d = document.createElement('div'); d.className = 'ibeam'; d.innerHTML = `<span>${n}</span>`; fx.appendChild(d); return d; });
  const textEls = $$('li,p.j,.sk');
  function moveBeam(d) { const vis = textEls.filter(visible); if (!vis.length) return; const b = pick(vis).getBoundingClientRect(); d.style.transform = `translate(${b.left + rnd(20, Math.min(b.width, 520))}px,${b.top + rnd(0, Math.max(b.height - 18, 1))}px)`; }
  ibeams.forEach((d, i) => { moveBeam(d); setInterval(() => moveBeam(d), 3500 + i * 1300); });

  [[.04, .25], [.95, .45], [.06, .8]].forEach(([a, b]) => { const x = document.createElement('div'); x.className = 'xh'; x.textContent = '+'; x.style.cssText = `left:${a * 100}%;top:${b * 100}%`; fx.appendChild(x); });

  function frame(now) {
    cx += (mx - cx) * .35; cy += (my - cy) * .35;
    me.style.transform = `translate(${cx}px,${cy}px)`;
    for (const g of ghosts) {
      if (now > g.next) waypoint(g, now);
      g.x += (g.tx - g.x) * g.k + Math.sin(now / 700 + g.ph) * .35;
      g.y += (g.ty - g.y) * g.k + Math.cos(now / 820 + g.ph) * .35;
      g.el.style.transform = `translate(${g.x}px,${g.y}px)`;
    }
    if (now > nextSel) {
      nextSel = now + rnd(700, 1600);
      const free = sels.find(s => !s.el), vis = targets.filter(v => visible(v) && !sels.some(s => s.el === v));
      if (free && vis.length) { free.el = pick(vis); free.t0 = now; free.life = rnd(2600, 4500); }
    }
    for (const s of sels) {
      if (!s.el) continue;
      const age = now - s.t0, b = s.el.getBoundingClientRect();
      if (age > s.life || !visible(s.el)) { s.el = null; s.d.style.opacity = 0; continue; }
      const o = Math.min(age / 250, 1, (s.life - age) / 350), pad = 4;
      s.d.style.opacity = o; s.d.style.width = (b.width + pad * 2) + 'px'; s.d.style.height = (b.height + pad * 2) + 'px';
      s.d.style.transform = `translate(${b.left - pad}px,${b.top - pad}px)`;
      s.lab.textContent = `${Math.round(b.width)} × ${Math.round(b.height)}`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
