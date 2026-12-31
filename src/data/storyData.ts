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
  /** Short 4-8 word admiring line (NO dates, stats, or tags) */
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

export interface ChatLine {
  sender: 'tam' | 'anh';
  label: string;
  text: string;
  emoji?: string;
}

export interface LanternWish {
  id: string;
  text: string;
  createdAt: string;
}

export interface StoryData {
  brandLabel: string;
  audioLabels: {
    off: string;
    on: string;
  };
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
  smileBack: {
    exchange: ChatLine[];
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
    fireworksButton: string;
    fireworksAgainButton: string;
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
 * Heart-first, slop-off keepsake copy in Christian's real lowercase voice.
 * - ZERO stats, counts, dates, timestamps, or chat-analysis metadata.
 * - Pure thank you words, what he learned from her, and her smiling moments.
 */
export const storyData: StoryData = {
  brandLabel: 'gửi sâu cát',
  audioLabels: {
    off: 'mở nhạc nhỏ',
    on: 'đang phát',
  },
  hero: {
    title: 'gửi sâu cát,',
    subtitle: 'cảm ơn em vì đã xuất hiện ở cuối năm 2026 của anh nha 🥺',
    scrollAriaLabel: 'kéo xuống xem tiếp',
  },
  gallery: {
    photos: [
      {
        id: 'hero-matcha',
        src: `${BASE}images/hero.jpg`,
        aspect: 1.499,
        objectPosition: '55% 25%',
        caption: 'ly matcha dâu với ánh mắt dịu nhất năm',
        alt: 'sâu cát cầm điện thoại bên ly matcha dâu',
      },
      {
        id: 'champagne-satin',
        src: `${BASE}images/champagne-satin.jpg`,
        aspect: 0.764,
        objectPosition: '50% 18%',
        caption: 'bánh xinh mà người còn xinh hơn nữa mò',
        alt: 'chân dung áo satin màu champagne cạnh chiếc bánh kem nhỏ hình hoa hồng',
      },
      {
        id: 'sunset-silhouette',
        src: `${BASE}images/sunset-silhouette.jpg`,
        aspect: 1.098,
        objectPosition: '65% 20%',
        caption: 'hoàng hôn đẹp mà nhìn em còn dịu hơn',
        alt: 'bóng dáng đứng trước hoàng hôn vàng ngoài biển',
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
    title: 'sâu cát của anh',
    feedButton: 'cho sâu cát ăn dâu 🍓',
    feedLines: [
      'măm măm ngon quá 🥺',
      'cười lên cái coi nè',
      'bạn xịn của anh á',
      'đáng yêu thương nhất lun',
      'ngủ sớm hơn xíu nha',
      'thương sâu cát nhìuuu',
    ],
    notes: [
      {
        id: 'thank-you',
        label: 'cảm ơn em',
        text: 'cảm ơn em vì mấy đêm khuya chịu nghe anh kể chuyện, làm cuối năm của anh tự nhiên ấm hơn hẳn á.',
      },
      {
        id: 'what-i-learned',
        label: 'điều anh học được',
        text: 'từ em anh học cách nói chuyện nhẹ nhàng hơn, tử tế hơn — thương thật lòng chứ hong có nói lời ong bướm âu.',
      },
      {
        id: 'always-remember',
        label: 'và điều anh nhớ hoài',
        text: 'em đáng yêu thương lắm, đừng bao giờ thấy mình đáng thương nha sâu cát 🥺',
      },
    ],
  },
  smileBack: {
    exchange: [
      { sender: 'tam', label: 'sâu cát', text: 'Nope đổi lại' },
      { sender: 'anh', label: 'anh', text: 'đáng yêu thương ấy', emoji: '🥺' },
      { sender: 'tam', label: 'sâu cát', text: 'Biến nhẹ nhàng quá' },
      { sender: 'anh', label: 'anh', text: 'đúm dị' },
    ],
    line: 'nhớ hoài lúc em dịu lại ở đoạn này — từ giờ anh chỉ muốn làm em cười thui à.',
  },
  letter: {
    envelopeRecipient: 'gửi Tâm',
    sealHint: 'chạm nhẹ để mở nha',
    salutation: 'gửi sâu cát,',
    sentences: [
      'cảm ơn em vì đã xuất hiện nhẹ nhàng và làm những ngày cuối năm của anh trở nên ấm áp hơn nhiều lắm á.',
      'anh học được cách lắng nghe chậm hơn, nói năng tử tế hơn, và biết trân trọng sự dịu dàng của em hơn từng chút một.',
      'mong năm mới em lúc nào cũng khỏe, ngủ ngon hơn, cười thật tươi và nhớ mình luôn đáng được yêu thương nha.',
    ],
    signature: 'thương em nhiều',
    psTrigger: 'mở dòng nhỏ xíu này nè',
    psText: 'bữa nào rảnh đi uống matcha dâu chung nha, năm mới bình an nghen Tâm 🥺',
  },
  figureWhispers: {
    sunCharm: 'cười xinh như nắng nè ☀️',
    matchaCup: 'bữa nào uống matcha dâu chung nha 🍓',
    moonCharm: 'tối nay ngủ ngon nha sâu cát 🌙',
    envelopeCharm: 'mở thư coi nè 💌',
  },
  finale: {
    titleBefore: 'sắp qua 2027 rùi nè',
    titleAfter: 'năm mới bình an nha sâu cát ✨',
    countdownTargetISO: '2027-01-01T00:00:00+07:00',
    fireworksButton: 'thắp pháo hoa 2027 ✨',
    fireworksAgainButton: 'thắp thêm nữa nè ✨',
    skyFireworkHint: 'chạm đâu trên bầu trời cũng bắn pháo hoa được á ✨',
    wishHeading: 'thả một điều ước nhỏ lên trời nha',
    wishPlaceholder: 'ước một điều thiệt đẹp cho 2027 nha...',
    wishSubmitLabel: 'thả đèn',
    seededWishes: [
      {
        id: 'seed-1',
        text: 'sâu cát luôn ngủ ngon và cười thiệt tươi',
        createdAt: '2026-12-31',
      },
      {
        id: 'seed-2',
        text: 'lúc nào cũng được yêu thương nhẹ nhàng',
        createdAt: '2026-12-31',
      },
      {
        id: 'seed-3',
        text: 'đi uống matcha dâu chung hoài luôn',
        createdAt: '2026-12-31',
      },
    ],
    footerNote: 'gửi riêng cho sâu cát ✨',
  },
};
