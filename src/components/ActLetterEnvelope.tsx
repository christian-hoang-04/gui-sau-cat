import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mail, RotateCcw } from 'lucide-react';
import type { LetterContent } from '../data/storyData';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ActLetterEnvelopeProps {
  letter: LetterContent;
}

const HOLD_DURATION_MS = 600;
const RING_RADIUS = 33;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * Clean minimal linen envelope + rose wax seal revealing ONLY the sender's exact letter.
 * Zero extra headers, zero P.S., zero filler text.
 */
export function ActLetterEnvelope({ letter }: ActLetterEnvelopeProps) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'opened'>('sealed');
  const [holdProgress, setHoldProgress] = useState(0);

  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);
  const isHoldingRef = useRef(false);
  const openTimerRef = useRef<number | null>(null);

  const openEnvelope = useCallback(() => {
    setPhase((prev) => {
      if (prev !== 'sealed') return prev;
      if (reducedMotion) return 'opened';
      openTimerRef.current = window.setTimeout(() => {
        setPhase('opened');
      }, 620);
      return 'opening';
    });
    setHoldProgress(0);
    isHoldingRef.current = false;
  }, [reducedMotion]);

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
      className="pointer-events-none relative flex min-h-[100svh] w-full flex-col items-center justify-center px-5 py-20 sm:px-8"
      aria-label="Personal letter"
    >
      <div className="pointer-events-auto mx-auto w-full max-w-[520px]">
        <AnimatePresence mode="wait">
          {phase !== 'opened' ? (
            <motion.div
              key="envelope-stage"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: reducedMotion ? 0.2 : 0.45 }}
              className="mx-auto flex max-w-[400px] flex-col items-center"
            >
              <div className="envelope-perspective relative w-full">
                <div className="linen-paper bg-[#FBF4EC] relative h-[238px] w-full overflow-visible rounded-2xl border border-[#DFCFC0] shadow-envelope sm:h-[258px]">
                  <div
                    className="absolute inset-0 overflow-hidden rounded-2xl"
                    style={{
                      background:
                        'linear-gradient(180deg, #F0E3D7 0%, #FAF2EA 50%, #F2E2DC 100%)',
                    }}
                  >
                    <motion.div
                      animate={
                        phase === 'opening'
                          ? { y: -58, opacity: 1 }
                          : { y: 0, opacity: 0.85 }
                      }
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      className="mx-auto mt-6 flex h-[155px] w-[86%] flex-col items-center rounded-t-md border border-[#E2D3C4] bg-[#FFFBF5] px-6 pt-7 text-center shadow-sm"
                    >
                      <p className="font-letter text-sm italic text-ink/75">
                        {letter.salutation}
                      </p>
                    </motion.div>

                    <svg
                      viewBox="0 0 400 258"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      aria-hidden="true"
                    >
                      <polygon
                        points="0,0 200,144 0,258"
                        fill="#F4E8DC"
                        stroke="#DFCFC0"
                        strokeWidth="1"
                      />
                      <polygon
                        points="400,0 200,144 400,258"
                        fill="#EFE1D6"
                        stroke="#DFCFC0"
                        strokeWidth="1"
                      />
                      <polygon
                        points="0,258 200,128 400,258"
                        fill="#FAF2EA"
                        stroke="#DFCFC0"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>

                  {/* Top 3D Flap */}
                  <motion.div
                    animate={phase === 'opening' ? { rotateX: 180 } : { rotateX: 0 }}
                    transition={{
                      duration: reducedMotion ? 0.15 : 0.6,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="envelope-flap-3d pointer-events-none absolute inset-x-0 top-0 z-10 h-[58%]"
                  >
                    <svg
                      viewBox="0 0 400 150"
                      preserveAspectRatio="none"
                      className="h-full w-full drop-shadow-[0_6px_12px_rgba(72,48,40,0.16)]"
                      aria-hidden="true"
                    >
                      <polygon
                        points="0,0 400,0 200,146"
                        fill="#FBF4EC"
                        stroke="#DFCFC0"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </motion.div>

                  {/* Recipient label on envelope */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 px-6 text-center">
                    <p className="font-script text-[1.95rem] leading-tight text-ink">
                      {letter.envelopeRecipient}
                    </p>
                  </div>

                  {/* Interactive Rose Wax Seal (tap, 600ms hold, Enter/Space, onClick) */}
                  <button
                    type="button"
                    aria-label="Open letter"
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
                    className="group absolute left-1/2 top-[52%] z-20 flex h-[76px] w-[76px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full active:scale-95"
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
                        stroke="rgba(229,185,172,0.34)"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx="38"
                        cy="38"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="#A94F62"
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
                      className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full border border-[#E5B9AC]/60 bg-gradient-to-br from-[#C46B7E] via-rosewax to-rosewax-dark shadow-[0_8px_20px_rgba(80,28,40,0.35),inset_0_2px_4px_rgba(255,228,224,0.28)] transition-transform duration-300 group-hover:scale-105"
                    >
                      <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[#F5D6CE]/45">
                        <Mail className="h-5 w-5 text-[#FFF8F2]" aria-hidden="true" />
                      </span>
                    </motion.span>
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.article
              key="opened-letter"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0.2 : 0.65,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="linen-paper bg-[#FBF4EC] relative mx-auto rounded-3xl border border-[#E6D5C1] px-7 py-9 text-[#241A18] shadow-[0_28px_70px_-14px_rgba(8,10,22,0.72),0_0_48px_-12px_rgba(255,226,184,0.26)] sm:px-11 sm:py-11"
              style={{ backgroundColor: '#FBF4EC' }}
            >
              <button
                type="button"
                onClick={handleReset}
                aria-label="Fold envelope"
                className="absolute right-3 top-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#5C4944]/75 transition-colors hover:bg-[#332724]/10 hover:text-[#241A18]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="mb-5 font-letter text-lg italic text-[#92364A] sm:text-xl">
                {letter.salutation}
              </p>

              <div className="space-y-4 font-letter text-[1.02rem] leading-[1.82] text-[#241A18] sm:text-[1.06rem]">
                {letter.paragraphs.map((paragraph, idx) => (
                  <motion.p
                    key={idx}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.48,
                      delay: reducedMotion ? 0 : idx * 0.14,
                    }}
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>

              <motion.p
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.55, delay: reducedMotion ? 0 : 0.6 }}
                className="mt-8 text-right font-script text-3xl font-semibold text-[#92364A]"
              >
                {letter.signature}
              </motion.p>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
