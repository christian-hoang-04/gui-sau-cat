import { motion } from 'framer-motion';
import type { GalleryPhoto } from '../data/storyData';

interface GalleryOverlayProps {
  photos: GalleryPhoto[];
  onSelectPhoto: (index: number) => void;
}

/**
 * Whisper-quiet single-line gallery captions synced to the 3D floating art arc.
 * Zero eyebrow pills, zero date badges — 80%+ open viewport for the 3D art frames.
 */
export function GalleryOverlay({ photos, onSelectPhoto }: GalleryOverlayProps) {
  return (
    <section
      id="stage-gallery"
      className="pointer-events-none relative w-full px-5 pb-16 pt-10 sm:px-10"
      aria-label="phòng tranh kỷ niệm"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-[34svh] sm:gap-[38svh]">
        {photos.map((photo, idx) => {
          const alignRight = idx % 2 === 1;
          return (
            <div
              key={photo.id}
              className={`flex min-h-[22svh] items-end ${
                alignRight
                  ? 'justify-center md:justify-end'
                  : 'justify-center md:justify-start'
              }`}
            >
              <motion.button
                type="button"
                onClick={() => onSelectPhoto(idx)}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                aria-label={`xem ảnh: ${photo.caption}`}
                className="pointer-events-auto group inline-flex min-h-[44px] items-center gap-3 border-b border-ink/25 bg-[#FFF9F2]/52 px-4 py-2 text-left backdrop-blur-sm transition-all duration-300 hover:border-rosewax/60 hover:bg-[#FFF9F2]/80 active:scale-[0.98]"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rosewax/65 transition-transform group-hover:scale-125" aria-hidden="true" />
                <span className="font-letter text-sm italic text-ink sm:text-[0.96rem]">
                  {photo.caption}
                </span>
              </motion.button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
