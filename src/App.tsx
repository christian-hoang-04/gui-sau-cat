import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { storyData } from './data/storyData';
import { ambientAudio } from './utils/ambientAudio';
import { useReducedMotion } from './hooks/useReducedMotion';
import { mountKeepsakeScene } from './scene/KeepsakeScene';
import type { KeepsakeSceneController, ScenePhotoInput } from './scene/types';
import { TopBar } from './components/TopBar';
import { SweetHero } from './components/SweetHero';
import { GalleryOverlay } from './components/GalleryOverlay';
import { CaterpillarStage } from './components/CaterpillarStage';
import { GentleApologyCard } from './components/GentleApologyCard';
import { ActLetterEnvelope } from './components/ActLetterEnvelope';
import { ActFinale } from './components/ActFinale';
import { LightboxModal } from './components/LightboxModal';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<KeepsakeSceneController | null>(null);
  const reducedMotion = useReducedMotion();

  const [audioPlaying, setAudioPlaying] = useState(false);
  const [tone, setTone] = useState<'light' | 'twilight'>('light');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [feedCount, setFeedCount] = useState(0);
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);
  const speechTimerRef = useRef<number | null>(null);

  const scenePhotos = useMemo<ScenePhotoInput[]>(
    () =>
      storyData.gallery.photos.map((p) => ({
        id: p.id,
        src: p.src,
        aspect: p.aspect,
        title: p.caption,
      })),
    []
  );

  const triggerCaterpillarReaction = useCallback(() => {
    setFeedCount((prev) => {
      const next = prev + 1;
      const lines = storyData.caterpillar.feedLines;
      setActiveSpeech(lines[(next - 1) % lines.length]);
      return next;
    });
    ambientAudio.playLanternChime();
    if (speechTimerRef.current) {
      window.clearTimeout(speechTimerRef.current);
    }
    speechTimerRef.current = window.setTimeout(() => {
      setActiveSpeech(null);
    }, 3400);
  }, []);

  const handleFeedButton = useCallback(() => {
    controllerRef.current?.feedCaterpillar();
    triggerCaterpillarReaction();
  }, [triggerCaterpillarReaction]);

  // Mount full-viewport Three.js 3D Keepsake World
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const controller = mountKeepsakeScene(container, {
      photos: scenePhotos,
      reducedMotion,
      callbacks: {
        onSelectPhoto: (index) => {
          setLightboxIndex(index);
        },
        onCaterpillarTap: () => {
          triggerCaterpillarReaction();
        },
      },
    });
    controllerRef.current = controller;

    const getProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      return Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };
    const initial = getProgress();
    controller.setScrollProgress(initial);
    setTone(initial >= 0.62 ? 'twilight' : 'light');

    return () => {
      if (speechTimerRef.current) {
        window.clearTimeout(speechTimerRef.current);
      }
      controller.dispose();
      controllerRef.current = null;
    };
  }, [scenePhotos, reducedMotion, triggerCaterpillarReaction]);

  // Sync continuous scroll progress (0..1) via requestAnimationFrame
  useEffect(() => {
    let rafId = 0;
    let lastTone: 'light' | 'twilight' = 'light';

    const updateScroll = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      controllerRef.current?.setScrollProgress(progress);

      const nextTone: 'light' | 'twilight' = progress >= 0.62 ? 'twilight' : 'light';
      if (nextTone !== lastTone) {
        lastTone = nextTone;
        setTone(nextTone);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScroll();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleToggleAudio = useCallback(async () => {
    const playing = await ambientAudio.toggle();
    setAudioPlaying(playing);
  }, []);

  const handleScrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScrollToGallery = useCallback(() => {
    document.getElementById('stage-gallery')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, []);

  const handleTriggerFireworks = useCallback((burstCount = 5) => {
    ambientAudio.playCelebrationChime();
    controllerRef.current?.triggerFireworks(burstCount);
  }, []);

  const handleSpawnLantern = useCallback((label?: string) => {
    ambientAudio.playLanternChime();
    controllerRef.current?.spawnWishLantern(label);
  }, []);

  return (
    <div className="relative min-h-[100svh] w-full overflow-x-clip">
      {/* Fixed Full-Viewport 3D WebGL Keepsake World */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 z-0 h-[100dvh] w-full bg-cream"
        aria-hidden="true"
      />

      {/* Minimal Floating Top Bar */}
      <TopBar
        brandLabel={storyData.brandLabel}
        isPlaying={audioPlaying}
        onToggleAudio={handleToggleAudio}
        audioOffLabel={storyData.audioLabels.off}
        audioOnLabel={storyData.audioLabels.on}
        tone={tone}
        onBrandClick={handleScrollTop}
      />

      {/* Airy Scroll Overlay UI (`pointer-events-none` by default so 3D frames & figures stay directly tappable!) */}
      <main className="pointer-events-none relative z-10 w-full">
        <SweetHero
          title={storyData.hero.title}
          subtitle={storyData.hero.subtitle}
          scrollAriaLabel={storyData.hero.scrollAriaLabel}
          onScrollNext={handleScrollToGallery}
        />

        <GalleryOverlay
          photos={storyData.gallery.photos}
          onSelectPhoto={setLightboxIndex}
        />

        <CaterpillarStage
          title={storyData.caterpillar.title}
          feedButton={storyData.caterpillar.feedButton}
          activeSpeech={activeSpeech}
          feedCount={feedCount}
          onFeed={handleFeedButton}
          notes={storyData.caterpillar.notes}
        />

        <GentleApologyCard
          exchange={storyData.smileBack.exchange}
          line={storyData.smileBack.line}
        />

        <ActLetterEnvelope
          letter={storyData.letter}
          onSealBreak={() => ambientAudio.playSealChime()}
        />

        <ActFinale
          data={storyData.finale}
          onTriggerFireworks={handleTriggerFireworks}
          onSpawnLantern={handleSpawnLantern}
        />
      </main>

      <LightboxModal
        photos={storyData.gallery.photos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
