import { motion } from 'framer-motion';
import type { ChatLine } from '../data/storyData';

interface GentleApologyCardProps {
  exchange: ChatLine[];
  line: string;
}

/**
 * Super light, compact smile-back moment over the soft pastel-indigo 3D mist.
 * Just the cute 4-bubble exchange + one warm smiling line.
 */
export function GentleApologyCard({ exchange, line }: GentleApologyCardProps) {
  return (
    <section
      id="stage-smile-back"
      className="pointer-events-none relative flex min-h-[82svh] w-full items-center justify-center px-5 py-16 sm:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto w-full max-w-sm rounded-3xl border border-ivory/16 bg-[#171E33]/58 p-6 text-ivory shadow-[0_22px_50px_-18px_rgba(6,8,18,0.52)] backdrop-blur-md sm:p-7"
      >
        <div className="space-y-2.5">
          {exchange.map((msg, idx) => {
            const isTam = msg.sender === 'tam';
            return (
              <div
                key={idx}
                className={`flex flex-col ${isTam ? 'items-start' : 'items-end'}`}
              >
                <span className="mb-0.5 px-1 text-[10px] text-ivory-muted/70">
                  {msg.label}
                </span>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-sm leading-snug ${
                    isTam
                      ? 'rounded-tl-sm border border-ivory/15 bg-white/10 text-ivory'
                      : 'rounded-tr-sm border border-champagne/25 bg-champagne/18 text-champagne-bright'
                  }`}
                >
                  <span>{msg.text}</span>
                  {msg.emoji && (
                    <span className="ml-1.5" aria-hidden="true">
                      {msg.emoji}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="my-5 h-px w-full bg-ivory/12" aria-hidden="true" />

        <p className="text-center font-letter text-[0.95rem] italic leading-relaxed text-ivory/92">
          {line}
        </p>
      </motion.div>
    </section>
  );
}
