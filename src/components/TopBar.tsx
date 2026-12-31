import { AmbientAudioToggle } from './AmbientAudioToggle';

interface TopBarProps {
  brandLabel: string;
  isPlaying: boolean;
  onToggleAudio: () => void;
  audioOffLabel: string;
  audioOnLabel: string;
  tone: 'light' | 'twilight';
  onBrandClick?: () => void;
}

/**
 * Ultra-minimal floating top bar adapting cleanly between warm-light (0..0.58)
 * and soft-twilight (0.58..1.0) over the 3D installation.
 */
export function TopBar({
  brandLabel,
  isPlaying,
  onToggleAudio,
  audioOffLabel,
  audioOnLabel,
  tone,
  onBrandClick,
}: TopBarProps) {
  const isLight = tone === 'light';

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between"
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

      <AmbientAudioToggle
        isPlaying={isPlaying}
        onToggle={onToggleAudio}
        labelOff={audioOffLabel}
        labelOn={audioOnLabel}
        tone={tone}
      />
    </header>
  );
}
