import { Volume2, VolumeX } from 'lucide-react';

interface AmbientAudioToggleProps {
  isPlaying: boolean;
  onToggle: () => void;
  labelOff: string;
  labelOn: string;
  tone?: 'light' | 'twilight';
}

/**
 * Opt-in ambient music-box pill respecting safe-area insets and >= 44x44px tap target.
 */
export function AmbientAudioToggle({
  isPlaying,
  onToggle,
  labelOff,
  labelOn,
  tone = 'light',
}: AmbientAudioToggleProps) {
  const isLight = tone === 'light';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
      className={`pointer-events-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium tracking-wide backdrop-blur-md transition-all duration-700 active:scale-95 ${
        isLight
          ? isPlaying
            ? 'border-rosewax/35 bg-[#FFF6F2]/85 text-rosewax-dark shadow-[0_8px_24px_-8px_rgba(169,79,98,0.28)]'
            : 'border-white/75 bg-[#FFF9F2]/72 text-ink shadow-[0_6px_22px_-8px_rgba(84,58,48,0.2)] hover:bg-[#FFF9F2]/90'
          : isPlaying
            ? 'border-champagne/45 bg-midnight/75 text-champagne-bright shadow-[0_6px_24px_rgba(232,201,143,0.22)]'
            : 'border-ivory/20 bg-midnight/60 text-ivory/90 hover:border-champagne/40'
      }`}
    >
      <span className="relative flex h-5 w-5 items-center justify-center">
        {isPlaying ? (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4 opacity-80" aria-hidden="true" />
        )}
        {!isPlaying && (
          <span
            className={`animate-gentle-pulse pointer-events-none absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ${
              isLight ? 'bg-rosewax' : 'bg-champagne'
            }`}
            aria-hidden="true"
          />
        )}
      </span>
      <span className="hidden whitespace-nowrap sm:inline">
        {isPlaying ? labelOn : labelOff}
      </span>
      <span className="whitespace-nowrap sm:hidden">
        {isPlaying ? 'đang phát' : 'nhạc'}
      </span>
    </button>
  );
}
