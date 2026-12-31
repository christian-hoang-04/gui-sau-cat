import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

/**
 * Subtle diagonal rain streak overlay for Act 4 ("Through the Storms").
 * - DPR-capped <= 2.
 * - Pauses offscreen & on hidden tabs.
 * - Disabled cleanly under `prefers-reduced-motion`.
 */
export function RainCanvas({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = false;
    let isTabVisible = !document.hidden;
    let drops: RainDrop[] = [];

    const buildDrops = () => {
      const count = Math.max(28, Math.min(72, Math.round((width * height) / 17000)));
      drops = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        len: Math.random() * 20 + 12,
        speed: Math.random() * 4.5 + 4.8,
        alpha: Math.random() * 0.16 + 0.06,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildDrops();
    };

    const tick = () => {
      if (!isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';

      for (const d of drops) {
        const dx = -d.len * 0.18;
        const dy = d.len;

        ctx.strokeStyle = `rgba(176, 198, 222, ${d.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + dx, d.y + dy);
        ctx.stroke();

        d.x -= d.speed * 0.18;
        d.y += d.speed;

        if (d.y > height + 30 || d.x < -30) {
          d.y = -20 - Math.random() * 80;
          d.x = Math.random() * (width + 120);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && isVisible && isTabVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
}
