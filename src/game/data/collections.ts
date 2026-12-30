import { PetDef, TownId, TownRepDef } from '../types';

export const PETS: Record<string, PetDef> = {
  pet_meadow_fox: {
    id: 'pet_meadow_fox',
    name: 'Pip the Amber Fox',
    title: 'Forager Companion',
    sourceLabel: 'Woodcutting, Hunter, or Easy/Med Caskets',
    perkText: '+5% Gathering double-drop luck while following you.',
    primaryColor: '#d97336',
    accentColor: '#f5e6c8',
    archetype: 'fox',
  },
  pet_star_owl: {
    id: 'pet_star_owl',
    name: 'Lumen the Astral Owl',
    title: 'Arcane Familiar',
    sourceLabel: 'Runecrafting, Farming, or Medium/Hard Caskets',
    perkText: '+6% Magic & Runecrafting XP while following you.',
    primaryColor: '#6d78d6',
    accentColor: '#cce6ff',
    archetype: 'owl',
  },
  pet_crag_golem: {
    id: 'pet_crag_golem',
    name: 'Pebble the Quarry Core',
    title: 'Mineral Golem',
    sourceLabel: 'Mining, Smithing, or Highcrag Golems',
    perkText: '+5% extra Ore & Gem chance when mining.',
    primaryColor: '#6f7882',
    accentColor: '#4cc4eb',
    archetype: 'golem',
  },
  pet_void_wisp: {
    id: 'pet_void_wisp',
    name: 'Vesper the Void Wisp',
    title: 'Barrow Spirit',
    sourceLabel: 'Baron Vaelkor or Hard Caskets',
    perkText: '+1 Prayer point restored every 12 seconds.',
    primaryColor: '#8d57db',
    accentColor: '#e2baff',
    archetype: 'wisp',
  },
  pet_frost_wyrmling: {
    id: 'pet_frost_wyrmling',
    name: 'Rimewing the Wyrmling',
    title: 'Glacial Drake',
    sourceLabel: 'Cryovax the Frostwyrm or Frost Fishing',
    perkText: '+4% Ranged & Defence effectiveness.',
    primaryColor: '#4a90b8',
    accentColor: '#bdf2ff',
    archetype: 'wyrmling',
  },
  pet_sun_scarab: {
    id: 'pet_sun_scarab',
    name: 'Khepri’s Golden Scarab',
    title: 'Solar Relic Companion',
    sourceLabel: 'Pharaoh Khepri, Ignaroth, or Archaeology',
    perkText: '+8% Coin drops & +4% Critical Hit chance.',
    primaryColor: '#d9a632',
    accentColor: '#fff08a',
    archetype: 'scarab',
  },
};

export const PET_ORDER = Object.keys(PETS);

export const TOWNS: Record<TownId, TownRepDef> = {
  oakhaven: {
    id: 'oakhaven',
    name: 'Oakhaven Shire',
    region: 'oakhaven',
    crestColor: '#68b863',
    description: 'The green heartland of Valeheart. Aid villagers, clear pests, and complete local diaries to earn discounts and renown.',
    shopIds: ['oakhaven_general', 'oakhaven_smithy'],
  },
  amber_steppes: {
    id: 'amber_steppes',
    name: 'Amber Watch Outpost',
    region: 'amber_steppes',
    crestColor: '#d4a348',
    description: 'Frontier rangers guarding the golden plains against Ironfang Raiders.',
    shopIds: [],
  },
  sunspire: {
    id: 'sunspire',
    name: 'Sunspire Port',
    region: 'sunspire',
    crestColor: '#4e9be0',
    description: 'Royal coastal citadel and merchant armoury. High standing lowers rune and plate prices.',
    shopIds: ['sunspire_armoury'],
  },
  golden_dunes: {
    id: 'golden_dunes',
    name: 'Oasis Bazaar',
    region: 'golden_dunes',
    crestColor: '#e8b343',
    description: 'Desert merchants trading Sun Spice, silks, and rare relics.',
    shopIds: ['dunes_bazaar'],
  },
  frostpeak: {
    id: 'frostpeak',
    name: 'Frostpeak Hold',
    region: 'frostpeak',
    crestColor: '#8ad4f5',
    description: 'Northern Jarldom defending the glacial pass against ice giants and Cryovax.',
    shopIds: [],
  },
};

export const TOWN_ORDER: TownId[] = ['oakhaven', 'amber_steppes', 'sunspire', 'golden_dunes', 'frostpeak'];

export function getRepTier(points: number): { title: string; discountPct: number; nextAt: number | null; color: string } {
  if (points >= 1000) return { title: 'Exalted Champion', discountPct: 18, nextAt: null, color: '#ffd15c' };
  if (points >= 500) return { title: 'Revered Hero', discountPct: 12, nextAt: 1000, color: '#b58cff' };
  if (points >= 200) return { title: 'Honoured Ally', discountPct: 8, nextAt: 500, color: '#58b4f5' };
  if (points >= 60) return { title: 'Trusted Friend', discountPct: 4, nextAt: 200, color: '#69db92' };
  return { title: 'Newcomer', discountPct: 0, nextAt: 60, color: '#b8aa93' };
}

export function townForRegion(region: string): TownId | null {
  if (region === 'oakhaven' || region === 'whispering_woods') return 'oakhaven';
  if (region === 'amber_steppes') return 'amber_steppes';
  if (region === 'sunspire' || region === 'highcrag') return 'sunspire';
  if (region === 'golden_dunes' || region === 'sunken_ziggurat') return 'golden_dunes';
  if (region === 'frostpeak' || region === 'frost_sanctum') return 'frostpeak';
  return null;
}

export const COLLECTION_LOG_ITEMS: { category: string; items: string[] }[] = [
  {
    category: 'Boss & Dungeon Uniques',
    items: ['briarfang', 'briar_heart', 'vaelkor_staff', 'vault_sigil', 'khepri_staff', 'khepri_ankh', 'cryovax_bow', 'cryovax_heart', 'cinderblade', 'obsidian_plate', 'ash_cloak', 'cinder_crown'],
  },
  {
    category: 'Archaeology & Legendary Upgrades',
    items: ['relic_sunblade_hilt', 'relic_briar_totem', 'relic_star_astrolabe', 'relic_frost_core', 'dawnbreaker_scimitar', 'elderwood_fang', 'astral_voidstaff'],
  },
  {
    category: 'Treasure Trails & Gems',
    items: ['clue_easy', 'clue_medium', 'clue_hard', 'casket_easy', 'casket_medium', 'casket_hard', 'gilded_helm', 'ranger_crest_cape', 'diamond_signet', 'emerald_amulet'],
  },
  {
    category: 'Master Crafted Arms & Gear',
    items: ['rune_scimitar', 'rune_plate', 'frost_halberd', 'frostplate', 'sun_scimitar', 'desert_cloak', 'sun_feast', 'xp_incense'],
  },
];

export const ALL_COLLECTION_ITEM_IDS = COLLECTION_LOG_ITEMS.flatMap((c) => c.items);
