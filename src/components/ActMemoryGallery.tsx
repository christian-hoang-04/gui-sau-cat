import { motion } from 'framer-motion';
import { Expand, ArrowRight, Pin } from 'lucide-react';
import type { GalleryMemory, PinnedKeepsake, StoryData } from '../data/storyData';
import { SafeImage } from './SafeImage';

interface ActMemoryGalleryProps {
  intro: StoryData['galleryIntro'];
  memories: GalleryMemory[];
  keepsakes: PinnedKeepsake[];
  onSelectMemory: (index: number) => void;
}

/**
 * Act 3 — Polaroid / Filmstrip Memory Gallery + Pinned Messenger Keepsakes.
 * - Mobile: horizontal snap-scrolling filmstrip with next-card peek.
 * - Desktop: staggered tilted Polaroid grid (3 balanced portraits) with translucent tape corners.
 */
export function ActMemoryGallery({
  intro,
  memories,
  keepsakes,
  onSelectMemory,
}: ActMemoryGalleryProps) {
  return (
    <section
      id="act-gallery"
      className="relative w-full overflow-x-clip py-20 sm:py-28"
      style={{
        background:
          'linear-gradient(180deg, #18141E 0%, #1C1620 55%, #18141E 100%)',
      }}
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-10 max-w-2xl text-center sm:mb-16"
        >
          <p className="mb-3 text-xs font-medium tracking-[0.18em] text-champagne uppercase">
            {intro.eyebrow}
          </p>
          <h2
            className="font-display font-medium text-ivory"
            style={{
              fontSize: 'clamp(1.85rem, 5.2vw, 3rem)',
              lineHeight: 1.28,
            }}
          >
            {intro.title}
          </h2>
          <p className="mt-4 font-letter text-base text-ivory-muted sm:text-lg">
            {intro.lead}
          </p>

          {/* Subtle mobile swipe cue */}
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-champagne/80 md:hidden">
            <span>{intro.mobileHint}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </p>
        </motion.div>
      </div>

      {/* Mobile horizontal snap filmstrip with next-card peek */}
      <div className="filmstrip-scroll relative z-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-8 pt-4 md:hidden">
        {memories.map((memory, idx) => (
          <div
            key={memory.id}
            className="w-[78vw] max-w-[300px] shrink-0 snap-center"
          >
            <PolaroidCard
              memory={memory}
              index={idx}
              onClick={() => onSelectMemory(idx)}
            />
          </div>
        ))}
        {/* Trailing peek spacer */}
        <div className="w-2 shrink-0" aria-hidden="true" />
      </div>

      {/* Desktop staggered tilted Polaroid grid */}
      <div className="relative z-10 mx-auto hidden max-w-5xl items-center gap-x-8 gap-y-12 px-8 pt-4 md:grid md:grid-cols-3">
        {memories.map((memory, idx) => (
          <motion.div
            key={memory.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.65,
              delay: idx * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={idx === 1 ? 'md:mt-6' : ''}
          >
            <PolaroidCard
              memory={memory}
              index={idx}
              onClick={() => onSelectMemory(idx)}
            />
          </motion.div>
        ))}
      </div>

      {/* Pinned Messenger Keepsakes strip */}
      {keepsakes.length > 0 && (
        <div className="relative z-10 mx-auto mt-16 max-w-5xl px-5 sm:mt-24 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8 text-center"
          >
            <p className="mb-2 text-[11px] font-medium tracking-[0.18em] text-champagne/85 uppercase">
              {intro.keepsakesEyebrow}
            </p>
            <h3
              className="font-display font-medium text-ivory"
              style={{
                fontSize: 'clamp(1.45rem, 3.8vw, 2.05rem)',
                lineHeight: 1.3,
              }}
            >
              <span className="wavy-gold-underline">{intro.keepsakesTitle}</span>
            </h3>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2">
            {keepsakes.map((pin, idx) => {
              const accentClass =
                pin.accent === 'rose'
                  ? 'border-rosegold/28 bg-[#22171D]/65'
                  : pin.accent === 'mist'
                    ? 'border-storm-mist/25 bg-[#151A25]/65'
                    : 'border-champagne/26 bg-[#1C1621]/65';
              const badgeColor =
                pin.accent === 'rose'
                  ? 'text-rosegold-bright'
                  : pin.accent === 'mist'
                    ? 'text-storm-mist'
                    : 'text-champagne-bright';

              return (
                <motion.article
                  key={pin.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`rounded-2xl border p-5 backdrop-blur-md transition-colors hover:border-champagne/45 ${accentClass}`}
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium tracking-[0.08em] uppercase ${badgeColor}`}
                    >
                      <Pin className="h-3 w-3 rotate-45" aria-hidden="true" />
                      <span>{pin.badge}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-ivory-muted/75">
                      {pin.date}
                    </span>
                  </div>
                  <p className="font-letter text-[1.06rem] font-medium italic leading-snug text-ivory">
                    {pin.quote}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-ivory-muted">
                    {pin.context}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

interface PolaroidCardProps {
  memory: GalleryMemory;
  index: number;
  onClick: () => void;
}

function PolaroidCard({ memory, index, onClick }: PolaroidCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Mở ảnh: ${memory.title} (${memory.date})`}
      style={{
        ['--polaroid-tilt' as string]: `${memory.tiltDeg}deg`,
      }}
      className="group relative block w-full origin-center rounded-[4px] bg-parchment p-3 pb-5 text-left text-espresso shadow-polaroid transition-all duration-300 ease-out [transform:rotate(var(--polaroid-tilt))] hover:z-10 hover:-translate-y-2 hover:shadow-polaroid-hover hover:[transform:rotate(0deg)] focus-visible:z-10 focus-visible:[transform:rotate(0deg)] active:scale-[0.98]"
    >
      {/* Translucent masking tape strip */}
      <span
        className={`polaroid-tape pointer-events-none absolute -top-2.5 h-5 w-16 rounded-[1px] ${
          index % 2 === 0
            ? 'left-1/2 -translate-x-1/2 -rotate-2'
            : 'left-1/2 -translate-x-1/2 rotate-2'
        }`}
        aria-hidden="true"
      />

      {/* Photo inside Polaroid window */}
      <div className="relative overflow-hidden rounded-[2px] bg-[#1F1A1D]">
        <SafeImage
          photo={memory.photo}
          tone="warm"
          imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span
          className="absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-ivory/90 backdrop-blur-sm transition-opacity md:opacity-0 md:group-hover:opacity-100"
          aria-hidden="true"
        >
          <Expand className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* Polaroid margin details */}
      <div className="mt-3.5 px-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-[0.98rem] font-semibold leading-snug text-espresso">
            {memory.title}
          </h3>
          <span className="shrink-0 text-[10px] font-medium tracking-[0.06em] text-espresso-muted uppercase tabular-nums">
            {memory.date}
          </span>
        </div>
        {memory.handwrittenNote ? (
          <p className="mt-1 font-script text-lg leading-snug text-wax/90">
            {memory.handwrittenNote}
          </p>
        ) : (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-espresso-muted">
            {memory.caption}
          </p>
        )}
      </div>
    </button>
  );
}
