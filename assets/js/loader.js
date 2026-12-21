(() => {
  const root = document.documentElement;
  const loader = document.getElementById('loader');
  if (!loader) return;

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // First visit of a session plays a snappy full intro (~2.4s); later loads play a quick one.
  // Add ?intro to the URL to force the full intro.
  const KEY = 'abnyu-intro';
  let seen = false;
  try {
    seen = sessionStorage.getItem(KEY) === '1' && !/[?&]intro\b/.test(location.search);
  } catch {}

  const FULL  = { MIN_LOAD: 300, SHRINK: 450, DRAW: 650, EYE_START: 0.72, EYE_MS: 220, EYE_GAP: 80, HOLD: 120, OUT: 380, WAVE: 820, READY: 280 };
  const QUICK = { MIN_LOAD: 120, SHRINK: 260, DRAW: 400, EYE_START: 0.68, EYE_MS: 180, EYE_GAP: 60, HOLD: 0,   OUT: 300, WAVE: 650, READY: 220 };
  const C = seen ? QUICK : FULL;

  const MIN_LOAD_MS = C.MIN_LOAD;
  const SHRINK_MS = C.SHRINK;
  const DRAW_MS = C.DRAW;
  const BLEND_MS = Math.min(260, C.DRAW * 0.3);
  const EYE_START = C.EYE_START;
  const EYE_MS = C.EYE_MS;
  const EYE_GAP = C.EYE_GAP;
  const HOLD_MS = C.HOLD;
  const OUT_MS = C.OUT;
  const WAVE_MS = C.WAVE;
  const WAVE_LAGS = [0, 45, 95, 150, 210];
  const READY_DELAY = C.READY;
  const DASH = 0.55;
  const VEND = 0.0028;
  const M = 120;
  const TAU = Math.PI * 2;

  const ref = document.getElementById('lg-ref');
  const main = document.getElementById('lg-main');
  const e1 = document.getElementById('lg-e1');
  const e2 = document.getElementById('lg-e2');
  const lw = [0, 1, 2, 3, 4].map(i => document.getElementById('lw' + i));
  const skipBtn = document.getElementById('skip');
  const logo = document.getElementById('lg');
  const guarded = [...document.querySelectorAll('header.top, main, .after')];
  guarded.forEach(e => { e.inert = true; });

  const clamp = x => Math.min(1, Math.max(0, x));
  const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    loader.remove();
    root.classList.remove('loading', 'locked');
    setTimeout(() => root.classList.remove('entering'), 1500);
    guarded.forEach(e => { e.inert = false; });
    document.dispatchEvent(new CustomEvent('loader:done'));
  };
  setTimeout(finish, 12000); // watchdog: never trap the visitor

  let loaded = false;
  const mascot = document.querySelector('.tilt img');
  Promise.all([
    document.readyState === 'complete' ? 0 : new Promise(r => addEventListener('load', r, { once: true })),
    document.fonts ? document.fonts.ready : 0,
    mascot && mascot.decode ? mascot.decode().catch(() => {}) : 0
  ]).then(() => { loaded = true; });
  setTimeout(() => { loaded = true; }, 6000);

  const REAL_D = ref.getAttribute('d');
  const total = ref.getTotalLength();

  // Reduced motion: stop SMIL gradient animation, show static logo briefly, then exit immediately
  if (RM) {
    const anim = loader.querySelector('animateTransform');
    if (anim) anim.remove();
    main.setAttribute('d', REAL_D);
    main.style.strokeDasharray = 'none';
    e1.style.opacity = e2.style.opacity = 1;
    e1.style.strokeDashoffset = e2.style.strokeDashoffset = 0;
    const wait = setInterval(() => {
      if (!loaded) return;
      clearInterval(wait);
      setTimeout(finish, 300);
    }, 60);
    return;
  }

  const at = len => {
    const p = ref.getPointAtLength(len);
    return [p.x, p.y];
  };
  const start = at(0);
  const CX = 497.5;
  const CY = 500;
  const R = 240;
  const phi0 = Math.atan2(start[1] - CY, start[0] - CX);
  const circ = a => [CX + R * Math.cos(phi0 + a), CY + R * Math.sin(phi0 + a)];
  const toD = pts => 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L');
  const arc = (a0, a1) => toD(Array.from({ length: M + 1 }, (_, k) => circ(a0 + ((a1 - a0) * k) / M)));
  const Ld = R * DASH;
  const herm = (p0, m0, p1, m1, k) =>
    (2 * k ** 3 - 3 * k ** 2 + 1) * p0 +
    (k ** 3 - 2 * k ** 2 + k) * m0 +
    (-2 * k ** 3 + 3 * k ** 2) * p1 +
    (k ** 3 - k ** 2) * m1;
  const spin = t => [t * 0.0045, Math.PI * (0.55 + 0.9 * (0.5 + 0.5 * Math.sin(t * 0.003)))];
  const setEye = (e, k) => {
    e.style.opacity = k > 0 ? 1 : 0;
    e.style.strokeDashoffset = 1 - k;
  };

  let wave = false;
  let waveT0 = 0;
  let wantSkip = false;

  const startWave = now => {
    if (wave) return;
    wave = true;
    waveT0 = now;
    skipBtn.classList.remove('show');
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {}
    setTimeout(() => root.classList.remove('loading'), READY_DELAY);
  };

  const waveFrame = now => {
    const W = innerWidth;
    const H = innerHeight;
    const el = now - waveT0;
    const A0 = Math.min(64, Math.max(26, H * 0.05));
    const cyc = W < 700 ? 1.4 : 2.2;
    for (let k = 0; k < 5; k++) {
      const p = clamp((el - WAVE_LAGS[k]) / WAVE_MS);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const A = A0 * [1, 1.15, 0.9, 1.2, 1][k];
      const y0 = H + A * 1.5 + 12;
      const y1 = -A * 1.5 - 12;
      const base = y0 + (y1 - y0) * e;
      const pts = [];
      for (let i = 0; i <= 36; i++) {
        const x = (W * i) / 36;
        const u = (x / W) * TAU * cyc;
        pts.push(
          x.toFixed(1) +
            'px ' +
            (base + A * Math.sin(u + k * 0.9 - el * 0.0042) + A * 0.3 * Math.sin(u * 2.3 + k * 1.6 + el * 0.003)).toFixed(1) +
            'px'
        );
      }
      lw[k].style.clipPath = 'polygon(0 0,' + W + 'px 0,' + pts.reverse().join(',') + ')';
    }
    return el >= WAVE_LAGS[4] + WAVE_MS;
  };

  let raf, t0, pStart, from;
  let phase = 'load';
  let polyline = true;

  const go = (p, now) => {
    phase = p;
    pStart = now;
  };

  setTimeout(() => {
    if (!wave) skipBtn.classList.add('show');
  }, 400);

  skipBtn.addEventListener('click', () => { wantSkip = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') wantSkip = true; });

  function frame(now) {
    const t = now - t0;
    const el = now - pStart;

    if (wantSkip && loaded && !wave) {
      logo.style.transition = 'opacity .25s';
      logo.style.opacity = 0;
      startWave(now);
      phase = 'done';
    }

    if (phase === 'load') {
      const [tail, len] = spin(t);
      main.setAttribute('d', arc(tail, tail + len));
      if (loaded && t >= MIN_LOAD_MS) {
        from = [tail, len, Math.PI * 0.45 * 0.003 * Math.cos(t * 0.003)];
        go('shrink', now);
      }
    } else if (phase === 'shrink') {
      const k = clamp(el / SHRINK_MS);
      const [tail0, len0, lenV] = from;
      const T1 = (Math.floor(tail0 / TAU) + 2) * TAU;
      const T = herm(tail0, 0.0045 * SHRINK_MS, T1, 0, k);
      const H = Math.max(herm(tail0 + len0, (0.0045 + lenV) * SHRINK_MS, T1 + DASH, VEND * SHRINK_MS, k), T + 0.3);
      main.setAttribute('d', arc(T, H));
      if (k >= 1) go('draw', now);
    } else if (phase === 'draw') {
      const kd = clamp(el / DRAW_MS);
      const h = herm(Ld, R * VEND * DRAW_MS, total, 0, kd);
      if (el < BLEND_MS) {
        const kb = easeInOut(el / BLEND_MS);
        const pts = [];
        for (let j = 0; j <= M; j++) {
          const a = circ(((h / R) * j) / M);
          const b = at((h * j) / M);
          pts.push([a[0] + (b[0] - a[0]) * kb, a[1] + (b[1] - a[1]) * kb]);
        }
        main.setAttribute('d', toD(pts));
      } else if (polyline) {
        polyline = false;
        main.setAttribute('d', REAL_D);
      }
      if (!polyline) {
        main.style.strokeDasharray = h / total + ' 2';
        main.style.strokeDashoffset = 0;
      }
      const ek = DRAW_MS * EYE_START;
      setEye(e1, easeInOut(clamp((el - ek) / EYE_MS)));
      setEye(e2, easeInOut(clamp((el - ek - EYE_GAP) / EYE_MS)));
      if (el >= ek + EYE_GAP + EYE_MS) go('hold', now);
    } else if (phase === 'hold') {
      if (el >= HOLD_MS) {
        go('out', now);
        startWave(now);
      }
    } else if (phase === 'out') {
      const ke = easeInOut(clamp(el / (OUT_MS * 0.55)));
      const km = easeInOut(clamp((el - OUT_MS * 0.15) / (OUT_MS * 0.85)));
      e1.style.strokeDashoffset = -ke;
      e2.style.strokeDashoffset = -ke;
      main.style.strokeDashoffset = -km;
      if (ke >= 1) e1.style.opacity = e2.style.opacity = 0;
      if (km >= 1) {
        main.style.opacity = 0;
        phase = 'done';
      }
    }

    if (wave && waveFrame(now)) {
      finish();
      return;
    }
    if (!finished) raf = requestAnimationFrame(frame);
  }

  t0 = pStart = performance.now();
  raf = requestAnimationFrame(frame);
})();
