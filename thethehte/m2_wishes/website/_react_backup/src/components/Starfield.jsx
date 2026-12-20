import { useEffect, useRef } from 'react';

// Canvas starfield: twinkling stars with slow vertical drift.
export default function Starfield() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let raf;
    let stars = [];
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 6500);
      stars = Array.from({ length: count }, () => spawn(true));
    };

    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -2,
      r: Math.random() * 1.4 + 0.3,
      base: Math.random() * 0.5 + 0.3,
      tw: Math.random() * Math.PI * 2, // twinkle phase
      tws: Math.random() * 0.02 + 0.005, // twinkle speed
      drift: Math.random() * 0.25 + 0.05, // vertical drift px/frame
      hue: Math.random() > 0.85 ? 265 : 205, // occasional violet star
    });

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.y += s.drift;
        s.tw += s.tws;
        if (s.y > h + 2) Object.assign(s, spawn(false));
        const a = s.base + Math.sin(s.tw) * 0.35;
        const alpha = Math.max(0, Math.min(1, a));
        ctx.beginPath();
        ctx.fillStyle = `hsla(${s.hue}, 100%, ${s.hue === 265 ? 78 : 88}%, ${alpha})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.1) {
          ctx.globalAlpha = alpha * 0.4;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${s.hue}, 100%, 85%, 0.15)`;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield" aria-hidden="true" />;
}
