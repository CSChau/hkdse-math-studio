import type { BilingualText, StudioEquipState, StudioSlot } from '../types';
import type { EvidenceMetrics } from './progression';

export interface StudioItemDefinition {
  id: string;
  slot: StudioSlot;
  name: BilingualText;
  description: BilingualText;
  isDefault: boolean;
  /** Optional coin price for Studio Coin Shop items (purely cosmetic, earned via practice/quests) */
  coinCost?: number;
  requirementText: BilingualText;
  /** Pure deterministic check returning unlock status and transparent progress */
  evaluateUnlock: (metrics: EvidenceMetrics) => {
    unlocked: boolean;
    current: number;
    target: number;
  };
  /** Swatch/accent metadata for preview UI & SVG rendering */
  previewHex: string;
}

export const DEFAULT_STUDIO_EQUIPPED: StudioEquipState = {
  desk: 'desk_oak',
  lamp: 'lamp_brass',
  companion: 'comp_fern',
  poster: 'poster_grid',
};

export const STUDIO_CATALOG: StudioItemDefinition[] = [
  // ── Desk Surface ────────────────────────────────────────────────────────────
  {
    id: 'desk_oak',
    slot: 'desk',
    name: { en: 'Warm Oak Desk', zh: '溫潤橡木書桌' },
    description: { en: 'Clean study desk included in every starter studio.', zh: '每位同學預設配備的簡潔木紋書桌。' },
    isDefault: true,
    requirementText: { en: 'Included by default', zh: '預設配備' },
    evaluateUnlock: () => ({ unlocked: true, current: 1, target: 1 }),
    previewHex: '#D6B994',
  },
  {
    id: 'desk_slate',
    slot: 'desk',
    name: { en: 'Drafting Slate Mat', zh: '建築繪圖石板墊' },
    description: { en: 'Matte slate drafting surface for crisp geometry sketching.', zh: '霧面石板繪圖墊，令幾何草圖更清晰俐落。' },
    isDefault: false,
    requirementText: { en: 'Complete 1 short mission', zh: '完成 1 個小任務' },
    evaluateUnlock: (m) => ({
      unlocked: m.completedMissionsCount >= 1,
      current: Math.min(m.completedMissionsCount, 1),
      target: 1,
    }),
    previewHex: '#475569',
  },
  {
    id: 'desk_walnut',
    slot: 'desk',
    name: { en: 'Architect Walnut Desk', zh: '建築師胡桃木桌' },
    description: { en: 'Deep walnut studio bench earned through steady mission work.', zh: '深胡桃木研習桌，見證持續累積的解題實踐。' },
    isDefault: false,
    requirementText: { en: 'Complete 5 short missions', zh: '完成 5 個小任務' },
    evaluateUnlock: (m) => ({
      unlocked: m.completedMissionsCount >= 5,
      current: Math.min(m.completedMissionsCount, 5),
      target: 5,
    }),
    previewHex: '#6B4423',
  },
  {
    id: 'desk_harbour',
    slot: 'desk',
    name: { en: 'Harbour Midnight Desk', zh: '維港午夜繪圖桌' },
    description: {
      en: 'Deep navy study desk with subtle cyan drafting trim—popular for late-night DSE prep.',
      zh: '深邃海港藍繪圖桌配青藍邊線，晚間溫習 DSE 更有氣氛。',
    },
    isDefault: false,
    coinCost: 60,
    requirementText: { en: 'Studio Coin Shop · 60 Coins', zh: '研習金幣商店・60 金幣' },
    evaluateUnlock: () => ({ unlocked: false, current: 0, target: 1 }),
    previewHex: '#1E293B',
  },

  // ── Desk Lamp ───────────────────────────────────────────────────────────────
  {
    id: 'lamp_brass',
    slot: 'lamp',
    name: { en: 'Classic Brass Lamp', zh: '經典黃銅檯燈' },
    description: { en: 'Warm task lighting for focused evening revision.', zh: '柔和專注燈光，適合晚間溫習。' },
    isDefault: true,
    requirementText: { en: 'Included by default', zh: '預設配備' },
    evaluateUnlock: () => ({ unlocked: true, current: 1, target: 1 }),
    previewHex: '#D97706',
  },
  {
    id: 'lamp_jade',
    slot: 'lamp',
    name: { en: 'Jade Studio Lamp', zh: '翡翠綠研習檯燈' },
    description: { en: 'Calm jade shade inspired by classic Hong Kong library lamps.', zh: '經典圖書館翡翠綠燈罩，沉穩護眼。' },
    isDefault: false,
    requirementText: { en: 'Record 5 independent solutions', zh: '累積 5 題獨立答對' },
    evaluateUnlock: (m) => ({
      unlocked: m.totalIndependentCorrect >= 5,
      current: Math.min(m.totalIndependentCorrect, 5),
      target: 5,
    }),
    previewHex: '#0F766E',
  },
  {
    id: 'lamp_cobalt',
    slot: 'lamp',
    name: { en: 'Precision Daylight Arc', zh: '精準日光弧燈' },
    description: { en: 'Minimalist daylight arc earned by returning across 3 study occasions.', zh: '簡約日光弧燈，記錄於 3 個不同時段持之以恆溫習。' },
    isDefault: false,
    requirementText: { en: 'Complete missions on 3 separate occasions', zh: '於 3 個不同時段完成任務' },
    evaluateUnlock: (m) => ({
      unlocked: m.distinctSessionDays >= 3,
      current: Math.min(m.distinctSessionDays, 3),
      target: 3,
    }),
    previewHex: '#1D4ED8',
  },
  {
    id: 'lamp_sunset',
    slot: 'lamp',
    name: { en: 'Lo-Fi Sunset Halo Lamp', zh: '日落護眼環形燈' },
    description: {
      en: 'Warm coral-amber study halo inspired by Hong Kong lo-fi study playlists.',
      zh: '柔和珊瑚橘日落環燈，打造專屬 Lo-Fi 溫書氛圍。',
    },
    isDefault: false,
    coinCost: 55,
    requirementText: { en: 'Studio Coin Shop · 55 Coins', zh: '研習金幣商店・55 金幣' },
    evaluateUnlock: () => ({ unlocked: false, current: 0, target: 1 }),
    previewHex: '#EA580C',
  },

  // ── Desk Companion ──────────────────────────────────────────────────────────
  {
    id: 'comp_fern',
    slot: 'companion',
    name: { en: 'Potted Desk Fern', zh: '書桌小盆栽' },
    description: { en: 'A quiet touch of green beside your notebook.', zh: '為溫習書桌添上一點清新綠意。' },
    isDefault: true,
    requirementText: { en: 'Included by default', zh: '預設配備' },
    evaluateUnlock: () => ({ unlocked: true, current: 1, target: 1 }),
    previewHex: '#15803D',
  },
  {
    id: 'comp_compass',
    slot: 'companion',
    name: { en: 'Brass Compass & Set Square', zh: '黃銅圓規與三角尺' },
    description: { en: 'Precision drafting instruments unlocked through Mistake Clinic review.', zh: '完成錯題重溫後解鎖的精準製圖工具組。' },
    isDefault: false,
    requirementText: { en: 'Complete 1 Mistake Review mission', zh: '完成 1 個錯題重溫任務' },
    evaluateUnlock: (m) => ({
      unlocked: m.reviewMissionsCount >= 1,
      current: Math.min(m.reviewMissionsCount, 1),
      target: 1,
    }),
    previewHex: '#B45309',
  },
  {
    id: 'comp_bonsai',
    slot: 'companion',
    name: { en: 'Ceramic Bonsai Pine', zh: '陶盆松樹盆景' },
    description: { en: 'Cultivated calmly through sustained independent problem-solving.', zh: '象徵循序漸進、穩紮穩打的獨立解題實力。' },
    isDefault: false,
    requirementText: { en: 'Record 15 independent solutions', zh: '累積 15 題獨立答對' },
    evaluateUnlock: (m) => ({
      unlocked: m.totalIndependentCorrect >= 15,
      current: Math.min(m.totalIndependentCorrect, 15),
      target: 15,
    }),
    previewHex: '#166534',
  },
  {
    id: 'comp_milktea',
    slot: 'companion',
    name: { en: 'HK Iced Milk Tea (凍奶茶)', zh: '港式茶記凍奶茶' },
    description: {
      en: 'Classic Hong Kong iced milk tea with straw—essential fuel for Paper 2 drills.',
      zh: '經典港式冰鎮絲襪奶茶配飲管，溫習卷二必備良伴。',
    },
    isDefault: false,
    coinCost: 40,
    requirementText: { en: 'Studio Coin Shop · 40 Coins', zh: '研習金幣商店・40 金幣' },
    evaluateUnlock: () => ({ unlocked: false, current: 0, target: 1 }),
    previewHex: '#C2783B',
  },
  {
    id: 'comp_cat',
    slot: 'companion',
    name: { en: 'Lucky Study Cat', zh: '溫書招財小貓' },
    description: {
      en: 'A calm calico desk buddy keeping watch while you clear your daily streak.',
      zh: '安靜陪伴在書桌旁的三花小貓，陪你守護每日連勝。',
    },
    isDefault: false,
    coinCost: 85,
    requirementText: { en: 'Studio Coin Shop · 85 Coins', zh: '研習金幣商店・85 金幣' },
    evaluateUnlock: () => ({ unlocked: false, current: 0, target: 1 }),
    previewHex: '#F59E0B',
  },

  // ── Wall Poster ─────────────────────────────────────────────────────────────
  {
    id: 'poster_grid',
    slot: 'poster',
    name: { en: 'Cartesian Blueprint', zh: '直角坐標藍圖' },
    description: { en: 'Clean coordinate plane reference print for your studio wall.', zh: '簡約直角坐標系參考掛畫。' },
    isDefault: true,
    requirementText: { en: 'Included by default', zh: '預設配備' },
    evaluateUnlock: () => ({ unlocked: true, current: 1, target: 1 }),
    previewHex: '#0369A1',
  },
  {
    id: 'poster_parabola',
    slot: 'poster',
    name: { en: 'Parabola Symmetry Study', zh: '拋物線對稱海報' },
    description: { en: 'Minimalist quadratic graph print earned by recovering from a mistake independently.', zh: '在輔助練習後獨立修正答對而解鎖的二次圖像掛畫。' },
    isDefault: false,
    requirementText: { en: 'Recover independently on 1 question after support', zh: '於輔助練習後獨立修正答對 1 題' },
    evaluateUnlock: (m) => ({
      unlocked: m.totalRecoveries >= 1,
      current: Math.min(m.totalRecoveries, 1),
      target: 1,
    }),
    previewHex: '#0F766E',
  },
  {
    id: 'poster_golden',
    slot: 'poster',
    name: { en: 'Golden Spiral Engraving', zh: '黃金螺線版畫' },
    description: { en: 'Collector studio print earned upon mastering any HKDSE Foundation pillar.', zh: '精通任何一個 HKDSE 基礎課題後解鎖的典藏版畫。' },
    isDefault: false,
    requirementText: { en: 'Master 1 HKDSE Foundation topic (Tier 5 ≥80%)', zh: '精通 1 個 HKDSE 基礎課題（第 5 層 ≥80%）' },
    evaluateUnlock: (m) => ({
      unlocked: m.masteredNodesCount >= 1,
      current: Math.min(m.masteredNodesCount, 1),
      target: 1,
    }),
    previewHex: '#7C3AED',
  },
  {
    id: 'poster_hk_skyline',
    slot: 'poster',
    name: { en: 'Victoria Harbour Window', zh: '維港夜景窗景' },
    description: {
      en: 'Stylized Hong Kong skyline silhouette glowing calmly above your study desk.',
      zh: '簡約維港天際線剪影窗景，為研習空間添上香港夜景氣息。',
    },
    isDefault: false,
    coinCost: 75,
    requirementText: { en: 'Studio Coin Shop · 75 Coins', zh: '研習金幣商店・75 金幣' },
    evaluateUnlock: () => ({ unlocked: false, current: 0, target: 1 }),
    previewHex: '#0EA5E9',
  },
  {
    id: 'poster_5star',
    slot: 'poster',
    name: { en: 'DSE 5** Target Pennant', zh: 'DSE 5** 目標掛旗' },
    description: {
      en: 'Clean academic pennant reminding you what steady daily drills build toward.',
      zh: '印有「5**」字樣的典雅學業掛旗，提醒自己每日累積的力量。',
    },
    isDefault: false,
    coinCost: 90,
    requirementText: { en: 'Studio Coin Shop · 90 Coins', zh: '研習金幣商店・90 金幣' },
    evaluateUnlock: () => ({ unlocked: false, current: 0, target: 1 }),
    previewHex: '#141E28',
  },
];

export const STUDIO_ITEM_MAP: Record<string, StudioItemDefinition> = STUDIO_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, StudioItemDefinition>
);

export function evaluateUnlockedStudioIds(metrics: EvidenceMetrics): string[] {
  return STUDIO_CATALOG.filter((item) => !item.coinCost && item.evaluateUnlock(metrics).unlocked).map(
    (i) => i.id
  );
}

/**
 * Returns the next closest locked studio item with its exact progress for transparent motivation.
 */
export function getNextStudioUnlock(metrics: EvidenceMetrics): {
  item: StudioItemDefinition;
  current: number;
  target: number;
} | null {
  const locked = STUDIO_CATALOG.filter((item) => !item.coinCost)
    .map((item) => ({
      item,
      status: item.evaluateUnlock(metrics),
    }))
    .filter((entry) => !entry.status.unlocked);

  if (locked.length === 0) return null;

  locked.sort((a, b) => {
    const ratioA = a.status.current / Math.max(1, a.status.target);
    const ratioB = b.status.current / Math.max(1, b.status.target);
    if (ratioB !== ratioA) return ratioB - ratioA;
    return a.status.target - b.status.target;
  });

  return {
    item: locked[0].item,
    current: locked[0].status.current,
    target: locked[0].status.target,
  };
}
