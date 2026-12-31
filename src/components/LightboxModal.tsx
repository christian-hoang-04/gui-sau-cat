import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryPhoto } from '../data/storyData';

interface LightboxModalProps {
  photos: GalleryPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

/**
 * Pure visual full-screen Lightbox modal (zero text captions).
 * - `object-contain` with crisp 320px cream-framed cap for compact grid crops.
 * - Tab focus trap, focus restoration, swipe, Escape & Arrow keys.
 */
export function LightboxModal({
  photos,
  activeIndex,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length;
  const current = isOpen ? photos[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      lastFocusedRef.current?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && activeIndex !== null) {
        e.preventDefault();
        onNavigate((activeIndex + 1) % photos.length);
      } else if (e.key === 'ArrowLeft' && activeIndex !== null) {
        e.preventDefault();
        onNavigate((activeIndex - 1 + photos.length) % photos.length);
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, activeIndex, photos.length, onClose, onNavigate]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || activeIndex === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 48) {
      if (delta < 0) {
        onNavigate((activeIndex + 1) % photos.length);
      } else {
        onNavigate((activeIndex - 1 + photos.length) % photos.length);
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && current && activeIndex !== null && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-[80] flex flex-col justify-between bg-[#0E111E]/92 px-4 py-4 backdrop-blur-md sm:px-6"
          style={{
            paddingTop: 'max(1rem, env(safe-area-inset-top))',
            paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
          }}
        >
          {/* Close control */}
          <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close photo"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-ivory/20 bg-white/10 text-ivory transition-colors hover:border-champagne/50 hover:bg-champagne/20 active:scale-95"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Center Image Stage */}
          <div
            className="relative my-3 flex min-h-0 flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => onNavigate((activeIndex - 1 + photos.length) % photos.length)}
                aria-label="Previous photo"
                className="absolute left-0 z-10 hidden min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-ivory/20 bg-black/45 text-ivory transition-colors hover:border-champagne/50 md:inline-flex"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
            )}

            <motion.img
              key={current.id}
              src={current.src}
              alt={current.alt}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={
                current.compact
                  ? 'max-h-[320px] w-auto max-w-[min(86vw,320px)] rounded-2xl border-8 border-[#FBF4EC] object-contain shadow-[0_24px_60px_rgba(0,0,0,0.75)]'
                  : 'max-h-[70svh] w-auto max-w-full rounded-xl object-contain shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:max-h-[74svh]'
              }
            />

            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => onNavigate((activeIndex + 1) % photos.length)}
                aria-label="Next photo"
                className="absolute right-0 z-10 hidden min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-ivory/20 bg-black/45 text-ivory transition-colors hover:border-champagne/50 md:inline-flex"
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Mobile icon-only prev/next + minimal progress dots */}
          <div
            className="mx-auto flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2" aria-hidden="true">
              {photos.map((p, idx) => (
                <span
                  key={p.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeIndex ? 'w-5 bg-champagne-bright' : 'w-1.5 bg-ivory/35'
                  }`}
                />
              ))}
            </div>

            {photos.length > 1 && (
              <div className="flex items-center justify-center gap-4 md:hidden">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate((activeIndex - 1 + photos.length) % photos.length)
                  }
                  aria-label="Previous photo"
                  className="inline-flex min-h-[46px] min-w-[46px] items-center justify-center rounded-full border border-ivory/20 bg-white/10 text-ivory active:scale-95"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate((activeIndex + 1) % photos.length)}
                  aria-label="Next photo"
                  className="inline-flex min-h-[46px] min-w-[46px] items-center justify-center rounded-full border border-ivory/20 bg-white/10 text-ivory active:scale-95"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
