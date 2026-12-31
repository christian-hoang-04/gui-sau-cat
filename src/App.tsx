import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { storyData } from './data/storyData';
import { ambientAudio } from './utils/ambientAudio';
import { useReducedMotion } from './hooks/useReducedMotion';
import { mountKeepsakeScene } from './scene/KeepsakeScene';
import type {
  FireworkStyle,
  KeepsakeSceneController,
  SceneFigureKind,
  ScenePhotoInput,
} from './scene/types';
import { TopBar } from './components/TopBar';
import { SweetHero } from './components/SweetHero';
import { GalleryOverlay } from './components/GalleryOverlay';
import { CaterpillarStage } from './components/CaterpillarStage';
import { FriendlyBreakCard } from './components/FriendlyBreakCard';
import { ActLetterEnvelope } from './components/ActLetterEnvelope';
import { ActFinale } from './components/ActFinale';
import { LightboxModal } from './components/LightboxModal';
import { MemoryCinemaModal } from './components/MemoryCinemaModal';

interface ScrollKnot {
  y: number;
  p: number;
}

/**
 * Computes strictly monotonic piecewise-linear scroll knots mapping real DOM
 * section positions onto the exact 3D camera progress stops (0..1).
 */
function measureScrollKnots(): ScrollKnot[] {
  const vh = Math.max(1, window.innerHeight);
  const docHeight = Math.max(vh, document.documentElement.scrollHeight);
  const maxScroll = Math.max(1, docHeight - vh);
  const sy = window.scrollY || 0;

  const getRect = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { top: r.top + sy, bottom: r.bottom + sy, height: r.height };
  };

  const clampY = (val: number) =>
    Number.isFinite(val) ? Math.max(0, Math.min(maxScroll, val)) : 0;

  const gallery = getRect('stage-gallery');
  const caterpillar = getRect('stage-caterpillar');
  const smileBack = getRect('stage-smile-back');
  const letter = getRect('stage-letter');
  const finale = getRect('stage-finale');

  const raw: ScrollKnot[] = [
    { y: 0, p: 0.0 },
    {
      y: gallery ? clampY(gallery.top - vh * 0.22) : maxScroll * 0.14,
      p: 0.14,
    },
    {
      y: gallery ? clampY(gallery.bottom - vh * 0.72) : maxScroll * 0.5,
      p: 0.5,
    },
    {
      y: caterpillar
        ? clampY(caterpillar.top + caterpillar.height * 0.42 - vh * 0.5)
        : maxScroll * 0.57,
      p: 0.57,
    },
    {
      y: smileBack
        ? clampY(smileBack.top + smileBack.height * 0.5 - vh * 0.5)
        : maxScroll * 0.65,
      p: 0.65,
    },
    {
      y: letter
        ? clampY(letter.top + letter.height * 0.5 - vh * 0.5)
        : maxScroll * 0.76,
      p: 0.76,
    },
    {
      y: finale
        ? clampY(finale.top + finale.height * 0.44 - vh * 0.5)
        : maxScroll * 0.9,
      p: 0.9,
    },
    { y: maxScroll, p: 1.0 },
  ];

  // Enforce strict monotonicity (zero NaN / div-by-zero)
  const out: ScrollKnot[] = [raw[0]];
  for (let i = 1; i < raw.length - 1; i += 1) {
    const prevY = out[out.length - 1].y;
    const maxAllowed = Math.max(prevY + 1, maxScroll - (raw.length - 1 - i));
    const safeY = Math.min(maxAllowed, Math.max(prevY + 1, raw[i].y));
    out.push({ y: safeY, p: raw[i].p });
  }
  const finalY = Math.max(out[out.length - 1].y + 1, maxScroll);
  out.push({ y: finalY, p: 1.0 });
  return out;
}

function mapScrollYToProgress(scrollY: number, knots: ScrollKnot[]): number {
  if (knots.length < 2) return 0;
  if (scrollY <= knots[0].y) return knots[0].p;
  const last = knots[knots.length - 1];
  if (scrollY >= last.y) return last.p;

  for (let i = 0; i < knots.length - 1; i += 1) {
    const a = knots[i];
    const b = knots[i + 1];
    if (scrollY <= b.y) {
      const span = Math.max(0.0001, b.y - a.y);
      const t = (scrollY - a.y) / span;
      return Math.max(0, Math.min(1, a.p + (b.p - a.p) * t));
    }
  }
  return 1;
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<KeepsakeSceneController | null>(null);
  const knotsRef = useRef<ScrollKnot[]>([]);
  const threadFillRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const [audioPlaying, setAudioPlaying] = useState(false);
  const [tone, setTone] = useState<'light' | 'twilight'>('light');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [activeFireworkStyle, setActiveFireworkStyle] = useState<FireworkStyle>('auto');
  const [feedCount, setFeedCount] = useState(0);
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);
  const [figureWhisper, setFigureWhisper] = useState<string | null>(null);

  const speechTimerRef = useRef<number | null>(null);
  const whisperTimerRef = useRef<number | null>(null);
  const fireworkScrollTimerRef = useRef<number | null>(null);
  const fireworkLaunchTimerRef = useRef<number | null>(null);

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
    ambientAudio.playFeedChime();
    if (speechTimerRef.current) {
      window.clearTimeout(speechTimerRef.current);
    }
    speechTimerRef.current = window.setTimeout(() => {
      setActiveSpeech(null);
    }, 3400);
  }, []);

  const handleFigureTap = useCallback((kind: SceneFigureKind) => {
    ambientAudio.playFigureSparkle();
    const message = storyData.figureWhispers[kind];
    if (message) {
      setFigureWhisper(message);
      if (whisperTimerRef.current) {
        window.clearTimeout(whisperTimerRef.current);
      }
      whisperTimerRef.current = window.setTimeout(() => {
        setFigureWhisper(null);
      }, 2400);
    }
    if (kind === 'envelopeCharm') {
      document.getElementById('stage-letter')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, []);

  const handleSkyFireworkTap = useCallback(() => {
    ambientAudio.playFireworkPop();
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
        onSelectPhoto: (index) => setLightboxIndex(index),
        onCaterpillarTap: () => triggerCaterpillarReaction(),
        onFigureTap: (kind) => handleFigureTap(kind),
        onSkyFireworkTap: () => handleSkyFireworkTap(),
      },
    });
    controllerRef.current = controller;

    knotsRef.current = measureScrollKnots();
    const initial = mapScrollYToProgress(window.scrollY || 0, knotsRef.current);
    controller.setScrollProgress(initial);
    setTone(initial >= 0.62 ? 'twilight' : 'light');
    if (threadFillRef.current) {
      threadFillRef.current.style.transform = `scaleY(${initial})`;
    }

    return () => {
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
      if (whisperTimerRef.current) window.clearTimeout(whisperTimerRef.current);
      if (fireworkScrollTimerRef.current) {
        window.clearTimeout(fireworkScrollTimerRef.current);
      }
      if (fireworkLaunchTimerRef.current) {
        window.clearTimeout(fireworkLaunchTimerRef.current);
      }
      controller.dispose();
      controllerRef.current = null;
    };
  }, [
    scenePhotos,
    reducedMotion,
    triggerCaterpillarReaction,
    handleFigureTap,
    handleSkyFireworkTap,
  ]);

  // Pixel-perfect piecewise DOM-to-3D scroll sync recomputed on resize & fonts.ready
  useEffect(() => {
    let rafId = 0;
    let lastTone: 'light' | 'twilight' = 'light';

    const syncNow = () => {
      rafId = 0;
      if (knotsRef.current.length < 2) {
        knotsRef.current = measureScrollKnots();
      }
      const mapped = mapScrollYToProgress(window.scrollY || 0, knotsRef.current);
      controllerRef.current?.setScrollProgress(mapped);

      if (threadFillRef.current) {
        threadFillRef.current.style.transform = `scaleY(${mapped.toFixed(4)})`;
      }

      const nextTone: 'light' | 'twilight' = mapped >= 0.62 ? 'twilight' : 'light';
      if (nextTone !== lastTone) {
        lastTone = nextTone;
        setTone(nextTone);
      }
    };

    const remeasureAndSync = () => {
      knotsRef.current = measureScrollKnots();
      if (!rafId) rafId = window.requestAnimationFrame(syncNow);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncNow);
    };

    remeasureAndSync();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', remeasureAndSync, { passive: true });

    const ro = new ResizeObserver(remeasureAndSync);
    ro.observe(document.body);

    let cancelled = false;
    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      document.fonts.ready.then(() => {
        if (!cancelled) remeasureAndSync();
      });
    }

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', remeasureAndSync);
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

  const handleTriggerGrandShow = useCallback(() => {
    ambientAudio.playGrandFireworkShow();
    controllerRef.current?.triggerGrandShow();
  }, []);

  const handleSelectFireworkStyle = useCallback((style: FireworkStyle) => {
    setActiveFireworkStyle(style);
    controllerRef.current?.setSkyTapStyle(style);
    ambientAudio.playCelebrationChime();
    controllerRef.current?.triggerFireworks(2, style);
  }, []);

  const handleSpawnLantern = useCallback((label?: string) => {
    ambientAudio.playLanternChime();
    controllerRef.current?.spawnWishLantern(label);
  }, []);

  const handleGoToFireworksFromCinema = useCallback(() => {
    setCinemaOpen(false);
    if (fireworkScrollTimerRef.current) {
      window.clearTimeout(fireworkScrollTimerRef.current);
    }
    if (fireworkLaunchTimerRef.current) {
      window.clearTimeout(fireworkLaunchTimerRef.current);
    }
    // Wait until modal cleanup unlocks body overflow before scrolling smoothly
    fireworkScrollTimerRef.current = window.setTimeout(() => {
      const target = document.getElementById('stage-finale');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
    fireworkLaunchTimerRef.current = window.setTimeout(() => {
      handleTriggerGrandShow();
    }, 680);
  }, [handleTriggerGrandShow]);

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
        cinemaLabel={storyData.cinemaNavLabel}
        isPlaying={audioPlaying}
        onToggleAudio={handleToggleAudio}
        onOpenCinema={() => setCinemaOpen(true)}
        audioOffLabel={storyData.audioLabels.off}
        audioOnLabel={storyData.audioLabels.on}
        tone={tone}
        onBrandClick={handleScrollTop}
      />

      {/* Whisper-thin 1px vertical stationery scroll thread on desktop */}
      <div
        className={`pointer-events-none fixed right-5 top-1/2 z-40 hidden h-28 w-px -translate-y-1/2 overflow-hidden transition-colors duration-700 sm:block ${
          tone === 'light' ? 'bg-ink/15' : 'bg-ivory/18'
        }`}
        aria-hidden="true"
      >
        <div
          ref={threadFillRef}
          className={`h-full w-full origin-top transition-colors duration-700 ${
            tone === 'light' ? 'bg-rosewax/80' : 'bg-champagne-bright'
          }`}
          style={{ transform: 'scaleY(0)' }}
        />
      </div>

      {/* Airy Scroll Overlay UI (`pointer-events-none` by default so 3D frames, figures & sky stay directly tappable!) */}
      <main className="pointer-events-none relative z-10 w-full">
        <SweetHero
          title={storyData.hero.title}
          subtitle={storyData.hero.subtitle}
          cinemaCta={storyData.hero.cinemaCta}
          scrollAriaLabel={storyData.hero.scrollAriaLabel}
          onOpenCinema={() => setCinemaOpen(true)}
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

        <FriendlyBreakCard
          quote={storyData.friendlyBreak.quote}
          line={storyData.friendlyBreak.line}
          cinemaButton={storyData.friendlyBreak.cinemaButton}
          onOpenCinema={() => setCinemaOpen(true)}
        />

        <ActLetterEnvelope
          letter={storyData.letter}
          onSealBreak={() => ambientAudio.playSealChime()}
        />

        <ActFinale
          data={storyData.finale}
          activeStyle={activeFireworkStyle}
          onSelectFireworkStyle={handleSelectFireworkStyle}
          onTriggerGrandShow={handleTriggerGrandShow}
          onSpawnLantern={handleSpawnLantern}
        />
      </main>

      {/* Delicate 2.4s whisper toast when tapping sculpted 3D figures */}
      <div
        className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-5"
        style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
        aria-live="polite"
      >
        <AnimatePresence>
          {figureWhisper && (
            <motion.div
              key={figureWhisper}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={`rounded-full border px-5 py-2.5 font-letter text-sm shadow-lg backdrop-blur-md ${
                tone === 'light'
                  ? 'border-ink/12 bg-[#FFFBF5]/90 text-ink'
                  : 'border-ivory/20 bg-[#14192C]/82 text-champagne-bright'
              }`}
            >
              {figureWhisper}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Accessible Photo Lightbox */}
      <LightboxModal
        photos={storyData.gallery.photos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />

      {/* Interactive 35mm Short Film Cinema Screen */}
      <MemoryCinemaModal
        isOpen={cinemaOpen}
        scenes={storyData.cinema.scenes}
        replayLabel={storyData.cinema.replayLabel}
        toFireworksLabel={storyData.cinema.toFireworksLabel}
        isAudioPlaying={audioPlaying}
        onToggleAudio={handleToggleAudio}
        onReactionSound={() => ambientAudio.playFigureSparkle()}
        onClose={() => setCinemaOpen(false)}
        onGoToFireworks={handleGoToFireworksFromCinema}
      />
    </div>
  );
}
