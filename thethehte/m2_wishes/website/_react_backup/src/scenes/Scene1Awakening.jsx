import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { TEXT } from '../config.js';
import { audio } from '../lib/audio.js';
import SmartImage from '../components/SmartImage.jsx';
import NextButton from '../components/NextButton.jsx';

// Three dynamic crack path sets, revealed one tap at a time.
const CRACKS = [
  'M40 10 L70 60 L55 100 L90 150',
  'M160 0 L120 55 L150 95 L110 170',
  'M0 90 L60 110 L30 160 L80 190 M200 40 L150 90 L190 130',
];

// Scene 1 — Awakening. Tap the glass 3x to shatter it and reveal stats.
export default function Scene1Awakening({ onNext }) {
  const [taps, setTaps] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const cardRef = useRef(null);
  const glassRef = useRef(null);
  const t = TEXT.awakening;

  const tap = () => {
    if (revealed) return;
    const n = taps + 1;
    setTaps(n);
    audio.play('shatter');
    // Camera-shake style jitter on each tap.
    gsap.fromTo(
      cardRef.current,
      { x: -6 },
      { x: 0, duration: 0.4, ease: 'elastic.out(1,0.35)' }
    );
    if (n >= 3) {
      // Shatter the glass overlay.
      gsap.to(glassRef.current, {
        opacity: 0,
        scale: 1.25,
        duration: 0.5,
        ease: 'power2.out',
        onComplete: () => setRevealed(true),
      });
      audio.play('success');
    }
  };

  return (
    <div className="scene">
      <div className="scene__head">
        <p className="scene__kicker">{t.kicker}</p>
        <h1 className="scene__title glow-cyan">{t.title}</h1>
      </div>

      <div className="stat-card" ref={cardRef} onPointerDown={tap}>
        <div className="stat-card__photo">
          <SmartImage assetKey="maki1" alt={t.name} className="stat-card__img" />
          {revealed && <div className="badge">{t.badge}</div>}
        </div>

        <div className={`stat-card__info ${revealed ? 'is-revealed' : ''}`}>
          <h2 className="stat-card__name">{t.name}</h2>
          <p className="stat-card__greeting">{t.greeting}</p>
          <ul className="stat-list">
            {t.stats.map((s, i) => (
              <li key={s.label} className="stat-row" style={{ '--i': i }}>
                <span className="stat-row__label">{s.label}</span>
                <span className="stat-row__bar">
                  <span
                    className="stat-row__fill"
                    style={{ width: revealed ? `${s.pct}%` : '0%', background: s.color }}
                  />
                </span>
                <span className="stat-row__value" style={{ color: s.color }}>
                  {s.value}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Glass overlay with dynamic SVG cracks */}
        {!revealed && (
          <div className="glass" ref={glassRef} aria-hidden="true">
            <div className="glass__sheen" />
            <svg viewBox="0 0 200 200" className="glass__cracks" preserveAspectRatio="none">
              {CRACKS.slice(0, taps).map((d, i) => (
                <path key={i} d={d} stroke="#eaffff" strokeWidth="1.4" fill="none" opacity="0.9" />
              ))}
            </svg>
            <span className="glass__hint">
              {t.shatterHint} <b>({taps}/3)</b>
            </span>
          </div>
        )}
      </div>

      {revealed && (
        <div className="scene__cta">
          <NextButton label={t.next} onClick={onNext} />
        </div>
      )}
    </div>
  );
}
