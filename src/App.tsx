import { useCallback, useEffect, useState } from 'react';
import { storyData } from './data/storyData';
import { ambientAudio } from './utils/ambientAudio';
import { AmbientAudioToggle } from './components/AmbientAudioToggle';
import { ChapterIndicator } from './components/ChapterIndicator';
import { ActPrologue } from './components/ActPrologue';
import { ActGoldenChapters } from './components/ActGoldenChapters';
import { ActMemoryGallery } from './components/ActMemoryGallery';
import { LightboxModal } from './components/LightboxModal';
import { ActStorms } from './components/ActStorms';
import { ActLetterEnvelope } from './components/ActLetterEnvelope';
import { ActFinale } from './components/ActFinale';

export default function App() {
  const [activeActIndex, setActiveActIndex] = useState(0);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Track which act is currently in the middle of the viewport
  useEffect(() => {
    const sections = storyData.actsMeta
      .map((act, idx) => ({
        el: document.getElementById(act.id),
        idx,
      }))
      .filter((item): item is { el: HTMLElement; idx: number } => item.el !== null);

    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = visible[0].target.id;
          const found = storyData.actsMeta.findIndex((a) => a.id === id);
          if (found >= 0) setActiveActIndex(found);
        }
      },
      {
        rootMargin: '-28% 0px -40% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    );

    sections.forEach((s) => io.observe(s.el));
    return () => io.disconnect();
  }, []);

  const handleToggleAudio = useCallback(async () => {
    const playing = await ambientAudio.toggle();
    setAudioPlaying(playing);
  }, []);

  const handleStart = useCallback(() => {
    const next = document.getElementById('act-chapters');
    if (next) {
      next.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const currentTone: 'warm' | 'storm' = activeActIndex === 3 ? 'storm' : 'warm';

  return (
    <div className="bg-grain relative min-h-[100svh] w-full overflow-x-clip bg-midnight text-ivory">
      {/* Persistent floating controls */}
      <ChapterIndicator
        activeIndex={activeActIndex}
        acts={storyData.actsMeta}
        tone={currentTone}
      />
      <AmbientAudioToggle
        isPlaying={audioPlaying}
        onToggle={handleToggleAudio}
        labelOff={storyData.audioLabels.off}
        labelOn={storyData.audioLabels.on}
        tone={currentTone}
      />

      <main>
        <ActPrologue
          data={storyData.prologue}
          yearFrom={storyData.yearFrom}
          yearTo={storyData.yearTo}
          onStart={handleStart}
        />

        <ActGoldenChapters
          intro={storyData.goldenIntro}
          chapters={storyData.goldenChapters}
        />

        <ActMemoryGallery
          intro={storyData.galleryIntro}
          memories={storyData.galleryMemories}
          keepsakes={storyData.pinnedKeepsakes}
          onSelectMemory={setLightboxIndex}
        />

        <ActStorms
          intro={storyData.stormsIntro}
          reflections={storyData.stormReflections}
          bridge={storyData.stormBridge}
        />

        <ActLetterEnvelope
          section={storyData.letterSection}
          letter={storyData.letter}
          onSealBreak={() => ambientAudio.playSealChime()}
        />

        <ActFinale
          data={storyData.finale}
          countdownTargetISO={storyData.countdownTargetISO}
          onCelebrateAudio={() => ambientAudio.playCelebrationChime()}
          onLanternAudio={() => ambientAudio.playLanternChime()}
        />
      </main>

      <LightboxModal
        memories={storyData.galleryMemories}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
