import { useState } from 'react';
import { TEXT } from '../config.js';
import { audio } from '../lib/audio.js';
import SmartImage from '../components/SmartImage.jsx';
import NextButton from '../components/NextButton.jsx';

// Scene 6 — The Second Door (Mai's chapter).
// A split door frame opens in 3D perspective to reveal two wish cards.
export default function Scene6Door({ onNext }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const t = TEXT.door;

  const openDoors = () => {
    if (open) return;
    setOpen(true);
    audio.play('open');
  };

  const pick = (i) => {
    setActive(i);
    audio.play('tap');
  };

  return (
    <div className="scene">
      <div className="scene__head">
        <p className="scene__kicker">{t.kicker}</p>
        <h1 className="scene__title glow-pink">{t.title}</h1>
      </div>

      <div className={`door-frame ${open ? 'is-open' : ''}`}>
        {/* Content behind the doors */}
        <div className="door-content">
          <div className="wish-cards">
            {t.cards.map((c, i) => (
              <article
                key={i}
                className={`wish-card ${active === i ? 'is-active' : ''}`}
                onPointerDown={() => pick(i)}
              >
                <div className="wish-card__photo">
                  <SmartImage assetKey={c.img} alt={c.name} />
                </div>
                <h3 className="wish-card__title">{c.title}</h3>
                <p className="wish-card__text">{c.text}</p>
                <span className="wish-card__name">— {c.name}</span>
              </article>
            ))}
          </div>
          <div className="wish-dots" aria-hidden="true">
            {t.cards.map((_, i) => (
              <span
                key={i}
                className={`wish-dots__dot ${active === i ? 'is-on' : ''}`}
                onPointerDown={() => pick(i)}
              />
            ))}
          </div>
        </div>

        {/* The two door leaves */}
        <div className="door door--left" onPointerDown={openDoors}>
          <span className="door__handle" />
        </div>
        <div className="door door--right" onPointerDown={openDoors}>
          <span className="door__handle" />
        </div>
      </div>

      <p className="scene__hint">{open ? t.hint : t.openBtn}</p>

      {open && (
        <div className="scene__cta">
          <NextButton label={t.next} onClick={onNext} />
        </div>
      )}
    </div>
  );
}
