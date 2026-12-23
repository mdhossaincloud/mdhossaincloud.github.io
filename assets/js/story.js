/* The home page story: the portrait breaks into its own pixels, travels down the page and
   becomes the figures from the CV. Raw WebGL points, no library.
   Runs only when <html> has .motion (WebGL present, reduced motion not asked for).
   Without it the page is a normal hero and a normal grid of figures. Where WebGL exists but will not
   start, the same pinned story runs with plain type instead of points (.nogl). */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const story = d.getElementById('v-story');
  if (!story || !root.classList.contains('motion')) return;
  const cv = d.getElementById('v-gl');
  const fig = d.getElementById('v-portrait');
  const img = fig.querySelector('img');
  const metrics = d.getElementById('achievements');
  const cells = [...d.querySelectorAll('#v-figures > div')];
  const nums = cells.map((c) => c.querySelector('b'));
  const texts = nums.map((b) => b.textContent.trim());
  const ticks = [...d.querySelectorAll('#v-ticks i')];

  const gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });

  const phone = matchMedia('(max-width: 720px)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };

  /* ---------- Which figure is on stage: shared by the drawn and the plain version ---------- */
  let shown = -1;
  const stepAt = (m, vh) => clamp(-m.top / Math.max(1, m.height - vh)) * (texts.length - 1);
  function stage(step, near) {
    const n = near ? Math.round(step) : -1;
    if (n !== shown) { shown = n; cells.forEach((c, i) => c.classList.toggle('on', i === n)); }
    ticks.forEach((t, i) => t.style.setProperty('--v', clamp(step - i + 1).toFixed(3)));
  }
  let plain = false;
  function off() {
    if (plain) return;
    plain = true; root.classList.add('nogl');
    fig.style.setProperty('--f', '.06');
    let q = false;
    const paint = () => { q = false; const m = metrics.getBoundingClientRect(), vh = innerHeight; stage(stepAt(m, vh), m.top < vh * 0.6); };
    const queue = () => { if (!q) { q = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue, { passive: true });
    queue();
  }
  if (!gl) { off(); return; }

  /* ---------- Shaders ---------- */
  const VS = `
attribute vec2 aSrc; attribute vec3 aCol; attribute vec4 aR; attribute vec2 aA; attribute vec2 aB;
uniform vec2 uRes, uC, uTilt; uniform float uDpr, uT, uFront, uG, uM, uOut, uEdge, uSize; uniform vec4 uP; uniform vec3 uPtr;
uniform vec3 uL1, uL2, uD1, uD2, uD3;
varying vec4 vC;
void main() {
  float f = 1. - aSrc.y;
  float d = smoothstep(0., .4, uFront - f - aR.x * .14);
  vec2 src = uP.xy + aSrc * uP.zw;
  /* the open field: a slow, deep shell of points around the screen */
  float th = aR.y * 6.2832 + uT * .07 * (.4 + aR.z), ph = acos(2. * aR.z - 1.);
  vec3 s = vec3(sin(ph) * cos(th), cos(ph), sin(ph) * sin(th)) * (.72 + .5 * aR.w);
  float k = 1. / (1.75 - s.z);
  vec2 field = uRes * .5 + s.xy * k * uRes * vec2(.95, .8) + uTilt * 60. * s.z;
  vec2 pos = mix(src, field, d * d);
  pos.y += sin(d * 3.1416) * 90. * (.4 + aR.x);
  pos.x += sin(uT * .9 + aR.y * 40.) * 5. * d;
  /* the figures: a slab of points with real depth, tilting with the pointer */
  float g = smoothstep(0., 1., clamp(uG * 1.7 - aR.x * .7, 0., 1.));
  float m = smoothstep(0., 1., clamp(uM * 1.5 - aR.w * .5, 0., 1.));
  vec2 n = mix(aA, aB, m);
  float z = (aR.z - .5) * 46.;
  n.x = n.x * cos(uTilt.x) + z * sin(uTilt.x);
  n.y += z * sin(uTilt.y) + sin(uT * 1.3 + n.x * .02) * 1.6;
  float a = aR.y * 6.2832 + m * 2.4;
  n += vec2(cos(a), sin(a)) * sin(m * 3.1416) * (30. + 190. * aR.x);
  float loose = step(.985, aR.w);
  n = mix(n, n * 1.35 + vec2(cos(th), sin(th * 1.3)) * 60., loose);
  pos = mix(pos, uC + n, g);
  pos = mix(pos, field, uOut * uOut);
  vec2 dl = pos - uPtr.xy; float q = uPtr.z * smoothstep(110., 0., length(dl));
  pos += normalize(dl + .01) * q * 42.;
  gl_Position = vec4(pos.x / uRes.x * 2. - 1., 1. - pos.y / uRes.y * 2., 0., 1.);
  float free = d * (1. - g);
  gl_PointSize = uDpr * uSize * mix(1., mix(.7, 2.1, k * aR.w * 1.4), max(free, uOut)) * mix(1., .82 + .5 * aR.z, g);
  vec3 L = mix(uL1, uL2, step(.62, aR.y)), D = aR.y < .5 ? uD1 : (aR.y < .84 ? uD2 : uD3);
  vec3 pal = mix(L, D, smoothstep(uEdge - 24., uEdge + 24., pos.y));
  vec3 c = mix(aCol, pal, clamp(max(smoothstep(.15, .75, d), g), 0., 1.));
  float al = smoothstep(-.03, .05, uFront - f - aR.x * .06);
  al *= mix(1., uRes.x < 721. ? .26 : .3, free * smoothstep(.45, .95, d));
  /* at rest the lower edge frays softly and nothing drifts across the face */
  float calm = 1. - smoothstep(.3, .62, uFront);
  al *= mix(1., smoothstep(0., .13, f) * smoothstep(1., .9, aSrc.x) * smoothstep(0., .08, aSrc.x) * smoothstep(.34, .16, d), calm * (1. - g));
  al *= mix(1., .92, g) * (1. - uOut);
  vC = vec4(c, al);
}`;
  const FS = `precision mediump float; varying vec4 vC;
void main() { vec2 p = gl_PointCoord - .5; float a = vC.a * smoothstep(.5, .36, length(p)); gl_FragColor = vec4(vC.rgb * a, a); }`;
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { off(); return; }
  gl.useProgram(pr);
  const U = {}, A = {};
  ['uRes', 'uC', 'uTilt', 'uDpr', 'uT', 'uFront', 'uG', 'uM', 'uOut', 'uEdge', 'uSize', 'uP', 'uPtr', 'uL1', 'uL2', 'uD1', 'uD2', 'uD3'].forEach((n) => { U[n] = gl.getUniformLocation(pr, n); });
  ['aSrc', 'aCol', 'aR', 'aA', 'aB'].forEach((n) => { A[n] = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(A[n]); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const small = phone.matches || (navigator.deviceMemory || 8) <= 4;
  const N = small ? 9000 : 19000;
  let draw = N;
  const upload = (name, data, size) => {
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    if (name) gl.vertexAttribPointer(A[name], size, gl.FLOAT, false, 0, 0);
    return b;
  };

  /* ---------- Points taken from the portrait ---------- */
  function samplePortrait() {
    const w = 192, h = 256, c = d.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
    const px = x.getImageData(0, 0, w, h).data, list = [];
    for (let i = 0; i < w * h; i++) if (px[i * 4 + 3] > 140) list.push(i);
    for (let i = list.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = list[i]; list[i] = list[j]; list[j] = t; }
    const src = new Float32Array(N * 2), col = new Float32Array(N * 3), rnd = new Float32Array(N * 4);
    for (let n = 0; n < N; n++) {
      const i = list[n % list.length];
      src[n * 2] = ((i % w) + Math.random()) / w; src[n * 2 + 1] = (((i / w) | 0) + Math.random()) / h;
      for (let k = 0; k < 3; k++) col[n * 3 + k] = px[i * 4 + k] / 255;
      for (let k = 0; k < 4; k++) rnd[n * 4 + k] = Math.random();
    }
    upload('aSrc', src, 2); upload('aCol', col, 3); upload('aR', rnd, 4);
  }

  /* ---------- Points taken from the figures, in any script ---------- */
  let shapes = [];
  let run = 0;
  const pause = () => new Promise((r) => setTimeout(r));
  async function sampleFigures() {
    const mine = ++run, next = [];
    const maxW = (phone.matches ? W * 0.92 : nums[0].clientWidth * 0.95), maxH = Math.min(H * 0.46, nums[0].clientHeight * 0.86 || 999, phone.matches ? 300 : 460);
    for (const t of texts) {
      await pause();  /* one figure per task keeps the page responsive while it loads */
      if (mine !== run) return;
      const c = d.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
      const font = '700 200px Archivo, "Hind Siliguri", sans-serif';
      x.font = font; const tw = Math.ceil(x.measureText(t).width) + 20;
      c.width = tw; c.height = 260; x.font = font; x.textBaseline = 'alphabetic'; x.fillText(t, 10, 200);
      const px = x.getImageData(0, 0, tw, 260).data, list = [];
      let y0 = 260, y1 = 0;
      for (let i = 3, n = tw * 260 * 4; i < n; i += 4) if (px[i] > 128) { const q = i >> 2, y = (q / tw) | 0; list.push(q); if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const sc = Math.min(maxW / (tw - 20), maxH / Math.max(1, y1 - y0)), out = new Float32Array(N * 2), mid = (y0 + y1) / 2;
      for (let n = 0; n < N; n++) {
        const q = list[(Math.random() * list.length) | 0];
        out[n * 2] = ((q % tw) + Math.random() - tw / 2) * sc; out[n * 2 + 1] = (((q / tw) | 0) + Math.random() - mid) * sc;
      }
      next.push(upload(null, out, 2));
    }
    shapes.forEach((b) => gl.deleteBuffer(b));
    shapes = next; bound = -1;
  }

  /* ---------- Colours: read from the design tokens, once per theme ---------- */
  const rgb = (el, name) => {
    const v = getComputedStyle(el).getPropertyValue(name).trim();
    const m = /^#([0-9a-f]{6})$/i.exec(v); const n = m ? parseInt(m[1], 16) : 0x5b93ff;
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  };
  function colours() {
    gl.uniform3fv(U.uL1, rgb(story, '--acc')); gl.uniform3fv(U.uL2, rgb(story, '--ink'));
    gl.uniform3fv(U.uD1, rgb(metrics, '--acc')); gl.uniform3fv(U.uD2, rgb(metrics, '--cy')); gl.uniform3fv(U.uD3, rgb(metrics, '--ink'));
  }

  /* ---------- Layout ---------- */
  let W = 0, H = 0, DPR = 1, quality = 1;
  function size() {
    const w = cv.clientWidth, h = cv.clientHeight;
    const dp = Math.min(devicePixelRatio || 1, 2) * quality;
    if (w === W && Math.abs(h - H) < 2 && dp === DPR) return false;
    const reshape = w !== W || Math.abs(h - H) > 140;
    W = w; H = h; DPR = dp;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, DPR);
    return reshape;
  }

  /* ---------- Pointer and tilt ---------- */
  let px = -999, py = -999, pz = 0, pzT = 0, tx = 0, ty = 0, txT = 0, tyT = 0;
  addEventListener('pointermove', (e) => {
    px = e.clientX; py = e.clientY; pzT = 1;
    txT = (e.clientX / innerWidth - 0.5) * 0.9; tyT = (e.clientY / innerHeight - 0.5) * 0.7;
  }, { passive: true });
  addEventListener('touchmove', (e) => { const t = e.touches[0]; px = t.clientX; py = t.clientY; pzT = 1; }, { passive: true });
  ['touchend', 'touchcancel', 'pointerleave'].forEach((n) => addEventListener(n, () => { pzT = 0; }, { passive: true }));
  addEventListener('deviceorientation', (e) => {
    if (e.gamma == null) return;
    txT = clamp(e.gamma / 45, -1, 1) * 0.55; tyT = clamp((e.beta - 45) / 45, -1, 1) * 0.4;
  }, { passive: true });

  /* ---------- Frame ---------- */
  const REST = phone.matches ? 0.25 : 0.2;   /* how much of the portrait is already loose at the top of the page */
  let front = 0, gather = 0, step = 0, out = 0, bound = -1, first = true;
  let live = false, raf = 0, last = 0, slow = 0, seen = 0;

  function frame(now) {
    raf = 0;
    if (plain || !live || d.hidden) return;
    const dt = Math.min(64, now - last || 16); last = now;
    const top = cv.getBoundingClientRect().top;
    const p = img.getBoundingClientRect(), m = metrics.getBoundingClientRect(), vh = innerHeight;

    /* where the scroll says we are */
    const s = scrollY / vh;
    const frontT = REST + ease(0.03, phone.matches ? 0.62 : 0.7, s) * 1.35;
    const gatherT = ease(0.62, 0.04, m.top / vh);
    const stepT = stepAt(m, vh);
    const outT = ease(vh * 0.98, vh * 0.55, m.bottom);

    const k = first ? 1 : 1 - Math.pow(0.0018, dt / 1000);
    front += (frontT - front) * k; gather += (gatherT - gather) * k; step += (stepT - step) * k; out += (outT - out) * k;
    pz += (pzT - pz) * 0.08; tx += (txT - tx) * 0.06; ty += (tyT - ty) * 0.06; pzT *= 0.985;
    first = false;

    fig.style.setProperty('--f', front.toFixed(3));
    const i = Math.min(texts.length - 2, Math.floor(step)), mixv = ease(0.28, 0.72, step - i);
    if (i !== bound) {
      bound = i;
      gl.bindBuffer(gl.ARRAY_BUFFER, shapes[i]); gl.vertexAttribPointer(A.aA, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, shapes[i + 1]); gl.vertexAttribPointer(A.aB, 2, gl.FLOAT, false, 0, 0);
    }
    stage(step, gatherT > 0.35);

    const b = nums[Math.max(0, shown)].getBoundingClientRect();
    const t = now / 1000;
    gl.uniform1f(U.uT, t);
    gl.uniform4f(U.uP, p.left, p.top - top, p.width, p.height);
    gl.uniform2f(U.uC, W / 2 + (phone.matches ? 0 : b.left + b.width / 2 - W / 2), b.top + b.height / 2 - top);
    gl.uniform2f(U.uTilt, tx + Math.sin(t * 0.5) * 0.16, ty + Math.cos(t * 0.4) * 0.1);
    gl.uniform1f(U.uFront, front); gl.uniform1f(U.uG, gather); gl.uniform1f(U.uM, mixv); gl.uniform1f(U.uOut, out);
    gl.uniform1f(U.uEdge, m.top - top); gl.uniform1f(U.uSize, (phone.matches ? 2.1 : 2.5) * (1 + 0.45 * gather));  /* packed figures read as solid */
    gl.uniform3f(U.uPtr, px, py - top, pz);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, draw);

    /* a slow device gets fewer points and fewer pixels, never a slow page */
    seen++;
    if (seen > 30) { slow = slow * 0.95 + dt * 0.05; if (slow > 40 && draw > 3000) { draw = Math.round(draw * 0.7); quality = Math.max(0.5, quality * 0.8); slow = 16; seen = 0; size(); } }
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!plain && live && !raf && !d.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  async function start() {
    try {
      await Promise.all([img.decode ? img.decode().catch(() => {}) : 0, d.fonts ? d.fonts.load('700 200px Archivo', '0123456789+.%') : 0,
        d.fonts && root.lang.startsWith('bn') ? d.fonts.load('600 200px "Hind Siliguri"', texts.join('')) : 0]);
      if (img.complete && !img.naturalWidth) throw new Error('portrait missing');
      if (!img.naturalWidth) await new Promise((r, no) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', no, { once: true }); });
      samplePortrait(); await pause(); size(); await sampleFigures(); colours();
    } catch (_) { off(); return; }
    new IntersectionObserver(([en]) => { live = en.isIntersecting; kick(); }).observe(story);
    cv.classList.add('ready');
  }
  addEventListener('resize', () => { if (shapes.length && size()) sampleFigures(); }, { passive: true });
  addEventListener('themechange', () => { if (shapes.length) colours(); });
  d.addEventListener('visibilitychange', kick);
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); live = false; off(); });

  /* The first paint belongs to the photo and the headline: draw once the page is idle, or at the first touch */
  let begun = false;
  const begin = () => { if (!begun) { begun = true; start(); } };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(begin, { timeout: 1500 }) : setTimeout(begin, 400));
  if (d.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
  ['scroll', 'pointerdown', 'touchstart'].forEach((n) => addEventListener(n, begin, { once: true, passive: true }));
})();
