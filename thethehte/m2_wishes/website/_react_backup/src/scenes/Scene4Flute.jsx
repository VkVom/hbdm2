import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { TEXT, FLUTE_NOTES, FLUTE_SEQUENCE } from '../config.js';
import { audio } from '../lib/audio.js';
import NextButton from '../components/NextButton.jsx';

// Scene 4 — The Flute. Tap the 5 note nodes in the correct order.
export default function Scene4Flute({ onNext }) {
  const [progress, setProgress] = useState(0); // how many correct in a row
  const [solved, setSolved] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | good | bad
  const nodesRef = useRef({});

  const playNote = (note, e) => {
    if (solved) return;
    audio.playFlute(note.freq, 0.9);

    // Ripple animation on the tapped node.
    const el = e.currentTarget;
    gsap.fromTo(
      el,
      { scale: 1 },
      { scale: 1.18, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out' }
    );

    const expected = FLUTE_SEQUENCE[progress];
    if (note.id === expected) {
      const np = progress + 1;
      setProgress(np);
      setStatus('good');
      if (np >= FLUTE_SEQUENCE.length) {
        setSolved(true);
        audio.play('success');
        // Celebratory sweep of all nodes.
        FLUTE_NOTES.forEach((n, i) =>
          setTimeout(() => audio.playFlute(n.freq, 0.5), i * 130)
        );
      }
    } else {
      // Wrong note: reset the sequence.
      setProgress(0);
      setStatus('bad');
      audio.play('error');
      gsap.fromTo(
        '.flute',
        { x: -8 },
        { x: 0, duration: 0.4, ease: 'elastic.out(1,0.4)' }
      );
    }
  };

  return (
    <div className="scene">
      <div className="scene__head">
        <p className="scene__kicker">{TEXT.flute.kicker}</p>
        <h1 className="scene__title glow-violet">{TEXT.flute.title}</h1>
      </div>

      {/* Sequence progress pips */}
      <div className="flute-seq" aria-hidden="true">
        {FLUTE_SEQUENCE.map((id, i) => (
          <span
            key={id}
            className={`flute-seq__pip ${i < progress ? 'is-on' : ''}`}
          >
            {id}
          </span>
        ))}
      </div>

      <div className="flute">
        {FLUTE_NOTES.map((note) => (
          <button
            key={note.id}
            ref={(el) => (nodesRef.current[note.id] = el)}
            className="note-node"
            style={{ '--c': note.color }}
            onPointerDown={(e) => playNote(note, e)}
            aria-label={`Play ${note.id}`}
          >
            <span className="note-node__ring" />
            <span className="note-node__label">{note.id}</span>
          </button>
        ))}
      </div>

      <p className={`scene__hint ${status === 'bad' ? 'is-error' : ''}`}>
        {solved ? TEXT.flute.success : status === 'bad' ? TEXT.flute.retry : TEXT.flute.hint}
      </p>

      {solved && (
        <div className="scene__cta">
          <NextButton label={TEXT.flute.next} onClick={onNext} />
        </div>
      )}
    </div>
  );
}
