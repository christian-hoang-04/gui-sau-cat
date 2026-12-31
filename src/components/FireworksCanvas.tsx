import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface FireworksHandle {
  launchShow: (rounds?: number) => void;
}

interface FireParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  color: string;
}

const FIREWORK_COLORS = [
  '#F5DCA4', // champagne bright
  '#E8C98F', // champagne gold
  '#E89E96', // rose gold
  '#FFF8E8', // warm starlight ivory
  '#FFB85C', // amber lantern glow
];

const MAX_PARTICLES = 280;

/**
 * Champagne, rose-gold & ivory fireworks `<canvas>` for Act 6.
 * - DPR-capped <= 2 & particle-capped for silky 60fps mobile performance.
 * - Honors `prefers-reduced-motion` with a gentle fade sparkle burst.
 */
export const FireworksCanvas = forwardRef<FireworksHandle, { className?: string }>(
  function FireworksCanvas({ className = '' }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const reducedMotion = useReducedMotion();
    const launchFnRef = useRef<((rounds?: number) => void) | null>(null);

    useImperativeHandle(ref, () => ({
      launchShow(rounds = 5) {
        launchFnRef.current?.(rounds);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let width = 0;
      let height = 0;
      let dpr = 1;
      let rafId = 0;
      let particles: FireParticle[] = [];
      let rockets: Rocket[] = [];
      let timers: number[] = [];
      let softSparkles: { x: number; y: number; r: number; color: string; life: number }[] = [];

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const spawnBurst = (cx: number, cy: number, color: string) => {
        if (particles.length > MAX_PARTICLES) {
          particles = particles.slice(particles.length - MAX_PARTICLES + 44);
        }
        const count = width < 520 ? 34 : 46;
        for (let i = 0; i < count; i += 1) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
          const speed = Math.random() * 2.9 + 1.4;
          particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: Math.random() * 0.011 + 0.011,
            size: Math.random() * 1.9 + 1.1,
            color:
              Math.random() < 0.25
                ? '#FFF8E8'
                : color,
            trail: [],
          });
        }
      };

      const tickReduced = () => {
        ctx.clearRect(0, 0, width, height);
        softSparkles = softSparkles.filter((s) => s.life > 0.02);
        for (const s of softSparkles) {
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
          g.addColorStop(0, `${s.color}cc`);
          g.addColorStop(1, `${s.color}00`);
          ctx.globalAlpha = s.life;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
          s.life -= 0.015;
        }
        ctx.globalAlpha = 1;
        if (softSparkles.length > 0) {
          rafId = window.requestAnimationFrame(tickReduced);
        } else {
          rafId = 0;
        }
      };

      const tick = () => {
        ctx.clearRect(0, 0, width, height);

        // Update & draw rockets
        const nextRockets: Rocket[] = [];
        for (const r of rockets) {
          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.04;

          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = '#FFF8E8';
          ctx.fill();

          if (r.y <= r.targetY || r.vy >= -0.4) {
            spawnBurst(r.x, r.y, r.color);
          } else {
            nextRockets.push(r);
          }
        }
        rockets = nextRockets;

        // Update & draw burst particles
        const nextParticles: FireParticle[] = [];
        for (const p of particles) {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 5) p.trail.shift();

          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy = p.vy * 0.985 + 0.042; // soft gravity
          p.alpha -= p.decay;

          if (p.alpha <= 0.02) continue;

          if (p.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(p.trail[0].x, p.trail[0].y);
            for (let i = 1; i < p.trail.length; i += 1) {
              ctx.lineTo(p.trail[i].x, p.trail[i].y);
            }
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = p.alpha * 0.45;
            ctx.lineWidth = Math.max(0.8, p.size * 0.75);
            ctx.stroke();
          }

          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          nextParticles.push(p);
        }
        ctx.globalAlpha = 1;
        particles = nextParticles;

        if (rockets.length > 0 || particles.length > 0) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      };

      const ensureLoop = () => {
        if (!rafId) {
          rafId = window.requestAnimationFrame(reducedMotion ? tickReduced : tick);
        }
      };

      launchFnRef.current = (rounds = 5) => {
        resize();
        if (reducedMotion) {
          for (let i = 0; i < Math.min(8, rounds + 2); i += 1) {
            softSparkles.push({
              x: width * (0.18 + Math.random() * 0.64),
              y: height * (0.14 + Math.random() * 0.36),
              r: 42 + Math.random() * 38,
              color: FIREWORK_COLORS[i % FIREWORK_COLORS.length],
              life: 0.95,
            });
          }
          ensureLoop();
          return;
        }

        for (let i = 0; i < rounds; i += 1) {
          const timerId = window.setTimeout(() => {
            const x = width * (0.16 + Math.random() * 0.68);
            const targetY = height * (0.14 + Math.random() * 0.28);
            const color =
              FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
            rockets.push({
              x,
              y: height * 0.88,
              targetY,
              vx: (Math.random() - 0.5) * 1.1,
              vy: -(6.8 + Math.random() * 2.2),
              color,
            });
            ensureLoop();
          }, i * 360 + Math.random() * 140);
          timers.push(timerId);
        }
      };

      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);

      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        timers.forEach((t) => window.clearTimeout(t));
        ro.disconnect();
        launchFnRef.current = null;
      };
    }, [reducedMotion]);

    return (
      <canvas
        ref={canvasRef}
        className={`pointer-events-none h-full w-full ${className}`}
        aria-hidden="true"
      />
    );
  }
);
