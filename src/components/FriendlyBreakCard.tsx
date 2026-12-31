import { motion } from 'framer-motion';

interface FriendlyBreakCardProps {
  quote: string;
  line: string;
}

/**
 * Cheerful, breezy, zero-baggage smile card floating at `#stage-smile-back`.
 */
export function FriendlyBreakCard({ quote, line }: FriendlyBreakCardProps) {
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
      </motion.div>
    </section>
  );
}
