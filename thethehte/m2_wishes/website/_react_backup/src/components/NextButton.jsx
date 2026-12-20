import { audio } from '../lib/audio.js';

// Reusable "advance" button shown once a scene's interaction completes.
export default function NextButton({ label, onClick, disabled }) {
  return (
    <button
      className="next-btn"
      disabled={disabled}
      onClick={() => {
        audio.play('tap');
        onClick?.();
      }}
    >
      {label}
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </button>
  );
}
