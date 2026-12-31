import { motion } from 'framer-motion';
import { ChevronDown, Film } from 'lucide-react';

interface SweetHeroProps {
  title: string;
  subtitle: string;
  cinemaCta: string;
  scrollAriaLabel: string;
  onOpenCinema: () => void;
  onScrollNext: () => void;
}

/**
 * Quiet, uncluttered gallery opening over the sunlit 3D sky, smiling sun & drifting petals.
 * ZERO eyebrow pills — pure editorial typography and generous open space.
 */
export function SweetHero({
  title,
  subtitle,
  cinemaCta,
  scrollAriaLabel,
  onOpenCinema,
  onScrollNext,
}: SweetHeroProps) {
  return (
    <section
      id="stage-hero"
      className="pointer-events-none relative flex min-h-[100svh] w-full flex-col items-center justify-between px-6 pb-10 pt-24 text-center sm:px-10 sm:pb-12"
    >
      <div className="h-6" aria-hidden="true" />

      <div className="mx-auto flex max-w-lg flex-col items-center">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-medium tracking-tight text-ink"
          style={{
            fontSize: 'clamp(2.65rem, 9.5vw, 5.25rem)',
            lineHeight: 1.28,
          }}
        >
          <span className="inline-block py-1">{title}</span>
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.85, delay: 0.18 }}
          className="my-5 h-px w-12 bg-rosewax/40"
          aria-hidden="true"
        />

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-sm font-letter text-[1.04rem] leading-relaxed text-ink-soft sm:text-[1.15rem]"
        >
          {subtitle}
        </motion.p>

        {/* Quiet warm invitation to watch the 35mm short film */}
        <motion.button
          type="button"
          onClick={onOpenCinema}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.42 }}
          className="pointer-events-auto mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-full border border-rosewax/30 bg-[#FFF9F2]/75 px-5 py-2.5 text-sm font-medium text-rosewax-dark shadow-[0_10px_28px_-12px_rgba(169,79,98,0.28)] backdrop-blur-md transition-all hover:scale-[1.03] hover:border-rosewax/55 hover:bg-[#FFF9F2]/95 active:scale-95"
        >
          <Film className="h-4 w-4" aria-hidden="true" />
          <span>{cinemaCta}</span>
        </motion.button>
      </div>

      {/* Quiet minimal scroll arrow */}
      <motion.button
        type="button"
        onClick={onScrollNext}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.55 }}
        aria-label={scrollAriaLabel}
        className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full border border-ink/15 bg-[#FFF9F2]/55 text-ink/80 backdrop-blur-sm transition-colors hover:border-rosewax/40 hover:text-rosewax active:scale-95"
      >
        <ChevronDown className="animate-scroll-cue h-5 w-5" aria-hidden="true" />
      </motion.button>
    </section>
  );
}
