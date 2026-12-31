export interface StoryPhoto {
  id: string;
  src: string;
  alt: string;
  /** Tailwind aspect utility matched to real photo orientation */
  aspectClass: string;
  /** Face-safe CSS object-position value */
  objectPosition?: string;
  /** Short poetic placeholder label displayed cleanly if local image is not yet available */
  placeholderLabel: string;
}

export interface GoldenChapter {
  id: string;
  chapterTag: string;
  date: string;
  title: string;
  subtitle?: string;
  body: string[];
  quote?: {
    text: string;
    attribution?: string;
  };
  note?: string;
  /** Optional photo — omit for pure editorial quote spreads */
  photo?: StoryPhoto;
  /** Optional stat badges for editorial spreads */
  highlights?: { value: string; label: string }[];
  layout: 'image-left' | 'image-right' | 'centered-quote';
}

export interface GalleryMemory {
  id: string;
  title: string;
  date: string;
  location?: string;
  caption: string;
  handwrittenNote?: string;
  tiltDeg: number;
  photo: StoryPhoto;
}

export interface PinnedKeepsake {
  id: string;
  badge: string;
  date: string;
  quote: string;
  context: string;
  accent?: 'champagne' | 'rose' | 'mist';
}

export interface ChatLine {
  sender: 'tam' | 'anh';
  label: string;
  text: string;
  emoji?: string;
}

export interface StormReflection {
  id: string;
  date: string;
  title: string;
  text: string;
  chatExcerpt?: ChatLine[];
  lessonTitle: string;
  lessonText: string;
  stayedText: string;
  photo?: StoryPhoto;
}

export interface LetterContent {
  eyebrow: string;
  envelopeTitle: string;
  envelopeRecipient: string;
  sealHint: string;
  dateLine: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
  psTriggerLabel: string;
  psTitle: string;
  psText: string;
}

export interface LanternWish {
  id: string;
  text: string;
  author?: string;
  createdAt: string;
}

export interface StoryData {
  recipientName: string;
  recipientDisplayName: string;
  recipientNickname: string;
  yearFrom: string;
  yearTo: string;
  /** ISO timestamp with explicit Asia/Ho_Chi_Minh (+07:00) offset */
  countdownTargetISO: string;
  audioLabels: {
    off: string;
    on: string;
  };
  actsMeta: {
    id: string;
    label: string;
    shortTitle: string;
  }[];
  prologue: {
    eyebrow: string;
    title: string;
    highlightName: string;
    nicknameBadge: string;
    subtitle: string;
    ctaLabel: string;
    secondaryNote: string;
    heroPhoto?: StoryPhoto;
  };
  goldenIntro: {
    eyebrow: string;
    title: string;
    lead: string;
  };
  goldenChapters: GoldenChapter[];
  galleryIntro: {
    eyebrow: string;
    title: string;
    lead: string;
    mobileHint: string;
    keepsakesEyebrow: string;
    keepsakesTitle: string;
  };
  galleryMemories: GalleryMemory[];
  pinnedKeepsakes: PinnedKeepsake[];
  stormsIntro: {
    eyebrow: string;
    title: string;
    lead: string;
  };
  stormReflections: StormReflection[];
  stormBridge: {
    eyebrow: string;
    title: string;
    body: string;
    signatureNote: string;
    photo?: StoryPhoto;
  };
  letterSection: {
    eyebrow: string;
    title: string;
    lead: string;
  };
  letter: LetterContent;
  finale: {
    eyebrow: string;
    titleBefore: string;
    titleAfter: string;
    subtitleBefore: string;
    subtitleAfter: string;
    celebrateButton: string;
    celebrateAgainButton: string;
    timezoneNote: string;
    lanternHeading: string;
    lanternSubheading: string;
    lanternPlaceholder: string;
    lanternSubmitLabel: string;
    seededWishes: LanternWish[];
    footerNote: string;
  };
}

/**
 * Grounded strictly in verified Messenger thread (`sâu cát`), Facebook profile (`tam.luutri.7`),
 * and 3 verified local portraits in `public/images/`.
 * Zero fabricated quotes, facts, dates, phone numbers, banking info, or third-party names.
 */
export const storyData: StoryData = {
  recipientName: 'Lưu Trí Tâm',
  recipientDisplayName: 'Lưu Trí Tâm',
  recipientNickname: 'sâu cát',
  yearFrom: '2026',
  yearTo: '2027',
  countdownTargetISO: '2027-01-01T00:00:00+07:00',
  audioLabels: {
    off: 'Bật nhạc nền',
    on: 'Đang phát dịu êm',
  },
  actsMeta: [
    { id: 'act-prologue', label: '01 / 06', shortTitle: 'Mở đầu' },
    { id: 'act-chapters', label: '02 / 06', shortTitle: 'Những chương vàng' },
    { id: 'act-gallery', label: '03 / 06', shortTitle: 'Cuộn phim & tin ghim' },
    { id: 'act-storms', label: '04 / 06', shortTitle: 'Sáng 31/12 & cơn mưa' },
    { id: 'act-letter', label: '05 / 06', shortTitle: 'Lá thư giao thừa' },
    { id: 'act-finale', label: '06 / 06', shortTitle: 'Đón năm 2027' },
  ],
  prologue: {
    eyebrow: 'Đêm cuối năm 2026 · Dành riêng cho em',
    title: 'Một góc nhỏ dành cho',
    highlightName: 'Lưu Trí Tâm',
    nicknameBadge: 'sâu cát · Mun · 🥺',
    subtitle:
      'Để nhìn lại 220 tấm ảnh, những cuộc trò chuyện 1–3 giờ sáng, cả khoảnh khắc vụng về sáng nay — và gửi em điều anh không muốn đợi tới ngày mai mới nói.',
    ctaLabel: 'Mở câu chuyện của chúng ta',
    secondaryNote: 'Kéo nhẹ xuống, bật nhạc nền nếu em muốn',
    heroPhoto: {
      id: 'hero-medallion',
      src: `${import.meta.env.BASE_URL}images/hero.jpg`,
      alt: 'Lưu Trí Tâm với ly matcha dâu trong ánh quán ấm áp ngày 31/12/2026',
      aspectClass: 'aspect-square',
      objectPosition: '58% 22%',
      placeholderLabel: 'Lưu Trí Tâm · 31/12/2026',
    },
  },
  goldenIntro: {
    eyebrow: 'Chương 02 · Từ khung chat của chúng ta',
    title: 'Những mảnh ấm áp của cuối 2026',
    lead: 'Chẳng cần kịch bản cầu kỳ — chỉ là gần 40 ngày gửi nhau đủ thứ đời thường, từ ly matcha dâu, bữa Cơm Niêu Thiên Lý đến những đêm thức tới 2–3 giờ sáng.',
  },
  goldenChapters: [
    {
      id: 'chapter-01',
      chapterTag: 'Khởi đầu',
      date: '22/11 → 31/12/2026',
      title: '220 tấm ảnh và những đêm thức muộn',
      subtitle: 'Từ 01:32 sáng đầu tiên tới rạng sáng cuối năm',
      body: [
        'Không biết tự khi nào khung chat mang chiếc emoji 🥺 lại trở thành nơi quen thuộc đến thế. 220 tấm ảnh chia sẻ qua lại trong hơn một tháng — rất nhiều trong số đó gửi vào khoảng 01:00 đến 03:30 sáng.',
        'Có đủ chuyện nhỏ xíu mà vui: ly matcha dâu, Cơm Niêu Thiên Lý, vài tấm meme 3D ngớ ngẩn, mấy câu nhắc về Dune gắn với biệt danh “sâu cát”, hay cả những lúc anh hết pin phải nhắn vội “a off tới tối cái nhaaaaa”.',
      ],
      quote: {
        text: 'lúc nào anh nhìn cái gì anh cũng tự nhiên nhớ tới em hết à',
        attribution: 'Tin nhắn sáng 31/12/2026',
      },
      note: '“Game là dễ” — nhưng gặp được bạn xịn thì không dễ chút nào.',
      photo: {
        id: 'ch-photo-01',
        src: `${import.meta.env.BASE_URL}images/hero.jpg`,
        alt: 'Chân dung Lưu Trí Tâm mặc áo trễ vai xanh sage bên ly matcha dâu ngày 31/12/2026',
        aspectClass: 'aspect-[3/2]',
        objectPosition: '55% 25%',
        placeholderLabel: 'Matcha dâu · 31/12/2026',
      },
      layout: 'image-left',
    },
    {
      id: 'chapter-02',
      chapterTag: 'Tỏa sáng',
      date: '07/05/2024 · Gửi lại 29/12/2026',
      title: 'Ánh sáng luôn gom về nơi em đứng',
      subtitle: 'Chiếc áo satin màu champagne & bông hồng kem nhỏ',
      body: [
        'Ngày 29/12 vừa rồi, khi ngắm lại những bức ảnh cũ của em — từ khung hình màu champagne nhẹ nhàng này tới hoàng hôn ngoài biển — anh vẫn chỉ thấy một điều rất rõ.',
        'Ngay cả những lúc em tự nghi ngờ bản thân, mọi người xung quanh vẫn nhận ra em rạng rỡ thế nào. Từ cô bạn từng học FPT, làm biên tập viên HTV, đến cô gái hay đùa duyên “tưởng đâu qcao comfor” — ở đâu em cũng có một nét riêng rất ấm.',
      ],
      quote: {
        text: 'CÓ NHỮNG ĐIỀU YÊU THƯƠNG, ĐỪNG ĐỢI ĐẾN MAI MỚI NÓI',
        attribution: 'Bài đăng Chạm Sắc (20/10/2026) của chính Lưu Trí Tâm',
      },
      note: 'Và đó là lý do trang nhỏ này xuất hiện ngay đêm nay.',
      photo: {
        id: 'ch-photo-02',
        src: `${import.meta.env.BASE_URL}images/champagne-satin.jpg`,
        alt: 'Lưu Trí Tâm trong chiếc áo satin champagne bên chiếc bánh kem hình hoa hồng',
        aspectClass: 'aspect-[3/4]',
        objectPosition: '50% 8%',
        placeholderLabel: 'Champagne satin · 07/05/2024',
      },
      layout: 'image-right',
    },
    {
      id: 'chapter-03',
      chapterTag: 'Nhịp sống thật',
      date: '01/12 → 31/12/2026',
      title: 'Những ngày mệt, vẫn nhắc nhau ráng thêm chút xíu',
      body: [
        'Biệt danh trong khung chat của anh suốt tháng 12 là “hôm nay hơi tệ, ráng chút xíu nhaaaaaaaaa”. Có lẽ vì cả hai đều hiểu cảm giác những ngày dài, mệt nhoài nhưng vẫn cố mỉm cười.',
        'Em vẫn luôn là người thích những điều chân thành, tinh tế — và chính những lần trò chuyện rất thật ấy khiến tháng cuối năm 2026 trở nên đáng nhớ hơn nhiều.',
      ],
      highlights: [
        { value: '220+', label: 'Ảnh chia sẻ trong ~40 ngày' },
        { value: '01:32–02:23', label: 'Khung giờ thức muộn quen thuộc' },
        { value: 'sâu cát', label: 'Biệt danh riêng của em' },
      ],
      layout: 'centered-quote',
    },
  ],
  galleryIntro: {
    eyebrow: 'Chương 03 · Album Polaroid & tin nhắn ghim',
    title: 'Ba khung hình & những dòng được ghim lại',
    lead: 'Chạm vào từng tấm Polaroid để xem trọn vẹn khung hình và đọc lại câu chuyện phía sau.',
    mobileHint: 'Vuốt ngang để xem đủ 3 khung hình',
    keepsakesEyebrow: 'Góc ghim trong khung chat',
    keepsakesTitle: 'Những câu nói nhỏ làm mình mỉm cười',
  },
  galleryMemories: [
    {
      id: 'mem-01',
      title: 'Ly matcha dâu rạng sáng cuối năm',
      date: '31/12/2026',
      location: 'TP. Hồ Chí Minh',
      caption:
        'Bức ảnh dịu mắt nhất sáng cuối năm — áo trễ vai xanh sage, kính râm cài nhẹ trên tóc và ly matcha dâu quen thuộc bên cạnh.',
      handwrittenNote: 'Bình yên quá đỗi',
      tiltDeg: -2.2,
      photo: {
        id: 'gal-01',
        src: `${import.meta.env.BASE_URL}images/hero.jpg`,
        alt: 'Lưu Trí Tâm cầm điện thoại bên ly matcha dâu',
        aspectClass: 'aspect-[3/2]',
        objectPosition: '55% 25%',
        placeholderLabel: 'Matcha dâu · 31/12/2026',
      },
    },
    {
      id: 'mem-02',
      title: 'Chiều satin champagne & hoa hồng',
      date: '07/05/2024',
      location: 'Gửi lại 29/12/2026',
      caption:
        'Khung hình mang đúng sắc vàng champagne của đêm giao thừa — nhẹ nhàng, thanh lịch, nhìn hoài vẫn thấy đẹp.',
      handwrittenNote: 'Xinh theo cách rất riêng',
      tiltDeg: 1.9,
      photo: {
        id: 'gal-02',
        src: `${import.meta.env.BASE_URL}images/champagne-satin.jpg`,
        alt: 'Lưu Trí Tâm mặc áo satin màu champagne cùng chiếc bánh kem hoa hồng',
        aspectClass: 'aspect-[3/4]',
        objectPosition: '50% 8%',
        placeholderLabel: 'Champagne satin · 07/05/2024',
      },
    },
    {
      id: 'mem-03',
      title: 'Hoàng hôn phía chân trời biển',
      date: '17/07/2024',
      location: 'Gửi lại 29/12/2026',
      caption:
        'Mây có thể dày đến đâu, phía bên kia đường chân trời vẫn còn ánh nắng vàng xuyên qua. Một bức ảnh làm người ta nhớ mãi.',
      handwrittenNote: 'Ráng chút xíu nhé',
      tiltDeg: -1.5,
      photo: {
        id: 'gal-03',
        src: `${import.meta.env.BASE_URL}images/sunset-silhouette.jpg`,
        alt: 'Bóng dáng Lưu Trí Tâm trước hoàng hôn biển vàng rực',
        aspectClass: 'aspect-[11/10]',
        objectPosition: '62% 10%',
        placeholderLabel: 'Hoàng hôn biển · 17/07/2024',
      },
    },
  ],
  pinnedKeepsakes: [
    {
      id: 'pin-01',
      badge: 'Tin nhắn ghim · sâu cát',
      date: '25/11/2026',
      quote: '“Game là dễ”',
      context: 'Câu nói tự tin và đáng yêu đến mức được ghim ngay đầu khung chat.',
      accent: 'champagne',
    },
    {
      id: 'pin-02',
      badge: 'Tin nhắn ghim',
      date: '28/11/2026',
      quote: '“k nhận gì chỉ nhận bạn xịn”',
      context: 'Và suốt tháng 12, tụi mình vẫn luôn ở đây đúng như vậy.',
      accent: 'rose',
    },
    {
      id: 'pin-03',
      badge: 'Biệt danh tháng 12',
      date: '01–05/12/2026',
      quote: '“hôm nay hơi tệ, ráng chút xíu nhaaaaaaaaa”',
      context: 'Lời tự nhắc dịu dàng mỗi khi một ngày dài bỗng trở nên hơi nặng.',
      accent: 'mist',
    },
    {
      id: 'pin-04',
      badge: 'Chạm Sắc · Facebook',
      date: '20/10/2026',
      quote: '“Có những điều yêu thương, đừng đợi đến mai mới nói.”',
      context: 'Lời nhắc của chính em — giữ lại để mở ra đúng đêm giao thừa.',
      accent: 'champagne',
    },
  ],
  stormsIntro: {
    eyebrow: 'Chương 04 · Dưới màn mưa sáng 31/12',
    title: 'Qua những cơn giông thật sự',
    lead: 'Nếu chỉ giữ lại tiếng cười thì câu chuyện sẽ không còn thật nữa. Ngay sáng cuối năm này, giữa tụi mình có những phút lặng, một lời nói vụng về — và cả cách anh học lại việc lắng nghe em.',
  },
  stormReflections: [
    {
      id: 'storm-01',
      date: '31/12/2026 · 08:18–08:25',
      title: 'Không phải “đáng thương” — em là “đáng yêu thương”',
      text: 'Khi anh vô tình dùng sai một từ khiến em chạm vào những vết xước cũ, em đã nói rất thẳng điều em nghĩ. Sự thật là em chẳng cần sự thương hại hay những câu ngọt ngào sáo rỗng — em chỉ cần được nhìn nhận đúng với những gì em xứng đáng.',
      chatExcerpt: [
        { sender: 'tam', label: 'sâu cát', text: 'Nope đổi lại' },
        { sender: 'anh', label: 'anh', text: 'đáng yêu thương ấy', emoji: '🥺' },
        { sender: 'tam', label: 'sâu cát', text: 'Biến nhẹ nhàng quá' },
        { sender: 'anh', label: 'anh', text: 'đúm dị' },
      ],
      lessonTitle: 'Điều chúng ta học được',
      lessonText:
        'Ngôn từ vụng về có thể làm người mình thương chạnh lòng dù không cố ý. Điều quan trọng là dừng lại, sửa cho đúng — và nhớ rõ: em chưa bao giờ đáng thương, em luôn đáng được yêu thương tử tế.',
      stayedText:
        '“anh hong cho ai làm hại em hớt” · “chửi vào hư vô nè / anh nghe”. Dù tâm trạng có nặng nề thế nào, vẫn có một người ở đây chịu lắng nghe.',
    },
    {
      id: 'storm-02',
      date: '31/12/2026 · 08:32–08:41',
      title: 'Khi một câu lỡ lời chạm ranh giới',
      text: 'Vài phút sau đó, anh lại lỡ lời và chạm đúng chỗ đau — em đã nhắn rõ: “Đi xa r đó”. Thay vì cố thanh minh hay nói thêm những “lời ong bướm”, anh chọn nhận trọn lỗi về mình và để em có khoảng lặng nghỉ ngơi.',
      chatExcerpt: [
        { sender: 'tam', label: 'sâu cát', text: 'Đi xa r đó' },
        {
          sender: 'anh',
          label: 'anh',
          text: 'lỗi anh / anh sai anh sai / không có ý gì á',
        },
        {
          sender: 'anh',
          label: 'anh',
          text: 'không cần rep gì anh đâu, em để dành sức nghỉ ngơi iiiiiiiii',
        },
      ],
      lessonTitle: 'Điều chúng ta học được',
      lessonText:
        'Khi một người đã nghe quá nhiều lời hứa rỗng, thứ họ cần không phải là câu dỗ ngọt hay hơn — mà là nhận lỗi thẳng thắn, tôn trọng ranh giới và giữ im lặng đủ lâu để họ được thở.',
      stayedText:
        '“anh hong có nói lời ong bướm nữa âu” — không ép em trả lời, chỉ nhắc em nhớ rằng em rất tốt và không ai, kể cả anh, được quyền làm em buồn hay mệt.',
    },
  ],
  stormBridge: {
    eyebrow: 'Sau cơn mưa',
    title: 'Mây còn đó, nhưng nắng vẫn xuyên qua',
    body: 'Anh không viết phần này để xoá đi buổi sáng hôm nay, hay bắt em phải tha thứ thật nhanh. Anh chỉ muốn giữ lại sự chân thật: tụi mình có thể vụng về, nhưng sự quan tâm và lời xin lỗi của anh là thật — và năm 2027, anh muốn chứng minh điều đó bằng sự kiên nhẫn, không phải lời nói hoa mỹ.',
    signatureNote: 'Cảm ơn vì đã luôn thẳng thắn với anh, sâu cát.',
    photo: {
      id: 'storm-bridge-sunset',
      src: `${import.meta.env.BASE_URL}images/sunset-silhouette.jpg`,
      alt: 'Hoàng hôn trên biển với ánh sáng vàng xuyên qua tầng mây dày',
      aspectClass: 'aspect-[11/10]',
      objectPosition: '62% 10%',
      placeholderLabel: 'Ánh nắng sau màn mây · 17/07/2024',
    },
  },
  letterSection: {
    eyebrow: 'Chương 05 · Lá thư giao thừa',
    title: 'Gửi Lưu Trí Tâm trước giờ chuyển giao',
    lead: 'Chạm hoặc nhấn giữ dấu sáp đỏ để mở lá thư viết thật lòng cho đêm 31/12/2026 — không có “lời ong bướm”, chỉ có những điều anh muốn em biết.',
  },
  letter: {
    eyebrow: 'Gửi em trước thềm 2027',
    envelopeTitle: 'Không đợi tới ngày mai',
    envelopeRecipient: 'Gửi sâu cát · Lưu Trí Tâm',
    sealHint: 'Chạm hoặc nhấn giữ để mở dấu sáp',
    dateLine: '31 tháng 12 năm 2026',
    salutation: 'Trí Tâm — sâu cát của anh,',
    paragraphs: [
      'Anh nhớ em từng đăng trong dịp Chạm Sắc một câu rất hay: “Có những điều yêu thương, đừng đợi đến mai mới nói.” Nên ngay trước khi năm 2026 khép lại, anh không muốn để mọi thứ trôi qua trong im lặng nữa.',
      'Hơn bốn mươi ngày qua — từ 22/11 tới tận sáng nay — khung chat 🥺 của tụi mình đã gom được 220 tấm ảnh, những cuộc trò chuyện kéo dài tới 1–3 giờ sáng, ly matcha dâu, bữa Cơm Niêu Thiên Lý, câu “Game là dễ” và cả dòng ghim “k nhận gì chỉ nhận bạn xịn”. Có thể với người khác đó chỉ là vài mảnh nhỏ, nhưng với anh, chúng làm tháng cuối năm này ấm hơn rất nhiều.',
      'Anh cũng muốn nhắc lại một lần nữa lời xin lỗi thật lòng cho buổi sáng 31/12. Anh sai khi lỡ lời, sai khi vụng về chạm vào điều em nhạy cảm. Anh không muốn nói lời ong bướm hay hứa những điều quá lớn nữa — anh chỉ muốn học cách lắng nghe chậm hơn, tôn trọng cảm xúc và khoảng nghỉ của em nhiều hơn.',
      'Và làm ơn nhớ giùm anh nhé: em không hề “đáng thương”. Em là người đáng yêu thương, tử tế, duyên dáng và mạnh mẽ hơn em vẫn nghĩ rất nhiều. Nếu một ngày nào đó lại thấy hơi tệ, tụi mình cứ nhắc nhau như biệt danh kia vậy — “ráng chút xíu nhaaaaaaaaa”, rồi mọi chuyện sẽ qua.',
      'Bước sang 2027, anh không đặt áp lực hay vội vã gì cho em cả. Anh chỉ mong em ngủ ngon hơn, ăn uống đầy đủ hơn, bớt tự khắt khe với bản thân, và có thật nhiều ngày bình yên để mỉm cười.',
    ],
    closing: 'Năm mới bình an và dịu dàng với em nhé,',
    signature: 'Luôn ở đây thương em',
    psTriggerLabel: 'Có một dòng tái bút nhỏ cho sâu cát (chạm để mở)',
    psTitle: 'Tái bút (P.S.) 🥺',
    psText:
      'Hôm nay nhớ nghỉ ngơi sớm, đừng thức tới 02:23 nữa nhé. Nếu đọc tới đây mà thấy bớt giận hơn một chút… thì nhớ mình là “đáng yêu thương ấy”, chứ không phải “đáng thương” đâu. Chúc mừng năm mới 2027!',
  },
  finale: {
    eyebrow: 'Chương 06 · Khoảnh khắc giao thừa',
    titleBefore: 'Đếm ngược tới 2027',
    titleAfter: 'Chúc Mừng Năm Mới 2027!',
    subtitleBefore:
      'Từng giây cuối cùng của 2026 đang khép lại — thắp sáng bầu trời và gửi đi điều ước bình yên nhất cho năm mới nhé.',
    subtitleAfter:
      'Chúc Lưu Trí Tâm (sâu cát) một năm 2027 thật bình an, ngủ ngon, cười nhiều và luôn được yêu thương trọn vẹn.',
    celebrateButton: 'Thắp pháo hoa đón 2027',
    celebrateAgainButton: 'Thắp thêm một đợt pháo hoa',
    timezoneNote: 'Theo giờ Việt Nam (UTC+7 · Asia/Ho_Chi_Minh)',
    lanternHeading: 'Thả một điều ước lên bầu trời 2027',
    lanternSubheading:
      'Viết một mong ước dịu dàng cho năm mới — chiếc đèn trời sẽ bay lên và được giữ lại ngay tại đây.',
    lanternPlaceholder: 'Viết một điều ước cho em hoặc chúng ta trong năm 2027…',
    lanternSubmitLabel: 'Thả đèn trời',
    seededWishes: [
      {
        id: 'seed-1',
        text: 'Mong Lưu Trí Tâm năm 2027 luôn ngủ đủ giấc, bớt mệt và mỉm cười thật nhiều.',
        author: 'Gửi sâu cát · 2027',
        createdAt: '2026-12-31',
      },
      {
        id: 'seed-2',
        text: 'Không còn lời ong bướm — chỉ có sự kiên nhẫn, chân thành và lắng nghe đúng lúc.',
        author: 'Một lời hứa nhỏ',
        createdAt: '2026-12-31',
      },
      {
        id: 'seed-3',
        text: 'Thêm thật nhiều ly matcha dâu, bữa ăn ngon và những ngày trời quang không mưa.',
        author: 'Điều ước đầu năm',
        createdAt: '2026-12-31',
      },
    ],
    footerNote:
      'Gói ghém riêng cho Lưu Trí Tâm (sâu cát) · Đêm giao thừa 2026 → 2027',
  },
};
