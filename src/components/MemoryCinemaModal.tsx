import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, RotateCcw, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import type { CinemaSceneItem } from '../data/storyData';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface MemoryCinemaModalProps {
  isOpen: boolean;
  scenes: CinemaSceneItem[];
  replayLabel: string;
  toFireworksLabel: string;
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
  onReactionSound: () => void;
  onClose: () => void;
  onGoToFireworks: () => void;
}

interface FloatingReaction {
  id: number;
  emoji: string;
  offsetRight: number;
  driftX: number;
}

const REACTION_EMOJIS = ['🥺', '🍓', '✨'] as const;

/**
 * Interactive 35mm Short Film Screen — "cuốn phim nhỏ · gửi sâu cát".
 * - 7 choreographed scenes across all 6 real photos (zero stats/timestamps/slop).
 * - Ken Burns gentle slow-zoom/pan, warm 35mm film grain & vignette.
 * - Tappable top segmented progress bars, Play/Pause, opt-in Music toggle,
 *   and live floating reaction emojis (`🥺`, `🍓`, `✨`).
 * - Accessible `aria-modal="true"` dialog with Escape, Tab focus trap & restoration.
 */
export function MemoryCinemaModal({
  isOpen,
  scenes,
  replayLabel,
  toFireworksLabel,
  isAudioPlaying,
  onToggleAudio,
  onReactionSound,
  onClose,
  onGoToFireworks,
}: MemoryCinemaModalProps) {
  const reducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const skipFocusRestoreRef = useRef(false);
  const reactionIdRef = useRef(0);
  const reactionTimersRef = useRef<number[]>([]);

  const [sceneIndex, setSceneIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sceneProgress, setSceneProgress] = useState(0);
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);

  const current = scenes[sceneIndex] ?? scenes[0];
  const isFinale = current?.kind === 'finale';

  // Lifecycle effect: capture/restore focus, lock body scroll, reset to scene 0 on open
  useEffect(() => {
    if (!isOpen) return;
    skipFocusRestoreRef.current = false;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    setSceneIndex(0);
    setSceneProgress(0);
    setPaused(false);
    setReactions([]);

    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);

    return () => {
      window.clearTimeout(focusTimer);
      reactionTimersRef.current.forEach((id) => window.clearTimeout(id));
      reactionTimersRef.current = [];
      document.body.style.overflow = prevOverflow;
      if (!skipFocusRestoreRef.current) {
        lastFocusedRef.current?.focus?.({ preventScroll: true });
      }
      skipFocusRestoreRef.current = false;
    };
  }, [isOpen]);

  // Keyboard Escape & Tab focus trap
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === ' ' && !isFinale && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === 'ArrowRight' && sceneIndex < scenes.length - 1) {
        e.preventDefault();
        setSceneIndex((i) => Math.min(scenes.length - 1, i + 1));
        setSceneProgress(0);
      } else if (e.key === 'ArrowLeft' && sceneIndex > 0) {
        e.preventDefault();
        setSceneIndex((i) => Math.max(0, i - 1));
        setSceneProgress(0);
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isFinale, sceneIndex, scenes.length, onClose]);

  // Smooth RAF-driven playback timer for current scene
  useEffect(() => {
    if (!isOpen || paused || isFinale || !current || current.durationMs <= 0) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = sceneProgress * current.durationMs;

    const tick = (now: number) => {
      const dt = Math.min(200, Math.max(0, now - lastTs));
      lastTs = now;
      elapsed += dt;
      const ratio = Math.min(1, elapsed / current.durationMs);
      setSceneProgress(ratio);

      if (ratio >= 1) {
        setSceneProgress(0);
        setSceneIndex((prev) => Math.min(scenes.length - 1, prev + 1));
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, paused, isFinale, sceneIndex, current, scenes.length]);

  const handleJump = useCallback((idx: number) => {
    setSceneIndex(Math.max(0, Math.min(scenes.length - 1, idx)));
    setSceneProgress(0);
  }, [scenes.length]);

  const handleReplay = useCallback(() => {
    setSceneIndex(0);
    setSceneProgress(0);
    setPaused(false);
  }, []);

  const handleReaction = useCallback(
    (emoji: string) => {
      onReactionSound();
      const id = ++reactionIdRef.current;
      const offsetRight = 18 + Math.random() * 76;
      const driftX = (Math.random() - 0.5) * 32;
      setReactions((prev) => [...prev.slice(-14), { id, emoji, offsetRight, driftX }]);

      const tid = window.setTimeout(() => {
        setReactions((prev) => prev.filter((item) => item.id !== id));
      }, 1950);
      reactionTimersRef.current.push(tid);
    },
    [onReactionSound]
  );

  return (
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="cuốn phim nhỏ gửi sâu cát"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[90] flex flex-col justify-between overflow-hidden bg-[#0A0B12] text-ivory"
          style={{
            paddingTop: 'max(0.9rem, env(safe-area-inset-top))',
            paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            paddingLeft: 'max(0.9rem, env(safe-area-inset-left))',
            paddingRight: 'max(0.9rem, env(safe-area-inset-right))',
          }}
        >
          {/* Warm subtle 35mm grain + theater vignette */}
          <div className="film-grain-35mm pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 85% 75% at 50% 45%, rgba(232,201,143,0.08) 0%, rgba(10,11,18,0.62) 68%, rgba(4,5,10,0.92) 100%)',
            }}
            aria-hidden="true"
          />

          {/* Top segmented progress bars + control buttons */}
          <div className="relative z-20 mx-auto w-full max-w-3xl">
            <div className="mb-3 flex items-center gap-1.5" role="tablist" aria-label="chuyển cảnh phim">
              {scenes.map((scene, idx) => {
                const fill =
                  idx < sceneIndex ? 1 : idx === sceneIndex ? (isFinale ? 1 : sceneProgress) : 0;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === sceneIndex}
                    aria-label={`cảnh ${idx + 1}: ${scene.caption}`}
                    onClick={() => handleJump(idx)}
                    className="flex min-h-[44px] -my-2 flex-1 items-center py-2.5"
                  >
                    <span className="block h-[3px] w-full overflow-hidden rounded-full bg-ivory/22">
                      <span
                        className="block h-full origin-left rounded-full bg-gradient-to-r from-champagne-bright to-rosewax-blush"
                        style={{ transform: `scaleX(${fill.toFixed(4)})` }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {!isFinale && (
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? 'tiếp tục phim' : 'tạm dừng phim'}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-ivory/18 bg-white/10 text-ivory backdrop-blur-md transition-colors hover:border-champagne/50 active:scale-95"
                  >
                    {paused ? (
                      <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
                    ) : (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={onToggleAudio}
                  aria-pressed={isAudioPlaying}
                  aria-label={isAudioPlaying ? 'tắt nhạc phim' : 'mở nhạc phim'}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium backdrop-blur-md transition-colors active:scale-95 ${
                    isAudioPlaying
                      ? 'border-champagne/45 bg-champagne/18 text-champagne-bright'
                      : 'border-ivory/18 bg-white/10 text-ivory/90 hover:border-champagne/40'
                  }`}
                >
                  {isAudioPlaying ? (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">
                    {isAudioPlaying ? 'đang phát' : 'mở nhạc'}
                  </span>
                </button>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="đóng phim"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-ivory/20 bg-white/10 text-ivory backdrop-blur-md transition-colors hover:border-champagne/50 hover:bg-champagne/20 active:scale-95"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Center 35mm Cinema Stage */}
          <div className="relative z-10 my-3 flex min-h-0 flex-1 items-center justify-center px-2">
            <AnimatePresence mode="wait">
              {current.kind === 'title' && (
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: reducedMotion ? 0.25 : 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="text-center"
                >
                  <div className="mx-auto mb-5 h-px w-12 bg-champagne/50" aria-hidden="true" />
                  <h2
                    className="font-display font-medium italic text-ivory"
                    style={{ fontSize: 'clamp(2rem, 7vw, 3.8rem)', lineHeight: 1.28 }}
                  >
                    {current.title}
                  </h2>
                  <p className="mt-3 font-script text-3xl text-champagne-bright sm:text-4xl">
                    {current.caption}
                  </p>
                  <div className="mx-auto mt-5 h-px w-12 bg-champagne/50" aria-hidden="true" />
                </motion.div>
              )}

              {current.kind === 'single' && current.src && (
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: reducedMotion ? 0.25 : 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="flex max-h-[60svh] w-full max-w-3xl items-center justify-center overflow-hidden"
                >
                  <motion.div
                    initial={reducedMotion ? undefined : { scale: 1.0 }}
                    animate={
                      reducedMotion
                        ? undefined
                        : paused
                          ? undefined
                          : { scale: 1.07, y: -6 }
                    }
                    transition={{ duration: current.durationMs / 1000, ease: 'linear' }}
                    className={
                      current.compact
                        ? 'rounded-2xl border-[10px] border-[#FBF4EC] bg-[#FBF4EC] shadow-[0_28px_70px_rgba(0,0,0,0.72)]'
                        : 'overflow-hidden rounded-2xl border border-champagne/25 shadow-[0_28px_70px_rgba(0,0,0,0.75)]'
                    }
                  >
                    <img
                      src={current.src}
                      alt={current.alt || current.caption}
                      className={
                        current.compact
                          ? 'max-h-[290px] w-auto max-w-[min(78vw,290px)] rounded-lg object-contain'
                          : 'max-h-[58svh] w-auto max-w-[min(88vw,760px)] object-contain'
                      }
                    />
                  </motion.div>
                </motion.div>
              )}

              {current.kind === 'diptych' && current.src && current.srcB && (
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: reducedMotion ? 0.25 : 0.65 }}
                  className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7"
                >
                  <motion.div
                    initial={reducedMotion ? undefined : { rotate: -3, scale: 0.98 }}
                    animate={reducedMotion ? undefined : { rotate: -2, scale: 1.03 }}
                    transition={{ duration: current.durationMs / 1000, ease: 'linear' }}
                    className="rounded-2xl border-[8px] border-[#FBF4EC] bg-[#FBF4EC] shadow-[0_24px_60px_rgba(0,0,0,0.68)]"
                  >
                    <img
                      src={current.src}
                      alt={current.alt || current.caption}
                      className="h-[min(36svh,245px)] w-[min(36svh,245px)] rounded-lg object-cover"
                    />
                  </motion.div>
                  <motion.div
                    initial={reducedMotion ? undefined : { rotate: 3, scale: 0.98 }}
                    animate={reducedMotion ? undefined : { rotate: 2, scale: 1.03 }}
                    transition={{ duration: current.durationMs / 1000, ease: 'linear' }}
                    className="rounded-2xl border-[8px] border-[#FBF4EC] bg-[#FBF4EC] shadow-[0_24px_60px_rgba(0,0,0,0.68)]"
                  >
                    <img
                      src={current.srcB}
                      alt={current.altB || current.caption}
                      className="h-[min(36svh,245px)] w-[min(36svh,245px)] rounded-lg object-cover"
                    />
                  </motion.div>
                </motion.div>
              )}

              {current.kind === 'finale' && (
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="mx-auto flex max-w-md flex-col items-center text-center"
                >
                  <Sparkles className="mb-4 h-7 w-7 text-champagne-bright" aria-hidden="true" />
                  <h2
                    className="font-display font-medium italic text-ivory"
                    style={{ fontSize: 'clamp(1.65rem, 5.2vw, 2.5rem)', lineHeight: 1.32 }}
                  >
                    {current.caption}
                  </h2>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => {
                        skipFocusRestoreRef.current = true;
                        onGoToFireworks();
                      }}
                      className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-champagne/60 bg-gradient-to-b from-champagne/30 to-rosewax/25 px-7 py-3 text-sm font-medium text-champagne-bright shadow-[0_14px_38px_-12px_rgba(232,201,143,0.45)] transition-transform hover:scale-[1.03] active:scale-95"
                    >
                      <span>{toFireworksLabel}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleReplay}
                      className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-ivory/22 bg-white/10 px-6 py-3 text-sm font-medium text-ivory transition-colors hover:border-ivory/45 active:scale-95"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>{replayLabel}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom subtitle + live floating reaction buttons */}
          <div className="relative z-20 mx-auto flex w-full max-w-3xl items-end justify-between gap-4">
            <div className="min-h-[52px] flex-1 text-center sm:text-left">
              {current.kind !== 'title' && current.kind !== 'finale' && (
                <AnimatePresence mode="wait">
                  <motion.p
                    key={current.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.38 }}
                    className="font-letter text-[0.98rem] italic leading-relaxed text-ivory/95 sm:text-[1.1rem]"
                  >
                    {current.caption}
                  </motion.p>
                </AnimatePresence>
              )}
            </div>

            <div className="relative flex shrink-0 items-center gap-1.5">
              {/* Floating drifting emoji particles */}
              {!reducedMotion &&
                reactions.map((r) => (
                  <span
                    key={r.id}
                    aria-hidden="true"
                    className="animate-cinema-reaction pointer-events-none fixed bottom-20 z-30 text-2xl drop-shadow"
                    style={{
                      right: `${r.offsetRight}px`,
                      ['--drift-x' as string]: `${r.driftX}px`,
                    }}
                  >
                    {r.emoji}
                  </span>
                ))}

              {REACTION_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleReaction(emoji)}
                  aria-label={`thả cảm xúc ${emoji}`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-ivory/18 bg-white/10 text-lg backdrop-blur-md transition-transform hover:scale-110 hover:bg-white/18 active:scale-90"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
