import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface StarfieldCanvasProps {
  className?: string;
  density?: 'prologue' | 'finale';
}

interface StarParticle {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speedY: number;
  driftX: number;
  twinkleSpeed: number;
  twinklePhase: number;
  color: string;
}

const PALETTE_WARM = [
  '245, 220, 164', // champagne bright
  '232, 201, 143', // champagne
  '244, 239, 230', // ivory
  '216, 156, 146', // muted rose gold
];

/**
 * Lightweight HTML5 `<canvas>` starlight & champagne dust field.
 * - DPR-capped <= 2 for crisp mobile screens without battery drain.
 * - Pauses automatically when offscreen (`IntersectionObserver`) or tab is hidden.
 * - Renders a gentle static constellation when `prefers-reduced-motion` is enabled.
 */
export function StarfieldCanvas({
  className = '',
  density = 'prologue',
}: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let particles: StarParticle[] = [];

    const buildParticles = () => {
      const area = width * height;
      const baseCount = density === 'finale' ? Math.round(area / 9500) : Math.round(area / 12000);
      const count = Math.max(36, Math.min(density === 'finale' ? 110 : 85, baseCount));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.9 + 0.55,
        alpha: Math.random() * 0.55 + 0.25,
        speedY: Math.random() * 0.18 + 0.04,
        driftX: (Math.random() - 0.5) * 0.12,
        twinkleSpeed: Math.random() * 0.018 + 0.006,
        twinklePhase: Math.random() * Math.PI * 2,
        color: PALETTE_WARM[Math.floor(Math.random() * PALETTE_WARM.length)],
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
      buildParticles();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha.toFixed(3)})`;
        ctx.fill();
      }
    };

    const tick = () => {
      if (!isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y -= p.speedY;
        p.x += p.driftX;
        p.twinklePhase += p.twinkleSpeed;

        if (p.y < -6) {
          p.y = height + 6;
          p.x = Math.random() * width;
        }
        if (p.x < -6) p.x = width + 6;
        if (p.x > width + 6) p.x = -6;

        const twinkle = 0.65 + 0.35 * Math.sin(p.twinklePhase);
        const a = Math.min(1, p.alpha * twinkle);

        if (p.r > 1.55) {
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
          glow.addColorStop(0, `rgba(${p.color}, ${(a * 0.72).toFixed(3)})`);
          glow.addColorStop(1, `rgba(${p.color}, 0)`);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${a.toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion) {
        drawStatic();
        return;
      }
      if (!rafId && isVisible && isTabVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    startLoop();

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion) drawStatic();
    });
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
  }, [density, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
}
