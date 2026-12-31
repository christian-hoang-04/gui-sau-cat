import type { FireworkStyle } from '../scene/types';

export interface StoryPhoto {
  id: string;
  src: string;
  alt: string;
  aspectClass: string;
  objectPosition?: string;
  placeholderLabel: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  aspect: number;
  objectPosition: string;
  alt: string;
  /** Crisp cap inside Lightbox for 238×237 grid crops */
  compact?: boolean;
}

export interface StoryData {
  brandLabel: string;
  heroName: string;
  yearRange: string;
  countdownTargetISO: string;
  photos: GalleryPhoto[];
  fireworkStyles: { id: FireworkStyle; icon: string; ariaLabel: string }[];
}

const BASE = import.meta.env.BASE_URL;

/**
 * Pure wordless 3D visual photo journey for Chloe (5 verified safe photos).
 */
export const storyData: StoryData = {
  brandLabel: 'Chloe',
  heroName: 'Chloe',
  yearRange: '2026 → 2027',
  countdownTargetISO: '2027-01-01T00:00:00+07:00',
  photos: [
    {
      id: 'hero-matcha',
      src: `${BASE}images/hero.jpg`,
      aspect: 1.499,
      objectPosition: '55% 25%',
      alt: 'Chloe photo 1',
    },
    {
      id: 'champagne-satin',
      src: `${BASE}images/champagne-satin.jpg`,
      aspect: 0.764,
      objectPosition: '50% 18%',
      alt: 'Chloe photo 2',
    },
    {
      id: 'smile-strawberry',
      src: `${BASE}images/smile-01.jpg`,
      aspect: 1.004,
      objectPosition: '42% 38%',
      alt: 'Chloe photo 3',
      compact: true,
    },
    {
      id: 'smile-nails',
      src: `${BASE}images/smile-02.jpg`,
      aspect: 1.004,
      objectPosition: '50% 50%',
      alt: 'Chloe photo 4',
      compact: true,
    },
    {
      id: 'smile-cat',
      src: `${BASE}images/smile-03.jpg`,
      aspect: 1.008,
      objectPosition: '50% 38%',
      alt: 'Chloe photo 5',
      compact: true,
    },
  ],
  fireworkStyles: [
    { id: 'auto', icon: '✨', ariaLabel: 'All firework styles' },
    { id: 'flower', icon: '🌸', ariaLabel: 'Flower burst' },
    { id: 'willow', icon: '🌾', ariaLabel: 'Golden willow' },
    { id: 'ring', icon: '🪐', ariaLabel: 'Star ring' },
    { id: 'doublePop', icon: '🎆', ariaLabel: 'Double pop' },
  ],
};
