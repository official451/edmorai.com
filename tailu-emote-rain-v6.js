/* TailU / V6 — falling official kaomoji (no balls, no frame, no replay).
   Safe even when older TailU HTML/CSS has been kept accidentally.
   Animates with CSS transforms; no ongoing animation frame loop. */
(() => {
  'use strict';
  const version = 'v6-emote-rain';
  const section = document.querySelector('#applications') || document.querySelector('section.tailu');
  if (!section) return;
  // Strip old UI, even if an older HTML is accidentally still open.
  section.querySelectorAll('.capsule-stage, .capsule-replay, .capsule-stage__bottom, .emote-rain-scene').forEach(el => el.remove());
  section.dataset.tailuAnimation = version;
  // If the user replaces only this JS file, provide its CSS independently.
  if (!document.querySelector('link[href*="tailu-emote-rain-v6.css"]') && !document.getElementById('tailu-rain-inline-style-v6')) {
    const extra = document.createElement('style');
    extra.id = 'tailu-rain-inline-style-v6';
    extra.textContent = `
      #applications,section.tailu{position:relative;isolation:isolate}
      #applications .twin-layout{position:relative;z-index:3}
      #applications .twin-copy{position:relative;z-index:5}
      #applications .twin-art{z-index:4}
      #applications .tailu-emote-rain,section.tailu .tailu-emote-rain{position:absolute;inset:0 0 auto 0;height:min(101svh,960px);min-height:620px;z-index:2;pointer-events:none;overflow:hidden;border:0;border-radius:0;background:transparent}
      #applications .tailu-emote-rain:after,section.tailu .tailu-emote-rain:after{content:'';position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(90deg,#F8F3EA 0%,rgba(248,243,234,.94) 13%,rgba(248,243,234,.63) 29%,transparent 51%)}
      .tailu-emote-rain__sprite{position:absolute;left:var(--emote-left,50%);top:var(--emote-top,50%);width:var(--emote-width,95px);height:auto;max-width:none;display:block;opacity:0;transform:translateY(var(--emote-start,-850px)) rotate(var(--emote-rotate-start,-35deg)) scale(.7);filter:drop-shadow(0 7px 13px rgba(127,95,64,.12));pointer-events:none}
      .tailu-emote-rain.is-visible .tailu-emote-rain__sprite{animation:tailu-v6-fall var(--emote-duration,2.1s) var(--emote-delay,0s) cubic-bezier(.20,.66,.23,1) forwards}
      @keyframes tailu-v6-fall{0%{opacity:0;transform:translateY(var(--emote-start,-850px)) rotate(var(--emote-rotate-start,-35deg)) scale(.75)}10%{opacity:var(--emote-opacity,.75)}66%{opacity:var(--emote-opacity,.75);transform:translate(var(--emote-drift,0px),22px) rotate(var(--emote-rotate-end,13deg)) scale(1.03)}80%{transform:translate(var(--emote-drift,0px),-10px) rotate(var(--emote-rotate-end,13deg)) scale(.99);opacity:var(--emote-opacity,.75)}100%{transform:translate(var(--emote-drift,0px),0) rotate(var(--emote-rotate-end,13deg)) scale(1);opacity:var(--emote-opacity,.75)}}
      .tailu-rain-static .tailu-emote-rain__sprite{animation:none!important;opacity:var(--emote-opacity,.75);transform:translateY(0) rotate(var(--emote-rotate-end,0deg))}
      @media(max-width:780px){#applications .tailu-emote-rain,section.tailu .tailu-emote-rain{height:min(92svh,760px);min-height:470px}#applications .tailu-emote-rain:after,section.tailu .tailu-emote-rain:after{background:linear-gradient(180deg,rgba(248,243,234,.88),rgba(248,243,234,.6) 22%,transparent 54%)}}
      @media(prefers-reduced-motion:reduce){.tailu-emote-rain__sprite{animation:none!important;opacity:var(--emote-opacity,.75);transform:translateY(0) rotate(var(--emote-rotate-end,0deg))}}
    `;
    document.head.append(extra);
  }
  const existing = section.querySelector('.tailu-emote-rain');
  if (existing) existing.remove();
  const layer = document.createElement('div');
  layer.className = 'tailu-emote-rain';
  layer.id = 'tailu-emote-rain-v6';
  layer.setAttribute('aria-hidden', 'true');
  section.insertBefore(layer, section.querySelector('.twin-layout') || section.firstChild);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const art = section.querySelector('.twin-art');
  const mobileLayout = innerWidth < 780;
  // Mobile: show the shower when the visitor reaches the artwork below the intro copy.
  // Desktop: scatter across the entire opening chapter.
  if (mobileLayout && art) {
    const alignRainToArt = () => {
      layer.style.top = `${Math.max(0, art.getBoundingClientRect().top - section.getBoundingClientRect().top - 28)}px`;
    };
    alignRainToArt();
    window.addEventListener('resize', alignRainToArt, {passive:true});
    document.fonts?.ready?.then(alignRainToArt);
  }
  let seed = 6121606;
  const rand = () => {seed = (Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const source = i => `assets/tailu/emote-${String(i + 1).padStart(2,'0')}.png`;
  let started = false;

  const construct = () => {
    layer.replaceChildren();
    seed = 6121606;
    const width = Math.max(320, layer.getBoundingClientRect().width);
    const height = Math.max(460,layer.getBoundingClientRect().height);
    const mobile = width < 780;
    const count = mobile ? 28 : width < 1100 ? 42 : 56;
    for(let i=0;i<count;i++) {
      const icon = document.createElement('img');
      icon.className = 'tailu-emote-rain__sprite';
      icon.src = source((i*7+Math.floor(rand()*12))%12);
      icon.alt = '';
      icon.draggable = false;
      icon.decoding = 'async';
      // Scatter across the entire chapter, favoring the open right side.
      const lane = rand();
      const x = mobile ? .05 + rand()*.86 : lane < .77 ? .40 + rand()*.52 : .04+rand()*.34;
      const y = .12 + rand()*.70;
      const size = mobile ? 52+rand()*58 : 68+rand()*85;
      const delay = i*.033 + rand()*.46;
      const duration = 1.55 + rand()*1.1;
      const angle = -40+rand()*80;
      const drift = -28 + rand()*56;
      const opacity = x < .42 && !mobile ? (.30+rand()*.25) : (.56+rand()*.35);
      const vars = {
        '--emote-left':`${(x*100).toFixed(2)}%`,
        '--emote-top':`${(y*100).toFixed(2)}%`,
        '--emote-width':`${Math.round(size)}px`,
        '--emote-start':`${-height*(.92+y)}px`,
        '--emote-drift':`${drift.toFixed(1)}px`,
        '--emote-rotate-start':`${(angle*1.55).toFixed(1)}deg`,
        '--emote-rotate-end':`${angle.toFixed(1)}deg`,
        '--emote-delay':`${delay.toFixed(2)}s`,
        '--emote-duration':`${duration.toFixed(2)}s`,
        '--emote-opacity':opacity.toFixed(2)
      };
      for (const [key,val] of Object.entries(vars)) icon.style.setProperty(key,val);
      layer.append(icon);
    }
    section.dataset.tailuRainCount = String(count);
  };
  construct();
  if (reduced.matches) layer.classList.add('tailu-rain-static');
  const begin = () => {
    if(started) return;
    started = true;
    layer.classList.add('is-visible');
  };
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      begin(); observer.disconnect();
    }
  }, {threshold:0,rootMargin:'0px 0px -15% 0px'});
  const watchTarget = mobileLayout && art ? art : section;
  observer.observe(watchTarget);
  // Direct hash navigation must also trigger the visual.
  const currentRect = watchTarget.getBoundingClientRect();
  if (currentRect.top < innerHeight*.85 && currentRect.bottom > 0) begin();
  reduced.addEventListener('change', () => { layer.classList.toggle('tailu-rain-static',reduced.matches); });
  console.info('[TailU] V6 官方顏文字雨已載入，數量:',section.dataset.tailuRainCount);
})();
