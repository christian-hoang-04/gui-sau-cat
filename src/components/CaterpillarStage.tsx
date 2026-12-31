import { AnimatePresence, motion } from 'framer-motion';
import type { GratitudeNote } from '../data/storyData';

interface CaterpillarStageProps {
  title: string;
  feedButton: string;
  activeSpeech: string | null;
  feedCount: number;
  onFeed: () => void;
  notes: GratitudeNote[];
}

/**
 * Wide-open stage framing the smiling 3D `sâu cát` caterpillar & 3D strawberry matcha cup,
 * followed by 3 ultra-clean editorial lines of gratitude & what he learned from her.
 * Zero stat boxes, zero SaaS pills.
 */
export function CaterpillarStage({
  title,
  feedButton,
  activeSpeech,
  feedCount,
  onFeed,
  notes,
}: CaterpillarStageProps) {
  return (
    <section
      id="stage-caterpillar"
      className="pointer-events-none relative flex min-h-[125svh] w-full flex-col justify-between px-6 pb-20 pt-20 sm:px-8 sm:pt-24"
    >
      {/* Top quiet heading + speech bubble */}
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
          className="font-script text-[2.2rem] font-semibold text-ink sm:text-[2.7rem]"
          style={{ lineHeight: 1.28 }}
        >
          <span className="wavy-rose-underline">{title}</span>
        </motion.h2>

        <div className="mt-4 flex min-h-[44px] items-center justify-center">
          <AnimatePresence mode="wait">
            {activeSpeech && (
              <motion.div
                key={`${feedCount}-${activeSpeech}`}
                initial={{ opacity: 0, y: 8, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-full border border-ink/12 bg-[#FFFBF5]/85 px-5 py-1.5 font-letter text-sm text-ink shadow-sm backdrop-blur-md"
                role="status"
                aria-live="polite"
              >
                {activeSpeech}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Wide clear window showcasing the 3D caterpillar & matcha cup */}
      <div className="h-[34svh] sm:h-[38svh]" aria-hidden="true" />

      {/* Feed button + 3 quiet editorial hairline notes */}
      <div className="mx-auto flex w-full max-w-xl flex-col items-center">
        <button
          type="button"
          onClick={onFeed}
          className="pointer-events-auto inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-rosewax/35 bg-gradient-to-b from-[#FFF6F2]/92 to-[#F8E4E6]/88 px-7 py-3 text-sm font-medium text-rosewax-dark shadow-[0_14px_34px_-12px_rgba(169,79,98,0.32)] backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:border-rosewax/55 active:scale-95"
        >
          <span>{feedButton}</span>
        </button>

        {/* Quiet paper-like hairline editorial notes (NO SaaS card grid, NO stats) */}
        <div className="mt-16 w-full divide-y divide-ink/14 border-y border-ink/14 bg-[#FFFBF5]/48 px-6 backdrop-blur-sm sm:px-8">
          {notes.map((note, idx) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: idx * 0.08 }}
              className="py-5 text-center sm:py-6"
            >
              <p className="font-script text-xl text-rosewax">{note.label}</p>
              <p className="mx-auto mt-1.5 max-w-md font-letter text-[0.98rem] leading-relaxed text-ink">
                {note.text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
