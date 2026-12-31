import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';
import type { LanternWish, StoryData } from '../data/storyData';
import type { FireworkStyle } from '../scene/types';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ActFinaleProps {
  data: StoryData['finale'];
  activeStyle: FireworkStyle;
  onSelectFireworkStyle: (style: FireworkStyle) => void;
  onTriggerGrandShow: () => void;
  onSpawnLantern: (label?: string) => void;
}

const STORAGE_KEY = 'nye-2027-chloe-liu-wishes-v5';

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

function loadSavedWishes(seeded: LanternWish[]): LanternWish[] {
  if (typeof window === 'undefined') return seeded;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seeded;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return seeded;
    return parsed as LanternWish[];
  } catch {
    return seeded;
  }
}

/**
 * Clean midnight countdown, Interactive 3D Firework Show Director, and compact wish sky
 * floating over the real 3D paper sky lanterns & smiling crescent moon.
 */
export function ActFinale({
  data,
  activeStyle,
  onSelectFireworkStyle,
  onTriggerGrandShow,
  onSpawnLantern,
}: ActFinaleProps) {
  const targetMs = useMemo(
    () => new Date(data.countdownTargetISO).getTime(),
    [data.countdownTargetISO]
  );
  const reducedMotion = useReducedMotion();
  const autoCelebratedRef = useRef(false);

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft(targetMs));
  const [celebrated, setCelebrated] = useState(false);
  const [wishes, setWishes] = useState<LanternWish[]>(() =>
    loadSavedWishes(data.seededWishes)
  );
  const [wishInput, setWishInput] = useState('');
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = computeTimeLeft(targetMs);
      setTimeLeft(next);
      if (next.reached && !autoCelebratedRef.current) {
        autoCelebratedRef.current = true;
        setCelebrated(true);
        onTriggerGrandShow();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs, onTriggerGrandShow]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes.slice(0, 16)));
    } catch {
      // Ignore storage errors gracefully
    }
  }, [wishes]);

  const handleGrandShow = () => {
    setCelebrated(true);
    onTriggerGrandShow();
  };

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = wishInput.trim();
    if (!cleaned) return;

    const newWish: LanternWish = {
      id: `wish-${Date.now()}`,
      text: cleaned.slice(0, 100),
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setWishes((prev) => [newWish, ...prev].slice(0, 12));
    setWishInput('');
    setJustSubmittedId(newWish.id);
    onSpawnLantern(newWish.text);
    window.setTimeout(() => setJustSubmittedId(null), 2200);
  };

  const isMidnight = timeLeft.reached || celebrated;

  return (
    <section
      id="stage-finale"
      className="pointer-events-none relative flex min-h-[104svh] w-full flex-col items-center justify-between px-5 pb-12 pt-20 text-center sm:px-8"
    >
      <div className="mx-auto flex w-full max-w-xl flex-col items-center">
        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75 }}
          className="font-display font-medium"
          style={{ fontSize: 'clamp(1.9rem, 6vw, 3.2rem)', lineHeight: 1.28 }}
        >
          <span className="inline-block bg-gradient-to-r from-champagne-bright via-ivory to-rosewax-blush bg-clip-text py-1 text-transparent">
            {isMidnight ? data.titleAfter : data.titleBefore}
          </span>
        </motion.h2>

        {/* Live UTC+7 Countdown */}
        {!timeLeft.reached && (
          <div
            className="mx-auto mt-8 grid w-full max-w-md grid-cols-4 gap-2.5 sm:gap-3.5"
            aria-label="đếm ngược tới 2027"
          >
            {[
              { value: pad2(timeLeft.days), label: 'ngày' },
              { value: pad2(timeLeft.hours), label: 'giờ' },
              { value: pad2(timeLeft.minutes), label: 'phút' },
              { value: pad2(timeLeft.seconds), label: 'giây' },
            ].map((unit) => (
              <div
                key={unit.label}
                className="flex flex-col items-center justify-center rounded-2xl border border-ivory/16 bg-[#14192C]/52 px-2 py-3.5 backdrop-blur-md sm:py-[18px]"
              >
                <span className="tabular-nums font-display text-[1.65rem] font-semibold leading-none text-champagne-bright sm:text-[2.25rem]">
                  {unit.value}
                </span>
                <span className="mt-1.5 text-[10px] font-medium tracking-[0.1em] text-ivory-muted lowercase sm:text-xs">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Primary Grand Finale 3D Firework Show Button */}
        <button
          type="button"
          onClick={handleGrandShow}
          className="pointer-events-auto mt-8 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-champagne/60 bg-gradient-to-b from-champagne/30 to-rosewax/24 px-8 py-3 text-sm font-medium text-champagne-bright shadow-[0_14px_40px_-10px_rgba(232,201,143,0.48)] backdrop-blur-md transition-all hover:scale-[1.03] hover:border-champagne active:scale-95"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>
            {celebrated ? data.grandShowReplayButton : data.grandShowButton}
          </span>
        </button>

        {/* Interactive Firework Shell Style Selector */}
        <div
          className="pointer-events-auto mt-5 flex flex-wrap items-center justify-center gap-2"
          role="group"
          aria-label="chọn kiểu pháo hoa"
        >
          {data.fireworkStyles.map((style) => {
            const active = style.id === activeStyle;
            return (
              <button
                key={style.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectFireworkStyle(style.id)}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-full border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-all active:scale-95 ${
                  active
                    ? 'border-champagne/65 bg-champagne/22 text-champagne-bright shadow-[0_0_20px_rgba(232,201,143,0.22)]'
                    : 'border-ivory/18 bg-[#12172A]/48 text-ivory-muted hover:border-champagne/40 hover:text-ivory'
                }`}
              >
                {style.label}
              </button>
            );
          })}
        </div>

        <p className="mt-3 font-letter text-xs italic text-ivory-muted/80">
          {data.skyFireworkHint}
        </p>

        <div className="h-10 sm:h-14" aria-hidden="true" />

        {/* Compact Sky-Lantern Wish Bar */}
        <div className="pointer-events-auto w-full max-w-md">
          <p className="mb-3 font-script text-2xl text-lantern-glow">
            {data.wishHeading}
          </p>

          <form onSubmit={handleAddWish} className="flex flex-col gap-2.5 sm:flex-row">
            <label htmlFor="lantern-wish-input" className="sr-only">
              {data.wishPlaceholder}
            </label>
            <input
              id="lantern-wish-input"
              type="text"
              value={wishInput}
              onChange={(e) => setWishInput(e.target.value)}
              placeholder={data.wishPlaceholder}
              maxLength={100}
              className="min-h-[48px] flex-1 rounded-full border border-ivory/22 bg-[#12172A]/62 px-5 text-[16px] text-ivory placeholder:text-ivory-muted/55 backdrop-blur-md focus:border-champagne/60 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!wishInput.trim()}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full border border-lantern/50 bg-gradient-to-b from-lantern/32 to-[#C96C2B]/28 px-5 text-sm font-medium text-lantern-glow backdrop-blur-md transition-all hover:from-lantern/42 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{data.wishSubmitLabel}</span>
            </button>
          </form>

          {/* Ultra-quiet wish lines */}
          <div className="mt-5 space-y-2 text-center">
            {wishes.slice(0, 4).map((wish) => {
              const isNew = wish.id === justSubmittedId;
              return (
                <motion.p
                  key={wish.id}
                  layout={!reducedMotion}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`font-letter text-sm italic leading-relaxed transition-colors ${
                    isNew ? 'text-lantern-glow' : 'text-ivory/82'
                  }`}
                >
                  {wish.text}
                </motion.p>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tiny Footer */}
      <footer
        className="mt-14 text-center font-script text-lg text-ivory-muted/80"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      >
        {data.footerNote}
      </footer>
    </section>
  );
}
