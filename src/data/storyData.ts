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
  /** Short 4-8 word warm admiring line (NO dates, stats, or tags) */
  caption: string;
  alt: string;
  /** Crisp cap inside Lightbox for 238×237 grid crops */
  compact?: boolean;
}

export interface GratitudeNote {
  id: string;
  label: string;
  text: string;
}

export interface LanternWish {
  id: string;
  text: string;
  createdAt: string;
}

export interface CinemaSceneItem {
  id: string;
  durationMs: number;
  kind: 'title' | 'single' | 'diptych' | 'finale';
  src?: string;
  alt?: string;
  compact?: boolean;
  /** Second photo for diptych scenes */
  srcB?: string;
  altB?: string;
  caption: string;
  title?: string;
}

export interface StoryData {
  brandLabel: string;
  cinemaNavLabel: string;
  audioLabels: {
    off: string;
    on: string;
  };
  hero: {
    title: string;
    subtitle: string;
    cinemaCta: string;
    scrollAriaLabel: string;
  };
  gallery: {
    photos: GalleryPhoto[];
  };
  cinema: {
    scenes: CinemaSceneItem[];
    replayLabel: string;
    toFireworksLabel: string;
  };
  caterpillar: {
    title: string;
    feedButton: string;
    feedLines: string[];
    notes: GratitudeNote[];
  };
  friendlyBreak: {
    quote: string;
    line: string;
    cinemaButton: string;
  };
  letter: {
    envelopeRecipient: string;
    sealHint: string;
    salutation: string;
    sentences: string[];
    signature: string;
    psTrigger: string;
    psText: string;
  };
  figureWhispers: {
    sunCharm: string;
    matchaCup: string;
    moonCharm: string;
    envelopeCharm: string;
  };
  finale: {
    titleBefore: string;
    titleAfter: string;
    countdownTargetISO: string;
    grandShowButton: string;
    grandShowReplayButton: string;
    fireworkStyles: { id: 'auto' | 'flower' | 'willow' | 'ring' | 'doublePop'; label: string }[];
    skyFireworkHint: string;
    wishHeading: string;
    wishPlaceholder: string;
    wishSubmitLabel: string;
    seededWishes: LanternWish[];
    footerNote: string;
  };
}

const BASE = import.meta.env.BASE_URL;

/**
 * Warm, breezy, respectful friend-safe copy for Lưu Trí Tâm (`sâu cát`).
 * - ONLY the 5 safe photos (`hero.jpg`, `champagne-satin.jpg`, `smile-01..03.jpg`).
 * - Zero stats, zero timestamps, zero fight replays, zero heavy romantic clichés.
 */
export const storyData: StoryData = {
  brandLabel: 'gửi sâu cát',
  cinemaNavLabel: 'phim nhỏ',
  audioLabels: {
    off: 'mở nhạc nhỏ',
    on: 'đang phát',
  },
  hero: {
    title: 'gửi sâu cát,',
    subtitle: 'cuối năm rùi, làm góc nhỏ này chúc Tâm năm mới vui vẻ nha 🥺',
    cinemaCta: 'xem cuốn phim nhỏ 🎬',
    scrollAriaLabel: 'kéo xuống xem tiếp',
  },
  gallery: {
    photos: [
      {
        id: 'hero-matcha',
        src: `${BASE}images/hero.jpg`,
        aspect: 1.499,
        objectPosition: '55% 25%',
        caption: 'ly matcha dâu nhìn dịu mắt ghê',
        alt: 'sâu cát cầm điện thoại bên ly matcha dâu',
      },
      {
        id: 'champagne-satin',
        src: `${BASE}images/champagne-satin.jpg`,
        aspect: 0.764,
        objectPosition: '50% 18%',
        caption: 'tấm này nhìn xinh quá chừng á',
        alt: 'chân dung áo satin màu champagne cạnh chiếc bánh kem nhỏ hình hoa hồng',
      },
      {
        id: 'smile-strawberry',
        src: `${BASE}images/smile-01.jpg`,
        aspect: 1.004,
        objectPosition: '42% 38%',
        caption: 'trái dâu xinh, người xinh hơn',
        alt: 'cận cảnh trái dâu đỏ trên chiếc nĩa hồng',
        compact: true,
      },
      {
        id: 'smile-nails',
        src: `${BASE}images/smile-02.jpg`,
        aspect: 1.004,
        objectPosition: '50% 50%',
        caption: 'bộ móng xinh quá chừng á',
        alt: 'bàn tay với bộ móng đầu vàng nhỏ xinh',
        compact: true,
      },
      {
        id: 'smile-cat',
        src: `${BASE}images/smile-03.jpg`,
        aspect: 1.008,
        objectPosition: '50% 38%',
        caption: 'con mèo cầm khoai cưng xỉu',
        alt: 'chú mèo mắt tròn ôm củ khoai lang nướng',
        compact: true,
      },
    ],
  },
  cinema: {
    replayLabel: 'xem lại',
    toFireworksLabel: 'ra coi pháo hoa 🎇',
    scenes: [
      {
        id: 'cine-01-title',
        durationMs: 4000,
        kind: 'title',
        title: 'cuốn phim nhỏ',
        caption: 'gửi sâu cát',
      },
      {
        id: 'cine-02-hero',
        durationMs: 5500,
        kind: 'single',
        src: `${BASE}images/hero.jpg`,
        alt: 'sâu cát cầm điện thoại bên ly matcha dâu',
        caption: 'cuối năm rùi, chúc sâu cát luôn vui vẻ nha 🥺',
      },
      {
        id: 'cine-03-satin',
        durationMs: 5500,
        kind: 'single',
        src: `${BASE}images/champagne-satin.jpg`,
        alt: 'chân dung áo satin màu champagne cạnh chiếc bánh kem nhỏ hình hoa hồng',
        caption: 'bánh xinh mà người còn xinh hơn nữa mò',
      },
      {
        id: 'cine-04-diptych',
        durationMs: 6000,
        kind: 'diptych',
        src: `${BASE}images/smile-01.jpg`,
        alt: 'cận cảnh trái dâu đỏ trên chiếc nĩa hồng',
        srcB: `${BASE}images/smile-02.jpg`,
        altB: 'bàn tay với bộ móng đầu vàng nhỏ xinh',
        compact: true,
        caption: 'mấy tấm hình nhỏ xíu mà nhìn cười hoài á 🍓',
      },
      {
        id: 'cine-05-cat',
        durationMs: 6000,
        kind: 'single',
        src: `${BASE}images/smile-03.jpg`,
        alt: 'chú mèo mắt tròn ôm củ khoai lang nướng',
        compact: true,
        caption: 'chúc Tâm qua 2027 luôn khoẻ, ngủ ngon và cười thật tươi nha ✨',
      },
      {
        id: 'cine-06-finale',
        durationMs: 0,
        kind: 'finale',
        caption: 'hết phim rùi… giờ ra coi pháo hoa chung nha ✨',
      },
    ],
  },
  caterpillar: {
    title: 'góc nhỏ của sâu cát',
    feedButton: 'cho sâu cát ăn dâu 🍓',
    feedLines: [
      'măm măm ngon quá 🥺',
      'ăn dâu xong hết mệc rùi nè',
      '“Game là dễ”',
      'k nhận gì chỉ nhận bạn xịn',
      'cười lên cái coi nè ✨',
      'năm mới ngủ sớm hơn xíu nha',
    ],
    notes: [
      {
        id: 'thank-you',
        label: 'cảm ơn sâu cát',
        text: 'cảm ơn vì mấy buổi tối nói chuyện siêu vui, làm mấy ngày cuối năm tự nhiên đỡ chán hẳn á.',
      },
      {
        id: 'new-year-wish',
        label: 'chúc cho năm mới',
        text: 'chúc Tâm qua 2027 lúc nào cũng khoẻ, ăn ngon, ngủ sớm hơn xíu và bớt mệc nha.',
      },
      {
        id: 'always-cheerful',
        label: 'lúc nào cũng vui vẻ',
        text: 'bữa nào hơi mệt cứ nghỉ ngơi thoải mái nha, lúc nào cũng có bạn xịn nghe kể chuyện nè ✨',
      },
    ],
  },
  friendlyBreak: {
    quote: '“Game là dễ · k nhận gì chỉ nhận bạn xịn”',
    line: 'chúc sâu cát năm mới toàn gặp chuyện vui với mấy ngày trời đẹp thui nè ✨',
    cinemaButton: 'xem cuốn phim nhỏ 🎬',
  },
  letter: {
    envelopeRecipient: 'gửi Tâm',
    sealHint: 'chạm nhẹ để mở nha',
    salutation: 'gửi sâu cát,',
    sentences: [
      'năm 2026 sắp hết rùi, làm góc nhỏ này gửi chúc mừng năm mới sâu cát nè.',
      'cảm ơn vì mấy ngày cuối năm đã nói chuyện vui vẻ, gửi bao nhiêu tấm hình dễ thương làm mấy ngày bình thường tự nhiên vui hơn hẳn á.',
      'chúc Tâm sang 2027 thật nhiều sức khoẻ, ngủ ngon hơn, ăn thật nhiều món ngon và ngày nào cũng cười thật tươi nha ✨',
    ],
    signature: 'một bạn xịn ✨',
    psTrigger: 'mở dòng nhỏ xíu này nè',
    psText: 'bữa nào rảnh đi uống matcha dâu nữa nha, nhớ ăn uống đầy đủ đó 🍓',
  },
  figureWhispers: {
    sunCharm: 'cười xinh như nắng nè ☀️',
    matchaCup: 'bữa nào uống matcha dâu nha 🍓',
    moonCharm: 'tối nay ngủ ngon nha sâu cát 🌙',
    envelopeCharm: 'mở thư chúc năm mới nè 💌',
  },
  finale: {
    titleBefore: 'sắp qua 2027 rùi nè',
    titleAfter: 'năm mới bình an nha sâu cát ✨',
    countdownTargetISO: '2027-01-01T00:00:00+07:00',
    grandShowButton: 'bắn màn pháo hoa lớn 🎇',
    grandShowReplayButton: 'bắn lại màn lớn nữa nè 🎇',
    fireworkStyles: [
      { id: 'auto', label: 'tất cả ✨' },
      { id: 'flower', label: 'hoa sao 🌸' },
      { id: 'willow', label: 'mưa vàng 🌾' },
      { id: 'ring', label: 'vòng sao 🪐' },
      { id: 'doublePop', label: 'đốt pháo 🎆' },
    ],
    skyFireworkHint: 'chạm đâu trên bầu trời cũng bắn pháo hoa được á ✨',
    wishHeading: 'thả một điều ước nhỏ lên trời nha',
    wishPlaceholder: 'ước một điều thiệt đẹp cho 2027 nha...',
    wishSubmitLabel: 'thả đèn',
    seededWishes: [
      {
        id: 'seed-1',
        text: 'năm 2027 sâu cát ngủ ngon hơn và cười thiệt tươi',
        createdAt: '2026-12-31',
      },
      {
        id: 'seed-2',
        text: 'lúc nào cũng khoẻ, ăn ngon và bớt mệc nha',
        createdAt: '2026-12-31',
      },
      {
        id: 'seed-3',
        text: 'thêm nhiều ly matcha dâu ngon xỉu 🍓',
        createdAt: '2026-12-31',
      },
    ],
    footerNote: 'gửi sâu cát · chúc mừng năm mới 2027 ✨',
  },
};
