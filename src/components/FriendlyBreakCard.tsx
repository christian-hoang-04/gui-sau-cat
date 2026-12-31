import { motion } from 'framer-motion';
import { Film } from 'lucide-react';

interface FriendlyBreakCardProps {
  quote: string;
  line: string;
  cinemaButton: string;
  onOpenCinema: () => void;
}

/**
 * Cheerful, breezy, zero-baggage smile card floating at `#stage-smile-back`.
 */
export function FriendlyBreakCard({
  quote,
  line,
  cinemaButton,
  onOpenCinema,
}: FriendlyBreakCardProps) {
  return (
    <section
      id="stage-smile-back"
      className="pointer-events-none relative flex min-h-[78svh] w-full items-center justify-center px-5 py-16 sm:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto flex w-full max-w-md flex-col items-center rounded-3xl border border-ivory/22 bg-[#23203A]/56 px-6 py-8 text-center text-ivory shadow-[0_22px_52px_-18px_rgba(14,12,28,0.48)] backdrop-blur-md sm:px-8 sm:py-10"
      >
        <p className="font-display text-lg font-medium italic leading-snug text-champagne-bright sm:text-xl">
          {quote}
        </p>

        <div className="my-5 h-px w-14 bg-ivory/18" aria-hidden="true" />

        <p className="max-w-sm font-letter text-[0.98rem] leading-relaxed text-ivory/92">
          {line}
        </p>

        <button
          type="button"
          onClick={onOpenCinema}
          className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-champagne/40 bg-champagne/14 px-5 py-2.5 text-sm font-medium text-champagne-bright backdrop-blur-md transition-all hover:scale-[1.03] hover:border-champagne/65 hover:bg-champagne/22 active:scale-95"
        >
          <Film className="h-4 w-4" aria-hidden="true" />
          <span>{cinemaButton}</span>
        </button>
      </motion.div>
    </section>
  );
}
