export type ZoneId = "heritage" | "subway" | "downtown" | "fpt-campus";

export type VenueId =
  | "vegan-bistro"
  | "acne-spa"
  | "art-gallery"
  | "pottery-workshop"
  | "coworking-hub"
  | "photobooth"
  | "fashion-cosmetics"
  | "fpt-classroom";

export type VenueRole = "customer" | "employee";

export type SeasonTheme = "christmas" | "tet" | "festive-blend";

export type TimeOfDayPhase = "dawn" | "morning" | "noon" | "afternoon" | "evening" | "night";

export type GameClockMode = "accelerated" | "realtime";

export interface GameClockSnapshot {
  hour: number;
  minute: number;
  dayIndex: number;
  dayOfWeekLabel: string;
  formattedTime: string;
  phase: TimeOfDayPhase;
  phaseLabel: string;
  phaseIcon: string;
  isNight: boolean;
  isHappyHour: boolean;
  nightShiftBonusPct: number;
}

export type CityJobId =
  | "delivery"
  | "barista"
  | "vegan-chef"
  | "spa-tech"
  | "gallery-guide"
  | "pottery-assistant"
  | "coworking-dev"
  | "boutique-stylist";

export interface EconomyCatalogEntry {
  id: string;
  name: string;
  price: number;
  kind: "wearable" | "collectible" | "consumable" | "service" | "ticket" | "craft";
  venueId?: VenueId;
  energyRestore?: number;
  wearableId?: "subway-cap" | "backpack" | "barista-apron";
  desc?: string;
}

export interface CityJobEntry {
  id: CityJobId;
  title: string;
  roleTitle: string;
  venueId?: VenueId;
  reward: number;
  energyCost?: number;
  cooldownMs: number;
}

export interface VenueCatalogEntry {
  id: VenueId;
  name: string;
  shortTitle: string;
  icon: string;
  tagline: string;
  openHour: number;
  closeHour: number;
  supportsEmployee: boolean;
  employeeJobId?: CityJobId;
  customerItems: EconomyCatalogEntry[];
  phaseBadge: string;
}

export type QuestId =
  | "quest-explore-downtown"
  | "quest-first-shift"
  | "quest-vegan-taste"
  | "quest-festive-luck"
  | "quest-city-vip";

export interface QuestEntry {
  id: QuestId;
  title: string;
  description: string;
  targetCount: number;
  rewardCoins: number;
  rewardTitle: string;
  optionalNote: string;
}

export interface QuestProgressState {
  counts: Record<QuestId, number>;
  claimed: QuestId[];
}

export const ECONOMY_ITEMS: EconomyCatalogEntry[] = [
  // Existing wearables & collectibles (backwards-compatible)
  { id: "item-subway-cap", name: "Mũ Tàu Ngầm", price: 60, kind: "wearable", wearableId: "subway-cap", venueId: "fashion-cosmetics", desc: "Phụ kiện 3D đeo trực tiếp lên nhân vật Chibi." },
  { id: "item-backpack", name: "Ba lô Du hành", price: 90, kind: "wearable", wearableId: "backpack", venueId: "fashion-cosmetics", desc: "Ba lô du hành đeo lưng cho dân khám phá." },
  { id: "item-barista-apron", name: "Tạp dề Barista", price: 75, kind: "wearable", wearableId: "barista-apron", venueId: "fashion-cosmetics", desc: "Tạp dề nhân viên pha chế Phố Trung Tâm." },
  { id: "item-metro-pass", name: "Thẻ Tàu Ngầm Kỷ Niệm", price: 40, kind: "collectible", desc: "Vật phẩm sưu tầm của cư dân The Hidden Subway." },
  { id: "item-hot-matcha", name: "Matcha Kem Muối Trend", price: 25, kind: "consumable", venueId: "vegan-bistro", energyRestore: 25, desc: "Đồ uống đang hot tại phố đi bộ Downtown (+25 Năng lượng)." },

  // Quán Ăn Chay & Đồ Uống Trend
  { id: "food-vegan-hotpot", name: "Lẩu Nấm Chay An Nhiên", price: 45, kind: "consumable", venueId: "vegan-bistro", energyRestore: 45, desc: "Nồi lẩu nấm đông cô thanh đạm (+45 Năng lượng)." },
  { id: "food-vegan-bun-hue", name: "Bún Huế Chay Sen Vàng", price: 30, kind: "consumable", venueId: "vegan-bistro", energyRestore: 30, desc: "Đậm vị sả ớt chay, ăn xong khỏe khoắn (+30 Năng lượng)." },
  { id: "food-hand-lemon-tea", name: "Trà Chanh Giã Tay & Bánh Đồng Xu", price: 28, kind: "consumable", venueId: "vegan-bistro", energyRestore: 28, desc: "Combo ăn vặt trend giáng sinh (+28 Năng lượng)." },

  // Spa Nặn Mụn
  { id: "service-spa-blackhead", name: "Gói Lấy Nhân Mụn Đầu Đen", price: 45, kind: "service", venueId: "acne-spa", energyRestore: 20, desc: "Làm sạch vùng mũi/má, se khít lỗ chân lông." },
  { id: "service-spa-deep", name: "Chăm Sóc Da Chuyên Sâu", price: 80, kind: "service", venueId: "acne-spa", energyRestore: 35, desc: "Xông hơi thảo mộc + lấy nhân mụn + đắp mặt nạ." },
  { id: "service-spa-led", name: "Gói VIP Ánh Sáng Sinh Học", price: 120, kind: "service", venueId: "acne-spa", energyRestore: 50, desc: "Phục hồi làn da căng bóng chuẩn mùa lễ hội." },

  // Triển Lãm Tranh
  { id: "ticket-gallery-tet", name: "Vé Phòng Tranh Đông Hồ & Tết Việt", price: 40, kind: "ticket", venueId: "art-gallery", desc: "Thưởng lãm bộ sưu tập tranh dân gian & Tết sớm." },
  { id: "ticket-gallery-noel", name: "Vé Phòng Tranh Đêm Giáng Sinh", price: 40, kind: "ticket", venueId: "art-gallery", desc: "Không gian ánh sáng tuyết rơi và phố đêm Noel." },
  { id: "ticket-gallery-all", name: "Vé All-Access Hầm Nghệ Thuật", price: 85, kind: "ticket", venueId: "art-gallery", desc: "Vào cả 3 phòng triển lãm + tặng Thẻ Sưu Tầm." },

  // Workshop Làm Gốm
  { id: "craft-pottery-cup", name: "Phôi Gốm Cốc Trà Thủ Công", price: 50, kind: "craft", venueId: "pottery-workshop", desc: "Nhào đất, chuốt bàn xoay, tráng men & nung cốc trà." },
  { id: "craft-pottery-bowl", name: "Phôi Gốm Bát Ăn Chay", price: 65, kind: "craft", venueId: "pottery-workshop", desc: "Tạo dáng bát gốm men rạn mộc mạc." },
  { id: "craft-pottery-vase", name: "Phôi Gốm Bình Hoa Tết", price: 90, kind: "craft", venueId: "pottery-workshop", desc: "Bình cắm hoa mai/đào vẽ họa tiết mùa lễ hội." },
  { id: "craft-pottery-teapot", name: "Phôi Ấm Trà Nghệ Nhân", price: 130, kind: "craft", venueId: "pottery-workshop", desc: "Thử thách tạo hình ấm trà Bát Tràng cao cấp." },

  // Photobooth
  { id: "service-photo-single", name: "Gói Chụp Ảnh Đơn Noel/Tết", price: 30, kind: "service", venueId: "photobooth", desc: "1 ảnh Chibi sắc nét kèm khung mùa lễ hội." },
  { id: "service-photo-4cut", name: "Gói Photoism 4-Cut (Tải PNG)", price: 55, kind: "service", venueId: "photobooth", desc: "Dải 4 ảnh pose Chibi + sticker Noel/Tết tải về máy." },

  // Boutique Quần Áo & Mỹ Phẩm
  { id: "fashion-noel-sweater", name: "Áo Len Đỏ Giáng Sinh", price: 70, kind: "collectible", venueId: "fashion-cosmetics", desc: "Trang phục ấm áp mùa Noel tại Phố Trung Tâm." },
  { id: "fashion-tet-aodai", name: "Áo Dài Gấm Đón Tết", price: 95, kind: "collectible", venueId: "fashion-cosmetics", desc: "Thiết kế áo dài cách tân rực rỡ sắc xuân." },
  { id: "cosmetic-rosy-blush", name: "Set Mỹ Phẩm Má Hồng & Son Kem", price: 45, kind: "collectible", venueId: "fashion-cosmetics", desc: "Tô điểm gương mặt rạng rỡ trước khi chụp Photobooth." },
];

export const ECONOMY_JOBS: CityJobEntry[] = [
  { id: "delivery", title: "📦 Giao bưu phẩm Ga Ngầm", roleTitle: "Nhân viên Giao hàng", reward: 35, energyCost: 10, cooldownMs: 15_000 },
  { id: "barista", title: "☕ Pha chế Barista", roleTitle: "Barista Downtown", reward: 30, energyCost: 10, cooldownMs: 15_000 },
  { id: "vegan-chef", title: "🥗 Phụ bếp & Phục vụ Quán Chay", roleTitle: "Nhân viên Quán Chay", venueId: "vegan-bistro", reward: 40, energyCost: 12, cooldownMs: 12_000 },
  { id: "spa-tech", title: "🫧 Kỹ thuật viên Spa Nặn Mụn", roleTitle: "Kỹ thuật viên Spa", venueId: "acne-spa", reward: 50, energyCost: 15, cooldownMs: 15_000 },
  { id: "gallery-guide", title: "🖼️ Hướng dẫn viên Triển lãm", roleTitle: "Thuyết minh Nghệ thuật", venueId: "art-gallery", reward: 42, energyCost: 10, cooldownMs: 15_000 },
  { id: "pottery-assistant", title: "🏺 Phụ tá Workshop Gốm", roleTitle: "Phụ tá Xưởng Gốm", venueId: "pottery-workshop", reward: 48, energyCost: 14, cooldownMs: 15_000 },
  { id: "coworking-dev", title: "💻 Ca làm Văn phòng Co-working", roleTitle: "Chuyên viên Văn phòng", venueId: "coworking-hub", reward: 55, energyCost: 15, cooldownMs: 15_000 },
  { id: "boutique-stylist", title: "👗 Tư vấn Phối đồ & Mỹ phẩm", roleTitle: "Stylist Boutique", venueId: "fashion-cosmetics", reward: 40, energyCost: 10, cooldownMs: 12_000 },
];

export const CITY_VENUES: VenueCatalogEntry[] = [
  {
    id: "vegan-bistro",
    name: 'Quán Ăn Chay "An Nhiên" & Quầy Trend',
    shortTitle: "Quán Chay & Trend",
    icon: "🥗",
    tagline: "Thưởng thức món chay thanh đạm, Matcha kem muối, Trà chanh giã tay hoặc xin ca làm phục vụ.",
    openHour: 7,
    closeHour: 22,
    supportsEmployee: true,
    employeeJobId: "vegan-chef",
    customerItems: ECONOMY_ITEMS.filter((i) => i.venueId === "vegan-bistro"),
    phaseBadge: "Phase 2: Mini-game Bếp Chay",
  },
  {
    id: "acne-spa",
    name: 'Spa Nặn Mụn "Làn Da Mây"',
    shortTitle: "Spa Nặn Mụn",
    icon: "🫧",
    tagline: "Chọn gói chăm sóc da trả phí hoặc xin làm Kỹ thuật viên trải nghiệm nặn mụn đầu đen.",
    openHour: 9,
    closeHour: 21,
    supportsEmployee: true,
    employeeJobId: "spa-tech",
    customerItems: ECONOMY_ITEMS.filter((i) => i.venueId === "acne-spa"),
    phaseBadge: "Phase 2: Mini-game Nặn Mụn Canvas",
  },
  {
    id: "art-gallery",
    name: 'Triển Lãm Tranh "Hầm Nghệ Thuật"',
    shortTitle: "Triển Lãm Tranh",
    icon: "🖼️",
    tagline: "Mua vé tham quan phòng tranh Tết Việt, Đêm Giáng Sinh hoặc làm Hướng dẫn viên kiếm Xu.",
    openHour: 8,
    closeHour: 21,
    supportsEmployee: true,
    employeeJobId: "gallery-guide",
    customerItems: ECONOMY_ITEMS.filter((i) => i.venueId === "art-gallery"),
    phaseBadge: "Phase 3: Phòng Tranh Tương Tác",
  },
  {
    id: "pottery-workshop",
    name: 'Workshop Làm Gốm "Đất & Lửa"',
    shortTitle: "Workshop Gốm",
    icon: "🏺",
    tagline: "Chọn phôi gốm theo loại (cốc, bát, bình hoa, ấm trà) để nhào đất, chuốt bàn xoay & nung lò.",
    openHour: 9,
    closeHour: 20,
    supportsEmployee: true,
    employeeJobId: "pottery-assistant",
    customerItems: ECONOMY_ITEMS.filter((i) => i.venueId === "pottery-workshop"),
    phaseBadge: "Phase 2: Mini-game Gốm 4 Bước",
  },
  {
    id: "coworking-hub",
    name: "Khu Làm Việc Co-working Hub",
    shortTitle: "Khu Làm Việc",
    icon: "💻",
    tagline: "Ngồi vào bàn làm việc nhận nhiệm vụ văn phòng/code để nhận lương (thưởng thêm ca tối +15%).",
    openHour: 0,
    closeHour: 24,
    supportsEmployee: true,
    employeeJobId: "coworking-dev",
    customerItems: [],
    phaseBadge: "Phase 4: Mini-game Văn Phòng",
  },
  {
    id: "photobooth",
    name: "Khu Chụp Ảnh Photobooth 4-Cut",
    shortTitle: "Photobooth",
    icon: "📸",
    tagline: "Pose dáng Chibi với khung ảnh Giáng Sinh & Tết, lưu album hoặc tải ảnh về máy.",
    openHour: 8,
    closeHour: 23,
    supportsEmployee: false,
    customerItems: ECONOMY_ITEMS.filter((i) => i.venueId === "photobooth"),
    phaseBadge: "Phase 3: Chụp Ảnh 4-Cut PNG",
  },
  {
    id: "fashion-cosmetics",
    name: "Boutique Quần Áo & Mỹ Phẩm",
    shortTitle: "Thời Trang & Mỹ Phẩm",
    icon: "👗",
    tagline: "Mua sắm áo len Noel, áo dài Tết, mỹ phẩm & phụ kiện 3D hoặc xin làm Stylist tư vấn.",
    openHour: 9,
    closeHour: 22,
    supportsEmployee: true,
    employeeJobId: "boutique-stylist",
    customerItems: ECONOMY_ITEMS.filter((i) => i.venueId === "fashion-cosmetics"),
    phaseBadge: "Phase 3: Thử Đồ & Mỹ Phẩm 3D",
  },
];

export const OPTIONAL_QUESTS: QuestEntry[] = [
  {
    id: "quest-explore-downtown",
    title: "🚶 Dạo Phố Đời Sống",
    description: "Ghé thăm 3 cửa hàng bất kỳ ở Phố Trung Tâm để làm quen nhịp sống thành phố.",
    targetCount: 3,
    rewardCoins: 45,
    rewardTitle: "Cư dân Thạo Phố",
    optionalNote: "Tự chọn — bạn có thể đi dạo tự do theo ý thích.",
  },
  {
    id: "quest-first-shift",
    title: "💼 Ca Làm Đầu Tiên",
    description: "Xin làm nhân viên và hoàn thành 1 ca việc ở bất kỳ cửa hàng hoặc Co-working nào.",
    targetCount: 1,
    rewardCoins: 50,
    rewardTitle: "Người Trẻ Năng Động",
    optionalNote: "Mở khóa danh hiệu & cộng thêm Xu khởi nghiệp.",
  },
  {
    id: "quest-vegan-taste",
    title: "🥗 Sống Xanh & Đu Trend",
    description: "Mua 1 món ăn chay hoặc đồ uống trend tại Quán Ăn Chay An Nhiên.",
    targetCount: 1,
    rewardCoins: 35,
    rewardTitle: "Tín đồ Ẩm Thực Chay",
    optionalNote: "Hồi năng lượng và thưởng thêm Xu.",
  },
  {
    id: "quest-festive-luck",
    title: "🎄🧧 Đón Mùa Noel – Tết",
    description: "Nhận 1 Bao Lì Xì / Quà Giáng Sinh tại Quảng trường Lễ hội Downtown.",
    targetCount: 1,
    rewardCoins: 40,
    rewardTitle: "Sứ Giả Mùa Lễ Hội",
    optionalNote: "Sự kiện đặc biệt mùa Giáng Sinh & Tết đang đến gần.",
  },
];
