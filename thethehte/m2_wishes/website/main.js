/* =====================================================================
   DOMAIN EXPANSION: MAKI 21
   Vanilla JS + GSAP + canvas-confetti + Web Audio.
   Built one scene at a time. Scene 0 (landing/eye) is live.
   ===================================================================== */

/* ---------------------------------------------------------------------
   TEXT — every on-screen word lives here so it is easy to edit.
   --------------------------------------------------------------------- */
const TEXT = {
  s0: {
    hook: 'Something special\ntoday?',
    hookPrompt: 'tap to explore',
    line1: 'You always make everyone’s birthday special.',
    line2: 'Today, it’s your turn.',
    enter: 'tap to enter',
  },
};

/* ---------------------------------------------------------------------
   PHOTOS / MEDIA — assets live in /assets. Missing files are handled
   gracefully (Scene 0 falls back to the code-drawn iris).
   --------------------------------------------------------------------- */
const MEDIA = {
  music: './media/music.mp3',
};

/* ---------------------------------------------------------------------
   STORY DATA — edit photos + wishes here. Swap the `img` paths for your
   real files in /assets when ready; until then a placeholder shows.
   `cat` optionally adds a cute cat GIF/image next to a card.
   --------------------------------------------------------------------- */
const STORY = {
  // Scene 2 — Maki: solo photos rise up first, then together photos,
  // then a single closing wish for the group.
  maki: {
    kicker: 'For the birthday girl',
    title: 'Happy 21st, Maki',
    solo: ['./media/maki_single/a1.jpg', './media/maki_single/a2.jpg', './media/maki_single/a3.jpg'],
    together: [
      './media/maki_together/at1.jpg', './media/maki_together/at2.jpg', './media/maki_together/at3.jpg',
      './media/maki_together/at4.jpg',
    ],
    wishSolo: 'Twenty-one looks good on you — kind, chill, and impossible not to root for.',
    wishTogether: 'It’s crazy how in such a short time, you became one of my best friends. Happy birthday, twin! 🩵',
  },

  // Scene 3 — Mai: VK asks Maki to pass these wishes to her sister.
  // Photos can be a string, or {src, pos} where pos sets object-position
  // (e.g. 'top' to keep a face in frame).
  mai: {
    kicker: 'One more thing…',
    title: 'Wish Mai too, from me',
    photos: [
      './media/mai/am1.jpg',
      { src: './media/mai/am2.jpg', pos: 'top' },
    ],
    wish: 'On my behalf, tell Mai: happy 21st — may this year hand you every good thing you chase.',
  },

  // Scene 4 — finale: both sisters side by side, one shared wish.
  finale: {
    left: './media/maki_single/aa.jpg',
    right: './media/mai/am1.jpg',
    lines: [
      'Happy 21st, Maki & Mai.',
      'Here’s to a year of wins, good health, and every dream going your way.',
      'And through all of it — stay close, keep smiling, and stay each other’s person, always.',
    ],
    signoff: '— Peter 🕷️',
  },
};

// A placeholder data-URI shown when a photo file is missing.
const PLACEHOLDER = (label = 'photo') =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='800'>
      <defs><radialGradient id='g' cx='50%' cy='40%' r='70%'>
        <stop offset='0%' stop-color='#5aa8ff'/><stop offset='60%' stop-color='#a07bff'/>
        <stop offset='100%' stop-color='#05060f'/></radialGradient></defs>
      <rect width='800' height='800' fill='url(#g)'/>
      <text x='50%' y='52%' text-anchor='middle' font-family='Syne,sans-serif'
        font-size='46' font-weight='800' fill='#eaf3ff'>${label}</text>
      <text x='50%' y='60%' text-anchor='middle' font-family='Inter,sans-serif'
        font-size='22' fill='#eaf3ff' opacity='0.65'>add photo in /assets</text>
    </svg>`
  );

/* ---------------------------------------------------------------------
   Small helpers
   --------------------------------------------------------------------- */
const $ = (sel) => document.querySelector(sel);
const buzz = (ms) => { try { navigator.vibrate?.(ms); } catch {} };

let toastTimer = null;
function showToast(msg, dur = 2400) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), dur);
}

/* ---------------------------------------------------------------------
   AUDIO — a single looping background track for the whole site.

   No mobile browser allows real autoplay-with-sound before any user
   interaction — Chrome/Safari on Android + iOS both hard-block it, and
   there is no JS workaround. The earliest legal moment to start audio
   is the very first user gesture on the page. To make that as close to
   "instant" as possible and to survive every mobile quirk, we:
     1. Create + preload the <audio> element immediately on script load
        (not inside the gesture), so it is instantly ready to play.
     2. Attach a *global* one-time unlock listener to multiple gesture
        types (touchend, pointerdown, click, keydown) at the document
        level, in the CAPTURE phase, so it fires before any other
        handler and works no matter what the user taps first.
   --------------------------------------------------------------------- */
const Audio2 = {
  bgm: null,
  started: false,
  unlockBound: false,

  init() {
    this._prepBgm();
    this._bindUnlock();
  },

  _prepBgm() {
    if (this.bgm) return;
    try {
      const a = new Audio(MEDIA.music);
      a.loop = true; // native looping
      a.preload = 'auto';
      a.volume = 0;
      a.playsInline = true; // iOS: play inline, not fullscreen
      a.setAttribute('playsinline', ''); // iOS Safari attribute form
      a.setAttribute('webkit-playsinline', ''); // older iOS Safari
      a.addEventListener('error', () => {
        console.error('[audio] failed to load', MEDIA.music, a.error);
        showToast('Music file failed to load ⚠️', 3000);
        this.bgm = null;
      });
      // Kick off loading immediately so play() resolves fast on first gesture.
      a.load();
      this.bgm = a;
    } catch (e) {
      console.error('[audio] could not create <audio>', e);
      this.bgm = null;
    }
  },

  // Bind the widest possible net of "first user gesture" events. Runs in
  // the capture phase so it fires before scene-specific tap handlers.
  _bindUnlock() {
    if (this.unlockBound) return;
    this.unlockBound = true;
    const events = ['touchend', 'pointerdown', 'mousedown', 'click', 'keydown'];
    const onFirstGesture = () => {
      this.startBgm(0.55, 2.5);
      if (this.started) events.forEach((ev) => document.removeEventListener(ev, onFirstGesture, true));
    };
    events.forEach((ev) => document.addEventListener(ev, onFirstGesture, { capture: true, passive: true }));
  },

  // Starts the loop once, fading in. Safe to call repeatedly; no-ops
  // once already started.
  startBgm(target = 0.55, dur = 2.5) {
    this._prepBgm();
    if (!this.bgm) { console.warn('[audio] no bgm element'); return; }
    if (this.started) return;
    const playPromise = this.bgm.play();
    if (playPromise?.then) {
      playPromise
        .then(() => {
          this.started = true;
          console.log('[audio] playing ✓');
          this._fade(target, dur);
        })
        .catch((err) => {
          // Rejected: browser still hasn't accepted this as a gesture.
          // Leave `started` false so the next gesture event retries.
          console.warn('[audio] play() rejected, will retry on next tap', err);
        });
    } else {
      // Older browsers: play() returns undefined, assume it worked.
      this.started = true;
      this._fade(target, dur);
    }
  },

  _fade(to, dur) {
    if (!this.bgm) return;
    const from = this.bgm.volume, start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / (dur * 1000));
      this.bgm.volume = from + (to - from) * t;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },
};

/* ---------------------------------------------------------------------
   Starfield / dust
   --------------------------------------------------------------------- */
(function starfield() {
  const canvas = $('#stars');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, stars = [], raf;

  const spawn = (any) => ({
    x: Math.random() * w,
    y: any ? Math.random() * h : -2,
    r: Math.random() * 1.3 + 0.3,
    base: Math.random() * 0.5 + 0.3,
    tw: Math.random() * Math.PI * 2,
    tws: Math.random() * 0.02 + 0.004,
    drift: (Math.random() * 0.22 + 0.04) * (reduce ? 0 : 1),
    hue: Math.random() > 0.85 ? 265 : 205,
  });

  const resize = () => {
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((w * h) / (w < 480 ? 9000 : 6500));
    stars = Array.from({ length: count }, () => spawn(true));
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.y += s.drift; s.tw += s.tws;
      if (s.y > h + 2) Object.assign(s, spawn(false));
      const a = Math.max(0, Math.min(1, s.base + Math.sin(s.tw) * 0.35));
      ctx.beginPath();
      ctx.fillStyle = `hsla(${s.hue},100%,${s.hue === 265 ? 78 : 88}%,${a})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };

  resize(); draw();
  window.addEventListener('resize', resize);
})();

/* ---------------------------------------------------------------------
   StrokeText — vanilla port of the React Bits component.
   Renders SVG stroke + fill text, draws the outline (dash offset),
   then wipes the fill in left-to-right. Returns a GSAP timeline.
   --------------------------------------------------------------------- */
function buildStrokeText(host, {
  text,
  strokeColor = '#7fd0ff',
  fillColor = '#eaf3ff',
  strokeWidth = 1.6,
  drawDuration = 1.5,
  fillDelay = 0.2,
  stagger = 0.06,
  ease = 'power2.out',
  fontSize = 120,
  fontWeight = 800,
  letterSpacing = -2,
  lineHeight = 1.05,
} = {}) {
  // Support multi-line text via "\n". Each line becomes a <tspan> row.
  const lines = String(text ?? '').split('\n');
  const wipeId = 'stroke-wipe-' + Math.random().toString(36).slice(2);

  // Build one <tspan> per character, grouped into lines. Each line after
  // the first gets x=0 + dy to drop to the next row (centered via text-anchor).
  const rows = (attr) =>
    lines
      .map((line, li) => {
        const dy = li === 0 ? '0' : `${lineHeight}em`;
        const chars = Array.from(line);
        const inner = chars
          .map((c, ci) => `<tspan data-${attr}="${li}-${ci}">${c === ' ' ? '&#160;' : escapeHtml(c)}</tspan>`)
          .join('');
        return `<tspan x="0" dy="${dy}">${inner}</tspan>`;
      })
      .join('');

  host.innerHTML = `
    <svg preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <clipPath id="${wipeId}" clipPathUnits="userSpaceOnUse">
          <rect data-wipe x="0" y="0" width="0" height="0"></rect>
        </clipPath>
      </defs>
      <text data-stroke x="0" y="0" text-anchor="middle" fill="none" stroke="${strokeColor}"
            stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round"
            style="font-size:${fontSize}px;font-weight:${fontWeight};letter-spacing:${letterSpacing}px">${rows('stroke-char')}</text>
      <text data-fill x="0" y="0" text-anchor="middle" fill="${fillColor}" stroke="none"
            clip-path="url(#${wipeId})"
            style="font-size:${fontSize}px;font-weight:${fontWeight};letter-spacing:${letterSpacing}px">${rows('fill-char')}</text>
    </svg>`;

  const svg = host.querySelector('svg');
  const strokeTextEl = host.querySelector('[data-stroke]');
  const wipe = host.querySelector('[data-wipe]');
  const strokes = gsap.utils.toArray(host.querySelectorAll('[data-stroke-char]'));

  // Measure the wordmark, set the viewBox to it. Because the SVG is
  // width:100% with preserveAspectRatio="meet", it always fits the box.
  const measureAndBuild = () => {
    let bbox;
    try { bbox = strokeTextEl.getBBox(); } catch { return null; }
    if (!bbox || !bbox.width) return null;
    const pad = Math.max(strokeWidth, fontSize * 0.14);
    const box = { x: bbox.x - pad, y: bbox.y - pad, width: bbox.width + pad * 2, height: bbox.height + pad * 2 };
    svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.width} ${box.height}`);
    // Cap the rendered height so tall multi-line marks never dominate.
    svg.style.maxHeight = '42vh';
    wipe.setAttribute('x', box.x);
    wipe.setAttribute('y', box.y);
    wipe.setAttribute('height', box.height);

    const dash = Math.max(fontSize * 8, 200);
    gsap.set(strokes, { strokeDasharray: dash, strokeDashoffset: dash });
    gsap.set(wipe, { attr: { width: 0 } });

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      gsap.set(strokes, { strokeDashoffset: 0 });
      gsap.set(wipe, { attr: { width: box.width } });
      return gsap.timeline();
    }

    const tl = gsap.timeline();
    tl.to(strokes, { strokeDashoffset: 0, duration: drawDuration, ease, stagger }, 0);
    tl.to(wipe, { attr: { width: box.width }, duration: Math.max(0.5, drawDuration * 0.55), ease: 'power2.inOut' },
      drawDuration + fillDelay);
    return tl;
  };

  // Reset the viewBox to the measured box only (no animation) — used for
  // resize and post-font remeasures so the mark always fits and centers.
  const remeasureViewBox = () => {
    try {
      const bbox = strokeTextEl.getBBox();
      if (bbox && bbox.width) {
        const pad = Math.max(strokeWidth, fontSize * 0.14);
        svg.setAttribute('viewBox', `${bbox.x - pad} ${bbox.y - pad} ${bbox.width + pad * 2} ${bbox.height + pad * 2}`);
        wipe.setAttribute('x', bbox.x - pad);
        wipe.setAttribute('y', bbox.y - pad);
        wipe.setAttribute('height', bbox.height + pad * 2);
      }
    } catch {}
  };

  const finish = (tl) => {
    // Remeasure after the browser has painted with the real font, then
    // again on the next frame — this kills the first-load overflow bug.
    requestAnimationFrame(() => {
      remeasureViewBox();
      requestAnimationFrame(remeasureViewBox);
    });
    window.addEventListener('resize', remeasureViewBox);
    return tl;
  };

  // CRITICAL FIX: wait for the actual display font (Syne) to load before
  // measuring, otherwise getBBox() reports the fallback-font width on the
  // very first load and the wordmark overflows. On reload the font is
  // cached so it looked fine — that was the bug in the screenshot.
  const fontSpec = `${fontWeight} ${fontSize}px "Syne"`;
  const waitForFont = () => {
    if (!document.fonts) return Promise.resolve();
    const p = [];
    try { p.push(document.fonts.load(fontSpec)); } catch {}
    p.push(document.fonts.ready);
    return Promise.all(p).catch(() => {});
  };

  return waitForFont().then(() => finish(measureAndBuild() || gsap.timeline()));
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ---------------------------------------------------------------------
   ScrollReveal (vanilla) — split a line into word spans and reveal them
   with opacity + blur + a slight rotate straighten. Driven on a timeline
   (not scroll) since the landing does not scroll.
   --------------------------------------------------------------------- */
function splitWords(el) {
  const words = el.textContent.split(/(\s+)/);
  el.textContent = '';
  words.forEach((w) => {
    if (/^\s+$/.test(w)) { el.appendChild(document.createTextNode(w)); return; }
    const span = document.createElement('span');
    span.className = 'word';
    span.textContent = w;
    el.appendChild(span);
  });
  return gsap.utils.toArray(el.querySelectorAll('.word'));
}

function revealLine(container, { baseRotation = 5, blurStrength = 10, baseOpacity = 0, duration = 1.1, stagger = 0.06, delay = 0 } = {}) {
  const paras = gsap.utils.toArray(container.querySelectorAll('.reveal__p'));
  const allWords = [];
  paras.forEach((p) => allWords.push(...splitWords(p)));

  gsap.set(container, { rotate: baseRotation, transformOrigin: '50% 50%' });
  gsap.set(allWords, { opacity: baseOpacity, filter: `blur(${blurStrength}px)` });

  const tl = gsap.timeline({ delay });
  tl.to(container, { rotate: 0, duration: duration + 0.4, ease: 'power2.out' }, 0);
  tl.to(allWords, { opacity: 1, filter: 'blur(0px)', duration, ease: 'power2.out', stagger }, 0);
  return tl;
}

/* ---------------------------------------------------------------------
   Sparkle burst — confetti stars + floating CSS sparkles around a target.
   Used on the "Today, it's your turn" emotional beat.
   --------------------------------------------------------------------- */
function sparkleBurst(target) {
  buzz(20);

  // Confetti stars from center, themed blue/cyan/violet/white.
  if (window.confetti) {
    const colors = ['#7fd0ff', '#5aa8ff', '#a07bff', '#ffffff'];
    const shoot = (opts) =>
      window.confetti({
        disableForReducedMotion: true,
        colors,
        shapes: ['star'],
        zIndex: 30,
        ...opts,
      });
    shoot({ particleCount: 40, spread: 360, startVelocity: 22, scalar: 1.1, origin: { x: 0.5, y: 0.45 }, ticks: 200 });
    setTimeout(() => shoot({ particleCount: 24, spread: 90, angle: 60, startVelocity: 30, origin: { x: 0.1, y: 0.6 } }), 120);
    setTimeout(() => shoot({ particleCount: 24, spread: 90, angle: 120, startVelocity: 30, origin: { x: 0.9, y: 0.6 } }), 120);
  }

  // Floating sparkles that live around the text and twinkle.
  const host = target?.parentElement || document.body;
  let layer = host.querySelector('.sparkles');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'sparkles';
    layer.setAttribute('aria-hidden', 'true');
    host.appendChild(layer);
  }
  const N = 14;
  for (let i = 0; i < N; i++) {
    const s = document.createElement('span');
    s.className = 'sparkle';
    s.style.left = 10 + Math.random() * 80 + '%';
    s.style.top = 12 + Math.random() * 76 + '%';
    s.style.setProperty('--d', (0.9 + Math.random() * 1.6).toFixed(2) + 's');
    s.style.setProperty('--delay', (Math.random() * 1.2).toFixed(2) + 's');
    s.style.setProperty('--sz', (5 + Math.random() * 9).toFixed(1) + 'px');
    layer.appendChild(s);
  }
}

/* ---------------------------------------------------------------------
   SCENE 0 — landing state machine
   state 0: StrokeText hook shown, waiting for DOUBLE tap
   state 1: role-flip line revealing
   state 2: ready, waiting for a tap -> enter Chapter 1
   --------------------------------------------------------------------- */
const Scene0 = {
  state: 0,

  init() {
    $('#s0').addEventListener('pointerdown', () => this.onTap());
    $('#tapPrompt').textContent = TEXT.s0.hookPrompt;
    $('#enterPrompt').textContent = TEXT.s0.enter;

    // Show the hook and draw the StrokeText on.
    $('#landHook').classList.add('is-on');
    buildStrokeText($('#strokeWrap'), {
      text: TEXT.s0.hook,
      strokeColor: '#7fd0ff',
      fillColor: '#eaf3ff',
      strokeWidth: 1.6,
      drawDuration: 1.6,
      fillDelay: 0.15,
      stagger: 0.05,
      fontSize: 110,
      fontWeight: 800,
      letterSpacing: -2,
      lineHeight: 1.08,
    });
  },

  onTap() {
    // Retry starting the music on ANY tap until it actually succeeds
    // (covers the case where the first play() attempt was rejected).
    if (!Audio2.started) Audio2.startBgm(0.55, 2.5);

    if (this.state === 0) this.explore();
    else if (this.state === 2) this.enter();
  },

  explore() {
    this.state = 1;
    Audio2.startBgm(0.55, 2.5);
    buzz(30);

    // Transition hook -> reveal line.
    gsap.to('#landHook', {
      opacity: 0,
      scale: 1.12,
      filter: 'blur(6px)',
      duration: 0.7,
      ease: 'power2.in',
      onComplete: () => {
        $('#landHook').classList.remove('is-on');
        $('#landReveal').classList.add('is-on');
        revealLine($('#revealText'), { baseRotation: 5, blurStrength: 10, delay: 0.15 })
          .add(() => {
            // Sparkle burst on the emotional beat.
            sparkleBurst($('#revealText'));
            this.state = 2;
            gsap.to('#enterPrompt', { opacity: 1, duration: 0.6 });
          }, '+=0.2');
      },
    });
  },

  enter() {
    this.state = 3;
    buzz([30, 20, 40]);
    gsap.to('#enterPrompt', { opacity: 0, duration: 0.3 });

    const tl = gsap.timeline();
    tl.to('#landReveal', { scale: 4, opacity: 0, filter: 'blur(10px)', duration: 0.8, ease: 'power3.in' })
      .add(() => {
        $('#s0').classList.remove('is-active');
        // Enable site-wide Next/Back navigation. The landing is scene
        // index 0, so we mark it as "left" then open the video (index 1).
        Nav.enable();
        Nav.index = 0;
        Nav.goTo(2, 1); // sceneNum 2 = index 1 = the video
      });
  },

  // Called when the user navigates BACK to the landing. Show it in its
  // "ready" state (the reveal line + enter prompt), not the whole intro.
  reenter() {
    this.state = 2;
    $('#landHook').classList.remove('is-on');
    gsap.set('#landHook', { opacity: 1, scale: 1, filter: 'blur(0px)' });
    $('#landReveal').classList.add('is-on');
    gsap.set('#landReveal', { opacity: 1, scale: 1, filter: 'blur(0px)' });
    gsap.set('#revealText .word', { opacity: 1, filter: 'blur(0px)' });
    gsap.set('#revealText', { rotate: 0 });
    gsap.set('#enterPrompt', { opacity: 1 });
    $('#enterPrompt').textContent = TEXT.s0.enter;
  },
};

/* =====================================================================
   SCENE NAVIGATION — a shared controller for moving between chapters
   with arrows, swipe, and keyboard. Scene 0 (landing) is excluded from
   navigation; chapters 1..N are the navigable set.
   ===================================================================== */
const Nav = {
  // Ordered list of navigable scenes. Each has an id and optional
  // onEnter/onLeave hooks so a scene can start/stop its own animation.
  scenes: [
    { id: 's0', onEnter: () => Scene0.reenter() },
    { id: 's1', onEnter: () => Scene1.enter(), onLeave: () => Scene1.leave() },
    { id: 's2', onEnter: () => Scene2.enter(), onLeave: () => Scene2.leave(), onNext: () => Scene2.tryNext(), onPrev: () => Scene2.tryPrev() },
    { id: 's3', onEnter: () => Scene3.enter(), onLeave: () => Scene3.leave(), onNext: () => Scene3.tryNext(), onPrev: () => Scene3.tryPrev() },
    { id: 's4', onEnter: () => Scene4.enter() },
  ],
  index: -1,
  animating: false,
  enabled: false,

  enable() {
    if (this.enabled) return;
    this.enabled = true;
    $('#progress').classList.add('is-on');
    $('#navPrev').classList.add('is-on');
    $('#navNext').classList.add('is-on');
    $('#navDots').classList.add('is-on');
    this._buildDots();

    $('#navPrev').addEventListener('click', () => this.prev());
    $('#navNext').addEventListener('click', () => this.next());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') this.prev();
      else if (e.key === 'ArrowRight') this.next();
    });
    this._bindSwipe();
  },

  _buildDots() {
    const host = $('#navDots');
    host.innerHTML = '';
    this.scenes.forEach((_, i) => {
      const d = document.createElement('span');
      d.className = 'nav-dots__dot';
      d.addEventListener('click', () => this.goTo(i + 1));
      host.appendChild(d);
    });
  },

  _updateChrome() {
    const i = this.index; // 0-based array index of the active scene
    $('#navPrev').disabled = i <= 0;
    $('#navNext').disabled = i >= this.scenes.length - 1;
    const pct = this.scenes.length > 1 ? (i / (this.scenes.length - 1)) * 100 : 100;
    $('#progressFill').style.width = pct + '%';
    gsap.utils.toArray('#navDots .nav-dots__dot').forEach((d, di) =>
      d.classList.toggle('is-active', di === i)
    );
  },

  // sceneNum is 1-based (matches #s1, #s2 ...). dir: 1 fwd, -1 back.
  goTo(sceneNum, dir = 1) {
    const targetIdx = sceneNum - 1;
    if (this.animating) return;
    if (targetIdx < 0 || targetIdx >= this.scenes.length) return;
    if (targetIdx === this.index) return;

    const prev = this.scenes[this.index];
    const target = this.scenes[targetIdx];
    const prevEl = prev ? $('#' + prev.id) : null;
    const targetEl = $('#' + target.id);

    this.animating = true;
    prev?.onLeave?.();

    const tl = gsap.timeline({
      onComplete: () => {
        this.animating = false;
      },
    });

    if (prevEl) {
      tl.to(prevEl, {
        opacity: 0,
        x: -40 * dir,
        duration: 0.35,
        ease: 'power2.in',
        onComplete: () => prevEl.classList.remove('is-active'),
      });
    }

    tl.add(() => {
      targetEl.classList.add('is-active');
      this.index = targetIdx;
      this._updateChrome();
      target.onEnter?.();
    });

    tl.fromTo(
      targetEl,
      { opacity: 0, x: 40 * dir },
      { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out' }
    );
  },

  // Next/Prev first give the active scene a chance to handle it (e.g. a
  // carousel advancing its own cards). If the scene returns true, it
  // consumed the input and we don't change scenes.
  next() {
    const s = this.scenes[this.index];
    if (s?.onNext && s.onNext() === true) return;
    this.goTo(this.index + 2, 1);
  },
  prev() {
    const s = this.scenes[this.index];
    if (s?.onPrev && s.onPrev() === true) return;
    this.goTo(this.index, -1);
  },

  _bindSwipe() {
    let x0 = null, y0 = null;
    const start = (e) => {
      const t = e.touches ? e.touches[0] : e;
      x0 = t.clientX; y0 = t.clientY;
    };
    const end = (e) => {
      if (x0 == null) return;
      const t = e.changedTouches ? e.changedTouches[0] : e;
      const dx = t.clientX - x0, dy = t.clientY - y0;
      x0 = y0 = null;
      // Horizontal swipe, ignore mostly-vertical drags.
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx < 0) this.next();
        else this.prev();
      }
    };
    document.addEventListener('touchstart', start, { passive: true });
    document.addEventListener('touchend', end, { passive: true });
  },
};

/* =====================================================================
   SCENE 1 — "someone you may know" intro line, then the Krishna video.
   The intro reveals word-by-word, then the video fades in and autoplays
   (muted, to satisfy autoplay policy). A tap unmutes it.
   ===================================================================== */
const Scene1 = {
  built: false,
  video: null,

  enter() {
    this.video = $('#s1Video');

    if (!this.built) {
      this.built = true;

      // Reveal the intro line word-by-word (reuse the landing effect).
      revealLine($('#s1Intro'), { baseRotation: 0, blurStrength: 8, duration: 0.9, stagger: 0.08, delay: 0.2 });

      // Fade the video card in after the line lands, then autoplay muted.
      gsap.fromTo(
        '#s1VideoCard',
        { opacity: 0, y: 20, scale: 0.96 },
        {
          opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out', delay: 1.4,
          onStart: () => this._playMuted(),
        }
      );

      // Speaker button toggles the video's sound both ways.
      $('#s1Sound').addEventListener('click', (e) => {
        e.stopPropagation();
        this._toggleSound();
      });

      // Reveal the "continue" button, then advance to Maki's scene.
      gsap.to('#s1Continue', { opacity: 1, duration: 0.6, delay: 3,
        onStart: () => $('#s1Continue').classList.add('is-on') });
      $('#s1Continue').addEventListener('click', () => Nav.next());
    } else {
      // Returning to the scene: just resume playback.
      this._playMuted();
    }
  },

  _playMuted() {
    const v = this.video;
    if (!v) return;
    v.muted = true;
    const p = v.play();
    if (p?.catch) p.catch((err) => console.warn('[s1] video play blocked', err));
  },

  _toggleSound() {
    const v = this.video;
    if (!v) return;
    const btn = $('#s1Sound');
    if (v.muted) {
      // Unmute video, duck the background music.
      v.muted = false;
      v.volume = 1;
      const p = v.play();
      if (p?.catch) p.catch(() => {});
      if (Audio2.bgm && Audio2.started) Audio2._fade(0.12, 0.5);
      btn.classList.add('is-on');
      btn.setAttribute('aria-label', 'Mute video');
      btn.setAttribute('title', 'Mute');
    } else {
      // Mute video, restore the background music.
      v.muted = true;
      if (Audio2.bgm && Audio2.started) Audio2._fade(0.55, 0.5);
      btn.classList.remove('is-on');
      btn.setAttribute('aria-label', 'Unmute video');
      btn.setAttribute('title', 'Unmute');
    }
  },

  leave() {
    // Pause the video and restore the music volume when leaving.
    if (this.video) this.video.pause();
    if (Audio2.bgm && Audio2.started) Audio2._fade(0.55, 0.6);
  },
};

/* ---------------------------------------------------------------------
   Shared: an <img> that falls back to a labelled placeholder on error.
   --------------------------------------------------------------------- */
function makeImg(item, label) {
  // item may be a string src or { src, pos }.
  const src = typeof item === 'string' ? item : item.src;
  const pos = typeof item === 'object' && item.pos ? item.pos : null;
  const img = document.createElement('img');
  img.src = src;
  img.alt = label;
  img.loading = 'lazy';
  img.decoding = 'async';
  if (pos) img.style.objectPosition = pos;
  img.addEventListener('error', () => { img.src = PLACEHOLDER(label); }, { once: true });
  return img;
}

/* =====================================================================
   Photo gallery — clean "film print" frames that rise up from the
   bottom one after another. GPU-friendly (transform/opacity). A single
   caption/wish fades in after the set lands.
   ===================================================================== */
function makeFrame(src, label, rot) {
  const fig = document.createElement('figure');
  fig.className = 'print';
  fig.style.setProperty('--rot', (rot || 0) + 'deg');
  const inner = document.createElement('div');
  inner.className = 'print__img';
  inner.appendChild(makeImg(src, label));
  fig.appendChild(inner);
  return fig;
}

// Reveal a set of frames, staggered rising from below. Returns a timeline.
function riseFrames(frames, { stagger = 0.16, delay = 0 } = {}) {
  gsap.set(frames, { opacity: 0, y: 70, rotate: (i, t) => (parseFloat(t.style.getPropertyValue('--rot')) || 0) + 6 });
  return gsap.to(frames, {
    opacity: 1,
    y: 0,
    rotate: (i, t) => parseFloat(t.style.getPropertyValue('--rot')) || 0,
    duration: 0.8,
    ease: 'power3.out',
    stagger,
    delay,
  });
}

/* =====================================================================
   SCENE 2 — Maki: solo photos rise one by one, then together photos.
   Advancing (Next) steps through: solo set -> together set -> next scene.
   ===================================================================== */
const Scene2 = {
  built: false,
  step: 0, // 0 = solo shown, 1 = together shown
  enter() {
    const g = STORY.maki;
    if (!this.built) {
      this.built = true;
      $('#s2Kicker').textContent = g.kicker;
      $('#s2Title').textContent = g.title;
    }
    this.step = 0;
    this._showSolo();
    gsap.fromTo('#s2 .gallery__head', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' });
  },

  _showSolo() {
    const stage = $('#s2Stage');
    stage.innerHTML = '';
    stage.className = 'gallery__stage gallery__stage--row';
    const rots = [-5, 0, 5];
    const frames = STORY.maki.solo.map((src, i) => {
      const f = makeFrame(src, `Maki ${i + 1}`, rots[i % rots.length]);
      stage.appendChild(f);
      return f;
    });
    $('#s2Wish').textContent = '';
    riseFrames(frames, { stagger: 0.18 }).then?.(() => {});
    gsap.delayedCall(0.2 + frames.length * 0.18 + 0.4, () => this._wish(STORY.maki.wishSolo));
  },

  _showTogether() {
    const stage = $('#s2Stage');
    stage.innerHTML = '';
    stage.className = 'gallery__stage gallery__stage--grid';
    const rots = [-6, 4, -3, 6, -4];
    const frames = STORY.maki.together.map((src, i) => {
      const f = makeFrame(src, `Us ${i + 1}`, rots[i % rots.length]);
      stage.appendChild(f);
      return f;
    });
    $('#s2Wish').textContent = '';
    riseFrames(frames, { stagger: 0.13 });
    gsap.delayedCall(0.2 + frames.length * 0.13 + 0.4, () => this._wish(STORY.maki.wishTogether));
  },

  _wish(text) {
    const el = $('#s2Wish');
    el.textContent = text;
    gsap.fromTo(el, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' });
  },

  // Next: solo -> together -> hand off to Nav. Return true to consume.
  tryNext() {
    if (this.step === 0) { this.step = 1; this._showTogether(); return true; }
    return false;
  },
  tryPrev() {
    if (this.step === 1) { this.step = 0; this._showSolo(); return true; }
    return false;
  },
  leave() {},
};

/* =====================================================================
   SCENE 3 — Mai: two photos rise up, VK's wish (on his behalf).
   ===================================================================== */
const Scene3 = {
  built: false,
  enter() {
    const g = STORY.mai;
    if (!this.built) {
      this.built = true;
      $('#s3Kicker').textContent = g.kicker;
      $('#s3Title').textContent = g.title;
    }
    const stage = $('#s3Stage');
    stage.innerHTML = '';
    stage.className = 'gallery__stage gallery__stage--row';
    const rots = [-4, 4];
    const frames = g.photos.map((src, i) => {
      const f = makeFrame(src, `Mai ${i + 1}`, rots[i % rots.length]);
      stage.appendChild(f);
      return f;
    });
    $('#s3Wish').textContent = '';
    gsap.fromTo('#s3 .gallery__head', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' });
    riseFrames(frames, { stagger: 0.18, delay: 0.2 });
    gsap.delayedCall(0.4 + frames.length * 0.18 + 0.4, () => {
      const el = $('#s3Wish');
      el.textContent = g.wish;
      gsap.fromTo(el, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' });
    });
  },
  tryNext() { return false; },
  tryPrev() { return false; },
  leave() {},
};

/* =====================================================================
   SCENE 4 — finale: both sisters side by side (big, clean framed
   photos), one shared wish revealed line by line, soft confetti.
   ===================================================================== */
const Scene4 = {
  built: false,
  played: false,
  enter() {
    const f = STORY.finale;
    if (!this.built) {
      this.built = true;
      $('#s4FrameA .frame__img').appendChild(makeImg(f.left, 'Maki'));
      $('#s4FrameB .frame__img').appendChild(makeImg(f.right, 'Mai'));
      f.lines.forEach((line) => {
        const p = document.createElement('p');
        p.className = 'finale__line';
        p.textContent = line;
        $('#s4Words').appendChild(p);
      });
      const sign = document.createElement('p');
      sign.className = 'finale__signoff';
      sign.textContent = f.signoff;
      $('#s4Words').appendChild(sign);
      $('#s4Replay').addEventListener('click', () => location.reload());
    }
    this.play();
  },

  play() {
    if (this.played) return;
    this.played = true;

    const tl = gsap.timeline();
    // Two frames slide in from their sides and settle upright + aligned.
    tl.fromTo('#s4FrameA', { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out' });
    tl.fromTo('#s4FrameB', { opacity: 0, x: 50 }, { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out' }, '-=0.7');
    // Wish lines rise one by one.
    tl.fromTo('#s4Words .finale__line',
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.55 }, '-=0.2');
    tl.fromTo('#s4Words .finale__signoff', { opacity: 0 }, { opacity: 1, duration: 0.8 });
    tl.fromTo('#s4Replay', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5,
      onStart: () => $('#s4Replay').classList.add('is-on'),
      onComplete: () => gsap.set('#s4Replay', { clearProps: 'transform' }) }, '-=0.1');
    tl.add(() => this._confetti());
  },

  _confetti() {
    buzz([30, 20, 50]);
    if (!window.confetti) return;
    const colors = ['#5aa8ff', '#7fd0ff', '#ff4d6d', '#ffffff'];
    confetti({ colors, particleCount: 90, spread: 90, startVelocity: 34, origin: { x: 0.5, y: 0.55 }, ticks: 210, zIndex: 60 });
    setTimeout(() => confetti({ colors, particleCount: 45, angle: 60, origin: { x: 0, y: 0.7 }, zIndex: 60 }), 180);
    setTimeout(() => confetti({ colors, particleCount: 45, angle: 120, origin: { x: 1, y: 0.7 }, zIndex: 60 }), 180);
  },
};

/* ---------------------------------------------------------------------
   Boot
   --------------------------------------------------------------------- */
window.addEventListener('DOMContentLoaded', () => {
  Audio2.init();
  Scene0.init();
});
