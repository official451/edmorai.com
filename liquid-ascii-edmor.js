/* EDMOR Liquid ASCII V12 — independent visual approximation for the existing Vanilla site.
   This is not the proprietary React Bits Pro component. Official Pro is installed separately. */
(() => {
  'use strict';
  const container = document.getElementById('edmor-liquid-ascii');
  const canvas = document.getElementById('edmor-liquid-ascii-fallback');
  const hero = document.getElementById('top');
  if (!container || !canvas || !hero) return;
  document.documentElement.dataset.edmorLiquidAscii = 'v12-vanilla-fallback';
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const glyphs = ' ·:-~=+*#%@';
  const palette = ['#0066AA', '#0092DA', '#94CBE6'];
  let w = 0, h = 0, dpr = 1, cols = 0, rows = 0;
  let cell = 16, peaks = [], velocity = [], tick = 0;
  let raf = 0, last = 0, lastDraw = 0, visible = false;
  let pointerColumn = -1, pointerForce = 0;
  let previousWidth = 0, previousHeight = 0;

  function resize() {
    const rect = container.getBoundingClientRect();
    w = Math.max(1, Math.round(rect.width));
    h = Math.max(1, Math.round(rect.height));
    if (w === previousWidth && h === previousHeight) return;
    previousWidth = w; previousHeight = h;
    dpr = Math.min(window.devicePixelRatio || 1, 1.4);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = w <= 450 ? 19 : 16;
    cols = Math.max(2, Math.ceil(w / cell));
    rows = Math.max(2, Math.ceil(h / cell));
    peaks = new Float32Array(cols + 2);
    velocity = new Float32Array(cols + 2);
    tick = 0;
    draw();
  }

  function stir(column, force) {
    if (!cols) return;
    for (let j = -3; j <= 3; j++) {
      const k = clamp(column + j, 0, cols - 1);
      velocity[k] += force * Math.exp(-j * j / 4);
    }
  }

  function simulate(delta) {
    const steps = Math.max(1, Math.min(3, Math.ceil(delta / (1 / 55))));
    for (let k = 0; k < steps; k++) {
      const next = new Float32Array(cols + 2);
      for (let x = 0; x < cols; x++) {
        const left = peaks[x - 1] ?? peaks[x];
        const right = peaks[x + 1] ?? peaks[x];
        const restoring = -peaks[x] * .013;
        const coupling = (left + right - 2 * peaks[x]) * .095;
        velocity[x] = (velocity[x] + restoring + coupling) * .977;
        next[x] = peaks[x] + velocity[x];
      }
      peaks = next;
    }
    if (pointerColumn !== -1 && pointerForce > .08) {
      stir(pointerColumn, pointerForce * .38);
      pointerForce *= .8;
    }
  }

  function draw() {
    if (!w || !h) return;
    context.clearRect(0, 0, w, h);
    context.font = `${Math.max(12, cell - 2)}px ui-monospace, SFMono-Regular, Consolas, monospace`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const now = tick;
    // Different frequencies suggest a restless, flowing surface; the shape reacts to cursor impulses.
    for (let x = 0; x < cols; x++) {
      const rx = x / cols;
      const coast = Math.sin(rx * 6.4 + now * .75) * .035;
      const swell = Math.sin(rx * 13.3 - now * .58) * .028;
      const surface = (.47 + coast + swell) * h + peaks[x] * .55;
      const edgeX = Math.pow(Math.sin(Math.PI * rx), .55);
      for (let y = 0; y < rows; y++) {
        const py = (y + .5) * cell;
        const depth = (py - surface) / h;
        if (depth < -.046 || depth > .49) continue;
        const flow = Math.sin(x * .27 + y * .39 - now * 1.1);
        const ripple = Math.cos(x * .38 - y * .32 + now * .81);
        const contour = clamp(1 - Math.abs(depth) / .22, 0, 1);
        const weight = clamp(depth * 1.1 + contour * .46 + .17 * flow * ripple, 0, .99);
        const noise = Math.sin((x + 7) * 13.27 + (y + 3) * 25.31) * 43758.5453;
        const dither = noise - Math.floor(noise);
        const glyphIndex = clamp(Math.floor(weight * 8.2 + dither * 2.0), 1, glyphs.length - 1);
        const glyph = glyphs[glyphIndex];
        const vertical = clamp((py / h - .18) / .76, 0, 1);
        const fade = clamp(1 - Math.max(0, depth - .26) / .23, 0, 1);
        const a = (.09 + .31 * contour + .13 * dither) * edgeX * vertical * fade;
        if (a < .018) continue;
        context.globalAlpha = a;
        context.fillStyle = palette[(x + Math.floor(y / 4)) % 3];
        context.fillText(glyph, (x + .5) * cell, py);
      }
    }
    // Light glints along the waterline: sparse, never a star field.
    context.globalAlpha = .55;
    context.fillStyle = '#94CBE6';
    for (let x = 3; x < cols - 3; x += 4) {
      const rx = x / cols;
      const surface = (.47 + Math.sin(rx * 6.4 + now * .75) * .035 + Math.sin(rx * 13.3 - now * .58) * .028) * h + peaks[x] * .55;
      context.fillText('·', (x + .5) * cell, surface);
    }
    context.globalAlpha = 1;
  }

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden || reduced.matches || document.documentElement.classList.contains('edmor-liquid-ascii--pro-ready')) return;
    const interval = w < 450 ? 1000 / 18 : 1000 / 24;
    if (lastDraw && now - lastDraw < interval) { raf = requestAnimationFrame(frame); return; }
    lastDraw = now;
    if (!last) last = now;
    const dt = Math.min((now - last) / 1000, .06);
    last = now;
    tick += dt;
    simulate(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (raf || !visible || reduced.matches || document.hidden) return;
    last = 0; lastDraw = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0; last = 0; lastDraw = 0;
  }
  function onPointer(event) {
    const r = container.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) return;
    pointerColumn = clamp(Math.floor((event.clientX - r.left) / cell), 0, cols - 1);
    pointerForce = Math.max(pointerForce, 18);
    if (reduced.matches) draw();
  }
  const io = new IntersectionObserver(entries => {
    visible = !!entries[0]?.isIntersecting;
    if (visible) start(); else stop();
  }, { threshold: .02 });
  io.observe(hero);
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  hero.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  reduced.addEventListener('change', () => { if (reduced.matches) { stop(); draw(); } else start(); });
  resize();
  if (reduced.matches) draw();
})();
