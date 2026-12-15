'use strict';

/* ======================= CURSOR SETTINGS: edit these ======================= */
const CURSOR_CONFIG = {
  count: 4,                                      // ghost cursors roaming the page (0 = none)
  names: ['Go', 'Java', 'Vue', 'SQL'],           // label per cursor; repeats if count is larger
  colors: ['#ef4444', '#facc15', '#fb923c', '#06b6d4'], // colour per cursor; repeats too
  me: 'Ali',                                     // label on your own (blue) cursor
  textCursors: ['Edit', 'Type'],                 // blinking I-beams, one per label ([] = none)
  onTouch: true,                                 // also run on phones/tablets (your own cursor stays hidden there)
};
/* =========================================================================== */

(() => {
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* -------------------------------------------------------------------------
     1. Build-in reveal
     Every line gets .b (hidden by clip-path) and --i, its index within its
     block, for the stagger. A line gets .in once 15% of it (or 24px) is on
     screen. This reads layout positions on scroll rather than using an
     IntersectionObserver, which treats a fully clipped element as invisible.
     ------------------------------------------------------------------------- */
  const MAX_STAGGER = 10;

  function setupReveal() {
    const lines = $$('.paper header>*, .paper h2, .paper p, .paper .row, .paper li');
    const perBlock = new Map();
    for (const el of lines) {
      const block = el.closest('.item') || el.closest('header') || el.parentElement;
      const n = perBlock.get(block) || 0;
      perBlock.set(block, n + 1);
      el.classList.add('b');
      el.style.setProperty('--i', Math.min(n, MAX_STAGGER));
    }

    let pending = lines, queued = false;
    const check = () => {
      queued = false;
      const vh = innerHeight;
      // read every position first, then write classes: one layout per check
      const shown = pending.filter(el => {
        const r = el.getBoundingClientRect();
        return Math.min(r.bottom, vh) - Math.max(r.top, 0) > Math.min(r.height * .15, 24);
      });
      if (!shown.length) return;
      for (const el of shown) el.classList.add('in');
      pending = pending.filter(el => !el.classList.contains('in'));
      if (!pending.length) {
        removeEventListener('scroll', schedule);
        removeEventListener('resize', schedule);
      }
    };
    const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };

    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    addEventListener('load', schedule, { once: true });
    check();
  }

  setupReveal();

  /* -------------------------------------------------------------------------
     2. Effects layer: fake collaborators in a design tool
     Off with reduced motion, and on touch devices unless onTouch is set.
     ------------------------------------------------------------------------- */
  const hasMouse = matchMedia('(pointer:fine)').matches;
  const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (reducedMotion || (!hasMouse && !CURSOR_CONFIG.onTouch)) return;
  if (hasMouse) document.body.classList.add('has-fx');

  const fx = document.getElementById('fx');
  if (!fx) return;

  const ME_COLOR = '#3b82f6';
  const SELECTION_SLOTS = 4;       // selection boxes visible at once, at most
  const SELECTION_PAD = 4;         // px between a box and the element it frames
  const FALLBACK_COLOR = '#888';
  const CROSSHAIRS = [[.04, .25], [.95, .45], [.06, .8]]; // viewport fractions

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.random() * arr.length | 0];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /** Creates an element, optionally with a class, appended to parent. */
  function el(tag, className, parent = fx) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    parent.appendChild(node);
    return node;
  }

  // The arrow is built once and cloned; labels go in via textContent and
  // colours via the style object, so config values are never parsed as HTML.
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const arrowTemplate = (() => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '22');
    svg.setAttribute('viewBox', '0 0 18 22');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M2 2v16l4.5-4 3.2 7 2.6-1.2L9 12.8h6.2z');
    path.setAttribute('stroke', '#fff');
    path.setAttribute('stroke-width', '1.3');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);
    return svg;
  })();

  function makeCursor(color, name, extraClass = '') {
    const cursor = el('div', 'cur ' + extraClass);
    const arrow = arrowTemplate.cloneNode(true);
    arrow.firstChild.setAttribute('fill', color);
    cursor.appendChild(arrow);
    const tag = el('span', 'tag', cursor);
    tag.textContent = name;
    tag.style.background = color;
    return cursor;
  }

  function clickRing(x, y, color) {
    const at = el('div', 'ring-at');
    at.style.transform = `translate(${x}px,${y}px)`;
    at.style.color = color;
    el('div', 'ring', at);
    setTimeout(() => at.remove(), 650);
  }

  /* ---- viewport & pointer state ---- */
  let vw = innerWidth, vh = innerHeight;
  addEventListener('resize', () => { vw = innerWidth; vh = innerHeight; });

  const pointer = { x: vw / 2, y: vh / 2 };
  let hovered = null;              // .item under the pointer, attracts ghosts

  const me = makeCursor(ME_COLOR, CURSOR_CONFIG.me, 'me');
  if (!hasMouse) me.style.display = 'none';
  const meDrawn = { x: pointer.x, y: pointer.y };

  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  addEventListener('pointerdown', e => {
    pointer.x = e.clientX; pointer.y = e.clientY;
    me.classList.add('down');
    clickRing(pointer.x, pointer.y, ME_COLOR);
  }, { passive: true });
  addEventListener('pointerup', () => me.classList.remove('down'), { passive: true });
  document.addEventListener('pointerover', e => {
    const item = e.target.closest?.('.item');
    if (item) { hovered = item; selectNow(item); }
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    if (e.target.closest?.('.item') === hovered) hovered = null;
  }, { passive: true });

  /* ---- ghost cursors ---- */
  const { count, names, colors } = CURSOR_CONFIG;
  const ghosts = Array.from({ length: Math.max(0, count | 0) }, (_, i) => {
    const color = colors[i % colors.length] || FALLBACK_COLOR;
    return {
      node: makeCursor(color, names[i % names.length] ?? ''),
      color,
      x: rnd(0, vw), y: rnd(0, vh),        // drawn position
      tx: rnd(0, vw), ty: rnd(0, vh),      // target
      ease: rnd(.008, .022),
      phase: rnd(0, 9),                    // wobble offset
      next: 0,                             // time to pick a new target
    };
  });

  /** Picks a new target: near the hovered block, near the pointer, or anywhere. (reads layout) */
  function newWaypoint(g, now) {
    const r = Math.random();
    let x, y;
    if (hovered && r < .75) {
      const b = hovered.getBoundingClientRect();
      x = rnd(b.left - 30, b.right + 30); y = rnd(b.top - 30, b.bottom + 30);
    } else if (r < .3) {
      x = pointer.x + rnd(-140, 140); y = pointer.y + rnd(-140, 140);
    } else {
      x = rnd(20, vw - 40); y = rnd(20, vh - 40);
    }
    g.tx = clamp(x, 0, vw - 20);
    g.ty = clamp(y, 0, vh - 20);
    g.next = now + rnd(1400, 4200);
    if (Math.random() < .25) setTimeout(() => clickRing(g.x + 4, g.y + 4, g.color), rnd(500, 1500));
  }

  /* ---- selection boxes ---- */
  const selectable = $$('[data-sel]');
  const slots = Array.from({ length: SELECTION_SLOTS }, () => {
    const box = el('div', 'sel');
    for (let i = 0; i < 4; i++) el('i', '', box);   // corner handles
    return {
      box, label: el('b', '', box),
      target: null, t0: 0, life: 0, rect: null,
      // last written values, so unchanged ones are not rewritten
      shown: { opacity: '0', w: -1, h: -1, x: NaN, y: NaN, text: '' },
    };
  });

  const onScreen = r => r.bottom > 20 && r.top < vh - 20 && r.width > 20 && r.height > 12;
  const isOnScreen = node => onScreen(node.getBoundingClientRect());

  /** Selects a block right away (on hover), taking a free slot or the first one. */
  function selectNow(target) {
    if (slots.some(s => s.target === target)) return;
    const slot = slots.find(s => !s.target) || slots[0];
    Object.assign(slot, { target, t0: performance.now(), life: 4000 });
  }

  let nextAutoSelect = 0;

  /* ---- text cursors (I-beams) ---- */
  const textBlocks = $$('li,p.j,.sk');
  const beams = CURSOR_CONFIG.textCursors.map((name, i) => {
    const node = el('div', 'ibeam');
    el('span', '', node).textContent = name;
    return { node, period: 3500 + i * 1300, next: 0, to: null };
  });

  /** Picks a random spot inside a visible text block. (reads layout) */
  function beamSpot() {
    const visible = textBlocks.filter(isOnScreen);
    if (!visible.length) return null;
    const b = pick(visible).getBoundingClientRect();
    return `translate(${b.left + rnd(20, Math.min(b.width, 520))}px,${b.top + rnd(0, Math.max(b.height - 18, 1))}px)`;
  }

  /* ---- static crosshair marks ---- */
  for (const [left, top] of CROSSHAIRS) {
    const mark = el('div', 'xh');
    mark.textContent = '+';
    mark.style.left = left * 100 + '%';
    mark.style.top = top * 100 + '%';
  }

  /* -------------------------------------------------------------------------
     3. Frame loop
     All layout reads happen first, then all style writes, so the browser
     lays out at most once per frame. requestAnimationFrame stops in
     background tabs, so the whole layer (timers included) pauses there.
     ------------------------------------------------------------------------- */
  function frame(now) {
    /* ---- READ ---- */
    for (const g of ghosts) if (now > g.next) newWaypoint(g, now);

    if (now > nextAutoSelect) {
      nextAutoSelect = now + rnd(700, 1600);
      const free = slots.find(s => !s.target);
      if (free) {
        const candidates = selectable.filter(n => !slots.some(s => s.target === n) && isOnScreen(n));
        if (candidates.length) Object.assign(free, { target: pick(candidates), t0: now, life: rnd(2600, 4500) });
      }
    }
    for (const s of slots) s.rect = s.target ? s.target.getBoundingClientRect() : null;

    for (const b of beams) {
      if (now > b.next) { b.next = now + b.period; b.to = beamSpot(); }
    }

    /* ---- WRITE ---- */
    if (hasMouse) {
      meDrawn.x += (pointer.x - meDrawn.x) * .35;
      meDrawn.y += (pointer.y - meDrawn.y) * .35;
      me.style.transform = `translate3d(${meDrawn.x}px,${meDrawn.y}px,0)`;
    }

    for (const g of ghosts) {
      g.x += (g.tx - g.x) * g.ease + Math.sin(now / 700 + g.phase) * .35;
      g.y += (g.ty - g.y) * g.ease + Math.cos(now / 820 + g.phase) * .35;
      g.node.style.transform = `translate3d(${g.x}px,${g.y}px,0)`;
    }

    for (const s of slots) writeSelection(s, now);

    for (const b of beams) {
      if (b.to) { b.node.style.transform = b.to; b.to = null; }
    }

    requestAnimationFrame(frame);
  }

  function writeSelection(s, now) {
    const shown = s.shown, style = s.box.style;
    const age = now - s.t0;
    if (!s.rect || age > s.life || !onScreen(s.rect)) {
      if (s.target) s.target = null;
      if (shown.opacity !== '0') { style.opacity = shown.opacity = '0'; }
      return;
    }
    const r = s.rect, pad = SELECTION_PAD;
    const opacity = String(Math.min(age / 250, 1, (s.life - age) / 350));
    const w = Math.round(r.width), h = Math.round(r.height);
    if (opacity !== shown.opacity) style.opacity = shown.opacity = opacity;
    if (w !== shown.w) { shown.w = w; style.width = r.width + pad * 2 + 'px'; }
    if (h !== shown.h) { shown.h = h; style.height = r.height + pad * 2 + 'px'; }
    if (r.left !== shown.x || r.top !== shown.y) {
      shown.x = r.left; shown.y = r.top;
      style.transform = `translate3d(${r.left - pad}px,${r.top - pad}px,0)`;
    }
    const text = `${w} × ${h}`;
    if (text !== shown.text) s.label.textContent = shown.text = text;
  }

  requestAnimationFrame(frame);
})();
