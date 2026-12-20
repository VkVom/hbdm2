import { useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { TEXT } from '../config.js';
import { audio } from '../lib/audio.js';
import { useToast } from '../lib/useToast.jsx';
import SmartImage from '../components/SmartImage.jsx';
import NextButton from '../components/NextButton.jsx';

const TOGETHER = ['together1', 'together2', 'together3', 'together4', 'together5'];

// A little cursed-cat SVG (rounded, with a mischievous face).
function Cat({ color }) {
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <defs>
        <radialGradient id={`cg-${color}`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#0a0f22" />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
      </defs>
      <path d="M14 20 L10 6 L24 16 Z" fill={color} />
      <path d="M50 20 L54 6 L40 16 Z" fill={color} />
      <ellipse cx="32" cy="36" rx="22" ry="20" fill={`url(#cg-${color})`} stroke={color} strokeWidth="2" />
      <path d="M22 34 q2 -4 6 0" stroke="#eaffff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M36 34 q2 -4 6 0" stroke="#eaffff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M28 44 q4 4 8 0" stroke="#ff9bb0" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="41" r="1.8" fill="#ff9bb0" />
      <g stroke="#eaffff" strokeWidth="1.2" opacity="0.7">
        <line x1="8" y1="38" x2="20" y2="40" />
        <line x1="8" y1="44" x2="20" y2="44" />
        <line x1="56" y1="38" x2="44" y2="40" />
        <line x1="56" y1="44" x2="44" y2="44" />
      </g>
    </svg>
  );
}

// Scene 3 — Cursed Cats. Tap each cat to collect a polaroid + wish.
export default function Scene3Cats({ onNext }) {
  const showToast = useToast();
  const [caught, setCaught] = useState([]); // indices caught
  const [activeWish, setActiveWish] = useState(null);
  const areaRef = useRef(null);
  const catColors = ['#7fd0ff', '#a07bff', '#ff4d6d', '#5aa8ff', '#c79bff'];

  // Random-ish but non-overlapping positions across the play area.
  const positions = useMemo(
    () =>
      TOGETHER.map((_, i) => ({
        left: 12 + ((i * 37) % 70) + Math.random() * 8,
        top: 10 + ((i * 53) % 62) + Math.random() * 8,
        delay: i * 0.15,
      })),
    []
  );

  const allCaught = caught.length >= TOGETHER.length;

  const catchCat = (i, e) => {
    e.stopPropagation();
    if (caught.includes(i)) return;
    audio.play('meow');
    setCaught((c) => [...c, i]);
    setActiveWish(TEXT.cats.wishes[i]);
    // Pop the cat.
    gsap.to(e.currentTarget, {
      scale: 0,
      rotation: 180,
      duration: 0.35,
      ease: 'back.in(2)',
    });
    if (caught.length + 1 >= TOGETHER.length) audio.play('success');
  };

  // Tapping empty space = playful toast.
  const tapEmpty = () => {
    audio.play('tap');
    showToast(TEXT.cats.emptyToast);
  };

  return (
    <div className="scene">
      <div className="scene__head">
        <p className="scene__kicker">{TEXT.cats.kicker}</p>
        <h1 className="scene__title glow-pink">{TEXT.cats.title}</h1>
      </div>

      <div className="cat-area" ref={areaRef} onPointerDown={tapEmpty}>
        {TOGETHER.map((_, i) =>
          caught.includes(i) ? null : (
            <button
              key={i}
              className="cat"
              style={{
                left: `${positions[i].left}%`,
                top: `${positions[i].top}%`,
                animationDelay: `${positions[i].delay}s`,
              }}
              onPointerDown={(e) => catchCat(i, e)}
              aria-label={`Catch cat ${i + 1}`}
            >
              <Cat color={catColors[i]} />
            </button>
          )
        )}
      </div>

      <p className="scene__hint">{allCaught ? TEXT.cats.doneHint : TEXT.cats.hint}</p>

      {activeWish && <p className="wish-line">{activeWish}</p>}

      {/* Polaroid stack grows as cats are caught */}
      <div className="polaroid-stack">
        {caught.map((i, order) => (
          <figure
            key={i}
            className="polaroid"
            style={{
              '--r': `${(order % 2 ? 1 : -1) * (3 + order * 2)}deg`,
              '--o': order,
            }}
          >
            <SmartImage assetKey={TOGETHER[i]} alt={`Memory ${i + 1}`} />
            <figcaption>#{i + 1}</figcaption>
          </figure>
        ))}
      </div>

      {allCaught && (
        <div className="scene__cta">
          <NextButton label={TEXT.cats.next} onClick={onNext} />
        </div>
      )}
    </div>
  );
}
