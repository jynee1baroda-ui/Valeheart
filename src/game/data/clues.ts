import { ClueStepDef, ClueTier } from '../types';

export const CLUE_STEPS: ClueStepDef[] = [
  // === EASY CLUES (Heartland, Woods, Steppes) ===
  {
    id: 'easy_oak_north',
    tier: 'easy',
    region: 'oakhaven',
    title: 'Behind the Town Keep',
    riddle: 'Walk past the eastern promenade behind Oakhaven Town Hall, where two lone pines guard quiet grass.',
    hint: 'Northeast corner of Oakhaven behind Town Hall (~x: 12, z: -16).',
    x: 12,
    z: -16,
    radius: 5.5,
  },
  {
    id: 'easy_oak_west',
    tier: 'easy',
    region: 'oakhaven',
    title: 'Edge of the Meadow Orchard',
    riddle: 'Behind the northwest bank trees, dig where morning shadows fall farthest from the cobblestone square.',
    hint: 'Northwest corner of Oakhaven (~x: -22, z: -16).',
    x: -22,
    z: -16,
    radius: 5.5,
  },
  {
    id: 'easy_woods_glade',
    tier: 'easy',
    region: 'whispering_woods',
    title: 'The Ranger’s South Glade',
    riddle: 'Beneath the Whispering canopy, look south of the mossy ranger tent away from the worn trail.',
    hint: 'Southeast edge of Whispering Woods (~x: -36, z: 24).',
    x: -36,
    z: 24,
    radius: 6,
  },
  {
    id: 'easy_steppes_barn',
    tier: 'easy',
    region: 'amber_steppes',
    title: 'North of the Steppe Granary',
    riddle: 'Between whispering wheat and the forest border, bury your spade north of the Steppe Granary.',
    hint: 'Northern edge of Amber Steppes (~x: -86, z: 46).',
    x: -86,
    z: 46,
    radius: 6,
  },

  // === MEDIUM CLUES (Steppes, Highcrag, Sunspire, Fen) ===
  {
    id: 'med_steppes_south',
    tier: 'medium',
    region: 'amber_steppes',
    title: 'Ruin Watch Overlook',
    riddle: 'South of the Amber Steppes wheat fields, stand west of the crumbled watch ruins.',
    hint: 'Southern Amber Steppes (~x: -64, z: 92).',
    x: -64,
    z: 92,
    radius: 6,
  },
  {
    id: 'med_highcrag_ledge',
    tier: 'medium',
    region: 'highcrag',
    title: 'Highcrag North Shelf',
    riddle: 'Climb above the coal seams of Highcrag Mines to the quiet northern stone shelf.',
    hint: 'Northern ledge of Highcrag (~x: 42, z: -65).',
    x: 42,
    z: -65,
    radius: 6,
  },
  {
    id: 'med_sunspire_cliff',
    tier: 'medium',
    region: 'sunspire',
    title: 'Tide Sanctuary Promontory',
    riddle: 'North of the Tide Obelisk and east of Sunspire Keep, search where sea breeze meets sandstone.',
    hint: 'East side of Sunspire Port (~x: 84, z: 18).',
    x: 84,
    z: 18,
    radius: 6,
  },
  {
    id: 'med_fen_barrow',
    tier: 'medium',
    region: 'sunken_fen',
    title: 'Sunken Fen Dry Bank',
    riddle: 'East of the marsh waters and south of the ruined barrow wall, dig in damp peat.',
    hint: 'Southern Sunken Fen (~x: -36, z: -68).',
    x: -36,
    z: -68,
    radius: 6,
  },

  // === HARD CLUES (Starfall, Dunes, Frostpeak, Cinderpeak) ===
  {
    id: 'hard_starfall_sanctum',
    tier: 'hard',
    region: 'starfall_glade',
    title: 'East of the Moonwell Pavilion',
    riddle: 'Beneath indigo boughs, seek the quiet clearing just east of the Moonwell Pavilion.',
    hint: 'Northeast Starfall Glade (~x: -98, z: -22).',
    x: -98,
    z: -22,
    radius: 6.5,
  },
  {
    id: 'hard_dunes_crest',
    tier: 'hard',
    region: 'golden_dunes',
    title: 'Sands West of the Ziggurat',
    riddle: 'Stand west of the twin sandstone obelisks before the Pharaoh’s tomb.',
    hint: 'Southwest Golden Dunes (~x: 98, z: 72).',
    x: 98,
    z: 72,
    radius: 6.5,
  },
  {
    id: 'hard_frost_ridge',
    tier: 'hard',
    region: 'frostpeak',
    title: 'Behind Frostpeak Keep',
    riddle: 'Step onto the snow shelf just northeast behind the Jarl’s stone keep.',
    hint: 'Northern edge of Frostpeak (~x: -48, z: -142).',
    x: -48,
    z: -142,
    radius: 6.5,
  },
  {
    id: 'hard_cinder_shelf',
    tier: 'hard',
    region: 'cinderpeak',
    title: 'Basalt Watch of Cinderpeak',
    riddle: 'East of the Ashborn Gate on cooled black stone, strike before the volcanic wind.',
    hint: 'Northeast Cinderpeak (~x: 16, z: -98).',
    x: 16,
    z: -98,
    radius: 6.5,
  },
];

export const CLUE_BY_ID: Record<string, ClueStepDef> = Object.fromEntries(CLUE_STEPS.map((s) => [s.id, s]));

export function rollClueChain(tier: ClueTier): string[] {
  const pool = CLUE_STEPS.filter((s) => s.tier === tier);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const count = tier === 'easy' ? 2 : 3;
  return shuffled.slice(0, Math.min(count, shuffled.length)).map((s) => s.id);
}
