import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { TEXT } from '../config.js';
import { audio } from '../lib/audio.js';
import SmartImage from '../components/SmartImage.jsx';
import NextButton from '../components/NextButton.jsx';

const COUNT = 21;
const HOLD_MS = 1200;

// Scene 2 — Blue Flames. Trace the perimeter to light 21 flames, then
// hold to blow them out with a wind + camera-shake effect.
export default function Scene2Flames({ onNext }) {
  const [lit, setLit] = useState(() => new Array(COUNT).fill(false));
  const [allLit, setAllLit] = useState(false);
  const [blownOut, setBlownOut] = useState(false);
  const litCount = lit.filter(Boolean).length;

  const ringRef = useRef(null);
  const stageRef = useRef(null);
  const tracingRef = useRef(false);
  const blowRef = useRef({ raf: 0, start: 0 });
  const [blowP, setBlowP] = useState(0);

  const radius = 130;
  const center = 160;

  // Light the flame nearest to the pointer while tracing.
  const handleTrace = (e) => {
    if (!tracingRef.current || allLit) return;
    const rect = ringRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left - rect.width / 2;
    const py = e.clientY - rect.top - rect.height / 2;
    let ang = Math.atan2(py, px);
    if (ang < 0) ang += Math.PI * 2;
    const idx = Math.round((ang / (Math.PI * 2)) * COUNT) % COUNT;
    setLit((prev) => {
      if (prev[idx]) return prev;
      const nx = [...prev];
      nx[idx] = true;
      audio.play('ignite');
      const done = nx.filter(Boolean).length;
      if (done >= COUNT) {
        setAllLit(true);
        audio.play('success');
      }
      return nx;
    });
  };

  const startTrace = (e) => {
    tracingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    handleTrace(e);
  };
  const endTrace = () => (tracingRef.current = false);

  // Hold-to-blow-out mechanic.
  const blowTick = () => {
    const p = Math.min(1, (performance.now() - blowRef.current.start) / HOLD_MS);
    setBlowP(p);
    if (p >= 1) {
      finishBlow();
    } else {
      blowRef.current.raf = requestAnimationFrame(blowTick);
    }
  };

  const startBlow = () => {
    if (blownOut) return;
    audio.play('whoosh');
    blowRef.current.start = performance.now();
    blowRef.current.raf = requestAnimationFrame(blowTick);
  };
  const cancelBlow = () => {
    if (blownOut) return;
    cancelAnimationFrame(blowRef.current.raf);
    setBlowP(0);
  };

  const finishBlow = () => {
    cancelAnimationFrame(blowRef.current.raf);
    setBlownOut(true);
    audio.play('whoosh');
    // Camera shake.
    gsap.fromTo(
      stageRef.current,
      { x: 0 },
      {
        x: 0,
        duration: 0.5,
        ease: 'power2.out',
        keyframes: { x: [-10, 9, -7, 5, -3, 0] },
      }
    );
    setLit(new Array(COUNT).fill(false));
  };

  return (
    <div className="scene" ref={stageRef}>
      <div className="scene__head">
        <p className="scene__kicker">{TEXT.flames.kicker}</p>
        <h1 className="scene__title glow-blue">{TEXT.flames.title}</h1>
      </div>

      <div
        className="flame-ring"
        ref={ringRef}
        onPointerDown={startTrace}
        onPointerMove={handleTrace}
        onPointerUp={endTrace}
        onPointerLeave={endTrace}
        style={{ touchAction: 'none' }}
      >
        <div className="flame-ring__photo">
          <SmartImage assetKey="maki2" alt="Make a wish" />
          <span className="flame-ring__count">
            {blownOut ? '✦' : `${litCount}/${COUNT}`}
          </span>
        </div>

        {Array.from({ length: COUNT }).map((_, i) => {
          const a = (i / COUNT) * Math.PI * 2 - Math.PI / 2;
          const x = center + Math.cos(a) * radius;
          const y = center + Math.sin(a) * radius;
          return (
            <span
              key={i}
              className={`flame ${lit[i] ? 'is-lit' : ''} ${blownOut ? 'is-out' : ''}`}
              style={{ left: x, top: y }}
            >
              <span className="flame__wick" />
              <span className="flame__fire" />
            </span>
          );
        })}
      </div>

      <p className="scene__hint">
        {blownOut ? TEXT.flames.done : allLit ? TEXT.flames.litHint : TEXT.flames.traceHint}
      </p>

      {allLit && !blownOut && (
        <>
          <p className="wish-line">{TEXT.flames.wish}</p>
          <button
            className="hold-btn"
            onPointerDown={startBlow}
            onPointerUp={cancelBlow}
            onPointerLeave={cancelBlow}
            onPointerCancel={cancelBlow}
            style={{ touchAction: 'none' }}
          >
            <span className="hold-btn__fill" style={{ width: `${blowP * 100}%` }} />
            <span className="hold-btn__label">{TEXT.flames.blowBtn}</span>
          </button>
        </>
      )}

      {blownOut && (
        <div className="scene__cta">
          <NextButton label={TEXT.flames.next} onClick={onNext} />
        </div>
      )}
    </div>
  );
}
