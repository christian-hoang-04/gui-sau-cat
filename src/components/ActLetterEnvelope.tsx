import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LockOpen, Mail, RotateCcw, Sparkles } from 'lucide-react';
import type { StoryData } from '../data/storyData';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ActLetterEnvelopeProps {
  section: StoryData['letterSection'];
  letter: StoryData['letter'];
  onSealBreak?: () => void;
}

const HOLD_DURATION_MS = 600;
const RING_RADIUS = 33;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * Act 5 — Tactile Parchment Envelope & Wax-Seal NYE Letter Reveal.
 * - Burgundy wax seal (#6E1F2E) with gold emboss (#C9A462).
 * - Supports BOTH instant single tap AND ~600ms press-and-hold ring fill.
 * - 3D triangular flap opening (`rotateX(180deg)`) + rising parchment letter in Lora.
 * - Interactive hidden P.S. reveal + Dancing Script sign-off.
 */
export function ActLetterEnvelope({
  section,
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
      if (reducedMotion) {
        return 'opened';
      }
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
    // Allow effortless single tap OR completed press-and-hold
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
      id="act-letter"
      className="relative w-full overflow-x-clip px-5 py-24 sm:px-8 sm:py-32"
      style={{
        background:
          'radial-gradient(ellipse 70% 55% at 50% 42%, rgba(92, 54, 42, 0.28) 0%, #18141E 58%, #0E111A 100%)',
      }}
    >
      <div className="relative z-10 mx-auto max-w-2xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 text-center sm:mb-16"
        >
          <p className="mb-3 text-xs font-medium tracking-[0.18em] text-champagne uppercase">
            {section.eyebrow}
          </p>
          <h2
            className="font-display font-medium text-ivory"
            style={{
              fontSize: 'clamp(1.85rem, 5.2vw, 3rem)',
              lineHeight: 1.28,
            }}
          >
            {section.title}
          </h2>
          <p className="mx-auto mt-4 max-w-lg font-letter text-base text-ivory-muted">
            {section.lead}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {phase !== 'opened' ? (
            <motion.div
              key="envelope-stage"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: reducedMotion ? 0.2 : 0.45 }}
              className="mx-auto flex max-w-[420px] flex-col items-center"
            >
              {/* Tactile Parchment Envelope */}
              <div className="envelope-perspective relative w-full">
                <div className="paper-texture relative h-[250px] w-full overflow-visible rounded-xl border border-parchment-edge shadow-envelope sm:h-[272px]">
                  {/* Envelope inner warm lining visible when flap opens */}
                  <div
                    className="absolute inset-0 overflow-hidden rounded-xl"
                    style={{
                      background:
                        'linear-gradient(180deg, #E8DCC7 0%, #F7F1E6 48%, #EFE4D0 100%)',
                    }}
                  >
                    {/* Subtle peeking top of folded letter */}
                    <motion.div
                      animate={
                        phase === 'opening'
                          ? { y: -62, opacity: 1 }
                          : { y: 0, opacity: 0.85 }
                      }
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      className="mx-auto mt-6 flex h-[170px] w-[86%] flex-col items-center rounded-t-md border border-parchment-edge/80 bg-[#FBF7F0] px-6 pt-6 text-center shadow-sm"
                    >
                      <span className="font-display text-xs tracking-[0.2em] text-espresso-muted uppercase">
                        {letter.dateLine}
                      </span>
                      <div className="mt-3 h-px w-16 bg-espresso/15" />
                      <p className="mt-3 font-letter text-sm italic text-espresso/75">
                        {letter.salutation}
                      </p>
                    </motion.div>

                    {/* Side and bottom envelope folds */}
                    <svg
                      viewBox="0 0 420 272"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      aria-hidden="true"
                    >
                      <polygon
                        points="0,0 210,152 0,272"
                        fill="#EFE5D4"
                        stroke="#DFD2BC"
                        strokeWidth="1"
                      />
                      <polygon
                        points="420,0 210,152 420,272"
                        fill="#EAE0CC"
                        stroke="#DFD2BC"
                        strokeWidth="1"
                      />
                      <polygon
                        points="0,272 210,136 420,272"
                        fill="#F4ECE0"
                        stroke="#DFD2BC"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>

                  {/* Top 3D Triangular Flap */}
                  <motion.div
                    animate={
                      phase === 'opening' ? { rotateX: 180 } : { rotateX: 0 }
                    }
                    transition={{
                      duration: reducedMotion ? 0.15 : 0.62,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="envelope-flap-3d pointer-events-none absolute inset-x-0 top-0 z-10 h-[58%]"
                  >
                    <svg
                      viewBox="0 0 420 158"
                      preserveAspectRatio="none"
                      className="h-full w-full drop-shadow-[0_6px_12px_rgba(43,35,32,0.18)]"
                      aria-hidden="true"
                    >
                      <polygon
                        points="0,0 420,0 210,154"
                        fill="#F7F1E6"
                        stroke="#DFD2BC"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </motion.div>

                  {/* Recipient label on lower flap */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 px-6 text-center">
                    <p className="text-[10px] font-medium tracking-[0.2em] text-espresso-muted uppercase">
                      {letter.envelopeTitle}
                    </p>
                    <p className="mt-0.5 font-script text-[1.7rem] leading-tight text-espresso">
                      {letter.envelopeRecipient}
                    </p>
                  </div>

                  {/* Interactive Burgundy Wax Seal (#6E1F2E + #C9A462 gold emboss) */}
                  <button
                    type="button"
                    aria-label="Mở dấu sáp đọc lá thư"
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
                    {/* Press-and-hold radial SVG ring */}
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
                        stroke="rgba(201,164,98,0.28)"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx="38"
                        cy="38"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="#E8C98F"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={RING_CIRCUMFERENCE}
                        strokeDashoffset={strokeDashoffset}
                      />
                    </svg>

                    {/* Wax seal disc */}
                    <motion.span
                      animate={
                        phase === 'opening'
                          ? { scale: 1.18, opacity: 0, rotate: -14 }
                          : { scale: holdProgress > 0 ? 0.94 : 1, opacity: 1 }
                      }
                      transition={{ duration: 0.35 }}
                      className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full border border-wax-emboss/55 bg-gradient-to-br from-[#8B293C] via-wax to-wax-dark shadow-[0_8px_20px_rgba(30,10,14,0.55),inset_0_2px_4px_rgba(255,220,210,0.22)] transition-transform duration-300 group-hover:scale-105"
                    >
                      <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-wax-emboss/45">
                        <Mail
                          className="h-5 w-5 text-champagne-bright drop-shadow"
                          aria-hidden="true"
                        />
                      </span>
                    </motion.span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={openEnvelope}
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-champagne/25 bg-champagne/10 px-5 py-2 text-xs font-medium tracking-wide text-champagne-bright transition-colors hover:border-champagne/50 hover:bg-champagne/15"
              >
                <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{letter.sealHint}</span>
              </button>
            </motion.div>
          ) : (
            <motion.article
              key="opened-letter"
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0.25 : 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="paper-texture relative mx-auto rounded-2xl border border-parchment-edge px-6 py-9 text-espresso shadow-envelope sm:px-12 sm:py-12"
            >
              {/* Top letter accent */}
              <div className="mb-7 flex items-center justify-between gap-4 border-b border-espresso/12 pb-4">
                <span className="text-[11px] font-medium tracking-[0.16em] text-espresso-muted uppercase">
                  {letter.eyebrow}
                </span>
                <span className="shrink-0 font-letter text-xs italic text-espresso-muted">
                  {letter.dateLine}
                </span>
              </div>

              {/* Salutation */}
              <p className="mb-5 font-display text-xl font-medium italic text-wax sm:text-2xl">
                {letter.salutation}
              </p>

              {/* Immediately readable Lora letter paragraphs with gentle fade-in */}
              <div className="space-y-4 font-letter text-[1rem] leading-[1.82] text-espresso sm:text-[1.06rem]">
                {letter.paragraphs.map((paragraph, idx) => (
                  <motion.p
                    key={idx}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.55,
                      delay: reducedMotion ? 0 : Math.min(idx * 0.14, 0.7),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>

              {/* Closing & Dancing Script signature */}
              <motion.div
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: reducedMotion ? 0 : 0.65 }}
                className="mt-9 text-right"
              >
                <p className="font-letter text-sm italic text-espresso-muted">
                  {letter.closing}
                </p>
                <p className="mt-2 font-script text-3xl font-semibold text-wax sm:text-4xl">
                  {letter.signature}
                </p>
              </motion.div>

              {/* Interactive Hidden P.S. Reveal Note */}
              <div className="mt-9 border-t border-dashed border-espresso/20 pt-6">
                <AnimatePresence mode="wait">
                  {!psRevealed ? (
                    <motion.button
                      key="ps-btn"
                      type="button"
                      onClick={() => setPsRevealed(true)}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-wax/25 bg-wax/[0.06] px-4 py-2.5 text-sm font-medium text-wax transition-colors hover:border-wax/45 hover:bg-wax/[0.11] active:scale-[0.99]"
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>{letter.psTriggerLabel}</span>
                    </motion.button>
                  ) : (
                    <motion.div
                      key="ps-body"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45 }}
                      className="rounded-xl border border-champagne/45 bg-[#FFFBF2] px-5 py-4 text-center"
                    >
                      <p className="text-[11px] font-semibold tracking-[0.16em] text-wax uppercase">
                        {letter.psTitle}
                      </p>
                      <p className="mt-1.5 font-letter text-[0.96rem] italic leading-relaxed text-espresso">
                        {letter.psText}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Subtle re-seal control */}
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-medium text-espresso-muted transition-colors hover:text-espresso"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Gấp lại phong bì</span>
                </button>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
