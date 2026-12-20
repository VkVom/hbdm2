// =====================================================================
//  CONFIG — customize everything here.
//  Names, photos, wishes, letter text, colors, and audio all live here.
// =====================================================================

// ---------------------------------------------------------------------
// Names — swap these for your own birthday person + companion.
// ---------------------------------------------------------------------
export const NAMES = {
  hero: 'Maki',
  heroShort: 'Maki',
  second: 'Mai',
};

// ---------------------------------------------------------------------
// Fallback SVG placeholders (data URIs) — used for all image slots.
// Each is a self-contained cosmic gradient card with a label.
// ---------------------------------------------------------------------
const svgPlaceholder = (label, c1 = '#5aa8ff', c2 = '#a07bff') => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='800' viewBox='0 0 800 800'>
    <defs>
      <radialGradient id='g' cx='50%' cy='38%' r='75%'>
        <stop offset='0%' stop-color='${c1}'/>
        <stop offset='55%' stop-color='${c2}'/>
        <stop offset='100%' stop-color='#05060f'/>
      </radialGradient>
      <filter id='b'><feGaussianBlur stdDeviation='6'/></filter>
    </defs>
    <rect width='800' height='800' fill='#05060f'/>
    <rect width='800' height='800' fill='url(#g)' opacity='0.85'/>
    <g fill='#ffffff' opacity='0.55'>
      <circle cx='150' cy='170' r='2.5'/><circle cx='620' cy='120' r='2'/>
      <circle cx='700' cy='420' r='2.5'/><circle cx='90' cy='520' r='2'/>
      <circle cx='430' cy='90' r='1.8'/><circle cx='330' cy='640' r='2.2'/>
      <circle cx='560' cy='700' r='1.8'/><circle cx='250' cy='300' r='1.6'/>
    </g>
    <circle cx='400' cy='330' r='120' fill='none' stroke='#ffffff' stroke-opacity='0.35' stroke-width='2' filter='url(#b)'/>
    <text x='50%' y='600' text-anchor='middle' font-family='Syne, sans-serif' font-size='58' font-weight='800' fill='#ffffff' opacity='0.92'>${label}</text>
    <text x='50%' y='660' text-anchor='middle' font-family='Inter, sans-serif' font-size='24' fill='#ffffff' opacity='0.6'>placeholder image</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const FALLBACKS = {
  maki1: svgPlaceholder('Maki', '#7fd0ff', '#5aa8ff'),
  maki2: svgPlaceholder('Make a wish', '#5aa8ff', '#2a4d8f'),
  maki3: svgPlaceholder('Dear you', '#a07bff', '#5aa8ff'),
  together1: svgPlaceholder('Us #1', '#ff9bb0', '#ff4d6d'),
  together2: svgPlaceholder('Us #2', '#7fd0ff', '#a07bff'),
  together3: svgPlaceholder('Us #3', '#ffd27f', '#ff4d6d'),
  together4: svgPlaceholder('Us #4', '#9bffcf', '#5aa8ff'),
  together5: svgPlaceholder('Us #5', '#c79bff', '#a07bff'),
  mai1: svgPlaceholder('Mai', '#ff4d6d', '#a07bff'),
  mai2: svgPlaceholder('Mai', '#ff9bb0', '#5aa8ff'),
};

// ---------------------------------------------------------------------
// Asset paths (images use SVG placeholders; audio stays at /public/assets).
// ---------------------------------------------------------------------
const A = './assets/';
export const ASSETS = {
  maki1: FALLBACKS.maki1,
  maki2: FALLBACKS.maki2,
  maki3: FALLBACKS.maki3,
  together1: FALLBACKS.together1,
  together2: FALLBACKS.together2,
  together3: FALLBACKS.together3,
  together4: FALLBACKS.together4,
  together5: FALLBACKS.together5,
  mai1: FALLBACKS.mai1,
  mai2: FALLBACKS.mai2,
  music: `${A}music.mp3`,
};

// Map an asset key -> its fallback, used by the smart <SmartImage>.
export const fallbackFor = (key) => FALLBACKS[key] || svgPlaceholder('✦');

// ---------------------------------------------------------------------
// THEME colors (also mirrored in CSS variables).
// ---------------------------------------------------------------------
export const THEME = {
  bg: '#03040c',
  cyan: '#7fd0ff',
  blue: '#5aa8ff',
  violet: '#a07bff',
  pink: '#ff4d6d',
  red: '#ff3355',
};

// ---------------------------------------------------------------------
// TEXT content for all 8 scenes.
// ---------------------------------------------------------------------
export const TEXT = {
  // Scene 0 — The Seal
  seal: {
    title: 'Domain Expansion',
    subtitle: 'Press and hold the seal to break it open',
    hint: 'hold…',
    releaseHint: 'Seal broken. Welcome inside.',
  },

  // Scene 1 — Awakening
  awakening: {
    kicker: 'A new arc begins',
    title: 'Awakening',
    shatterHint: 'Tap the glass three times',
    badge: 'LEVEL 21 UNLOCKED',
    name: NAMES.hero,
    greeting: `Happy 21st, ${NAMES.hero}. Your stats are frankly unfair.`,
    stats: [
      { label: 'Kindness', value: '∞', pct: 100, color: '#7fd0ff' },
      { label: 'Chill', value: '100', pct: 100, color: '#5aa8ff' },
      { label: 'Dance', value: '100', pct: 100, color: '#a07bff' },
      { label: 'Cat love', value: 'MAX', pct: 100, color: '#ff4d6d' },
    ],
    next: 'Enter the arc',
  },

  // Scene 2 — Blue Flames
  flames: {
    kicker: 'Light the years',
    title: 'Blue Flames',
    traceHint: 'Trace around the ring to light all 21 flames',
    litHint: 'All 21 lit. Now make a wish…',
    blowBtn: 'Hold to blow them out',
    wish: 'Twenty-one flames for twenty-one years of being wonderful.',
    done: 'Wish made ✦',
    next: 'Continue',
  },

  // Scene 3 — Cursed Cats
  cats: {
    kicker: 'Catch the cursed cats',
    title: 'Cursed Cats',
    hint: 'Tap each cat to collect a memory',
    emptyToast: "We don't say that word here 😼",
    doneHint: 'All cats caught. The stack is complete.',
    next: 'Continue',
    wishes: [
      'May your coffee always be warm and your cats always be weird.',
      'Wishing you a year of naps, snacks, and zero bad days.',
      'You make ordinary days feel like a festival.',
      'Here is to more inside jokes only we understand.',
      'Stay exactly as chaotic and kind as you are.',
    ],
  },

  // Scene 4 — The Flute
  flute: {
    kicker: 'Play the melody',
    title: 'The Flute',
    hint: 'Tap the notes in order: Sa · Re · Ga · Ma · Pa',
    success: 'Perfect. The melody opens the way.',
    retry: 'Almost — start again from Sa.',
    next: 'Continue',
  },

  // Scene 5 — Flashlight Letter
  letter: {
    kicker: 'A letter in the dark',
    title: 'For You',
    hint: 'Drag your light across the page to read',
    body: `Dear ${NAMES.hero},

Twenty-one years ago the universe rolled the dice and, honestly, it never rolled better.

Thank you for the laughter that fixes bad days, for the patience you hand out like it costs nothing, and for loving every stray cat like it's royalty.

This year, take up more space. Ask for more. You deserve the good stuff, and then some.

Happy birthday. Always in your corner,
— your people`,
    next: 'There is one more door',
  },

  // Scene 6 — The Second Door
  door: {
    kicker: `${NAMES.second}'s chapter`,
    title: 'The Second Door',
    hint: 'Push the doors open',
    openBtn: 'Open the doors',
    cards: [
      {
        name: NAMES.second,
        title: 'From the heart',
        text: `Happy birthday, ${NAMES.hero}. You are the calm in every storm and the plot twist in every good story.`,
        img: 'mai1',
      },
      {
        name: NAMES.second,
        title: 'One more thing',
        text: `Here is to another year of us being ridiculous together. I would not want anyone else on my team.`,
        img: 'mai2',
      },
    ],
    next: 'The final technique',
  },

  // Scene 7 — Hollow Purple Finale
  finale: {
    kicker: 'The final technique',
    title: 'Hollow Purple',
    hint: 'Drag the slider to merge Blue and Red',
    blueLabel: NAMES.hero,
    redLabel: NAMES.second,
    mergeLine: 'HOLLOW PURPLE',
    afterLine: `Happy 21st, ${NAMES.hero}. The story continues. ✦`,
    replay: 'Replay from the start',
  },
};

// ---------------------------------------------------------------------
// AUDIO — flute note frequency map (Hz) for Web Audio oscillators.
// Indian classical Sa Re Ga Ma Pa in a comfortable octave.
// ---------------------------------------------------------------------
export const FLUTE_NOTES = [
  { id: 'Sa', freq: 261.63, color: '#7fd0ff' }, // C4
  { id: 'Re', freq: 293.66, color: '#5aa8ff' }, // D4
  { id: 'Ga', freq: 329.63, color: '#a07bff' }, // E4
  { id: 'Ma', freq: 349.23, color: '#c79bff' }, // F4
  { id: 'Pa', freq: 392.0, color: '#ff4d6d' }, // G4
];

// The correct melody the player must reproduce (in order).
export const FLUTE_SEQUENCE = ['Sa', 'Re', 'Ga', 'Ma', 'Pa'];

// ---------------------------------------------------------------------
// SFX definitions for the retro Web Audio synth (see audio.js).
// ---------------------------------------------------------------------
export const SFX = {
  tap: { type: 'square', freq: 660, dur: 0.08, gain: 0.18 },
  shatter: { type: 'sawtooth', freq: 220, dur: 0.22, gain: 0.22, sweep: -160 },
  ignite: { type: 'triangle', freq: 520, dur: 0.12, gain: 0.16, sweep: 240 },
  whoosh: { type: 'sawtooth', freq: 180, dur: 0.5, gain: 0.2, sweep: -120 },
  meow: { type: 'sine', freq: 720, dur: 0.18, gain: 0.2, sweep: 180 },
  success: { type: 'triangle', freq: 523, dur: 0.3, gain: 0.2, sweep: 300 },
  error: { type: 'square', freq: 160, dur: 0.25, gain: 0.18, sweep: -40 },
  open: { type: 'triangle', freq: 300, dur: 0.4, gain: 0.18, sweep: 200 },
  boom: { type: 'sawtooth', freq: 90, dur: 0.7, gain: 0.28, sweep: -50 },
};

// ---------------------------------------------------------------------
// Total number of scenes (for progress bar math).
// ---------------------------------------------------------------------
export const TOTAL_SCENES = 8;
