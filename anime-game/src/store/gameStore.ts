import { create } from 'zustand';
import {
  CHARACTERS,
  CharacterTemplate,
  Rarity,
  RARITY_RATES,
} from '../constants/characters';
import {
  STARTING_RESOURCES,
  GACHA,
  BATTLE,
  StageConfig,
} from '../constants/gameConfig';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface OwnedCharacter {
  instanceId: string;
  templateId: string;
  level: number;
  experience: number;
  copies: number;        // duplicate pulls increase this (potential for "limit break")
  acquiredAt: number;
}

export interface BattleCharacter {
  instanceId: string;
  templateId: string;
  currentHP: number;
  maxHP: number;
  atk: number;
  def: number;
  speed: number;
  skillCooldown: number;
  ultimateCooldown: number;
  isEnemy: boolean;
  statusEffects: StatusEffect[];
}

export interface StatusEffect {
  type: 'burn' | 'freeze' | 'stun' | 'def_down' | 'atk_up';
  turnsRemaining: number;
  value: number;
}

export interface BattleState {
  playerTeam: BattleCharacter[];
  enemyTeam: BattleCharacter[];
  turn: number;
  currentActorIndex: number;
  log: string[];
  phase: 'idle' | 'player_turn' | 'enemy_turn' | 'victory' | 'defeat';
  currentStage?: StageConfig;
}

export interface GameState {
  // Resources
  gems: number;
  coins: number;
  tickets: number;

  // Characters
  ownedCharacters: OwnedCharacter[];
  selectedParty: string[];     // up to 3 instanceIds

  // Gacha pity
  pullsSinceSSR: number;
  pullsSinceUR: number;
  lastFreePull: number;        // timestamp

  // Progress
  completedStages: string[];
  currentChapter: number;
  playerLevel: number;
  playerExp: number;

  // Daily login
  lastLoginDate: string;       // YYYY-MM-DD
  loginStreak: number;
  claimedDailyReward: boolean;

  // Battle
  battle: BattleState | null;

  // Actions
  spendGems: (amount: number) => boolean;
  addGems: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  addCoins: (amount: number) => void;

  pullGacha: (count: 1 | 10) => OwnedCharacter[];
  freePull: () => OwnedCharacter | null;

  setParty: (party: string[]) => void;
  addToParty: (instanceId: string) => void;
  removeFromParty: (instanceId: string) => void;

  startBattle: (stage: StageConfig) => void;
  playerAttack: (attackerIndex: number, targetIndex: number, useSkill?: boolean, useUltimate?: boolean) => void;
  endBattle: (victory: boolean) => void;

  claimDailyReward: () => void;
  addPlayerExp: (amount: number) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function rollRarity(pitySSR: number, pityUR: number): Rarity {
  // Pity guarantees
  if (pityUR >= GACHA.PITY_THRESHOLD_UR) return 'UR';
  if (pitySSR >= GACHA.PITY_THRESHOLD_SSR) return 'SSR';

  const roll = Math.random();
  // Soft pity: starting at pull 60, SSR rate increases linearly
  const softPityBoost = pitySSR >= 60 ? (pitySSR - 59) * 0.06 : 0;

  const urRate = RARITY_RATES.UR;
  const ssrRate = RARITY_RATES.SSR + softPityBoost;
  const srRate = RARITY_RATES.SR;
  const rRate = RARITY_RATES.R;

  if (roll < urRate) return 'UR';
  if (roll < urRate + ssrRate) return 'SSR';
  if (roll < urRate + ssrRate + srRate) return 'SR';
  if (roll < urRate + ssrRate + srRate + rRate) return 'R';
  return 'N';
}

function pickCharacterOfRarity(rarity: Rarity): CharacterTemplate {
  const pool = CHARACTERS.filter((c) => c.rarity === rarity);
  return pool[Math.floor(Math.random() * pool.length)];
}

function createOwnedCharacter(template: CharacterTemplate): OwnedCharacter {
  return {
    instanceId: `${template.id}_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    templateId: template.id,
    level: 1,
    experience: 0,
    copies: 1,
    acquiredAt: Date.now(),
  };
}

function computeStats(template: CharacterTemplate, level: number) {
  const mult = 1 + (level - 1) * BATTLE.LEVEL_STAT_MULTIPLIER;
  return {
    maxHP: Math.floor(template.baseHP * mult),
    atk: Math.floor(template.baseATK * mult),
    def: Math.floor(template.baseDEF * mult),
    speed: template.baseSpeed,
  };
}

function makeBattleChar(
  owned: OwnedCharacter,
  template: CharacterTemplate,
  isEnemy: boolean,
): BattleCharacter {
  const stats = computeStats(template, owned.level);
  return {
    instanceId: owned.instanceId,
    templateId: template.id,
    currentHP: stats.maxHP,
    maxHP: stats.maxHP,
    atk: stats.atk,
    def: stats.def,
    speed: stats.speed,
    skillCooldown: 0,
    ultimateCooldown: 0,
    isEnemy,
    statusEffects: [],
  };
}

function calcDamage(atk: number, def: number, multiplier: number): number {
  const base = atk * multiplier;
  const reduced = base * (100 / (100 + def * 0.5));
  const crit = Math.random() < BATTLE.BASE_CRIT_RATE ? BATTLE.BASE_CRIT_DAMAGE : 1;
  return Math.max(1, Math.floor(reduced * crit));
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useGameStore = create<GameState>((set, get) => ({
  gems: STARTING_RESOURCES.gems,
  coins: STARTING_RESOURCES.coins,
  tickets: STARTING_RESOURCES.tickets,
  ownedCharacters: [],
  selectedParty: [],
  pullsSinceSSR: 0,
  pullsSinceUR: 0,
  lastFreePull: 0,
  completedStages: [],
  currentChapter: 1,
  playerLevel: 1,
  playerExp: 0,
  lastLoginDate: '',
  loginStreak: 0,
  claimedDailyReward: false,
  battle: null,

  spendGems: (amount) => {
    if (get().gems < amount) return false;
    set((s) => ({ gems: s.gems - amount }));
    return true;
  },

  addGems: (amount) => set((s) => ({ gems: s.gems + amount })),

  spendCoins: (amount) => {
    if (get().coins < amount) return false;
    set((s) => ({ coins: s.coins - amount }));
    return true;
  },

  addCoins: (amount) => set((s) => ({ coins: s.coins + amount })),

  pullGacha: (count) => {
    const state = get();
    const cost =
      count === 10
        ? GACHA.TEN_PULL_GEM_COST
        : GACHA.SINGLE_PULL_GEM_COST;

    if (state.gems < cost) return [];

    const results: OwnedCharacter[] = [];
    let pitySSR = state.pullsSinceSSR;
    let pityUR = state.pullsSinceUR;

    for (let i = 0; i < count; i++) {
      const rarity = rollRarity(pitySSR, pityUR);
      const template = pickCharacterOfRarity(rarity);

      if (rarity === 'UR') { pitySSR = 0; pityUR = 0; }
      else if (rarity === 'SSR') { pitySSR = 0; pityUR++; }
      else { pitySSR++; pityUR++; }

      // Check for duplicate
      const existingOwned = get().ownedCharacters.find(
        (c) => c.templateId === template.id,
      );
      if (existingOwned) {
        set((s) => ({
          ownedCharacters: s.ownedCharacters.map((c) =>
            c.templateId === template.id
              ? { ...c, copies: c.copies + 1 }
              : c,
          ),
        }));
        results.push({ ...existingOwned, copies: existingOwned.copies + 1 });
      } else {
        const newChar = createOwnedCharacter(template);
        set((s) => ({ ownedCharacters: [...s.ownedCharacters, newChar] }));
        results.push(newChar);
      }
    }

    set({ gems: state.gems - cost, pullsSinceSSR: pitySSR, pullsSinceUR: pityUR });
    return results;
  },

  freePull: () => {
    const state = get();
    const now = Date.now();
    const cooldown = GACHA.DAILY_FREE_PULL_COOLDOWN_HOURS * 3600 * 1000;
    if (now - state.lastFreePull < cooldown) return null;

    const results = get().pullGacha(1);
    set({ lastFreePull: now, gems: get().gems + GACHA.SINGLE_PULL_GEM_COST }); // refund gem cost
    return results[0] ?? null;
  },

  setParty: (party) => set({ selectedParty: party.slice(0, BATTLE.MAX_PARTY_SIZE) }),

  addToParty: (instanceId) => {
    const state = get();
    if (
      state.selectedParty.length >= BATTLE.MAX_PARTY_SIZE ||
      state.selectedParty.includes(instanceId)
    )
      return;
    set({ selectedParty: [...state.selectedParty, instanceId] });
  },

  removeFromParty: (instanceId) =>
    set((s) => ({ selectedParty: s.selectedParty.filter((id) => id !== instanceId) })),

  startBattle: (stage) => {
    const state = get();

    // Build player team
    const playerTeam: BattleCharacter[] = state.selectedParty
      .map((id) => {
        const owned = state.ownedCharacters.find((c) => c.instanceId === id);
        if (!owned) return null;
        const template = CHARACTERS.find((c) => c.id === owned.templateId);
        if (!template) return null;
        return makeBattleChar(owned, template, false);
      })
      .filter(Boolean) as BattleCharacter[];

    if (playerTeam.length === 0) return;

    // Build enemy team (enemies are at level ~3x stage recommended power / 1000)
    const enemyLevel = Math.max(1, Math.floor(stage.recommendedPower / 1200));
    const enemyTeam: BattleCharacter[] = stage.enemies.map((enemyId, idx) => {
      const template = CHARACTERS.find((c) => c.id === enemyId);
      if (!template) return null;
      const fakeOwned: OwnedCharacter = {
        instanceId: `enemy_${idx}_${Date.now()}`,
        templateId: enemyId,
        level: enemyLevel,
        experience: 0,
        copies: 1,
        acquiredAt: 0,
      };
      return makeBattleChar(fakeOwned, template, true);
    }).filter(Boolean) as BattleCharacter[];

    set({
      battle: {
        playerTeam,
        enemyTeam,
        turn: 1,
        currentActorIndex: 0,
        log: [`⚔️ Battle started! Stage: ${stage.name}`],
        phase: 'player_turn',
        currentStage: stage,
      },
    });
  },

  playerAttack: (attackerIndex, targetIndex, useSkill = false, useUltimate = false) => {
    const state = get();
    if (!state.battle || state.battle.phase !== 'player_turn') return;

    const battle = { ...state.battle };
    const attacker = battle.playerTeam[attackerIndex];
    const target = battle.enemyTeam[targetIndex];

    if (!attacker || !target || target.currentHP <= 0) return;

    const template = CHARACTERS.find((c) => c.id === attacker.templateId)!;
    const log: string[] = [...battle.log];

    let damage = 0;
    if (useUltimate && attacker.ultimateCooldown === 0) {
      const skill = template.ultimate;
      damage = calcDamage(attacker.atk, target.def, skill.damage);
      attacker.ultimateCooldown = skill.cooldown;
      log.push(`✨ ${template.name} uses ${skill.name} for ${damage} damage!`);
    } else if (useSkill && attacker.skillCooldown === 0) {
      const skill = template.skill;
      damage = calcDamage(attacker.atk, target.def, skill.damage);
      attacker.skillCooldown = skill.cooldown;
      log.push(`💥 ${template.name} uses ${skill.name} for ${damage} damage!`);
    } else {
      damage = calcDamage(attacker.atk, target.def, 1.0);
      log.push(`⚔️ ${template.name} attacks for ${damage} damage!`);
    }

    target.currentHP = Math.max(0, target.currentHP - damage);
    battle.enemyTeam[targetIndex] = target;
    battle.playerTeam[attackerIndex] = attacker;

    // Reduce cooldowns
    battle.playerTeam.forEach((c) => {
      if (c.skillCooldown > 0) c.skillCooldown--;
      if (c.ultimateCooldown > 0) c.ultimateCooldown--;
    });

    // Check victory
    const allEnemiesDead = battle.enemyTeam.every((e) => e.currentHP <= 0);
    if (allEnemiesDead) {
      battle.phase = 'victory';
      log.push('🏆 Victory!');
      set({ battle: { ...battle, log } });
      get().endBattle(true);
      return;
    }

    // Enemy turn
    battle.phase = 'enemy_turn';
    battle.log = log;

    // Simple AI: each enemy attacks a random player
    const aliveEnemies = battle.enemyTeam.filter((e) => e.currentHP > 0);
    const alivePlayers = battle.playerTeam.filter((p) => p.currentHP > 0);

    for (const enemy of aliveEnemies) {
      const enemyTemplate = CHARACTERS.find((c) => c.id === enemy.templateId)!;
      const playerTarget = alivePlayers[Math.floor(Math.random() * alivePlayers.length)];
      if (!playerTarget) break;

      const eDamage = calcDamage(enemy.atk, playerTarget.def, 1.0);
      playerTarget.currentHP = Math.max(0, playerTarget.currentHP - eDamage);
      battle.log.push(`👹 ${enemyTemplate.name} attacks ${CHARACTERS.find(c => c.id === playerTarget.templateId)?.name} for ${eDamage}!`);

      // Update the player in the team
      const pIdx = battle.playerTeam.findIndex((p) => p.instanceId === playerTarget.instanceId);
      if (pIdx >= 0) battle.playerTeam[pIdx] = playerTarget;
    }

    // Check defeat
    const allPlayersDead = battle.playerTeam.every((p) => p.currentHP <= 0);
    if (allPlayersDead) {
      battle.phase = 'defeat';
      battle.log.push('💀 Defeat...');
      set({ battle });
      get().endBattle(false);
      return;
    }

    battle.turn++;
    battle.phase = 'player_turn';
    set({ battle });
  },

  endBattle: (victory) => {
    const state = get();
    if (!state.battle?.currentStage) return;

    if (victory) {
      const stage = state.battle.currentStage;
      set((s) => ({
        completedStages: s.completedStages.includes(stage.id)
          ? s.completedStages
          : [...s.completedStages, stage.id],
        gems: s.gems + stage.gemReward,
        coins: s.coins + stage.coinReward,
      }));
      get().addPlayerExp(stage.recommendedPower / 10);
    }
  },

  claimDailyReward: () => {
    const today = new Date().toISOString().split('T')[0];
    const state = get();
    if (state.lastLoginDate === today || state.claimedDailyReward) return;

    const dayIndex = (state.loginStreak % 7);
    const DAILY_REWARDS = [
      { gems: 50, coins: 1000, ticket: false },
      { gems: 0, coins: 2000, ticket: false },
      { gems: 100, coins: 0, ticket: true },
      { gems: 0, coins: 3000, ticket: false },
      { gems: 150, coins: 2000, ticket: false },
      { gems: 0, coins: 5000, ticket: false },
      { gems: 300, coins: 5000, ticket: true },
    ];
    const reward = DAILY_REWARDS[dayIndex];

    set((s) => ({
      gems: s.gems + reward.gems,
      coins: s.coins + reward.coins,
      tickets: s.tickets + (reward.ticket ? 1 : 0),
      loginStreak: s.loginStreak + 1,
      lastLoginDate: today,
      claimedDailyReward: true,
    }));
  },

  addPlayerExp: (amount) => {
    set((s) => {
      const newExp = s.playerExp + Math.floor(amount);
      const expToLevel = s.playerLevel * 100;
      if (newExp >= expToLevel) {
        return {
          playerExp: newExp - expToLevel,
          playerLevel: s.playerLevel + 1,
        };
      }
      return { playerExp: newExp };
    });
  },
}));
