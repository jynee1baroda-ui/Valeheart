import { ITEMS } from './items';
import { RECIPES } from './recipes';
import { QUESTS } from './quests';
import { ENEMIES } from './npcsAndEnemies';
import { WORLD_OBJECTS } from './worldData';
import { SKILLS } from './skills';
import {
  EquipmentSlot,
  ItemCategory,
  ItemDefinition,
  ItemRarity,
  ItemSortMode,
  ItemStack,
  RecipeDef,
  SaveData,
  SkillId,
} from '../types';

export const RARITY_RANK: Record<ItemRarity, number> = {
  common: 1,
  uncommon: 2,
  rare: 3,
  epic: 4,
  relic: 5,
};

export const RARITY_LABEL: Record<ItemRarity, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  epic: 'Epic',
  relic: 'Relic',
};

export const RARITY_TEXT_CLASS: Record<ItemRarity, string> = {
  common: 'text-[#e5d7be]',
  uncommon: 'text-[#7be399]',
  rare: 'text-[#7bc2ff]',
  epic: 'text-[#d0a5ff]',
  relic: 'text-[#ffd86b]',
};

export const RARITY_HEX: Record<ItemRarity, string> = {
  common: '#b8a68a',
  uncommon: '#5ed07c',
  rare: '#5ca4f0',
  epic: '#b670f2',
  relic: '#f7be4a',
};

export const CATEGORY_LABEL: Record<ItemCategory, string> = {
  weapon: 'Weapon',
  armour: 'Armour',
  tool: 'Tool',
  resource: 'Material',
  food: 'Food',
  potion: 'Draught',
  rune: 'Rune',
  ammo: 'Ammunition',
  seed: 'Seed',
  bones: 'Bones',
  gem: 'Gemstone',
  jewellery: 'Jewellery',
  quest: 'Quest Item',
  clue: 'Clue Scroll',
  casket: 'Treasure Casket',
  relic: 'Ancient Relic',
  misc: 'Miscellaneous',
  currency: 'Currency',
};

export const TRANSFER_QTY_PRESETS: (1 | 5 | 10 | 15 | 25 | 50)[] = [1, 5, 10, 15, 25, 50];

export interface GearSetBonusDef {
  id: string;
  name: string;
  itemIds: string[];
  requiredCount: number;
  bonusText: string;
  stats: { attack?: number; strength?: number; defence?: number; rangedAttack?: number; magicAttack?: number; prayer?: number };
}

export const GEAR_SETS: GearSetBonusDef[] = [
  {
    id: 'bronze_set',
    name: 'Oakhaven Militia Set',
    itemIds: ['bronze_helm', 'bronze_plate', 'bronze_legs'],
    requiredCount: 2,
    bonusText: '+6 Defence · +3 Attack',
    stats: { defence: 6, attack: 3 },
  },
  {
    id: 'iron_set',
    name: 'Quarry Guard Set',
    itemIds: ['iron_helm', 'iron_plate', 'iron_legs', 'iron_shield'],
    requiredCount: 3,
    bonusText: '+12 Defence · +5 Strength',
    stats: { defence: 12, strength: 5 },
  },
  {
    id: 'mithril_set',
    name: 'Highcrag Sentinel Set',
    itemIds: ['mithril_helm', 'mithril_plate', 'mithril_legs', 'mithril_shield'],
    requiredCount: 3,
    bonusText: '+22 Defence · +8 Strength · +4 Prayer',
    stats: { defence: 22, strength: 8, prayer: 4 },
  },
  {
    id: 'rune_set',
    name: 'Runite Champion Set',
    itemIds: ['rune_helm', 'rune_plate', 'rune_legs', 'rune_shield'],
    requiredCount: 3,
    bonusText: '+35 Defence · +14 Strength · +6 Prayer',
    stats: { defence: 35, strength: 14, prayer: 6 },
  },
  {
    id: 'arcane_set',
    name: 'Scholar’s Starlight Vestments',
    itemIds: ['wizard_hat', 'wizard_robe', 'apprentice_staff', 'mystic_staff'],
    requiredCount: 2,
    bonusText: '+12 Magic Attack · +6 Prayer',
    stats: { magicAttack: 12, prayer: 6 },
  },
  {
    id: 'ashborn_set',
    name: 'Ashborn Relic Regalia',
    itemIds: ['cinderblade', 'obsidian_plate', 'ash_cloak', 'valeheart_crown'],
    requiredCount: 2,
    bonusText: '+16 Attack · +16 Strength · +18 Defence · +8 Prayer',
    stats: { attack: 16, strength: 16, defence: 18, prayer: 8 },
  },
];

export interface ActivityPresetDef {
  id: string;
  name: string;
  description: string;
  preferredEquipment: Partial<Record<EquipmentSlot, string[]>>;
  preferredItems: { itemIds: string[]; qty: number }[];
}

export const ACTIVITY_BANK_PRESETS: ActivityPresetDef[] = [
  {
    id: 'mining',
    name: 'Mining',
    description: 'Best pickaxe, light source & rations',
    preferredEquipment: { weapon: ['rune_pickaxe', 'mithril_pickaxe', 'iron_pickaxe', 'bronze_pickaxe'] },
    preferredItems: [
      { itemIds: ['gatherers_draught'], qty: 1 },
      { itemIds: ['sunstone_lantern', 'brass_lantern', 'torch'], qty: 1 },
      { itemIds: ['cooked_lobster', 'cooked_trout', 'cooked_shrimp', 'bread'], qty: 4 },
    ],
  },
  {
    id: 'woodcutting',
    name: 'Woodcutting',
    description: 'Best hatchet, tinderbox & swiftness',
    preferredEquipment: { weapon: ['rune_axe', 'mithril_axe', 'iron_axe', 'bronze_axe'] },
    preferredItems: [
      { itemIds: ['tinderbox'], qty: 1 },
      { itemIds: ['gatherers_draught', 'swiftness_draught'], qty: 1 },
      { itemIds: ['cooked_trout', 'bread'], qty: 3 },
    ],
  },
  {
    id: 'fishing',
    name: 'Fishing',
    description: 'Rod, tinderbox & gatherer draught',
    preferredEquipment: {},
    preferredItems: [
      { itemIds: ['fishing_rod'], qty: 1 },
      { itemIds: ['tinderbox'], qty: 1 },
      { itemIds: ['gatherers_draught'], qty: 1 },
    ],
  },
  {
    id: 'combat',
    name: 'Combat',
    description: 'Strongest gear, food, prayer & elixirs',
    preferredEquipment: {
      head: ['valeheart_crown', 'gilded_helm', 'rune_helm', 'mithril_helm', 'iron_helm', 'bronze_helm', 'leather_cowl'],
      body: ['obsidian_plate', 'rune_plate', 'frostplate', 'adamant_plate', 'mithril_plate', 'steel_plate', 'iron_plate', 'bronze_plate', 'leather_body'],
      legs: ['rune_legs', 'mithril_legs', 'iron_legs', 'bronze_legs'],
      weapon: ['cinderblade', 'dawnbreaker_scimitar', 'elderwood_fang', 'briarfang', 'frost_halberd', 'rune_scimitar', 'sun_scimitar', 'ironfang_axe', 'adamant_sword', 'mithril_scimitar', 'steel_longsword', 'iron_scimitar', 'bronze_sword'],
      shield: ['rune_shield', 'mithril_shield', 'iron_shield', 'wooden_shield'],
      cape: ['ash_cloak', 'ranger_crest_cape', 'desert_cloak', 'traveler_cape'],
      neck: ['amulet_power', 'emerald_amulet'],
      ring: ['diamond_signet', 'ruby_ring'],
    },
    preferredItems: [
      { itemIds: ['sun_feast', 'cooked_shark', 'cooked_frost_salmon', 'cooked_lobster', 'cooked_salmon', 'cooked_trout', 'cooked_shrimp', 'bread'], qty: 10 },
      { itemIds: ['super_combat_potion', 'berserker_elixir', 'strength_potion', 'attack_potion'], qty: 2 },
      { itemIds: ['prayer_potion'], qty: 2 },
      { itemIds: ['antipoison'], qty: 1 },
    ],
  },
  {
    id: 'cooking',
    name: 'Cooking',
    description: 'Raw catches, wheat, honey & spices',
    preferredEquipment: {},
    preferredItems: [
      { itemIds: ['raw_shark', 'raw_frost_salmon', 'raw_lobster', 'raw_venison', 'raw_salmon', 'raw_trout', 'raw_crab', 'raw_shrimp'], qty: 12 },
      { itemIds: ['wheat', 'honey', 'sun_spice', 'emberroot'], qty: 8 },
    ],
  },
  {
    id: 'smithing',
    name: 'Smithing',
    description: 'Ores, coal, bars & feathers',
    preferredEquipment: {},
    preferredItems: [
      { itemIds: ['runite_ore', 'frost_ore', 'adamant_ore', 'mithril_ore', 'iron_ore', 'copper_ore', 'tin_ore'], qty: 8 },
      { itemIds: ['coal'], qty: 12 },
      { itemIds: ['rune_bar', 'frost_bar', 'adamant_bar', 'mithril_bar', 'steel_bar', 'iron_bar', 'bronze_bar'], qty: 6 },
    ],
  },
  {
    id: 'questing',
    name: 'Questing',
    description: 'Quest relics, light, runes & food',
    preferredEquipment: {},
    preferredItems: [
      { itemIds: ['briar_heart', 'ward_elixir', 'vault_sigil', 'sunspire_ledger', 'ironfang_medallion', 'sun_scarab', 'cryovax_heart', 'khepri_ankh'], qty: 10 },
      { itemIds: ['sunstone_lantern', 'brass_lantern', 'torch'], qty: 1 },
      { itemIds: ['cooked_lobster', 'cooked_trout', 'bread'], qty: 5 },
      { itemIds: ['air_rune', 'water_rune', 'earth_rune', 'fire_rune'], qty: 20 },
    ],
  },
  {
    id: 'exploration',
    name: 'Exploration',
    description: 'Lantern, snare, tools & windstep draught',
    preferredEquipment: { cape: ['ash_cloak', 'desert_cloak', 'traveler_cape'] },
    preferredItems: [
      { itemIds: ['sunstone_lantern', 'brass_lantern', 'torch'], qty: 1 },
      { itemIds: ['fishing_rod'], qty: 1 },
      { itemIds: ['hunting_snare'], qty: 1 },
      { itemIds: ['tinderbox'], qty: 1 },
      { itemIds: ['swiftness_draught'], qty: 2 },
      { itemIds: ['cooked_trout', 'oasis_dates', 'bread'], qty: 6 },
    ],
  },
];

export interface UnifiedGatherSource {
  name: string;
  skill: SkillId;
  levelReq: number;
  xp: number;
  region: string;
}

export interface UnifiedQuestLink {
  questId: string;
  questName: string;
  role: 'objective' | 'reward';
  count?: number;
}

export interface UnifiedItemMeta {
  def: ItemDefinition;
  classification: string;
  itemLevel: number;
  usedInRecipes: RecipeDef[];
  craftedFromRecipes: RecipeDef[];
  gatherSources: UnifiedGatherSource[];
  questLinks: UnifiedQuestLink[];
  dropSources: { enemyName: string; chance: number }[];
  stations: string[];
  sets: GearSetBonusDef[];
  isTradeable: boolean;
  isDepositable: boolean;
  isDiscardable: boolean;
  isQuestProtected: boolean;
}

// Build authoritative unified index once at module load
const UNIFIED_CACHE: Record<string, UnifiedItemMeta> = {};

function buildClassification(def: ItemDefinition): string {
  const parts: string[] = [];
  if (def.weaponStyle) {
    const label = def.weaponStyle.charAt(0).toUpperCase() + def.weaponStyle.slice(1);
    parts.push(def.stats?.twoHanded ? `Two-Handed ${label}` : label);
  } else if (def.slot) {
    const slotLabel = def.slot.charAt(0).toUpperCase() + def.slot.slice(1);
    parts.push(`${CATEGORY_LABEL[def.category]} · ${slotLabel}`);
  } else if (def.toolTier) {
    parts.push(`${SKILLS[def.toolTier.skill]?.name ?? def.toolTier.skill} Tool`);
  } else {
    parts.push(CATEGORY_LABEL[def.category]);
  }
  if (def.stackable) parts.push('Stackable');
  return parts.join(' · ');
}

function computeItemLevel(def: ItemDefinition): number {
  if (def.requirements) {
    const vals = Object.values(def.requirements).filter((v): v is number => typeof v === 'number');
    if (vals.length > 0) return Math.max(...vals);
  }
  if (def.stats) {
    const power =
      (def.stats.attack ?? 0) +
      (def.stats.strength ?? 0) +
      (def.stats.defence ?? 0) * 0.7 +
      (def.stats.rangedAttack ?? 0) +
      (def.stats.magicAttack ?? 0);
    return Math.max(1, Math.min(99, Math.round(power / 2.2)));
  }
  if (def.burnLevel) return def.burnLevel;
  if (def.farmResult) return def.farmResult.level;
  return RARITY_RANK[def.rarity] * 10 - 9;
}

function buildUnifiedMeta(itemId: string): UnifiedItemMeta | null {
  const def = ITEMS[itemId];
  if (!def) return null;
  if (UNIFIED_CACHE[itemId]) return UNIFIED_CACHE[itemId];

  const usedInRecipes = RECIPES.filter((r) => r.inputs.some((i) => i.itemId === itemId));
  const craftedFromRecipes = RECIPES.filter((r) => r.output.itemId === itemId);

  const stationSet = new Set<string>();
  for (const r of usedInRecipes) stationSet.add(r.station);
  for (const r of craftedFromRecipes) stationSet.add(r.station);

  const gatherSources: UnifiedGatherSource[] = [];
  const seenGather = new Set<string>();
  for (const o of WORLD_OBJECTS) {
    if (o.yieldItemId === itemId && o.skill) {
      const key = `${o.name}_${o.skill}_${o.levelReq ?? 1}`;
      if (seenGather.has(key)) continue;
      seenGather.add(key);
      gatherSources.push({
        name: o.name,
        skill: o.skill,
        levelReq: o.levelReq ?? 1,
        xp: o.xp ?? 0,
        region: o.region,
      });
    }
  }

  const questLinks: UnifiedQuestLink[] = [];
  for (const q of Object.values(QUESTS)) {
    for (const obj of q.objectives) {
      if (obj.type === 'item' && obj.targetId === itemId) {
        questLinks.push({ questId: q.id, questName: q.name, role: 'objective', count: obj.count });
      }
    }
    if (q.rewards.items?.some((ri) => ri.itemId === itemId)) {
      questLinks.push({ questId: q.id, questName: q.name, role: 'reward' });
    }
  }

  const dropSources: { enemyName: string; chance: number }[] = [];
  for (const e of Object.values(ENEMIES)) {
    const d = e.drops.find((dr) => dr.itemId === itemId);
    if (d) {
      dropSources.push({ enemyName: e.name, chance: d.chance });
    }
  }
  dropSources.sort((a, b) => b.chance - a.chance);

  const sets = GEAR_SETS.filter((s) => s.itemIds.includes(itemId));
  const isQuestProtected = def.category === 'quest' || def.rarity === 'relic';

  const meta: UnifiedItemMeta = {
    def,
    classification: buildClassification(def),
    itemLevel: computeItemLevel(def),
    usedInRecipes,
    craftedFromRecipes,
    gatherSources: gatherSources.slice(0, 4),
    questLinks,
    dropSources: dropSources.slice(0, 4),
    stations: Array.from(stationSet),
    sets,
    isTradeable: def.category !== 'quest',
    isDepositable: true,
    isDiscardable: def.category !== 'quest',
    isQuestProtected,
  };

  UNIFIED_CACHE[itemId] = meta;
  return meta;
}

export function getUnifiedItemMeta(itemId: string): UnifiedItemMeta | null {
  return buildUnifiedMeta(itemId);
}

export function countInInventory(save: SaveData, itemId: string, includeNoted = true): number {
  let sum = 0;
  for (const s of save.inventory) {
    if (!s || s.itemId !== itemId) continue;
    if (!includeNoted && s.noted) continue;
    sum += s.qty;
  }
  return sum;
}

export function countInBank(save: SaveData, itemId: string): number {
  let sum = 0;
  for (const tab of save.bankTabs) {
    for (const s of tab) {
      if (s.itemId === itemId) sum += s.qty;
    }
  }
  return sum;
}

export function isNeededForActiveQuest(itemId: string, save: SaveData): { questName: string; count: number } | null {
  const meta = getUnifiedItemMeta(itemId);
  if (!meta) return null;
  for (const ql of meta.questLinks) {
    if (ql.role !== 'objective') continue;
    const st = save.quests[ql.questId];
    if (st?.started && !st.completed) {
      return { questName: ql.questName, count: ql.count ?? 1 };
    }
  }
  return null;
}

export function getGearPowerScore(def: ItemDefinition | null | undefined): number {
  if (!def?.stats) return 0;
  return (
    (def.stats.attack ?? 0) * 1.1 +
    (def.stats.strength ?? 0) * 1.15 +
    (def.stats.defence ?? 0) * 0.9 +
    (def.stats.rangedAttack ?? 0) * 1.05 +
    (def.stats.rangedStrength ?? 0) * 1.05 +
    (def.stats.magicAttack ?? 0) * 1.05 +
    (def.stats.magicDamage ?? 0) * 1.05 +
    (def.stats.prayer ?? 0) * 1.2
  );
}

export function isUpgradeForPlayer(
  itemId: string,
  save: SaveData,
  levels: Record<SkillId, number>
): boolean {
  const def = ITEMS[itemId];
  if (!def?.slot || def.slot === 'ammo') return false;
  if (def.requirements) {
    for (const [sk, req] of Object.entries(def.requirements)) {
      if ((levels[sk as SkillId] ?? 1) < (req ?? 1)) return false;
    }
  }
  const equippedId = save.equipment[def.slot];
  if (equippedId === itemId) return false;
  const equippedDef = equippedId ? ITEMS[equippedId] : null;
  return getGearPowerScore(def) > getGearPowerScore(equippedDef) + 0.5;
}

export function getActiveGearSets(equipment: Partial<Record<EquipmentSlot, string>>) {
  const equippedIds = new Set(Object.values(equipment).filter((x): x is string => Boolean(x)));
  return GEAR_SETS.map((set) => {
    const ownedCount = set.itemIds.filter((id) => equippedIds.has(id)).length;
    return { set, ownedCount, active: ownedCount >= set.requiredCount };
  }).filter((x) => x.ownedCount > 0);
}

export function isValuableItem(def: ItemDefinition, qty = 1): boolean {
  if (def.category === 'quest') return true;
  if (def.rarity === 'rare' || def.rarity === 'epic' || def.rarity === 'relic') return true;
  return def.value * qty >= 250;
}

export function compareItemStacks(
  a: ItemStack,
  b: ItemStack,
  sortMode: ItemSortMode,
  recentOrder?: string[]
): number {
  const da = ITEMS[a.itemId];
  const db = ITEMS[b.itemId];
  if (!da && !db) return 0;
  if (!da) return 1;
  if (!db) return -1;

  switch (sortMode) {
    case 'name':
      return da.name.localeCompare(db.name);
    case 'rarity': {
      const rDiff = RARITY_RANK[db.rarity] - RARITY_RANK[da.rarity];
      return rDiff !== 0 ? rDiff : da.name.localeCompare(db.name);
    }
    case 'category': {
      const cDiff = CATEGORY_LABEL[da.category].localeCompare(CATEGORY_LABEL[db.category]);
      if (cDiff !== 0) return cDiff;
      const rDiff = RARITY_RANK[db.rarity] - RARITY_RANK[da.rarity];
      return rDiff !== 0 ? rDiff : da.name.localeCompare(db.name);
    }
    case 'quantity': {
      const qDiff = b.qty - a.qty;
      return qDiff !== 0 ? qDiff : da.name.localeCompare(db.name);
    }
    case 'value': {
      const vDiff = db.value * b.qty - da.value * a.qty;
      return vDiff !== 0 ? vDiff : da.name.localeCompare(db.name);
    }
    case 'recent': {
      const list = recentOrder ?? [];
      const ia = list.indexOf(a.itemId);
      const ib = list.indexOf(b.itemId);
      const ra = ia >= 0 ? ia : 9999;
      const rb = ib >= 0 ? ib : 9999;
      if (ra !== rb) return ra - rb;
      return da.name.localeCompare(db.name);
    }
  }
}

export function formatQtyModeLabel(q: 1 | 5 | 10 | 15 | 25 | 50 | 'all' | number): string {
  if (q === 'all') return 'All';
  return `×${q}`;
}

export function getDefaultStatIconColor(stat: string): string {
  if (stat.includes('attack')) return '#e87668';
  if (stat.includes('strength')) return '#f5b342';
  if (stat.includes('defence')) return '#79b8e8';
  if (stat.includes('ranged')) return '#7ee09b';
  if (stat.includes('magic')) return '#be8aff';
  if (stat.includes('prayer')) return '#7ae4f5';
  return '#dfd4be';
}
