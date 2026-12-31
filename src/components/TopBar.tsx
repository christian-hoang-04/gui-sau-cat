import { Film } from 'lucide-react';
import { AmbientAudioToggle } from './AmbientAudioToggle';

interface TopBarProps {
  brandLabel: string;
  cinemaLabel: string;
  isPlaying: boolean;
  onToggleAudio: () => void;
  onOpenCinema: () => void;
  audioOffLabel: string;
  audioOnLabel: string;
  tone: 'light' | 'twilight';
  onBrandClick?: () => void;
}

/**
 * Ultra-minimal floating top bar adapting cleanly between warm-light and soft-twilight
 * with full safe-area insets on top, left, and right.
 */
export function TopBar({
  brandLabel,
  cinemaLabel,
  isPlaying,
  onToggleAudio,
  onOpenCinema,
  audioOffLabel,
  audioOnLabel,
  tone,
  onBrandClick,
}: TopBarProps) {
  const isLight = tone === 'light';

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-2"
      style={{
        paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
        paddingLeft: 'max(0.875rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.875rem, env(safe-area-inset-right))',
      }}
    >
      <button
        type="button"
        onClick={onBrandClick}
        className={`pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-wide backdrop-blur-md transition-all duration-700 active:scale-95 ${
          isLight
            ? 'border-white/75 bg-[#FFF9F2]/72 text-ink shadow-[0_6px_22px_-8px_rgba(84,58,48,0.2)] hover:bg-[#FFF9F2]/90'
            : 'border-ivory/20 bg-midnight/60 text-ivory/95 shadow-[0_8px_26px_-8px_rgba(0,0,0,0.45)] hover:border-champagne/45'
        }`}
      >
        <span
          className={`h-2 w-2 rounded-full transition-colors duration-700 ${
            isLight ? 'bg-sage-deep' : 'bg-champagne-bright'
          }`}
          aria-hidden="true"
        />
        <span className="font-script text-[1.12rem] leading-none">{brandLabel}</span>
      </button>

      <div className="pointer-events-none flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenCinema}
          aria-label="xem cuốn phim nhỏ"
          className={`pointer-events-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium tracking-wide backdrop-blur-md transition-all duration-700 active:scale-95 ${
            isLight
              ? 'border-white/75 bg-[#FFF9F2]/72 text-ink shadow-[0_6px_22px_-8px_rgba(84,58,48,0.2)] hover:bg-[#FFF9F2]/90'
              : 'border-ivory/20 bg-midnight/60 text-ivory/95 shadow-[0_8px_26px_-8px_rgba(0,0,0,0.45)] hover:border-champagne/45'
          }`}
        >
          <Film className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="whitespace-nowrap">{cinemaLabel}</span>
        </button>

        <AmbientAudioToggle
          isPlaying={isPlaying}
          onToggle={onToggleAudio}
          labelOff={audioOffLabel}
          labelOn={audioOnLabel}
          tone={tone}
        />
      </div>
    </header>
  );
}
