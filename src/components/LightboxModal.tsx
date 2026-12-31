import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, Calendar, X } from 'lucide-react';
import type { GalleryMemory } from '../data/storyData';
import { SafeImage } from './SafeImage';

interface LightboxModalProps {
  memories: GalleryMemory[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

/**
 * Accessible full-screen Lightbox modal.
 * - `object-contain` so full image is visible regardless of aspect ratio.
 * - >= 44x44px safe-area-aware close/prev/next buttons.
 * - Supports keyboard Escape / ArrowLeft / ArrowRight + touch swipe.
 */
export function LightboxModal({
  memories,
  activeIndex,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < memories.length;
  const current = isOpen ? memories[activeIndex] : null;

  // Lifecycle effect: runs ONLY when modal opens/closes so slide navigation
  // never overwrites lastFocusedRef or steals focus back to the Close button.
  useEffect(() => {
    if (!isOpen) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      lastFocusedRef.current?.focus?.();
    };
  }, [isOpen]);

  // Keyboard navigation & Tab focus trap effect
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && activeIndex !== null) {
        e.preventDefault();
        onNavigate((activeIndex + 1) % memories.length);
      } else if (e.key === 'ArrowLeft' && activeIndex !== null) {
        e.preventDefault();
        onNavigate((activeIndex - 1 + memories.length) % memories.length);
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
  }, [isOpen, activeIndex, memories.length, onClose, onNavigate]);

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
        onNavigate((activeIndex + 1) % memories.length);
      } else {
        onNavigate((activeIndex - 1 + memories.length) % memories.length);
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
          aria-label={`Xem ảnh kỷ niệm: ${current.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-[80] flex flex-col justify-between bg-[#070910]/94 px-4 py-4 backdrop-blur-md sm:px-6"
          style={{
            paddingTop: 'max(1rem, env(safe-area-inset-top))',
            paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
          }}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-ivory/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-ivory/90 tabular-nums">
              <span>
                {activeIndex + 1} / {memories.length}
              </span>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Đóng xem ảnh"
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
            {memories.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onNavigate((activeIndex - 1 + memories.length) % memories.length)
                }
                aria-label="Ảnh trước"
                className="absolute left-0 z-10 hidden min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-ivory/20 bg-black/45 text-ivory transition-colors hover:border-champagne/50 hover:bg-black/70 md:inline-flex"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
            )}

            <motion.div
              key={current.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full max-h-[60svh] w-full max-w-4xl items-center justify-center sm:max-h-[64svh]"
            >
              <SafeImage
                photo={current.photo}
                mode="contain"
                eager
                className="flex h-full w-full items-center justify-center"
                imgClassName="max-h-[60svh] w-auto max-w-full rounded-lg shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:max-h-[64svh]"
              />
            </motion.div>

            {memories.length > 1 && (
              <button
                type="button"
                onClick={() => onNavigate((activeIndex + 1) % memories.length)}
                aria-label="Ảnh tiếp theo"
                className="absolute right-0 z-10 hidden min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-ivory/20 bg-black/45 text-ivory transition-colors hover:border-champagne/50 hover:bg-black/70 md:inline-flex"
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Caption + Thumb-friendly Mobile Controls */}
          <div
            className="mx-auto w-full max-w-2xl rounded-2xl border border-ivory/12 bg-[#121521]/88 px-5 py-4 text-center backdrop-blur-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-1.5 flex flex-wrap items-center justify-center gap-3 text-xs text-champagne/90">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {current.date}
              </span>
              {current.location && (
                <span className="inline-flex items-center gap-1 text-ivory-muted">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {current.location}
                </span>
              )}
            </div>

            <h3 className="font-display text-lg font-medium text-ivory sm:text-xl">
              {current.title}
            </h3>
            <p className="mt-1.5 font-letter text-sm leading-relaxed text-ivory-muted sm:text-[0.95rem]">
              {current.caption}
            </p>

            {memories.length > 1 && (
              <div className="mt-4 flex items-center justify-center gap-4 md:hidden">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate((activeIndex - 1 + memories.length) % memories.length)
                  }
                  aria-label="Ảnh trước"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full border border-ivory/20 bg-white/10 px-4 text-xs font-medium text-ivory active:scale-95"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Trước</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate((activeIndex + 1) % memories.length)}
                  aria-label="Ảnh tiếp theo"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full border border-ivory/20 bg-white/10 px-4 text-xs font-medium text-ivory active:scale-95"
                >
                  <span>Tiếp</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
