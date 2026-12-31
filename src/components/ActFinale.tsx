import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PartyPopper, Send, Sparkles } from 'lucide-react';
import type { LanternWish, StoryData } from '../data/storyData';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { FireworksCanvas, type FireworksHandle } from './FireworksCanvas';
import { StarfieldCanvas } from './StarfieldCanvas';

interface ActFinaleProps {
  data: StoryData['finale'];
  countdownTargetISO: string;
  onCelebrateAudio?: () => void;
  onLanternAudio?: () => void;
}

const STORAGE_KEY = 'nye-2027-luu-tri-tam-wishes-v1';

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
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, reached: false };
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
 * Act 6 — NYE 2027 Live Countdown, Champagne Fireworks & Floating Sky-Lantern Wishes.
 */
export function ActFinale({
  data,
  countdownTargetISO,
  onCelebrateAudio,
  onLanternAudio,
}: ActFinaleProps) {
  const targetMs = useMemo(
    () => new Date(countdownTargetISO).getTime(),
    [countdownTargetISO]
  );
  const reducedMotion = useReducedMotion();
  const fireworksRef = useRef<FireworksHandle | null>(null);
  const autoCelebratedRef = useRef(false);

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft(targetMs));
  const [celebrated, setCelebrated] = useState(false);
  const [wishes, setWishes] = useState<LanternWish[]>(() =>
    loadSavedWishes(data.seededWishes)
  );
  const [wishInput, setWishInput] = useState('');
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  // Tick every second against explicit UTC+7 target
  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = computeTimeLeft(targetMs);
      setTimeLeft(next);
      if (next.reached && !autoCelebratedRef.current) {
        autoCelebratedRef.current = true;
        setCelebrated(true);
        fireworksRef.current?.launchShow(7);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs]);

  // Persist wishes to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes.slice(0, 24)));
    } catch {
      // Ignore quota / privacy mode errors cleanly
    }
  }, [wishes]);

  const handleCelebrate = () => {
    setCelebrated(true);
    onCelebrateAudio?.();
    fireworksRef.current?.launchShow(6);
  };

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = wishInput.trim();
    if (!cleaned) return;

    const newWish: LanternWish = {
      id: `wish-${Date.now()}`,
      text: cleaned.slice(0, 140),
      author: 'Điều ước mới',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setWishes((prev) => [newWish, ...prev].slice(0, 18));
    setWishInput('');
    setJustSubmittedId(newWish.id);
    onLanternAudio?.();
    window.setTimeout(() => setJustSubmittedId(null), 2400);
  };

  const isMidnightMode = timeLeft.reached || celebrated;

  // Deterministic lantern positions so renders stay stable
  const lanternSlots = useMemo(() => {
    const positions = [8, 22, 38, 54, 70, 84, 15, 62, 31, 77];
    return wishes.slice(0, 8).map((wish, idx) => ({
      wish,
      leftPct: positions[idx % positions.length],
      durationSec: 22 + (idx % 4) * 5,
      delaySec: -((idx * 4.2) % 20),
      swayX: (idx % 2 === 0 ? 1 : -1) * (10 + (idx % 3) * 6),
    }));
  }, [wishes]);

  return (
    <section
      id="act-finale"
      className="relative min-h-[100svh] w-full overflow-x-clip px-5 pb-20 pt-24 sm:px-8 sm:pt-32"
      style={{
        background:
          'linear-gradient(180deg, #0E111A 0%, #090C16 28%, #070910 62%, #12182A 100%)',
      }}
    >
      {/* Starlight sky backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <StarfieldCanvas density="finale" />
      </div>

      {/* Fireworks layer */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <FireworksCanvas ref={fireworksRef} />
      </div>

      {/* Floating Sky Lanterns Layer */}
      {!reducedMotion && (
        <div
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
          aria-hidden="true"
        >
          {lanternSlots.map((slot) => (
            <div
              key={slot.wish.id}
              className="animate-lantern absolute bottom-[-40px] flex flex-col items-center"
              style={{
                left: `${slot.leftPct}%`,
                ['--lantern-duration' as string]: `${slot.durationSec}s`,
                ['--lantern-delay' as string]: `${slot.delaySec}s`,
                ['--sway-x' as string]: `${slot.swayX}px`,
              }}
            >
              <div className="relative h-11 w-8 rounded-t-[10px] rounded-b-[4px] bg-gradient-to-b from-lantern-glow via-lantern to-[#C96C2B] opacity-75 shadow-lantern">
                <div className="absolute inset-x-1.5 bottom-0.5 h-2 rounded-full bg-[#FFF7D6]/90 blur-[2px]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-20 mx-auto max-w-3xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="mb-3 text-xs font-medium tracking-[0.18em] text-champagne uppercase">
            {data.eyebrow}
          </p>

          <h2
            className="font-display font-medium"
            style={{
              fontSize: 'clamp(2rem, 6.2vw, 3.6rem)',
              lineHeight: 1.26,
            }}
          >
            <span className="inline-block bg-gradient-to-r from-champagne-bright via-ivory to-rosegold-bright bg-clip-text py-1 text-transparent">
              {isMidnightMode ? data.titleAfter : data.titleBefore}
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl font-letter text-base leading-relaxed text-ivory-muted sm:text-lg">
            {isMidnightMode ? data.subtitleAfter : data.subtitleBefore}
          </p>
        </motion.div>

        {/* Live Countdown (tabular-nums prevents jitter) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10"
        >
          {!timeLeft.reached ? (
            <>
              <div
                className="mx-auto grid max-w-md grid-cols-4 gap-2.5 sm:max-w-lg sm:gap-4"
                aria-label="Đồng hồ đếm ngược tới năm mới 2027"
              >
                {[
                  { value: pad2(timeLeft.days), label: 'Ngày' },
                  { value: pad2(timeLeft.hours), label: 'Giờ' },
                  { value: pad2(timeLeft.minutes), label: 'Phút' },
                  { value: pad2(timeLeft.seconds), label: 'Giây' },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="glass-warm flex flex-col items-center justify-center rounded-2xl px-2 py-4 sm:py-5"
                  >
                    <span className="tabular-nums font-display text-[1.75rem] font-semibold leading-none text-champagne-bright sm:text-[2.45rem]">
                      {unit.value}
                    </span>
                    <span className="mt-2 text-[10px] font-medium tracking-[0.14em] text-ivory-muted uppercase sm:text-xs">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-ivory-muted/75">
                {data.timezoneNote}
              </p>
            </>
          ) : (
            <div className="mx-auto inline-flex items-center gap-2.5 rounded-full border border-champagne/45 bg-champagne/15 px-6 py-3 text-champagne-bright shadow-[0_0_40px_rgba(232,201,143,0.22)]">
              <Sparkles className="h-4 w-4 animate-sparkle-soft" aria-hidden="true" />
              <span className="font-display text-lg font-medium tracking-wide">
                2027 · Chúc mừng năm mới!
              </span>
              <Sparkles className="h-4 w-4 animate-sparkle-soft" aria-hidden="true" />
            </div>
          )}

          {/* Celebrate Midnight Now button */}
          <div className="mt-8">
            <button
              type="button"
              onClick={handleCelebrate}
              className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full border border-champagne/60 bg-gradient-to-b from-champagne/30 to-rosegold/20 px-7 py-3 text-sm font-medium tracking-wide text-champagne-bright shadow-[0_14px_40px_-10px_rgba(232,201,143,0.45)] transition-all duration-300 hover:border-champagne hover:from-champagne/40 hover:to-rosegold/30 active:scale-[0.98]"
            >
              <PartyPopper className="h-4 w-4" aria-hidden="true" />
              <span>
                {celebrated ? data.celebrateAgainButton : data.celebrateButton}
              </span>
            </button>
          </div>
        </motion.div>

        {/* Sky-Lantern Wish Wall */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="glass-warm mx-auto mt-16 max-w-2xl rounded-3xl p-6 text-left sm:mt-20 sm:p-8"
        >
          <div className="text-center">
            <h3
              className="font-display font-medium text-ivory"
              style={{
                fontSize: 'clamp(1.45rem, 4vw, 2rem)',
                lineHeight: 1.3,
              }}
            >
              {data.lanternHeading}
            </h3>
            <p className="mt-2 font-letter text-sm text-ivory-muted sm:text-[0.96rem]">
              {data.lanternSubheading}
            </p>
          </div>

          <form
            onSubmit={handleAddWish}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="lantern-wish-input" className="sr-only">
              {data.lanternPlaceholder}
            </label>
            <input
              id="lantern-wish-input"
              type="text"
              value={wishInput}
              onChange={(e) => setWishInput(e.target.value)}
              placeholder={data.lanternPlaceholder}
              maxLength={140}
              className="min-h-[48px] flex-1 rounded-full border border-champagne/28 bg-[#0C101B]/75 px-5 text-[16px] text-ivory placeholder:text-ivory-muted/55 focus:border-champagne/65 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!wishInput.trim()}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full border border-lantern/50 bg-gradient-to-b from-lantern/35 to-[#C96C2B]/30 px-6 text-sm font-medium text-lantern-glow shadow-[0_8px_24px_-8px_rgba(255,184,92,0.45)] transition-all hover:from-lantern/45 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{data.lanternSubmitLabel}</span>
            </button>
          </form>

          {/* glowing wish cards */}
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {wishes.slice(0, 6).map((wish) => {
              const isNew = wish.id === justSubmittedId;
              return (
                <motion.div
                  key={wish.id}
                  layout={!reducedMotion}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className={`relative rounded-2xl border px-4 py-3.5 transition-colors ${
                    isNew
                      ? 'border-lantern/65 bg-lantern/15 shadow-[0_0_24px_rgba(255,184,92,0.22)]'
                      : 'border-lantern/20 bg-[#0E1322]/65'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-1 h-3 w-3 shrink-0 rounded-full bg-lantern shadow-[0_0_12px_rgba(255,184,92,0.85)]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-letter text-sm leading-relaxed text-ivory/95">
                        {wish.text}
                      </p>
                      {wish.author && (
                        <p className="mt-1.5 text-[11px] text-lantern-glow/75">
                          {wish.author}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Footer */}
        <footer
          className="mt-16 border-t border-ivory/10 pt-8 text-center text-xs text-ivory-muted/75"
          style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
        >
          <p className="font-script text-xl text-champagne/90">
            Lưu Trí Tâm · 2026 → 2027
          </p>
          <p className="mt-2">{data.footerNote}</p>
        </footer>
      </div>
    </section>
  );
}
