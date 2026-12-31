import type { FireworkStyle } from '../scene/types';

interface ActFinaleProps {
  fireworkStyles: { id: FireworkStyle; icon: string; ariaLabel: string }[];
  activeStyle: FireworkStyle;
  onSelectFireworkStyle: (style: FireworkStyle) => void;
  onTriggerGrandShow: () => void;
  onSpawnLantern: () => void;
}

/**
 * Pure visual midnight sky finale floating over the 3D sky lanterns & smiling crescent moon.
 * Icon-only fireworks show, lantern release & shell style pills — zero text, zero clock.
 */
export function ActFinale({
  fireworkStyles,
  activeStyle,
  onSelectFireworkStyle,
  onTriggerGrandShow,
  onSpawnLantern,
}: ActFinaleProps) {
  return (
    <section
      id="stage-finale"
      className="pointer-events-none relative flex min-h-[100svh] w-full flex-col items-center justify-end px-5 pb-14 pt-24 text-center sm:px-8"
      style={{ paddingBottom: 'max(3rem, env(safe-area-inset-bottom))' }}
      aria-label="Midnight sky finale"
    >
      {/* Minimal icon-only controls */}
      <div className="pointer-events-auto flex flex-col items-center gap-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onTriggerGrandShow}
            aria-label="Launch grand fireworks show"
            className="inline-flex h-[56px] w-[56px] items-center justify-center rounded-full border border-champagne/55 bg-gradient-to-b from-champagne/28 to-rosewax/22 text-2xl shadow-[0_14px_38px_-12px_rgba(232,201,143,0.42)] backdrop-blur-md transition-all hover:scale-110 hover:border-champagne active:scale-90"
          >
            <span aria-hidden="true">🎇</span>
          </button>

          <button
            type="button"
            onClick={onSpawnLantern}
            aria-label="Release sky lantern"
            className="inline-flex h-[56px] w-[56px] items-center justify-center rounded-full border border-lantern/50 bg-gradient-to-b from-lantern/32 to-[#C96C2B]/28 text-2xl shadow-[0_14px_34px_-12px_rgba(255,184,92,0.4)] backdrop-blur-md transition-all hover:scale-110 hover:border-lantern active:scale-90"
          >
            <span aria-hidden="true">🏮</span>
          </button>
        </div>

        <div
          className="flex items-center justify-center gap-2"
          role="group"
          aria-label="Firework style"
        >
          {fireworkStyles.map((style) => {
            const isActive = activeStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                aria-pressed={isActive}
                aria-label={style.ariaLabel}
                onClick={() => onSelectFireworkStyle(style.id)}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border text-base backdrop-blur-md transition-all active:scale-90 ${
                  isActive
                    ? 'border-champagne/75 bg-champagne/25 shadow-[0_0_20px_-6px_rgba(232,201,143,0.55)]'
                    : 'border-ivory/18 bg-[#12172A]/48 hover:border-champagne/45 hover:bg-champagne/14'
                }`}
              >
                <span aria-hidden="true">{style.icon}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
