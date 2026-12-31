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

export interface StoryData {
  brandLabel: string;
  hero: {
    title: string;
    subtitle: string;
    scrollAriaLabel: string;
  };
  gallery: {
    photos: GalleryPhoto[];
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
 * Warm, breezy, respectful copy for Lưu Trí Tâm (`bạn Chloe Liu`).
 * - ONLY the 5 safe photos (`hero.jpg`, `champagne-satin.jpg`, `smile-01..03.jpg`).
 * - Zero stats, zero timestamps, zero fight replays, zero heavy romantic clichés.
 */
export const storyData: StoryData = {
  brandLabel: 'gửi bạn Chloe Liu',
  hero: {
    title: 'gửi bạn Chloe Liu,',
    subtitle: 'cuối năm rùi, làm góc nhỏ này chúc bạn Tâm năm mới vui vẻ nha 🥺',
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
        alt: 'bạn Chloe Liu cầm điện thoại bên ly matcha dâu',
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
  caterpillar: {
    title: 'góc nhỏ của bạn Chloe Liu',
    feedButton: 'tặng bạn Chloe Liu trái dâu 🍓',
    feedLines: [
      'măm măm ngon quá 🥺',
      'ăn dâu xong hết mệc rùi nè',
      'k nhận gì chỉ nhận bạn xịn',
      'cười lên cái coi nè ✨',
      'năm mới ngủ sớm hơn xíu nha',
    ],
    notes: [
      {
        id: 'thank-you',
        label: 'cảm ơn bạn Chloe Liu',
        text: 'cảm ơn em rất nhiều vì nhiều buổi tối nói chuyện nhó, anh rất là vui, anh rất là biết ơn luôn ấy',
      },
      {
        id: 'new-year-wish',
        label: 'chúc bạn Tâm',
        text: 'chúc bạn Tâm năm mới lúc nào cũng vui vẻ nhó',
      },
      {
        id: 'always-cheerful',
        label: 'gửi bạn Chloe Liu',
        text: 'em cũng cố gắng lắm rồi, nỗ lực lắm rồi ấy, em rất xứng đáng được yêu thương nè',
      },
    ],
  },
  friendlyBreak: {
    quote: '“k nhận gì chỉ nhận bạn xịn”',
    line: 'chúc bạn Chloe Liu năm mới toàn gặp chuyện vui với mấy ngày trời đẹp thui nè ✨',
  },
  letter: {
    envelopeRecipient: 'gửi bạn Chloe Liu',
    sealHint: 'chạm nhẹ để mở nha',
    salutation: 'gửi bạn Chloe Liu,',
    sentences: [
      'năm 2026 sắp hết rùi, làm góc nhỏ này gửi chúc mừng năm mới bạn Chloe Liu nè.',
      'cảm ơn em rất nhiều vì nhiều buổi tối nói chuyện nhó, anh rất là vui và rất là biết ơn luôn ấy.',
      'chúc bạn Tâm sang 2027 lúc nào cũng vui vẻ, thật nhiều sức khoẻ, ngủ ngon hơn và ngày nào cũng cười thật tươi nha ✨',
    ],
    signature: 'một bạn xịn ✨',
    psTrigger: 'mở dòng nhỏ xíu này nè',
    psText: 'bữa nào rảnh đi uống matcha dâu nữa nha, nhớ ăn uống đầy đủ đó 🍓',
  },
  figureWhispers: {
    sunCharm: 'cười xinh như nắng nè ☀️',
    matchaCup: 'bữa nào uống matcha dâu nha 🍓',
    moonCharm: 'tối nay ngủ ngon nha bạn Chloe Liu 🌙',
    envelopeCharm: 'mở thư chúc năm mới nè 💌',
  },
  finale: {
    titleBefore: 'sắp qua 2027 rùi nè',
    titleAfter: 'năm mới bình an nha bạn Chloe Liu ✨',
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
        text: 'chúc bạn Tâm năm mới lúc nào cũng vui vẻ nhó',
        createdAt: '2026-12-31',
      },
      {
        id: 'seed-2',
        text: 'bạn Chloe Liu luôn ngủ ngon, khoẻ và cười thiệt tươi',
        createdAt: '2026-12-31',
      },
      {
        id: 'seed-3',
        text: 'thêm nhiều ly matcha dâu ngon xỉu 🍓',
        createdAt: '2026-12-31',
      },
    ],
    footerNote: 'gửi bạn Chloe Liu · chúc mừng năm mới 2027 ✨',
  },
};
