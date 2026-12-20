import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

import Starfield from './components/Starfield.jsx';
import ProgressBar from './components/ProgressBar.jsx';
import MuteToggle from './components/MuteToggle.jsx';
import { ToastProvider } from './lib/useToast.jsx';
import { audio } from './lib/audio.js';

import Scene0Seal from './scenes/Scene0Seal.jsx';
import Scene1Awakening from './scenes/Scene1Awakening.jsx';
import Scene2Flames from './scenes/Scene2Flames.jsx';
import Scene3Cats from './scenes/Scene3Cats.jsx';
import Scene4Flute from './scenes/Scene4Flute.jsx';
import Scene5Letter from './scenes/Scene5Letter.jsx';
import Scene6Door from './scenes/Scene6Door.jsx';
import Scene7Finale from './scenes/Scene7Finale.jsx';

const SCENES = [
  Scene0Seal,
  Scene1Awakening,
  Scene2Flames,
  Scene3Cats,
  Scene4Flute,
  Scene5Letter,
  Scene6Door,
  Scene7Finale,
];

export default function App() {
  const [scene, setScene] = useState(0);
  const stageRef = useRef(null);
  const animatingRef = useRef(false);

  // GSAP transition between scenes: fade + slide + slight scale.
  const go = useCallback(
    (target) => {
      if (animatingRef.current || target === scene) return;
      const dir = target > scene ? 1 : -1;
      animatingRef.current = true;
      const el = stageRef.current;
      gsap.to(el, {
        opacity: 0,
        y: -20 * dir,
        scale: 0.98,
        duration: 0.35,
        ease: 'power2.in',
        onComplete: () => {
          setScene(target);
          // Next tick, animate the new scene in.
          requestAnimationFrame(() => {
            gsap.fromTo(
              el,
              { opacity: 0, y: 24 * dir, scale: 0.98 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.5,
                ease: 'power3.out',
                onComplete: () => {
                  animatingRef.current = false;
                },
              }
            );
          });
        },
      });
    },
    [scene]
  );

  const next = useCallback(() => go(scene + 1), [go, scene]);
  const restart = useCallback(() => {
    audio.play('open');
    go(0);
  }, [go]);

  // Entry animation for the very first scene.
  useLayoutEffect(() => {
    gsap.fromTo(
      stageRef.current,
      { opacity: 0, scale: 0.98 },
      { opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out' }
    );
  }, []);

  const Current = SCENES[scene];

  return (
    <ToastProvider>
      <div className="app">
        <Starfield />
        <ProgressBar scene={scene} />
        <MuteToggle />

        <main className="stage" ref={stageRef} key="stage">
          <Current
            key={scene}
            onNext={next}
            onRestart={restart}
            goToScene={go}
          />
        </main>
      </div>
    </ToastProvider>
  );
}
