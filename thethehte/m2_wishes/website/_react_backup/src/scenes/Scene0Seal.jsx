import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { TEXT } from '../config.js';
import { audio } from '../lib/audio.js';

const HOLD_MS = 1600;

// Scene 0 — The Seal (Domain Expansion).
// Press-and-hold the rune seal for 1.6s to unlock audio + start BGM.
export default function Scene0Seal({ onNext }) {
  const [progress, setProgress] = useState(0); // 0..1
  const [broken, setBroken] = useState(false);
  const holdRef = useRef({ active: false, start: 0, raf: 0 });
  const outerRef = useRef(null);
  const coreRef = useRef(null);
  const rootRef = useRef(null);

  // Continuous spin of the outer geometry + core glow pulse.
  useEffect(() => {
    const spin = gsap.to(outerRef.current, {
      rotation: 360,
      duration: 18,
      ease: 'none',
      repeat: -1,
      transformOrigin: '50% 50%',
    });
    const pulse = gsap.to(coreRef.current, {
      scale: 1.12,
      opacity: 0.85,
      duration: 1.4,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
      transformOrigin: '50% 50%',
    });
    return () => {
      spin.kill();
      pulse.kill();
    };
  }, []);

  const tick = () => {
    const { start } = holdRef.current;
    const p = Math.min(1, (performance.now() - start) / HOLD_MS);
    setProgress(p);
    if (p >= 1) {
      release(true);
    } else {
      holdRef.current.raf = requestAnimationFrame(tick);
    }
  };

  const startHold = (e) => {
    if (broken) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    // First gesture: unlock the audio context.
    audio.unlock();
    audio.play('tap');
    holdRef.current.active = true;
    holdRef.current.start = performance.now();
    holdRef.current.raf = requestAnimationFrame(tick);
    gsap.to(coreRef.current, { scale: 1.3, duration: 0.3, transformOrigin: '50% 50%' });
  };

  const release = (complete) => {
    if (!holdRef.current.active) return;
    holdRef.current.active = false;
    cancelAnimationFrame(holdRef.current.raf);
    if (complete) {
      setBroken(true);
      audio.play('boom');
      audio.startBgm(0.5, 2.4);
      // Shatter the seal then advance.
      gsap
        .timeline({ onComplete: () => onNext() })
        .to(rootRef.current, { scale: 1.15, duration: 0.18, ease: 'power2.out' })
        .to(rootRef.current, {
          scale: 0.2,
          opacity: 0,
          rotation: 40,
          duration: 0.6,
          ease: 'power3.in',
        });
    } else {
      // Reset if released early.
      setProgress(0);
      gsap.to(coreRef.current, { scale: 1, duration: 0.3, transformOrigin: '50% 50%' });
    }
  };

  const R = 120;
  const circumference = 2 * Math.PI * R;

  return (
    <div className="scene scene--seal">
      <div className="scene__head">
        <p className="scene__kicker">Chapter 0</p>
        <h1 className="scene__title glow-cyan">{TEXT.seal.title}</h1>
      </div>

      <div
        className="seal"
        ref={rootRef}
        onPointerDown={startHold}
        onPointerUp={() => release(false)}
        onPointerLeave={() => release(false)}
        onPointerCancel={() => release(false)}
        role="button"
        tabIndex={0}
        aria-label="Press and hold to break the seal"
      >
        <svg viewBox="0 0 300 300" className="seal__svg">
          <defs>
            <radialGradient id="core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#eaffff" />
              <stop offset="40%" stopColor="#7fd0ff" />
              <stop offset="100%" stopColor="#2a4d8f" />
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer spinning rune geometry */}
          <g ref={outerRef} filter="url(#glow)">
            <circle cx="150" cy="150" r="140" fill="none" stroke="#5aa8ff" strokeOpacity="0.5" strokeWidth="1.5" />
            <circle cx="150" cy="150" r="122" fill="none" stroke="#7fd0ff" strokeOpacity="0.7" strokeWidth="2" strokeDasharray="10 8" />
            <polygon points="150,30 254,210 46,210" fill="none" stroke="#a07bff" strokeOpacity="0.7" strokeWidth="2" />
            <polygon points="150,270 46,90 254,90" fill="none" stroke="#7fd0ff" strokeOpacity="0.5" strokeWidth="2" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              const x1 = 150 + Math.cos(a) * 128;
              const y1 = 150 + Math.sin(a) * 128;
              const x2 = 150 + Math.cos(a) * 140;
              const y2 = 150 + Math.sin(a) * 140;
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7fd0ff" strokeOpacity="0.8" strokeWidth="2" />;
            })}
          </g>

          {/* Progress ring that fills as you hold */}
          <circle
            cx="150"
            cy="150"
            r={R}
            fill="none"
            stroke="#a07bff"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            transform="rotate(-90 150 150)"
            style={{ filter: 'drop-shadow(0 0 8px #a07bff)' }}
          />

          {/* Glowing core */}
          <circle ref={coreRef} cx="150" cy="150" r="52" fill="url(#core)" filter="url(#glow)" />
          <text x="150" y="160" textAnchor="middle" fontFamily="Syne, sans-serif" fontSize="34" fontWeight="800" fill="#03040c">
            21
          </text>
        </svg>
      </div>

      <p className="scene__hint">
        {progress > 0 && progress < 1 ? TEXT.seal.hint : TEXT.seal.subtitle}
      </p>
    </div>
  );
}
