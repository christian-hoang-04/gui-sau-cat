interface CaterpillarStageProps {
  onFeed: () => void;
}

/**
 * Pure unobstructed showcase for the smiling 3D clay caterpillar & 3D strawberry matcha cup.
 * One playful icon-only strawberry button — zero text!
 */
export function CaterpillarStage({ onFeed }: CaterpillarStageProps) {
  return (
    <section
      id="stage-caterpillar"
      className="pointer-events-none relative flex min-h-[96svh] w-full flex-col items-center justify-end px-6 pb-20 sm:pb-24"
      aria-label="3D characters stage"
    >
      <button
        type="button"
        onClick={onFeed}
        aria-label="Drop strawberry"
        className="pointer-events-auto inline-flex h-[56px] w-[56px] items-center justify-center rounded-full border border-rosewax/30 bg-[#FFF9F2]/80 text-2xl shadow-[0_14px_34px_-10px_rgba(169,79,98,0.28)] backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-rosewax/55 active:scale-90"
      >
        <span aria-hidden="true">🍓</span>
      </button>
    </section>
  );
}
