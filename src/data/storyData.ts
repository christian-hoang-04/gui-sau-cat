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

export interface LetterContent {
  envelopeRecipient: string;
  salutation: string;
  paragraphs: string[];
  signature: string;
}

export interface StoryData {
  brandLabel: string;
  heroName: string;
  photos: GalleryPhoto[];
  letter: LetterContent;
  fireworkStyles: { id: FireworkStyle; icon: string; ariaLabel: string }[];
}

const BASE = import.meta.env.BASE_URL;

/**
 * Pure visual 3D photo journey for Chloe (5 verified safe photos) + exact final letter.
 */
export const storyData: StoryData = {
  brandLabel: 'Chloe',
  heroName: 'Chloe',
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
  letter: {
    envelopeRecipient: 'gửi Chloe',
    salutation: 'halu, anh nè',
    paragraphs: [
      'anh xin lỗi trước anh hôm nay anh hơi mệt :(, anh biết là xin lỗi cũng không có ý nghĩa gì với em, cơ mà này là điều tốt nhất anh có thể làm rồi',
      'anh nghĩ là sẽ có nhiều người mún gửi cho em nên anh gửi sớm một chút xíu',
      'anh biết là em thích cái đẹp :(, mà anh cũng không có giỏi thẩm mỹ, mong là chút xíu này có thể làm em vui hơn một chút nha',
      'anh chỉ mong năm mới được thấy em cười nhiều hơn, rất mong là anh có thể có thêm nhiều cơ hội để chăm sóc và lo cho em ấy :>',
    ],
    signature: 'happi new year :333',
  },
  fireworkStyles: [
    { id: 'auto', icon: '✨', ariaLabel: 'All firework styles' },
    { id: 'flower', icon: '🌸', ariaLabel: 'Flower burst' },
    { id: 'willow', icon: '🌾', ariaLabel: 'Golden willow' },
    { id: 'ring', icon: '🪐', ariaLabel: 'Star ring' },
    { id: 'doublePop', icon: '🎆', ariaLabel: 'Double pop' },
  ],
};
