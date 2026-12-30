import { EquipmentSlot, ItemStats, SkillId } from './types';
import { ITEMS } from './data/items';

// Authentic RuneScape-style exponential XP curve (levels 1..99)
const XP_TABLE: number[] = [0, 0];
let points = 0;
for (let lvl = 1; lvl < 100; lvl++) {
  points += Math.floor(lvl + 300 * Math.pow(2, lvl / 7));
  XP_TABLE.push(Math.floor(points / 4));
}

export function xpForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(99, Math.floor(level)));
  return XP_TABLE[clamped];
}

export function levelForXp(xp: number): number {
  if (xp <= 0) return 1;
  for (let lvl = 99; lvl >= 1; lvl--) {
    if (xp >= XP_TABLE[lvl]) return lvl;
  }
  return 1;
}

export function progressToNextLevel(xp: number): { level: number; current: number; needed: number; ratio: number } {
  const level = levelForXp(xp);
  if (level >= 99) {
    return { level: 99, current: xp - XP_TABLE[99], needed: 1, ratio: 1 };
  }
  const base = XP_TABLE[level];
  const next = XP_TABLE[level + 1];
  const needed = Math.max(1, next - base);
  const current = Math.max(0, xp - base);
  return { level, current, needed, ratio: Math.min(1, current / needed) };
}

export function computeCombatLevel(levels: Record<SkillId, number>): number {
  const base = 0.25 * (levels.defence + levels.hitpoints + Math.floor(levels.prayer / 2));
  const melee = 0.325 * (levels.attack + levels.strength);
  const range = 0.325 * Math.floor(levels.ranged * 1.5);
  const magic = 0.325 * Math.floor(levels.magic * 1.5);
  return Math.max(3, Math.floor(base + Math.max(melee, range, magic)));
}

export function computeEquipmentBonuses(equipment: Partial<Record<EquipmentSlot, string>>): Required<
  Pick<
    ItemStats,
    | 'attack'
    | 'strength'
    | 'defence'
    | 'rangedAttack'
    | 'rangedStrength'
    | 'magicAttack'
    | 'magicDamage'
    | 'prayer'
    | 'attackSpeed'
    | 'range'
  >
> {
  const result = {
    attack: 0,
    strength: 0,
    defence: 0,
    rangedAttack: 0,
    rangedStrength: 0,
    magicAttack: 0,
    magicDamage: 0,
    prayer: 0,
    attackSpeed: 2.0,
    range: 2.1,
  };

  for (const itemId of Object.values(equipment)) {
    if (!itemId) continue;
    const def = ITEMS[itemId];
    if (!def?.stats) continue;
    const s = def.stats;
    result.attack += s.attack ?? 0;
    result.strength += s.strength ?? 0;
    result.defence += s.defence ?? 0;
    result.rangedAttack += s.rangedAttack ?? 0;
    result.rangedStrength += s.rangedStrength ?? 0;
    result.magicAttack += s.magicAttack ?? 0;
    result.magicDamage += s.magicDamage ?? 0;
    result.prayer += s.prayer ?? 0;
    if (def.slot === 'weapon') {
      result.attackSpeed = s.attackSpeed ?? 2.0;
      result.range = s.range ?? 2.1;
    }
  }
  return result;
}

export function formatNumber(n: number): string {
  if (n >= 10_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 100_000) return `${Math.floor(n / 1_000)}K`;
  return n.toLocaleString();
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export function makeDefaultSkillXp(): Record<SkillId, number> {
  return {
    mining: 0,
    woodcutting: 0,
    fishing: 0,
    farming: 0,
    hunter: 0,
    smithing: 0,
    crafting: 0,
    cooking: 0,
    firemaking: 0,
    fletching: 0,
    herblore: 0,
    construction: 0,
    runecrafting: 0,
    attack: 0,
    strength: 0,
    defence: 0,
    ranged: 0,
    magic: 0,
    prayer: 0,
    hitpoints: xpForLevel(10),
    agility: 0,
    thieving: 0,
    slayer: 0,
  };
}
