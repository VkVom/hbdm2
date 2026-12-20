import { TOTAL_SCENES } from '../config.js';

// Top progress bar: current scene completion 0% -> 100%.
export default function ProgressBar({ scene }) {
  const pct = Math.round((scene / (TOTAL_SCENES - 1)) * 100);
  return (
    <div className="progress" aria-hidden="true">
      <div className="progress__fill" style={{ width: `${pct}%` }} />
      <span className="progress__label">{pct}%</span>
    </div>
  );
}
