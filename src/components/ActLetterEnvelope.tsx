import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Sparkles, Mail } from 'lucide-react';
import type { StoryData } from '../data/storyData';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ActLetterEnvelopeProps {
  letter: StoryData['letter'];
  onSealBreak?: () => void;
}

const HOLD_DURATION_MS = 600;
const RING_RADIUS = 33;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * Tactile blush-cream linen envelope + rose wax seal floating over twilight indigo.
 * Supports single tap, ~600ms hold ring, keyboard, and screen-reader onClick.
 */
export function ActLetterEnvelope({
  letter,
  onSealBreak,
}: ActLetterEnvelopeProps) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'opened'>('sealed');
  const [holdProgress, setHoldProgress] = useState(0);
  const [psRevealed, setPsRevealed] = useState(false);

  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);
  const isHoldingRef = useRef(false);
  const openTimerRef = useRef<number | null>(null);

  const openEnvelope = useCallback(() => {
    setPhase((prev) => {
      if (prev !== 'sealed') return prev;
      onSealBreak?.();
      if (reducedMotion) return 'opened';
      openTimerRef.current = window.setTimeout(() => {
        setPhase('opened');
      }, 650);
      return 'opening';
    });
    setHoldProgress(0);
    isHoldingRef.current = false;
  }, [onSealBreak, reducedMotion]);

  const cancelHold = useCallback(() => {
    if (holdRafRef.current) {
      window.cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    isHoldingRef.current = false;
    setHoldProgress(0);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (phase !== 'sealed') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    isHoldingRef.current = true;
    holdStartRef.current = performance.now();

    const step = (now: number) => {
      if (!isHoldingRef.current) return;
      const elapsed = now - holdStartRef.current;
      const progress = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(progress);
      if (progress >= 1) {
        cancelHold();
        openEnvelope();
        return;
      }
      holdRafRef.current = window.requestAnimationFrame(step);
    };

    holdRafRef.current = window.requestAnimationFrame(step);
  };

  const handlePointerUp = () => {
    if (phase !== 'sealed') return;
    if (isHoldingRef.current) {
      cancelHold();
      openEnvelope();
    }
  };

  const handleReset = () => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    cancelHold();
    setPsRevealed(false);
    setPhase('sealed');
  };

  useEffect(() => {
    return () => {
      if (holdRafRef.current) window.cancelAnimationFrame(holdRafRef.current);
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - holdProgress);

  return (
    <section
      id="stage-letter"
      className="pointer-events-none relative flex min-h-[92svh] w-full flex-col items-center justify-center px-5 py-20 sm:px-8"
    >
      <div className="mx-auto w-full max-w-lg">
        <AnimatePresence mode="wait">
          {phase !== 'opened' ? (
            <motion.div
              key="envelope-stage"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: reducedMotion ? 0.2 : 0.45 }}
              className="pointer-events-auto mx-auto flex max-w-[380px] flex-col items-center"
            >
              <div className="envelope-perspective relative w-full">
                <div className="linen-paper relative h-[230px] w-full overflow-visible rounded-2xl border border-cream-edge shadow-envelope sm:h-[250px]">
                  <div
                    className="absolute inset-0 overflow-hidden rounded-2xl"
                    style={{
                      background:
                        'linear-gradient(180deg, #F0E3D7 0%, #FBF4EC 48%, #F6E9E2 100%)',
                    }}
                  >
                    <motion.div
                      animate={
                        phase === 'opening'
                          ? { y: -56, opacity: 1 }
                          : { y: 0, opacity: 0.88 }
                      }
                      transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
                      className="mx-auto mt-6 flex h-[150px] w-[86%] flex-col items-center rounded-t-md border border-cream-edge bg-[#FFFCF8] px-6 pt-7 text-center shadow-sm"
                    >
                      <p className="font-letter text-sm italic text-ink-soft">
                        {letter.salutation}
                      </p>
                    </motion.div>

                    <svg
                      viewBox="0 0 380 250"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      aria-hidden="true"
                    >
                      <polygon
                        points="0,0 190,140 0,250"
                        fill="#F5E9E0"
                        stroke="#E6D5C1"
                        strokeWidth="1"
                      />
                      <polygon
                        points="380,0 190,140 380,250"
                        fill="#F1E2DA"
                        stroke="#E6D5C1"
                        strokeWidth="1"
                      />
                      <polygon
                        points="0,250 190,126 380,250"
                        fill="#FAF1E8"
                        stroke="#E6D5C1"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>

                  <motion.div
                    animate={phase === 'opening' ? { rotateX: 180 } : { rotateX: 0 }}
                    transition={{
                      duration: reducedMotion ? 0.15 : 0.62,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="envelope-flap-3d pointer-events-none absolute inset-x-0 top-0 z-10 h-[58%]"
                  >
                    <svg
                      viewBox="0 0 380 146"
                      preserveAspectRatio="none"
                      className="h-full w-full drop-shadow-[0_6px_12px_rgba(68,42,46,0.14)]"
                      aria-hidden="true"
                    >
                      <polygon
                        points="0,0 380,0 190,140"
                        fill="#FBF4EC"
                        stroke="#E6D5C1"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </motion.div>

                  <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 px-6 text-center">
                    <p className="font-script text-[1.9rem] leading-tight text-ink">
                      {letter.envelopeRecipient}
                    </p>
                  </div>

                  {/* Rose Wax Seal */}
                  <button
                    type="button"
                    aria-label="mở dấu sáp đọc lá thư"
                    onClick={openEnvelope}
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={cancelHold}
                    onPointerCancel={cancelHold}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openEnvelope();
                      }
                    }}
                    disabled={phase !== 'sealed'}
                    className="group absolute left-1/2 top-[52%] z-20 flex h-[76px] w-[76px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-offset-4 active:scale-95"
                  >
                    <svg
                      className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                      viewBox="0 0 76 76"
                      aria-hidden="true"
                    >
                      <circle
                        cx="38"
                        cy="38"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="rgba(216,178,122,0.32)"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx="38"
                        cy="38"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="#F5DCA4"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={RING_CIRCUMFERENCE}
                        strokeDashoffset={strokeDashoffset}
                      />
                    </svg>

                    <motion.span
                      animate={
                        phase === 'opening'
                          ? { scale: 1.18, opacity: 0, rotate: -14 }
                          : { scale: holdProgress > 0 ? 0.94 : 1, opacity: 1 }
                      }
                      transition={{ duration: 0.35 }}
                      className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full border border-rosewax-gold/55 bg-gradient-to-br from-[#C16B7D] via-rosewax to-rosewax-dark shadow-[0_8px_22px_rgba(44,18,26,0.45),inset_0_2px_4px_rgba(255,232,235,0.3)] transition-transform duration-300 group-hover:scale-105"
                    >
                      <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-rosewax-gold/45">
                        <Mail className="h-5 w-5 text-[#FFF5EA] drop-shadow" aria-hidden="true" />
                      </span>
                    </motion.span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={openEnvelope}
                className="mt-5 inline-flex min-h-[44px] items-center px-4 text-xs font-medium text-champagne-bright/90 underline decoration-champagne/40 underline-offset-4 transition-colors hover:text-ivory"
              >
                {letter.sealHint}
              </button>
            </motion.div>
          ) : (
            <motion.article
              key="opened-letter"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0.2 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto linen-paper relative mx-auto rounded-3xl border border-cream-edge px-7 py-9 text-ink shadow-envelope sm:px-10 sm:py-11"
            >
              <p className="mb-5 font-display text-2xl font-medium italic text-rosewax">
                {letter.salutation}
              </p>

              <div className="space-y-4 font-letter text-[1.03rem] leading-[1.82] text-ink">
                {letter.sentences.map((sentence, idx) => (
                  <motion.p
                    key={idx}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: reducedMotion ? 0 : idx * 0.14,
                    }}
                  >
                    {sentence}
                  </motion.p>
                ))}
              </div>

              <p className="mt-7 text-right font-script text-3xl font-semibold text-rosewax">
                {letter.signature}
              </p>

              {/* Tiny playful P.S. */}
              <div className="mt-7 border-t border-dashed border-ink/16 pt-5 text-center">
                <AnimatePresence mode="wait">
                  {!psRevealed ? (
                    <motion.button
                      key="ps-btn"
                      type="button"
                      onClick={() => setPsRevealed(true)}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 px-4 text-sm font-medium text-rosewax underline decoration-rosewax/35 underline-offset-4 transition-colors hover:text-rosewax-dark"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{letter.psTrigger}</span>
                    </motion.button>
                  ) : (
                    <motion.p
                      key="ps-body"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                      className="font-letter text-[0.96rem] italic leading-relaxed text-ink-soft"
                    >
                      {letter.psText}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>gấp lại</span>
                </button>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
