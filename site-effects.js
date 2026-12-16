/* EDMOR | Vanilla JS: navigation, accessible team selector, one managed canvas loop. */
/* V7 particles-only update: curved satin surface removed; particle density increased. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
  const smooth = (t) => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = $('#site-header');
  // The official logo remains primary; typographic fallback is only shown when the original asset is missing.
  const brandImage = $('.brand img');
  if (brandImage) {
    const missingLogo = () => document.body.classList.add('is-brand-logo-fallback');
    brandImage.addEventListener('error', missingLogo, { once: true });
    if (brandImage.complete && brandImage.naturalWidth === 0) missingLogo();
  }
  const nav = $('#site-nav');
  const menuToggle = $('.menu-toggle');
  const navLinks = $$('a[href^="#"]', nav);
  const progressIndicator = $('#page-progress-indicator');
  const story = $('#signal-story');
  const applications = $('#applications');
  const storySteps = $$('[data-story-step]');
  const storyCount = $('#story-step-counter');
  const storyFill = $('#story-progress-fill');
  let storyPosition = 0;
  let visualVisible = true;
  let scrollQueued = false;

  function toggleMenu(open) {
    if (!nav || !menuToggle) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '關閉導覽選單' : '開啟導覽選單');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (open) navLinks[0]?.focus();
    else if (document.activeElement && nav.contains(document.activeElement)) menuToggle.focus();
  }
  menuToggle?.addEventListener('click', () => toggleMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  navLinks.forEach(link => link.addEventListener('click', () => toggleMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') toggleMenu(false);
    if (event.key !== 'Tab' || menuToggle?.getAttribute('aria-expanded') !== 'true') return;
    const focusables = [...navLinks, menuToggle];
    const current = focusables.indexOf(document.activeElement);
    if (event.shiftKey && current <= 0) { event.preventDefault(); focusables.at(-1).focus(); }
    else if (!event.shiftKey && current === focusables.length - 1) { event.preventDefault(); focusables[0].focus(); }
  });
  window.matchMedia('(min-width: 1101px)').addEventListener('change', e => { if (e.matches) toggleMenu(false); });

  // Reveal once when encountered; content is always visible in reduced-motion environments.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }, { threshold: .08, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(el => revealObserver.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('is-visible'));

  // IntersectionObserver maintains the active navigation state; no duplicate handlers.
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        navLinks.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id));
      }
    }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });
    navLinks.forEach(link => { const target = $(link.getAttribute('href')); if (target) sectionObserver.observe(target); });
  }

  // Existing team bios and data attributes are authoritative, no content is fabricated.
  const teamRail = $('.team-rail');
  const teamCards = $$('.team-card');
  const detail = $('#team-detail');
  const fields = {
    num: $('#team-detail-num'), zh: $('#team-detail-zh'), en: $('#team-detail-name'),
    role: $('#team-detail-role'), bio: $('#team-detail-bio'), edu: $('#team-detail-edu'),
    exp: $('#team-detail-exp'), eduWrap: $('#team-detail-edu-wrap'),
    expWrap: $('#team-detail-exp-wrap'), meta: $('#team-detail-meta'),
  };
  function updateTeamDoor(card) {
    if (!teamRail || !card) return;
    const desktopMode = innerWidth > 900;
    teamRail.classList.toggle('is-coverflow', desktopMode);
    const activeIndex = teamCards.indexOf(card);
    teamCards.forEach((el, index) => {
      // Circular order: the last member sits beside the first.
      let offset = (index - activeIndex + teamCards.length) % teamCards.length;
      if (offset > teamCards.length / 2) offset -= teamCards.length;
      const abs = Math.abs(offset);
      el.style.setProperty('--pos', String(offset));
      el.style.setProperty('--abs', String(abs));
      if (!desktopMode) {
        el.style.setProperty('--scale', '1');
        el.style.setProperty('--rotate', '0deg');
        el.style.setProperty('--lift', '0rem');
        el.style.setProperty('--alpha', '1');
        el.style.setProperty('--focus', el === card ? '1' : '.22');
        return;
      }
      let scale = .72;
      let rotate = '0deg';
      let lift = '0rem';
      let alpha = .16;
      let focus = '0';
      if (abs === 0) {
        scale = 1.24; rotate = '0deg'; lift = '.85rem'; alpha = 1; focus = '1';
      } else if (abs === 1) {
        scale = .96; rotate = offset < 0 ? '36deg' : '-36deg'; lift = '.1rem'; alpha = .92; focus = '.46';
      } else if (abs === 2) {
        scale = .82; rotate = offset < 0 ? '48deg' : '-48deg'; alpha = .54; focus = '.15';
      }
      el.style.setProperty('--scale', String(scale));
      el.style.setProperty('--rotate', rotate);
      el.style.setProperty('--lift', lift);
      el.style.setProperty('--alpha', String(alpha));
      el.style.setProperty('--focus', focus);
    });
  }
  function selectTeam(card, shouldScroll = false) {
    if (!card || !detail) return;
    teamCards.forEach(el => { const active = el === card; el.classList.toggle('is-active', active); el.setAttribute('aria-pressed', String(active)); });
    updateTeamDoor(card);
    const data = card.dataset;
    fields.num.textContent = 'SELECTED MEMBER / ' + (data.num || '01');
    fields.zh.textContent = data.name || '';
    fields.zh.hidden = !data.name || data.name === data.en;
    fields.en.textContent = data.en || '';
    fields.role.textContent = data.role || '';
    fields.bio.textContent = data.bio || '';
    fields.bio.hidden = !data.bio?.trim();
    fields.edu.textContent = data.edu || '';
    fields.exp.textContent = data.exp || '';
    fields.eduWrap.hidden = !data.edu?.trim();
    fields.expWrap.hidden = !data.exp?.trim();
    fields.meta.hidden = !data.edu?.trim() && !data.exp?.trim();
    detail.classList.remove('is-changing');
    if (!reducedMotion.matches) { void detail.offsetWidth; detail.classList.add('is-changing'); }
    if (shouldScroll && innerWidth <= 900) card.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
  }
  teamCards.forEach(card => card.addEventListener('click', () => selectTeam(card, true)));
  teamRail?.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    const focusedIndex = teamCards.indexOf(document.activeElement);
    if (focusedIndex < 0) return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const next = teamCards[(focusedIndex + direction + teamCards.length) % teamCards.length];
    next.focus();
    selectTeam(next, innerWidth <= 900);
  });
  window.addEventListener('resize', () => updateTeamDoor($('.team-card.is-active') || teamCards[0]), { passive: true });
  selectTeam($('.team-card.is-active') || teamCards[0]);
  $('#year').textContent = String(new Date().getFullYear());

  // Change the procedural artwork's visual state on hover/focus, without a faux product screenshot.
  const capabilityLabels = ['SYSTEMS / 01', 'MULTIMODAL DATA / 02', 'VERTICAL SOLUTIONS / 03', 'INTEGRATION / 04', 'EXTENSION / 05'];
  const capabilityArt = $('.capability-art');
  const capabilityLabel = $('#capability-art-label');
  const capabilityNumber = $('#capability-art-number');
  const capabilities = $$('.capability-item');
  function selectCapability(item) {
    const n = Number(item.dataset.capability || 0);
    capabilities.forEach(el => el.classList.toggle('is-focused', el === item));
    capabilityArt.dataset.capabilityArt = String(n);
    capabilityLabel.textContent = capabilityLabels[n] || capabilityLabels[0];
    capabilityNumber.textContent = String(n + 1).padStart(2, '0');
  }
  capabilities.forEach(item => {
    item.addEventListener('pointerenter', () => selectCapability(item));
    item.addEventListener('focus', () => selectCapability(item));
    item.addEventListener('click', () => selectCapability(item));
    item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectCapability(item); } });
  });

  // Native-scrolling brand transition: fade content as TailU comes into view.
  // The gradient bridge is static, so it never jumps even on rapid scrolling.
  function updateTailuTransition() {
    if (!applications) return;
    const rect = applications.getBoundingClientRect();
    const headerLine = (header?.getBoundingClientRect().height || 78) + 24;
    document.body.classList.toggle('tailu-mode',
      rect.top <= headerLine && rect.bottom > headerLine);
    // Over ~60% of a viewport the intro goes smoothly from 0 → 1.
    const start = innerHeight * 0.90;
    const end = innerHeight * 0.27;
    const progress = reducedMotion.matches ? 1 : clamp((start - rect.top) / Math.max(1, start - end));
    applications.style.setProperty('--tailu-entrance', progress.toFixed(3));
  }

  // Scroll calculations are read-only and run at most once per animation frame.
  function updateScrollState() {
    scrollQueued = false;
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 36);
    const total = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (progressIndicator) progressIndicator.style.width = (100 * clamp(y / total)).toFixed(2) + '%';
    if (story) {
      const rect = story.getBoundingClientRect();
      const travel = Math.max(1, rect.height - innerHeight);
      storyPosition = clamp(-rect.top / travel);
      const active = Math.min(2, Math.floor(storyPosition * 3));
      storySteps.forEach((step, index) => { step.classList.toggle('is-active', index === active); step.setAttribute('aria-hidden', String(index !== active)); });
      if (storyCount) storyCount.textContent = String(active + 1).padStart(2, '0') + ' / 03';
      if (storyFill) storyFill.style.width = (100 * storyPosition).toFixed(2) + '%';
      visualVisible = rect.bottom > 0;
    }
    canvas?.classList.toggle('is-offstage', !visualVisible);
    if (visualVisible) startVisualLoop();
    if (reducedMotion.matches && visualVisible) renderVisual(0);
    updateTailuTransition();
  }
  window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScrollState); } }, { passive: true });

  // One 2D Canvas, one requestAnimationFrame loop, deterministic particle seeds.
  // Every particle morphs continuously from a signal field -> toroidal intelligence -> directional flow.
  const canvas = $('#intelligence-canvas');
  let ctx = null;
  try { ctx = canvas?.getContext('2d', { alpha: true, desynchronized: true }) || null; } catch (_) { ctx = null; }
  let width = 0, height = 0, dpr = 1, particles = [], frameId = 0, lastDraw = 0, running = false;
  const compactDevice = () => innerWidth <= 700 || (navigator.deviceMemory && navigator.deviceMemory <= 4);
  const hash = value => { const x = Math.sin(value * 127.1 + 78.233) * 43758.5453; return x - Math.floor(x); };
  function buildParticles() {
    const count = reducedMotion.matches ? 1400 : compactDevice() ? 1200 : innerWidth <= 1150 ? 2200 : 3600;
    particles = Array.from({ length: count }, (_, i) => ({
      u: hash(i + 11) * Math.PI * 2, v: hash(i + 201) * Math.PI * 2,
      x: hash(i + 401) * 2 - 1, y: hash(i + 701) * 2 - 1,
      z: hash(i + 1001) * 2 - 1, f: hash(i + 1201),
      band: (i % 13) / 12, size: .35 + hash(i + 1501) * 1.45,
    }));
  }
  function resizeCanvas() {
    if (!ctx || !canvas) return;
    width = innerWidth; height = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, compactDevice() ? 1.3 : 1.6);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildParticles();
    if (reducedMotion.matches) renderVisual(0);
  }
  function drawSilk(cx, cy, size, t, form) {
    // Low-reflectance curved surfaces suggest satin folds, with blue light on a few edges.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-.23 + form * .15);
    for (let j = 0; j < 8; j++) {
      const phase = j * .31 + t * .000075;
      const yy = (j - 3.5) * size * .078;
      const grd = ctx.createLinearGradient(-size, yy, size, yy + size * .2);
      grd.addColorStop(0, 'rgba(0,40,64,0)');
      grd.addColorStop(.3, 'rgba(0,45,67,.16)');
      grd.addColorStop(.5, 'rgba(6,17,24,.45)');
      grd.addColorStop(.8, 'rgba(0,93,143,.10)');
      grd.addColorStop(1, 'rgba(0,34,59,0)');
      ctx.beginPath();
      ctx.moveTo(-size * 1.15, yy - size * .18);
      ctx.bezierCurveTo(-size * .3, yy + size * (.15 + Math.sin(phase) * .09), size * .19, yy - size * .47, size * 1.15, yy + size * .06);
      ctx.bezierCurveTo(size * .34, yy - size * .25, -size * .27, yy + size * (.27 + Math.sin(phase) * .08), -size * 1.15, yy + size * .02);
      ctx.closePath();
      ctx.fillStyle = grd; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-size * 1.15, yy - size * .18);
      ctx.bezierCurveTo(-size * .3, yy + size * (.15 + Math.sin(phase) * .09), size * .19, yy - size * .47, size * 1.15, yy + size * .06);
      ctx.strokeStyle = j % 3 === 0 ? 'rgba(0,146,218,.12)' : 'rgba(148,203,230,.036)';
      ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.restore();
  }
  // A parametric satin surface: shaded, twisted bands occupying a single coherent volume.
  // The ribbon travels between the three story states and never renders random stars.
  function drawSculpture(cx, cy, size, seconds, phase) {
    const segments = compactDevice() ? 64 : 112;
    const strips = compactDevice() ? 10 : 20;
    const elongation = smooth(phase - 1);
    const gather = smooth(phase);
    const vertices = [];
    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const t = (u - .5) * Math.PI * 3.05;
      const orientation = t * (1 - elongation * .72) + seconds * .085;
      const halfWidth = (.39 + .16 * Math.sin(Math.PI * u)) * (1 - elongation * .30);
      const lane = [];
      for (let j = 0; j <= strips; j++) {
        const v = j / strips * 2 - 1;
        const xf = (u - .5) * (2.38 + elongation * .65);
        const wave = Math.sin(u * Math.PI * 3 + seconds * .12) * .11;
        const x = xf + .11 * v * Math.sin(orientation);
        const y = wave + halfWidth * v * Math.cos(orientation) + .08 * Math.sin(u * Math.PI * 4);
        const z = .21 * Math.sin(u * Math.PI * 2.6 + seconds * .10) + halfWidth * v * Math.sin(orientation);
        const tiltX = x * .96 + z * .22;
        const tiltY = y * .88 + z * .31;
        const depth = z + x * .06;
        lane.push({ x: cx + tiltX * size, y: cy + tiltY * size, depth, u, v });
      }
      vertices.push(lane);
    }
    const faces = [];
    for (let i = 0; i < segments; i++) {
      for (let j = 0; j < strips; j++) {
        const a = vertices[i][j], b = vertices[i+1][j], c = vertices[i+1][j+1], d = vertices[i][j+1];
        faces.push({ a,b,c,d,depth:(a.depth+b.depth+c.depth+d.depth)/4,u:i/segments,v:j/strips });
      }
    }
    faces.sort((a,b)=>a.depth-b.depth);
    ctx.save();
    for (const f of faces) {
      const glint = Math.pow(Math.max(0, Math.cos(f.u*24.5 + f.v*5.1 + seconds*.08)), 9);
      const fabric = .5 + .5 * Math.sin(f.u * 23 + f.v * 6.5 + seconds * .055);
      const blueLine = .4 + .6 * Math.max(0, Math.sin(f.u * 9 + f.v * 4));
      const lum = clamp(glint * .28 + fabric * .10 + Math.max(0,f.depth) * .12, 0, 1);
      const r = Math.round(3 + lum * 20);
      const g = Math.round(8 + lum * 65);
      const b = Math.round(14 + lum * 96);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.moveTo(f.a.x,f.a.y); ctx.lineTo(f.b.x,f.b.y);ctx.lineTo(f.c.x,f.c.y);ctx.lineTo(f.d.x,f.d.y);ctx.closePath();
      ctx.fill();
      if (f.v < .11 || f.v > .88 || (f.v > .49 && f.v < .53)) {
        ctx.strokeStyle = `rgba(0,146,218,${(.04 + glint*.25)*blueLine})`;
        ctx.lineWidth = .55; ctx.stroke();
      }
    }
    ctx.restore();
  }
  function renderVisual(now) {
    if (!ctx || !width || !height || !visualVisible) return;
    ctx.clearRect(0, 0, width, height);
    const inHero = story ? story.getBoundingClientRect().top > 0 : true;
    const phase = inHero ? 0 : storyPosition * 2;
    const morphOne = smooth(phase), morphTwo = smooth(phase - 1);
    const time = reducedMotion.matches ? 0 : now * .001;
    const cx = width * (compactDevice() ? .81 : (inHero ? .84 : .57));
    const cy = height * (compactDevice() ? (inHero ? .39 : .53) : (inHero ? .40 : .49));
    const size = Math.min(width * (compactDevice() ? .42 : (inHero ? .245 : .31)), height * (compactDevice() ? .32 : (inHero ? .38 : .49)), 440);
    // Keep hero typography free of particles by respecting its editorial negative space.
    ctx.save();
    if (inHero) { ctx.beginPath();ctx.rect(width * (compactDevice() ? .44 : .60), 0, width, height * (compactDevice() ? .74 : .70));ctx.clip(); }
    // Soft energy only around the sculptural object (no arbitrary stars or HUD grids).
    const halo = ctx.createRadialGradient(cx, cy, size * .13, cx, cy, size * 1.3);
    halo.addColorStop(0, 'rgba(0,42,74,.21)');
    halo.addColorStop(.58, 'rgba(0,60,102,.055)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - size * 1.35, cy - size * 1.35, size * 2.7, size * 2.7);
        const turn = time * .055;
    // Group particles by palette to avoid excessive fillStyle changes.
    for (let palette = 0; palette < 3; palette++) {
      ctx.fillStyle = ['#0066aa','#0092da','#94cbe6'][palette];
      for (let i = palette; i < particles.length; i += 3) {
        const p = particles[i];
        // Perceive: an organized, breathing field of signal filaments.
        const uSurface = p.u / (Math.PI * 2);
        const vSurface = p.v / Math.PI - 1;
        const silkT = (uSurface - .5) * Math.PI * 3.05 + time * .085;
        const hw = (.39 + .16 * Math.sin(Math.PI * uSurface));
        let x0 = ((uSurface - .5) * 2.38 + .11 * vSurface * Math.sin(silkT)) * .96;
        let y0 = (.11 * Math.sin(uSurface*Math.PI*3+time*.12) + hw*vSurface*Math.cos(silkT) + .08*Math.sin(uSurface*Math.PI*4)) * .88;
        let z0 = .21*Math.sin(uSurface*Math.PI*2.6 + time*.1) + hw*vSurface*Math.sin(silkT);
        x0 += z0 * .22;
        y0 += z0 * .31;
        // Understand: spatial torus with gently evolving folds.
        const u = p.u + turn * .55;
        const v = p.v + time * .10;
        const r = .27 + .08 * Math.sin(u * 4 + v * 3);
        const ring = .58 + r * Math.cos(v);
        const tx = ring * Math.cos(u), ty = ring * Math.sin(u), tz = r * Math.sin(v);
        const xr = tx * Math.cos(.44) - tz * Math.sin(.44);
        const zr = tx * Math.sin(.44) + tz * Math.cos(.44);
        const x1 = xr * 1.25;
        const y1 = (ty * .65 + zr * .55) * 1.14;
        const z1 = zr;
        // Decide: continuous, directional ribbons flowing toward the right.
        const xx = p.x * 1.65;
        const bb = (p.band - .5) * .95;
        const x2 = xx;
        const y2 = bb + .22 * Math.sin(xx * 2.5 + p.band * 4 + time * .11) + .08 * Math.cos(p.v);
        const z2 = Math.cos(xx * 2 + p.band * 5) * .28;
        const x = (x0 * (1 - morphOne) + x1 * morphOne) * (1 - morphTwo) + x2 * morphTwo;
        const y = (y0 * (1 - morphOne) + y1 * morphOne) * (1 - morphTwo) + y2 * morphTwo;
        const z = (z0 * (1 - morphOne) + z1 * morphOne) * (1 - morphTwo) + z2 * morphTwo;
        const perspective = 1 + z * .22;
        const sx = cx + x * size * perspective, sy = cy + y * size * perspective;
        if (sx < -10 || sx > width + 10 || sy < -10 || sy > height + 10) continue;
        ctx.globalAlpha = clamp((.24 + .46 * p.f + .20 * z) * (palette === 2 ? 1 : .84), .08, .95);
        const side = p.size * (palette === 2 ? 1.28 : 1.06) * (dpr > 1.5 ? 1 : .96);
        ctx.fillRect(sx, sy, side, side);
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  function visualLoop(now) {
    if (document.hidden || !visualVisible || reducedMotion.matches) { running = false; frameId = 0; return; }
    // 30fps on smaller devices, 45fps on larger screens.
    const interval = compactDevice() ? 1000 / 24 : 1000 / 30;
    if (now - lastDraw >= interval) { renderVisual(now); lastDraw = now; }
    frameId = requestAnimationFrame(visualLoop);
  }
  function startVisualLoop() {
    if (running || !ctx || reducedMotion.matches || document.hidden || !visualVisible) return;
    running = true;
    frameId = requestAnimationFrame(visualLoop);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(frameId); running = false; } else if (visualVisible) startVisualLoop(); });
  let resizeQueued = false;
  window.addEventListener('resize', () => { if (resizeQueued) return; resizeQueued = true; requestAnimationFrame(() => { resizeQueued = false; resizeCanvas(); updateScrollState(); }); }, { passive: true });
  reducedMotion.addEventListener('change', () => { buildParticles(); $$('.reveal').forEach(el => el.classList.add('is-visible')); if (reducedMotion.matches) { cancelAnimationFrame(frameId); running = false; renderVisual(0); } else startVisualLoop(); });
  resizeCanvas();
  updateScrollState();
  startVisualLoop();

  // TailU capsule physics is isolated in tailu-capsules.js.
  // This file maintains the shared scroll transition and EDMOR functionality.
})();
