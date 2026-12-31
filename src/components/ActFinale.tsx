import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { FireworkStyle } from '../scene/types';

interface ActFinaleProps {
  countdownTargetISO: string;
  fireworkStyles: { id: FireworkStyle; icon: string; ariaLabel: string }[];
  activeStyle: FireworkStyle;
  onSelectFireworkStyle: (style: FireworkStyle) => void;
  onTriggerGrandShow: () => void;
  onSpawnLantern: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
}

function computeTimeLeft(targetMs: number): TimeLeft {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  const totalSec = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
    reached: false,
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Pure visual midnight sky finale floating over the 3D sky lanterns & smiling crescent moon.
 * Numeric countdown (or glowing `2027 ✨`), icon-only fireworks, lantern release & shell pills.
 */
export function ActFinale({
  countdownTargetISO,
  fireworkStyles,
  activeStyle,
  onSelectFireworkStyle,
  onTriggerGrandShow,
  onSpawnLantern,
}: ActFinaleProps) {
  const targetMs = useMemo(() => new Date(countdownTargetISO).getTime(), [countdownTargetISO]);
  const autoCelebratedRef = useRef(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft(targetMs));

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = computeTimeLeft(targetMs);
      setTimeLeft(next);
      if (next.reached && !autoCelebratedRef.current) {
        autoCelebratedRef.current = true;
        onTriggerGrandShow();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs, onTriggerGrandShow]);

  return (
    <section
      id="stage-finale"
      className="pointer-events-none relative flex min-h-[100svh] w-full flex-col items-center justify-between px-5 pb-14 pt-24 text-center sm:px-8"
      style={{ paddingBottom: 'max(3rem, env(safe-area-inset-bottom))' }}
      aria-label="Midnight sky finale"
    >
      {/* Clean Numeric Countdown or Glowing 2027 */}
      <div className="mx-auto flex w-full max-w-md flex-col items-center">
        {timeLeft.reached ? (
          <motion.p
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="tabular-nums font-display font-medium"
            style={{ fontSize: 'clamp(3.2rem, 12vw, 5.4rem)', lineHeight: 1.2 }}
          >
            <span className="inline-block bg-gradient-to-r from-champagne-bright via-ivory to-rosewax-blush bg-clip-text py-1 text-transparent">
              2027 ✨
            </span>
          </motion.p>
        ) : (
          <div className="grid w-full grid-cols-4 gap-2.5 sm:gap-3.5" aria-label="2027 countdown">
            {[
              { value: pad2(timeLeft.days), key: 'd' },
              { value: pad2(timeLeft.hours), key: 'h' },
              { value: pad2(timeLeft.minutes), key: 'm' },
              { value: pad2(timeLeft.seconds), key: 's' },
            ].map((unit) => (
              <div
                key={unit.key}
                className="flex items-center justify-center rounded-2xl border border-ivory/16 bg-[#14192C]/48 px-2 py-4 backdrop-blur-md sm:py-5"
              >
                <span className="tabular-nums font-display text-[1.75rem] font-semibold leading-none text-champagne-bright sm:text-[2.35rem]">
                  {unit.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Wide open midnight sky window for 3D fireworks, lanterns & crescent moon */}
      <div className="flex-1" aria-hidden="true" />

      {/* Minimal icon-only controls */}
      <div className="pointer-events-auto flex flex-col items-center gap-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onTriggerGrandShow}
            aria-label="Launch grand fireworks show"
            className="inline-flex h-[56px] w-[56px] items-center justify-center rounded-full border border-champagne/55 bg-gradient-to-b from-champagne/28 to-rosewax/22 text-2xl shadow-[0_14px_38px_-12px_rgba(232,201,143,0.42)] backdrop-blur-md transition-all hover:scale-110 hover:border-champagne active:scale-90"
          >
            <span aria-hidden="true">🎇</span>
          </button>

          <button
            type="button"
            onClick={onSpawnLantern}
            aria-label="Release sky lantern"
            className="inline-flex h-[56px] w-[56px] items-center justify-center rounded-full border border-lantern/50 bg-gradient-to-b from-lantern/32 to-[#C96C2B]/28 text-2xl shadow-[0_14px_34px_-12px_rgba(255,184,92,0.4)] backdrop-blur-md transition-all hover:scale-110 hover:border-lantern active:scale-90"
          >
            <span aria-hidden="true">🏮</span>
          </button>
        </div>

        <div
          className="flex items-center justify-center gap-2"
          role="group"
          aria-label="Firework style"
        >
          {fireworkStyles.map((style) => {
            const isActive = activeStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                aria-pressed={isActive}
                aria-label={style.ariaLabel}
                onClick={() => onSelectFireworkStyle(style.id)}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border text-base backdrop-blur-md transition-all active:scale-90 ${
                  isActive
                    ? 'border-champagne/75 bg-champagne/25 shadow-[0_0_20px_-6px_rgba(232,201,143,0.55)]'
                    : 'border-ivory/18 bg-[#12172A]/48 hover:border-champagne/45 hover:bg-champagne/14'
                }`}
              >
                <span aria-hidden="true">{style.icon}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
