import { Volume2, VolumeX } from 'lucide-react';

interface AmbientAudioToggleProps {
  isPlaying: boolean;
  onToggle: () => void;
  labelOff: string;
  labelOn: string;
  tone?: 'warm' | 'storm';
}

/**
 * Floating opt-in ambient audio toggle pill.
 * Respects iOS safe-area insets and >= 44x44px touch target requirement.
 */
export function AmbientAudioToggle({
  isPlaying,
  onToggle,
  labelOff,
  labelOn,
  tone = 'warm',
}: AmbientAudioToggleProps) {
  const isStorm = tone === 'storm';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
      style={{
        top: 'max(0.85rem, env(safe-area-inset-top))',
        right: 'max(0.85rem, env(safe-area-inset-right))',
      }}
      className={`fixed z-50 inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium tracking-wide transition-all duration-500 active:scale-95 ${
        isPlaying
          ? isStorm
            ? 'border-storm-mist/45 bg-[#121A26]/80 text-ivory shadow-[0_6px_22px_rgba(158,176,194,0.2)]'
            : 'border-champagne/45 bg-[#16131D]/80 text-champagne-bright shadow-[0_6px_24px_rgba(232,201,143,0.18)]'
          : isStorm
            ? 'border-storm-mist/25 bg-[#0C121C]/70 text-storm-mist hover:border-storm-mist/45'
            : 'border-ivory/20 bg-midnight/65 text-ivory/90 hover:border-champagne/40'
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
            className="animate-gentle-pulse pointer-events-none absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-champagne"
            aria-hidden="true"
          />
        )}
      </span>
      <span className="hidden whitespace-nowrap sm:inline">
        {isPlaying ? labelOn : labelOff}
      </span>
      <span className="whitespace-nowrap sm:hidden">
        {isPlaying ? 'Đang bật' : 'Âm nhạc'}
      </span>
    </button>
  );
}
