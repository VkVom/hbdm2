import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import confetti from 'canvas-confetti';
import { TEXT, THEME } from '../config.js';
import { audio } from '../lib/audio.js';
import SmartImage from '../components/SmartImage.jsx';

// Scene 7 — Hollow Purple Finale.
// Drag the slider to converge the Blue and Red cards. At 100% they merge:
// screenshake, white flash, purple explosion, confetti burst.
export default function Scene7Finale({ onRestart }) {
  const [value, setValue] = useState(0); // 0..100 convergence
  const [merged, setMerged] = useState(false);
  const stageRef = useRef(null);
  const flashRef = useRef(null);
  const orbRef = useRef(null);
  const t = TEXT.finale;

  // Cards move toward center as value increases.
  const offset = (1 - value / 100) * 42; // percent apart
  const glow = value / 100;

  const fireConfetti = () => {
    const base = { spread: 90, startVelocity: 45, ticks: 220, zIndex: 60 };
    confetti({ ...base, particleCount: 120, origin: { x: 0.5, y: 0.55 }, colors: [THEME.blue, THEME.violet, THEME.pink, '#ffffff'] });
    setTimeout(() => confetti({ ...base, particleCount: 80, angle: 60, origin: { x: 0, y: 0.7 } }), 150);
    setTimeout(() => confetti({ ...base, particleCount: 80, angle: 120, origin: { x: 1, y: 0.7 } }), 150);
    setTimeout(() => confetti({ ...base, particleCount: 60, origin: { x: 0.5, y: 0.4 }, scalar: 1.3 }), 400);
  };

  const doMerge = () => {
    if (merged) return;
    setMerged(true);
    audio.play('boom');

    const tl = gsap.timeline();
    // Screenshake
    tl.to(stageRef.current, {
      duration: 0.5,
      ease: 'power2.out',
      keyframes: { x: [-14, 12, -10, 8, -5, 0], y: [8, -6, 5, -3, 0] },
    });
    // White flash
    tl.fromTo(
      flashRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.12, ease: 'power2.in' },
      0
    ).to(flashRef.current, { opacity: 0, duration: 0.6, ease: 'power2.out' }, 0.12);
    // Purple explosion orb
    tl.fromTo(
      orbRef.current,
      { scale: 0, opacity: 1 },
      { scale: 6, opacity: 0, duration: 0.9, ease: 'power3.out' },
      0.05
    );
    fireConfetti();
  };

  const onInput = (e) => {
    if (merged) return;
    const v = Number(e.target.value);
    setValue(v);
    if (v > 4 && v < 96 && v % 12 < 2) audio.play('tap');
    if (v >= 100) doMerge();
  };

  // Keep firing a little confetti trickle after merge for celebration.
  useEffect(() => {
    if (!merged) return;
    const id = setInterval(() => {
      confetti({
        particleCount: 14,
        spread: 70,
        origin: { x: Math.random(), y: -0.1 },
        colors: [THEME.blue, THEME.violet, THEME.pink, '#ffffff'],
        gravity: 0.9,
        ticks: 200,
        zIndex: 60,
      });
    }, 900);
    return () => clearInterval(id);
  }, [merged]);

  return (
    <div className="scene scene--finale" ref={stageRef}>
      <div className="scene__head">
        <p className="scene__kicker">{t.kicker}</p>
        <h1 className={`scene__title ${merged ? 'glow-violet' : 'glow-blue'}`}>
          {merged ? t.mergeLine : t.title}
        </h1>
      </div>

      <div className={`hp-arena ${merged ? 'is-merged' : ''}`}>
        {/* Blue card */}
        <div
          className="hp-card hp-card--blue"
          style={{ transform: `translateX(${-offset}%)`, boxShadow: `0 0 ${20 + glow * 60}px rgba(90,168,255,${0.4 + glow * 0.5})` }}
        >
          <SmartImage assetKey="maki1" alt={t.blueLabel} />
          <span className="hp-card__label">{t.blueLabel}</span>
        </div>

        {/* Center merge orb / explosion */}
        <div className="hp-core" style={{ opacity: glow }}>
          <span className="hp-core__inner" style={{ transform: `scale(${0.4 + glow})` }} />
        </div>
        <span ref={orbRef} className="hp-explosion" aria-hidden="true" />

        {/* Red card */}
        <div
          className="hp-card hp-card--red"
          style={{ transform: `translateX(${offset}%)`, boxShadow: `0 0 ${20 + glow * 60}px rgba(255,77,109,${0.4 + glow * 0.5})` }}
        >
          <SmartImage assetKey="mai1" alt={t.redLabel} />
          <span className="hp-card__label">{t.redLabel}</span>
        </div>
      </div>

      {!merged ? (
        <>
          <input
            className="hp-slider"
            type="range"
            min="0"
            max="100"
            value={value}
            onChange={onInput}
            aria-label="Merge Blue and Red"
          />
          <p className="scene__hint">{t.hint}</p>
        </>
      ) : (
        <div className="finale-end">
          <p className="finale-end__line">{t.afterLine}</p>
          <button className="next-btn" onClick={onRestart}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            {t.replay}
          </button>
        </div>
      )}

      {/* Full-screen white flash overlay */}
      <div ref={flashRef} className="white-flash" aria-hidden="true" />
    </div>
  );
}
