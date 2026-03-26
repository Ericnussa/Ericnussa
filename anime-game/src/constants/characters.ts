export type Rarity = 'N' | 'R' | 'SR' | 'SSR' | 'UR';
export type Element = 'Fire' | 'Water' | 'Wind' | 'Earth' | 'Dark' | 'Light';
export type Role = 'Warrior' | 'Mage' | 'Healer' | 'Assassin' | 'Defender';

export interface Skill {
  name: string;
  description: string;
  damage: number;      // multiplier on base ATK
  healing: number;     // multiplier on base HP
  cooldown: number;    // turns
  aoe: boolean;
}

export interface CharacterTemplate {
  id: string;
  name: string;
  title: string;
  rarity: Rarity;
  element: Element;
  role: Role;
  baseHP: number;
  baseATK: number;
  baseDEF: number;
  baseSpeed: number;
  skill: Skill;
  ultimate: Skill;
  emoji: string;       // placeholder art
  color: string;       // character theme color
  story: string;
}

export const CHARACTERS: CharacterTemplate[] = [
  // UR Characters (0.6%)
  {
    id: 'ryujin',
    name: 'Ryujin',
    title: 'Dragon Emperor',
    rarity: 'UR',
    element: 'Fire',
    role: 'Warrior',
    baseHP: 8500,
    baseATK: 950,
    baseDEF: 420,
    baseSpeed: 110,
    skill: {
      name: 'Dragon Slash',
      description: 'Deals 280% ATK to one enemy',
      damage: 2.8,
      healing: 0,
      cooldown: 2,
      aoe: false,
    },
    ultimate: {
      name: 'Inferno Dragon Fist',
      description: 'Unleashes dragon fire on all enemies for 450% ATK',
      damage: 4.5,
      healing: 0,
      cooldown: 5,
      aoe: true,
    },
    emoji: '🐉',
    color: '#FF4500',
    story: 'Born from the collision of a dying star and a volcanic mountain, Ryujin commands the primal power of fire and dragons.',
  },
  {
    id: 'lunaria',
    name: 'Lunaria',
    title: 'Moonlit Goddess',
    rarity: 'UR',
    element: 'Light',
    role: 'Healer',
    baseHP: 7200,
    baseATK: 700,
    baseDEF: 380,
    baseSpeed: 125,
    skill: {
      name: 'Moonbeam',
      description: 'Heals all allies for 220% ATK',
      damage: 0,
      healing: 2.2,
      cooldown: 2,
      aoe: true,
    },
    ultimate: {
      name: 'Full Moon Blessing',
      description: 'Fully heals one ally and grants ATK+50% for 3 turns',
      damage: 0,
      healing: 5.0,
      cooldown: 5,
      aoe: false,
    },
    emoji: '🌙',
    color: '#C0C0FF',
    story: 'A divine being who descended from the moon to protect humanity. Her tears cure any wound.',
  },

  // SSR Characters (4.4%)
  {
    id: 'shadow_kai',
    name: 'Shadow Kai',
    title: 'Dark Blade',
    rarity: 'SSR',
    element: 'Dark',
    role: 'Assassin',
    baseHP: 6200,
    baseATK: 880,
    baseDEF: 280,
    baseSpeed: 145,
    skill: {
      name: 'Shadow Step',
      description: 'Deals 240% ATK and reduces enemy DEF by 30%',
      damage: 2.4,
      healing: 0,
      cooldown: 3,
      aoe: false,
    },
    ultimate: {
      name: 'Void Execution',
      description: 'Deals 400% ATK to one enemy, ignores 50% DEF',
      damage: 4.0,
      healing: 0,
      cooldown: 5,
      aoe: false,
    },
    emoji: '🗡️',
    color: '#6600CC',
    story: 'A former royal guard consumed by darkness. He strikes from shadows no one can see.',
  },
  {
    id: 'aqua_rei',
    name: 'Aqua Rei',
    title: 'Tidal Sage',
    rarity: 'SSR',
    element: 'Water',
    role: 'Mage',
    baseHP: 5800,
    baseATK: 860,
    baseDEF: 300,
    baseSpeed: 118,
    skill: {
      name: 'Tidal Wave',
      description: 'Deals 200% ATK to all enemies',
      damage: 2.0,
      healing: 0,
      cooldown: 3,
      aoe: true,
    },
    ultimate: {
      name: 'Ocean\'s Wrath',
      description: 'Deals 350% ATK to all enemies and freezes them for 1 turn',
      damage: 3.5,
      healing: 0,
      cooldown: 5,
      aoe: true,
    },
    emoji: '🌊',
    color: '#00AAFF',
    story: 'The last student of the ancient water arts school, Rei channels the fury of the ocean itself.',
  },
  {
    id: 'storm_yuki',
    name: 'Storm Yuki',
    title: 'Wind Dancer',
    rarity: 'SSR',
    element: 'Wind',
    role: 'Assassin',
    baseHP: 5500,
    baseATK: 820,
    baseDEF: 260,
    baseSpeed: 160,
    skill: {
      name: 'Gale Strike',
      description: 'Strikes twice for 150% ATK each hit',
      damage: 1.5,
      healing: 0,
      cooldown: 2,
      aoe: false,
    },
    ultimate: {
      name: 'Hurricane Blade',
      description: 'Strikes all enemies 3 times for 120% ATK each hit',
      damage: 1.2,
      healing: 0,
      cooldown: 5,
      aoe: true,
    },
    emoji: '🌪️',
    color: '#00FF99',
    story: 'She moves like wind — you never see her coming until she\'s already gone.',
  },

  // SR Characters (15%)
  {
    id: 'iron_golem',
    name: 'Iron Golem',
    title: 'Stone Guardian',
    rarity: 'SR',
    element: 'Earth',
    role: 'Defender',
    baseHP: 9500,
    baseATK: 550,
    baseDEF: 620,
    baseSpeed: 65,
    skill: {
      name: 'Stone Wall',
      description: 'Increases all allies DEF by 40% for 2 turns',
      damage: 0,
      healing: 0,
      cooldown: 3,
      aoe: true,
    },
    ultimate: {
      name: 'Earthquake Slam',
      description: 'Deals 280% ATK to all enemies and stuns them for 1 turn',
      damage: 2.8,
      healing: 0,
      cooldown: 5,
      aoe: true,
    },
    emoji: '🗿',
    color: '#AA7700',
    story: 'Ancient construct awakened by a child\'s tears. Swore to protect all living beings.',
  },
  {
    id: 'flame_miko',
    name: 'Flame Miko',
    title: 'Shrine Maiden',
    rarity: 'SR',
    element: 'Fire',
    role: 'Mage',
    baseHP: 5200,
    baseATK: 740,
    baseDEF: 290,
    baseSpeed: 112,
    skill: {
      name: 'Sacred Flame',
      description: 'Deals 180% ATK and burns enemy for 3 turns',
      damage: 1.8,
      healing: 0,
      cooldown: 2,
      aoe: false,
    },
    ultimate: {
      name: 'Purifying Inferno',
      description: 'Deals 320% ATK to all enemies and heals team for 100% ATK',
      damage: 3.2,
      healing: 1.0,
      cooldown: 5,
      aoe: true,
    },
    emoji: '🏮',
    color: '#FF6600',
    story: 'Keeper of the eternal flame, her prayers bring destruction to evil and salvation to allies.',
  },
  {
    id: 'void_knight',
    name: 'Void Knight',
    title: 'Fallen Paladin',
    rarity: 'SR',
    element: 'Dark',
    role: 'Warrior',
    baseHP: 7200,
    baseATK: 680,
    baseDEF: 480,
    baseSpeed: 88,
    skill: {
      name: 'Dark Smash',
      description: 'Deals 200% ATK and absorbs 15% as HP',
      damage: 2.0,
      healing: 0.15,
      cooldown: 2,
      aoe: false,
    },
    ultimate: {
      name: 'Void Collapse',
      description: 'Deals 350% ATK to one enemy, steals 20% of damage as HP',
      damage: 3.5,
      healing: 0.2,
      cooldown: 5,
      aoe: false,
    },
    emoji: '⚔️',
    color: '#440088',
    story: 'Once a holy knight, now serves shadow. Yet deep inside, a spark of light still burns.',
  },

  // R Characters (30%)
  {
    id: 'forest_archer',
    name: 'Aiko',
    title: 'Forest Archer',
    rarity: 'R',
    element: 'Wind',
    role: 'Assassin',
    baseHP: 4200,
    baseATK: 560,
    baseDEF: 220,
    baseSpeed: 130,
    skill: {
      name: 'Arrow Rain',
      description: 'Deals 160% ATK to all enemies',
      damage: 1.6,
      healing: 0,
      cooldown: 3,
      aoe: true,
    },
    ultimate: {
      name: 'Piercing Gale',
      description: 'Deals 280% ATK to one enemy, ignores 30% DEF',
      damage: 2.8,
      healing: 0,
      cooldown: 5,
      aoe: false,
    },
    emoji: '🏹',
    color: '#44BB44',
    story: 'Raised by wolves in an enchanted forest. Her arrows never miss their mark.',
  },
  {
    id: 'water_monk',
    name: 'Suiren',
    title: 'Water Monk',
    rarity: 'R',
    element: 'Water',
    role: 'Healer',
    baseHP: 5500,
    baseATK: 480,
    baseDEF: 340,
    baseSpeed: 105,
    skill: {
      name: 'Healing Spring',
      description: 'Heals one ally for 180% ATK',
      damage: 0,
      healing: 1.8,
      cooldown: 2,
      aoe: false,
    },
    ultimate: {
      name: 'Cleansing Wave',
      description: 'Heals all allies for 200% ATK and removes all debuffs',
      damage: 0,
      healing: 2.0,
      cooldown: 4,
      aoe: true,
    },
    emoji: '💧',
    color: '#0088CC',
    story: 'A wandering monk who discovered the healing arts in a hidden mountain temple.',
  },

  // N Characters (50%)
  {
    id: 'village_fighter',
    name: 'Kuro',
    title: 'Village Fighter',
    rarity: 'N',
    element: 'Earth',
    role: 'Warrior',
    baseHP: 3500,
    baseATK: 380,
    baseDEF: 280,
    baseSpeed: 90,
    skill: {
      name: 'Power Strike',
      description: 'Deals 150% ATK to one enemy',
      damage: 1.5,
      healing: 0,
      cooldown: 2,
      aoe: false,
    },
    ultimate: {
      name: 'Final Stand',
      description: 'Deals 250% ATK to one enemy',
      damage: 2.5,
      healing: 0,
      cooldown: 4,
      aoe: false,
    },
    emoji: '🥊',
    color: '#886644',
    story: 'A young fighter from a small village, dreaming of becoming the world\'s greatest warrior.',
  },
  {
    id: 'fire_novice',
    name: 'Hana',
    title: 'Fire Novice',
    rarity: 'N',
    element: 'Fire',
    role: 'Mage',
    baseHP: 3000,
    baseATK: 420,
    baseDEF: 200,
    baseSpeed: 100,
    skill: {
      name: 'Fireball',
      description: 'Deals 140% ATK to one enemy',
      damage: 1.4,
      healing: 0,
      cooldown: 2,
      aoe: false,
    },
    ultimate: {
      name: 'Flame Burst',
      description: 'Deals 220% ATK to all enemies',
      damage: 2.2,
      healing: 0,
      cooldown: 4,
      aoe: true,
    },
    emoji: '🔥',
    color: '#FF3300',
    story: 'A cheerful apprentice at the Fire Magic Academy, prone to setting her own hair ablaze.',
  },
];

export const RARITY_RATES: Record<Rarity, number> = {
  UR: 0.006,
  SSR: 0.044,
  SR: 0.15,
  R: 0.30,
  N: 0.50,
};

export const RARITY_COLORS: Record<Rarity, string> = {
  UR: '#FFD700',
  SSR: '#FF6600',
  SR: '#CC44FF',
  R: '#4488FF',
  N: '#888888',
};

export const ELEMENT_COLORS: Record<Element, string> = {
  Fire: '#FF4500',
  Water: '#00AAFF',
  Wind: '#00FF99',
  Earth: '#AA7700',
  Dark: '#6600CC',
  Light: '#FFFF44',
};

export const ELEMENT_EMOJI: Record<Element, string> = {
  Fire: '🔥',
  Water: '💧',
  Wind: '🌪️',
  Earth: '🪨',
  Dark: '🌑',
  Light: '⭐',
};
