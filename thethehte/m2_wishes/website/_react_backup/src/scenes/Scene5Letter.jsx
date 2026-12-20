import { useRef, useState } from 'react';
import { TEXT } from '../config.js';
import { audio } from '../lib/audio.js';
import SmartImage from '../components/SmartImage.jsx';
import NextButton from '../components/NextButton.jsx';

// Scene 5 — The Flashlight Letter.
// Drag a radial spotlight (CSS mask) across dark parchment to read.
export default function Scene5Letter({ onNext }) {
  const parchRef = useRef(null);
  const [pos, setPos] = useState({ x: 50, y: 40 });
  const [explored, setExplored] = useState(0); // rough coverage 0..1
  const seenRef = useRef(new Set());
  const draggingRef = useRef(false);

  const move = (e) => {
    if (!draggingRef.current) return;
    const rect = parchRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const cx = Math.max(0, Math.min(100, x));
    const cy = Math.max(0, Math.min(100, y));
    setPos({ x: cx, y: cy });
    // Track coverage by bucketing the position into a 6x8 grid.
    const key = `${Math.floor(cx / 17)}-${Math.floor(cy / 13)}`;
    if (!seenRef.current.has(key)) {
      seenRef.current.add(key);
      setExplored(Math.min(1, seenRef.current.size / 24));
    }
  };

  const start = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    audio.play('ignite');
    move(e);
  };
  const end = () => (draggingRef.current = false);

  const mask = `radial-gradient(circle 120px at ${pos.x}% ${pos.y}%, #000 0%, #000 42%, transparent 78%)`;
  const enoughRead = explored >= 0.7;

  return (
    <div className="scene">
      <div className="scene__head">
        <p className="scene__kicker">{TEXT.letter.kicker}</p>
        <h1 className="scene__title glow-violet">{TEXT.letter.title}</h1>
      </div>

      <div
        className="letter"
        ref={parchRef}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerLeave={end}
        style={{ touchAction: 'none' }}
      >
        <div className="letter__portrait">
          <SmartImage assetKey="maki3" alt="Portrait" />
        </div>

        {/* Dark layer always visible */}
        <div className="letter__dark" aria-hidden="true" />

        {/* Lit layer revealed under the moving spotlight mask */}
        <div
          className="letter__lit"
          style={{ WebkitMaskImage: mask, maskImage: mask }}
        >
          <p className="letter__body">{TEXT.letter.body}</p>
        </div>

        <span className="letter__spot" style={{ left: `${pos.x}%`, top: `${pos.y}%` }} />
      </div>

      <p className="scene__hint">
        {enoughRead ? 'You read it all. ✦' : TEXT.letter.hint}
      </p>

      {enoughRead && (
        <div className="scene__cta">
          <NextButton label={TEXT.letter.next} onClick={onNext} />
        </div>
      )}
    </div>
  );
}
