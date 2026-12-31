interface ChapterIndicatorProps {
  activeIndex: number;
  acts: { id: string; label: string; shortTitle: string }[];
  tone?: 'warm' | 'storm';
}

/**
 * Slim floating chapter indicator (`01 / 06`) + delicate vertical progress track.
 * Unobtrusive on 390x844 mobile and interactive on desktop.
 */
export function ChapterIndicator({
  activeIndex,
  acts,
  tone = 'warm',
}: ChapterIndicatorProps) {
  const current = acts[activeIndex] ?? acts[0];
  const progress = ((activeIndex + 1) / acts.length) * 100;
  const isStorm = tone === 'storm';

  const scrollToAct = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Top-left compact chapter pill */}
      <div
        style={{
          top: 'max(0.85rem, env(safe-area-inset-top))',
          left: 'max(0.85rem, env(safe-area-inset-left))',
        }}
        className={`fixed z-40 inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium tracking-[0.14em] uppercase transition-all duration-700 ${
          isStorm
            ? 'border-storm-mist/25 bg-[#0C121C]/72 text-storm-mist'
            : 'border-champagne/20 bg-midnight/62 text-champagne/90'
        }`}
        aria-live="polite"
      >
        <span className="tabular-nums font-semibold">{current.label}</span>
        <span
          className={`h-3 w-px ${
            isStorm ? 'bg-storm-mist/30' : 'bg-champagne/30'
          }`}
          aria-hidden="true"
        />
        <span className="max-w-[116px] truncate tracking-normal normal-case text-ivory/85 sm:max-w-none">
          {current.shortTitle}
        </span>
      </div>

      {/* Slim vertical progress bar on desktop right edge */}
      <nav
        aria-label="Điều hướng các chương"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 md:flex"
      >
        <div
          className={`relative h-28 w-[2px] overflow-hidden rounded-full ${
            isStorm ? 'bg-storm-mist/15' : 'bg-champagne/15'
          }`}
        >
          <div
            className={`absolute left-0 top-0 w-full rounded-full transition-all duration-500 ${
              isStorm ? 'bg-storm-mist/80' : 'bg-champagne'
            }`}
            style={{ height: `${progress}%` }}
          />
        </div>
        <div className="flex flex-col items-center">
          {acts.map((act, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => scrollToAct(act.id)}
                title={`${act.label} — ${act.shortTitle}`}
                aria-label={`Đi tới ${act.shortTitle}`}
                className="group flex h-11 w-11 -my-2 items-center justify-center rounded-full"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    active
                      ? isStorm
                        ? 'h-2.5 w-2.5 bg-storm-mist shadow-[0_0_10px_rgba(158,176,194,0.8)]'
                        : 'h-2.5 w-2.5 bg-champagne shadow-[0_0_10px_rgba(232,201,143,0.8)]'
                      : 'h-1.5 w-1.5 bg-ivory/30 group-hover:bg-ivory/75'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
