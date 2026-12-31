import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { storyData } from './data/storyData';
import { useReducedMotion } from './hooks/useReducedMotion';
import { mountKeepsakeScene } from './scene/KeepsakeScene';
import type {
  FireworkStyle,
  KeepsakeSceneController,
  ScenePhotoInput,
} from './scene/types';
import { TopBar } from './components/TopBar';
import { SweetHero } from './components/SweetHero';
import { GalleryOverlay } from './components/GalleryOverlay';
import { CaterpillarStage } from './components/CaterpillarStage';
import { ActLetterEnvelope } from './components/ActLetterEnvelope';
import { ActFinale } from './components/ActFinale';
import { LightboxModal } from './components/LightboxModal';

interface ScrollKnot {
  y: number;
  p: number;
}

/**
 * Strictly monotonic piecewise-linear scroll knots mapping real DOM positions
 * onto the 3D camera journey (0..1) across the 4 pure-visual stages.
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
        ? clampY(caterpillar.top + caterpillar.height * 0.5 - vh * 0.5)
        : maxScroll * 0.57,
      p: 0.57,
    },
    {
      y: letter
        ? clampY(letter.top + letter.height * 0.5 - vh * 0.5)
        : maxScroll * 0.76,
      p: 0.76,
    },
    {
      y: finale
        ? clampY(finale.top + finale.height * 0.45 - vh * 0.5)
        : maxScroll * 0.88,
      p: 0.88,
    },
    { y: maxScroll, p: 1.0 },
  ];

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

  const [tone, setTone] = useState<'light' | 'twilight'>('light');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeFireworkStyle, setActiveFireworkStyle] = useState<FireworkStyle>('auto');

  const scenePhotos = useMemo<ScenePhotoInput[]>(
    () =>
      storyData.photos.map((p) => ({
        id: p.id,
        src: p.src,
        aspect: p.aspect,
        title: p.alt,
      })),
    []
  );

  // Mount full-viewport Three.js 3D Keepsake World
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const controller = mountKeepsakeScene(container, {
      photos: scenePhotos,
      reducedMotion,
      callbacks: {
        onSelectPhoto: (index) => setLightboxIndex(index),
        onFigureTap: (kind) => {
          if (kind === 'envelopeCharm') {
            document.getElementById('stage-letter')?.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });
          }
        },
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
      controller.dispose();
      controllerRef.current = null;
    };
  }, [scenePhotos, reducedMotion]);

  // Pixel-locked DOM-to-3D scroll sync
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

  const handleScrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScrollToGallery = useCallback(() => {
    document.getElementById('stage-gallery')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, []);

  const handleFeed = useCallback(() => {
    controllerRef.current?.feedCaterpillar();
  }, []);

  const handleTriggerGrandShow = useCallback(() => {
    controllerRef.current?.triggerGrandShow();
  }, []);

  const handleSelectFireworkStyle = useCallback((style: FireworkStyle) => {
    setActiveFireworkStyle(style);
    controllerRef.current?.setSkyTapStyle(style);
    controllerRef.current?.triggerFireworks(2, style);
  }, []);

  const handleSpawnLantern = useCallback(() => {
    controllerRef.current?.spawnWishLantern();
  }, []);

  return (
    <div className="relative min-h-[100svh] w-full overflow-x-clip">
      {/* Fixed Full-Viewport 3D WebGL World */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 z-0 h-[100dvh] w-full bg-cream"
        aria-hidden="true"
      />

      {/* Minimal Floating Top Bar */}
      <TopBar
        brandLabel={storyData.brandLabel}
        tone={tone}
        onBrandClick={handleScrollTop}
      />

      {/* Whisper-thin 1px vertical scroll thread on desktop */}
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

      {/* Pure visual scroll journey (`pointer-events-none` so 3D frames, figures & sky stay directly tappable) */}
      <main className="pointer-events-none relative z-10 w-full">
        <SweetHero
          name={storyData.heroName}
          onScrollNext={handleScrollToGallery}
        />

        <GalleryOverlay photos={storyData.photos} />

        <CaterpillarStage onFeed={handleFeed} />

        <ActLetterEnvelope letter={storyData.letter} />

        <ActFinale
          fireworkStyles={storyData.fireworkStyles}
          activeStyle={activeFireworkStyle}
          onSelectFireworkStyle={handleSelectFireworkStyle}
          onTriggerGrandShow={handleTriggerGrandShow}
          onSpawnLantern={handleSpawnLantern}
        />
      </main>

      {/* Pure Visual Lightbox */}
      <LightboxModal
        photos={storyData.photos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
