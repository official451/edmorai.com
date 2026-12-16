/* EDMOR Hero / Strands light inside "Real World." — no React or dependencies.
   Uses the same React Bits GLSL shader already running in Capabilities, clipped to the actual headline.
   Static CSS text remains readable when WebGL2 is unavailable or motion is reduced. */
(() => {
  'use strict';
  const word = document.querySelector('#hero-strands-word');
  const label = word?.querySelector('.hero-word-label');
  const canvas = document.querySelector('#hero-strands-ink');
  if (!word || !label || !canvas) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const shaders = window.EDMORStrandsShaders;
  if (!shaders || reduced.matches) return;
  const output = canvas.getContext('2d', { alpha:true });
  const source = document.createElement('canvas');
  const gl = source.getContext('webgl2', {
    alpha: true, premultipliedAlpha:true, antialias:false,
    preserveDrawingBuffer:true, powerPreference:'low-power'
  });
  if (!gl || !output) return;

  function makeShader(type, code) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, code);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('[EDMOR] Hero Strands compile:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }
  const vert = makeShader(gl.VERTEX_SHADER, shaders.VERT);
  const frag = makeShader(gl.FRAGMENT_SHADER, shaders.FRAG);
  if (!vert || !frag) return;
  const program = gl.createProgram();
  gl.attachShader(program,vert); gl.attachShader(program,frag);
  gl.bindAttribLocation(program,0,'position');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  const positions = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positions);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.useProgram(program);
  const names=['uResolution','uMotion','uLevel','uColors','uCount','uAmplitude','uWaviness',
    'uThickness','uGlow','uTaper','uSpread','uHueShift','uIntensity','uSaturation','uScale',
    'uGlass','uRadius','uRefraction','uDispersion','uRim','uLean','uIntro','uPulse','uLight','uOpacity'];
  const u=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(program,n)]));
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  const palette=['#0066aa','#0092da','#94cbe6','#dceff8','#94cbe6','#0092da','#0066aa'];
  const colors=new Float32Array(24);
  palette.forEach((hex,i)=>{
    const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255);
    colors.set(rgb,i*3);
  });
  let width=0,height=0,dpr=1,baseline=0,font='',tracking=0;
  let active=false,visible=false,raf=0,lastFrame=0,elapsed=0;
  let pointerX=0,pointerY=0;

  function measure() {
    const box=word.getBoundingClientRect();
    if (!box.width || !box.height) return false;
    dpr=Math.min(window.devicePixelRatio || 1, 1.25);
    // Keep shader performance bounded on large 4K monitors.
    const maxPixels=1250000;
    if(box.width*box.height*dpr*dpr>maxPixels) dpr=Math.sqrt(maxPixels/(box.width*box.height));
    width=box.width;height=box.height;
    source.width=Math.round(width*dpr); source.height=Math.round(height*dpr);
    canvas.width=source.width; canvas.height=source.height;
    canvas.style.width=width+'px';canvas.style.height=height+'px';
    const style=getComputedStyle(label);
    font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    tracking=parseFloat(style.letterSpacing)||0;
    output.setTransform(dpr,0,0,dpr,0,0);
    output.font=font;
    if('letterSpacing' in output) output.letterSpacing=style.letterSpacing;
    const m=output.measureText(label.textContent.trim());
    baseline=(height+(m.actualBoundingBoxAscent||height*.67)-(m.actualBoundingBoxDescent||height*.08))*.5;
    gl.viewport(0,0,source.width,source.height);
    gl.useProgram(program);
    return true;
  }
  function paint(t) {
    if (!width || !height) return;
    const time=t*.001;
    gl.useProgram(program);
    gl.uniform2f(u.uResolution,source.width,source.height);
    gl.uniform3f(u.uMotion, .26*Math.sin(time*.58)+.12*pointerX,
      1+.11*Math.sin(time*.35),.07*Math.cos(time*.24));
    gl.uniform1f(u.uLevel,.88);
    gl.uniform3fv(u.uColors,colors);
    gl.uniform1i(u.uCount,3);
    gl.uniform1f(u.uAmplitude,.86);
    gl.uniform1f(u.uWaviness,.78);
    gl.uniform1f(u.uThickness,.74);
    gl.uniform1f(u.uGlow,.7);
    gl.uniform1f(u.uTaper,1.15);
    gl.uniform1f(u.uSpread,.96);
    gl.uniform1f(u.uHueShift,0);
    gl.uniform1f(u.uIntensity,1.12);
    gl.uniform1f(u.uSaturation,.88);
    gl.uniform1f(u.uScale,1.04);
    gl.uniform1f(u.uGlass,0);
    gl.uniform1f(u.uRadius,.42);
    gl.uniform1f(u.uRefraction,0);
    gl.uniform1f(u.uDispersion,0);
    gl.uniform1f(u.uRim,0);
    gl.uniform2f(u.uLean,pointerX*.15,pointerY*.12);
    gl.uniform1f(u.uIntro,1);
    gl.uniform1f(u.uPulse,0);
    gl.uniform1f(u.uLight,0);
    gl.uniform1f(u.uOpacity,1);
    gl.clearColor(0,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES,0,3);
    output.clearRect(0,0,width,height);
    output.globalCompositeOperation='source-over';
    output.drawImage(source,0,0,width,height);
    output.globalCompositeOperation='destination-in';
    output.fillStyle='#fff';
    output.font=font;
    if('letterSpacing' in output) output.letterSpacing=tracking+'px';
    output.textBaseline='alphabetic';
    output.fillText(label.textContent.trim(),0,baseline);
    output.globalCompositeOperation='source-over';
    word.classList.add('is-shader-ready');
  }
  function tick(now) {
    raf=0;
    if (!visible || document.hidden || reduced.matches || !active) return;
    if(now-lastFrame >= 1000/20) { paint(now);lastFrame=now; }
    raf=requestAnimationFrame(tick);
  }
  function wake(){if(raf || !active || !visible || document.hidden || reduced.matches)return;raf=requestAnimationFrame(tick);}
  function pause(){if(raf)cancelAnimationFrame(raf);raf=0;lastFrame=0;}
  const intersection=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)wake();else pause();
  },{threshold:[0,.05]});
  intersection.observe(word);
  const resizeObserver=new ResizeObserver(()=>{if(measure())paint(performance.now());});
  resizeObserver.observe(word);
  function pointerMove(e){ const r=word.getBoundingClientRect();pointerX=clamp((e.clientX-r.left)/Math.max(1,r.width)-.5,-.5,.5);pointerY=clamp((e.clientY-r.top)/Math.max(1,r.height)-.5,-.5,.5); }
  word.addEventListener('pointermove',pointerMove,{passive:true});
  word.addEventListener('pointerleave',()=>{pointerX=pointerY=0;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else wake();});
  reduced.addEventListener('change',()=>{if(reduced.matches){pause();word.classList.remove('is-shader-ready');}else wake();});
  document.fonts?.ready.then(()=>{if(measure())paint(performance.now());});
  active=measure();
  if(active){paint(performance.now());wake();document.documentElement.dataset.heroStrands='v11';}
})();
