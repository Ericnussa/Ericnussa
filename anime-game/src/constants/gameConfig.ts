// ─── Economy ────────────────────────────────────────────────────────────────
export const CURRENCY = {
  GEMS: 'gems',           // premium — bought with real money
  COINS: 'coins',         // soft currency — earned in game
  TICKETS: 'tickets',     // single summon tickets
} as const;

export const STARTING_RESOURCES = {
  gems: 300,              // starter gems so new players can do a 10-pull
  coins: 5000,
  tickets: 3,
};

// ─── Gacha ───────────────────────────────────────────────────────────────────
export const GACHA = {
  SINGLE_PULL_GEM_COST: 100,
  TEN_PULL_GEM_COST: 900,   // 10% discount on 10-pull
  PITY_THRESHOLD_SSR: 80,   // guaranteed SSR at 80 pulls without one
  PITY_THRESHOLD_UR: 200,   // guaranteed UR at 200 pulls without one
  DAILY_FREE_PULL_COOLDOWN_HOURS: 24,
};

// ─── Battle ──────────────────────────────────────────────────────────────────
export const BATTLE = {
  MAX_PARTY_SIZE: 3,
  MAX_ENEMY_COUNT: 3,
  BASE_CRIT_RATE: 0.05,
  BASE_CRIT_DAMAGE: 1.5,
  LEVEL_STAT_MULTIPLIER: 0.08,  // each level adds 8% to base stats
  MAX_LEVEL: 100,
};

// ─── Stages ──────────────────────────────────────────────────────────────────
export interface StageConfig {
  id: string;
  chapter: number;
  stage: number;
  name: string;
  description: string;
  recommendedPower: number;
  gemReward: number;
  coinReward: number;
  enemies: string[];    // character IDs used as enemies
  bossId?: string;
}

export const STAGES: StageConfig[] = [
  {
    id: 'ch1_s1', chapter: 1, stage: 1,
    name: 'Village Outskirts',
    description: 'Bandits have overrun the peaceful village. Drive them away!',
    recommendedPower: 1000,
    gemReward: 10, coinReward: 500,
    enemies: ['village_fighter', 'village_fighter', 'fire_novice'],
  },
  {
    id: 'ch1_s2', chapter: 1, stage: 2,
    name: 'Forest Path',
    description: 'Dark creatures lurk in the enchanted forest.',
    recommendedPower: 1500,
    gemReward: 10, coinReward: 600,
    enemies: ['forest_archer', 'fire_novice', 'village_fighter'],
  },
  {
    id: 'ch1_s3', chapter: 1, stage: 3,
    name: 'Ancient Ruins',
    description: 'Something powerful sleeps beneath the ruins...',
    recommendedPower: 2000,
    gemReward: 20, coinReward: 800,
    enemies: ['void_knight', 'village_fighter', 'fire_novice'],
    bossId: 'void_knight',
  },
  {
    id: 'ch2_s1', chapter: 2, stage: 1,
    name: 'Mountain Pass',
    description: 'A treacherous pass guarded by wind spirits.',
    recommendedPower: 3000,
    gemReward: 15, coinReward: 1000,
    enemies: ['storm_yuki', 'forest_archer', 'water_monk'],
  },
  {
    id: 'ch2_s2', chapter: 2, stage: 2,
    name: 'Frozen Lake',
    description: 'The water mage Aqua Rei guards this frozen realm.',
    recommendedPower: 4000,
    gemReward: 20, coinReward: 1200,
    enemies: ['aqua_rei', 'water_monk', 'suiren'],
    bossId: 'aqua_rei',
  },
  {
    id: 'ch2_s3', chapter: 2, stage: 3,
    name: 'Shadow Castle',
    description: 'Shadow Kai\'s fortress looms with dark energy.',
    recommendedPower: 5000,
    gemReward: 30, coinReward: 1500,
    enemies: ['shadow_kai', 'void_knight', 'flame_miko'],
    bossId: 'shadow_kai',
  },
  {
    id: 'ch3_s1', chapter: 3, stage: 1,
    name: 'Volcanic Crater',
    description: 'The Dragon Emperor\'s domain burns with eternal fire.',
    recommendedPower: 8000,
    gemReward: 50, coinReward: 2000,
    enemies: ['flame_miko', 'iron_golem', 'ryujin'],
    bossId: 'ryujin',
  },
];

// ─── IAP Products ─────────────────────────────────────────────────────────────
export interface IAPProduct {
  id: string;
  name: string;
  description: string;
  price: string;
  gems: number;
  bonus: string;
  bestValue?: boolean;
  mostPopular?: boolean;
}

export const IAP_PRODUCTS: IAPProduct[] = [
  {
    id: 'gems_starter',
    name: 'Starter Pack',
    description: 'Perfect for beginners!',
    price: '$0.99',
    gems: 150,
    bonus: '+ 3 Summon Tickets',
    mostPopular: false,
  },
  {
    id: 'gems_small',
    name: 'Small Gem Pack',
    description: '100 Gems',
    price: '$0.99',
    gems: 100,
    bonus: '',
  },
  {
    id: 'gems_medium',
    name: 'Medium Gem Pack',
    description: '500 Gems + Bonus',
    price: '$4.99',
    gems: 500,
    bonus: '+50 Bonus Gems',
    mostPopular: true,
  },
  {
    id: 'gems_large',
    name: 'Large Gem Pack',
    description: '1000 Gems + Bonus',
    price: '$9.99',
    gems: 1000,
    bonus: '+150 Bonus Gems',
  },
  {
    id: 'gems_mega',
    name: 'Mega Gem Pack',
    description: '3000 Gems + Bonus',
    price: '$24.99',
    gems: 3000,
    bonus: '+600 Bonus Gems',
    bestValue: true,
  },
  {
    id: 'battle_pass',
    name: 'Battle Pass',
    description: 'Monthly premium rewards',
    price: '$4.99/mo',
    gems: 1200,
    bonus: '+ Daily Login Gems + Exclusive Skin',
    bestValue: false,
  },
];

// ─── Daily Login Rewards ──────────────────────────────────────────────────────
export const DAILY_REWARDS = [
  { day: 1,  gems: 50,  coins: 1000 },
  { day: 2,  gems: 0,   coins: 2000 },
  { day: 3,  gems: 100, coins: 0, ticket: true },
  { day: 4,  gems: 0,   coins: 3000 },
  { day: 5,  gems: 150, coins: 2000 },
  { day: 6,  gems: 0,   coins: 5000 },
  { day: 7,  gems: 300, coins: 5000, ticket: true },
];
