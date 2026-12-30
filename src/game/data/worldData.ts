import { BuildingDef, RegionDef, RegionId, WorldObjectDef } from '../types';

export const REGIONS: Record<RegionId, RegionDef> = {
  oakhaven: {
    id: 'oakhaven',
    name: 'Oakhaven',
    subtitle: 'Heartland Village',
    minLevel: 1,
    maxLevel: 10,
    groundColor: '#567843',
    fogColor: '#b7c9d4',
    fogDensity: 0.0072,
    skyTop: '#4e7eb5',
    skyHorizon: '#cfe0eb',
    ambientHex: '#b8cde3',
    sunHex: '#fff0cc',
    sunIntensity: 1.95,
    weather: 'pollen',
    musicMood: 'town',
    bounds: { minX: -28, maxX: 28, minZ: -20, maxZ: 34 },
    center: { x: 0, z: 5.5 },
  },
  whispering_woods: {
    id: 'whispering_woods',
    name: 'Whispering Woods',
    subtitle: 'Ancient Timber & Briars',
    minLevel: 5,
    maxLevel: 35,
    groundColor: '#3f5c36',
    fogColor: '#8ba391',
    fogDensity: 0.0095,
    skyTop: '#416578',
    skyHorizon: '#b5cbb8',
    ambientHex: '#94b59f',
    sunHex: '#f5e6bd',
    sunIntensity: 1.65,
    weather: 'fireflies',
    musicMood: 'forest',
    bounds: { minX: -88, maxX: -28, minZ: -24, maxZ: 38 },
    center: { x: -55, z: 6 },
  },
  amber_steppes: {
    id: 'amber_steppes',
    name: 'Amber Steppes',
    subtitle: 'Golden Plains & Raider Camps',
    minLevel: 14,
    maxLevel: 42,
    groundColor: '#a3894c',
    fogColor: '#d4c39c',
    fogDensity: 0.0068,
    skyTop: '#4c7fb8',
    skyHorizon: '#ebdbb2',
    ambientHex: '#d9c89f',
    sunHex: '#ffefc7',
    sunIntensity: 2.05,
    weather: 'pollen',
    musicMood: 'town',
    bounds: { minX: -138, maxX: -28, minZ: 38, maxZ: 108 },
    center: { x: -82, z: 72 },
  },
  starfall_glade: {
    id: 'starfall_glade',
    name: 'Starfall Glade',
    subtitle: 'Twilight Moonwell Grove',
    minLevel: 28,
    maxLevel: 58,
    groundColor: '#32524c',
    fogColor: '#5c6985',
    fogDensity: 0.0105,
    skyTop: '#242b5c',
    skyHorizon: '#6f7ca6',
    ambientHex: '#8d96cc',
    sunHex: '#e0d6ff',
    sunIntensity: 1.45,
    weather: 'arcane',
    musicMood: 'forest',
    bounds: { minX: -142, maxX: -88, minZ: -48, maxZ: 38 },
    center: { x: -114, z: -4 },
  },
  highcrag: {
    id: 'highcrag',
    name: 'Highcrag Mines',
    subtitle: 'Iron Ridge & Quarry',
    minLevel: 12,
    maxLevel: 48,
    groundColor: '#756f62',
    fogColor: '#c4bcae',
    fogDensity: 0.0082,
    skyTop: '#566d85',
    skyHorizon: '#dfd5c3',
    ambientHex: '#c9c0b2',
    sunHex: '#ffebd1',
    sunIntensity: 2.0,
    weather: 'none',
    musicMood: 'mountain',
    bounds: { minX: 16, maxX: 84, minZ: -78, maxZ: -16 },
    center: { x: 48, z: -46 },
  },
  sunspire: {
    id: 'sunspire',
    name: 'Sunspire Port',
    subtitle: 'Coastal Keep & Market',
    minLevel: 15,
    maxLevel: 45,
    groundColor: '#9e9167',
    fogColor: '#bed6e3',
    fogDensity: 0.0068,
    skyTop: '#3e7bbf',
    skyHorizon: '#d9ecf5',
    ambientHex: '#bdd4eb',
    sunHex: '#fff4d6',
    sunIntensity: 2.1,
    weather: 'none',
    musicMood: 'coast',
    bounds: { minX: 28, maxX: 90, minZ: -16, maxZ: 44 },
    center: { x: 56, z: 14 },
  },
  golden_dunes: {
    id: 'golden_dunes',
    name: 'Golden Dunes',
    subtitle: 'Sunlit Oasis & Sunken Ruins',
    minLevel: 34,
    maxLevel: 70,
    groundColor: '#c9a662',
    fogColor: '#e0c996',
    fogDensity: 0.0076,
    skyTop: '#3d7cc4',
    skyHorizon: '#f2dfb3',
    ambientHex: '#e6cf9c',
    sunHex: '#ffeed1',
    sunIntensity: 2.25,
    weather: 'sand',
    musicMood: 'coast',
    bounds: { minX: 90, maxX: 150, minZ: -16, maxZ: 96 },
    center: { x: 120, z: 40 },
  },
  sunken_fen: {
    id: 'sunken_fen',
    name: 'Sunken Fen',
    subtitle: 'Misty Barrows & Ruins',
    minLevel: 25,
    maxLevel: 60,
    groundColor: '#3e4d42',
    fogColor: '#6f7e7b',
    fogDensity: 0.0115,
    skyTop: '#394552',
    skyHorizon: '#8a9c97',
    ambientHex: '#809490',
    sunHex: '#d5dfc9',
    sunIntensity: 1.35,
    weather: 'mist',
    musicMood: 'swamp',
    bounds: { minX: -88, maxX: -20, minZ: -86, maxZ: -24 },
    center: { x: -54, z: -52 },
  },
  frostpeak: {
    id: 'frostpeak',
    name: 'Frostpeak',
    subtitle: 'Glacial Expanse & Jarl’s Keep',
    minLevel: 44,
    maxLevel: 80,
    groundColor: '#c7dbe8',
    fogColor: '#b9d4e6',
    fogDensity: 0.0088,
    skyTop: '#385d85',
    skyHorizon: '#dceefa',
    ambientHex: '#bdd7eb',
    sunHex: '#e6f5ff',
    sunIntensity: 1.9,
    weather: 'snow',
    musicMood: 'mountain',
    bounds: { minX: -126, maxX: -20, minZ: -156, maxZ: -86 },
    center: { x: -72, z: -120 },
  },
  cinderpeak: {
    id: 'cinderpeak',
    name: 'Cinderpeak Wastes',
    subtitle: 'Volcanic Frontier',
    minLevel: 45,
    maxLevel: 85,
    groundColor: '#4a3832',
    fogColor: '#66433a',
    fogDensity: 0.011,
    skyTop: '#3b2421',
    skyHorizon: '#8c503a',
    ambientHex: '#9c6e5c',
    sunHex: '#ffad75',
    sunIntensity: 1.75,
    weather: 'embers',
    musicMood: 'volcanic',
    bounds: { minX: -20, maxX: 34, minZ: -120, maxZ: -46 },
    center: { x: 0, z: -84 },
  },
  obsidian_vault: {
    id: 'obsidian_vault',
    name: 'The Obsidian Vault',
    subtitle: 'Underground Barrow Crypt',
    minLevel: 35,
    maxLevel: 70,
    groundColor: '#2d2933',
    fogColor: '#1b1721',
    fogDensity: 0.02,
    skyTop: '#120f17',
    skyHorizon: '#2a2333',
    ambientHex: '#6c6080',
    sunHex: '#b894eb',
    sunIntensity: 1.15,
    isDungeon: true,
    weather: 'arcane',
    musicMood: 'dungeon',
    bounds: { minX: 165, maxX: 235, minZ: -35, maxZ: 35 },
    center: { x: 200, z: 0 },
  },
  ashborn_citadel: {
    id: 'ashborn_citadel',
    name: 'Ashborn Citadel',
    subtitle: 'Sanctum of Ignaroth',
    minLevel: 55,
    maxLevel: 90,
    groundColor: '#362320',
    fogColor: '#2b1612',
    fogDensity: 0.0175,
    skyTop: '#1c0d0b',
    skyHorizon: '#4f2419',
    ambientHex: '#a36450',
    sunHex: '#ff7b3b',
    sunIntensity: 1.35,
    isDungeon: true,
    weather: 'embers',
    musicMood: 'volcanic',
    bounds: { minX: 165, maxX: 235, minZ: -145, maxZ: -75 },
    center: { x: 200, z: -110 },
  },
  frost_sanctum: {
    id: 'frost_sanctum',
    name: 'Frost Sanctum',
    subtitle: 'Lair of Cryovax',
    minLevel: 52,
    maxLevel: 85,
    groundColor: '#2c4154',
    fogColor: '#1c2f40',
    fogDensity: 0.017,
    skyTop: '#0d1e2e',
    skyHorizon: '#2b4f6e',
    ambientHex: '#7cb1d9',
    sunHex: '#9ee8ff',
    sunIntensity: 1.35,
    isDungeon: true,
    weather: 'snow',
    musicMood: 'dungeon',
    bounds: { minX: 298, maxX: 366, minZ: -34, maxZ: 34 },
    center: { x: 332, z: 0 },
  },
  sunken_ziggurat: {
    id: 'sunken_ziggurat',
    name: 'Sunken Ziggurat',
    subtitle: 'Tomb of Pharaoh Khepri',
    minLevel: 48,
    maxLevel: 80,
    groundColor: '#4f3f26',
    fogColor: '#382a16',
    fogDensity: 0.018,
    skyTop: '#241a0d',
    skyHorizon: '#594222',
    ambientHex: '#c79f5e',
    sunHex: '#ffd166',
    sunIntensity: 1.35,
    isDungeon: true,
    weather: 'sand',
    musicMood: 'dungeon',
    bounds: { minX: 298, maxX: 366, minZ: -144, maxZ: -76 },
    center: { x: 332, z: -110 },
  },
};

export const OVERWORLD_REGIONS: RegionId[] = [
  'oakhaven',
  'whispering_woods',
  'amber_steppes',
  'starfall_glade',
  'highcrag',
  'sunspire',
  'golden_dunes',
  'sunken_fen',
  'frostpeak',
  'cinderpeak',
];

export const DUNGEON_REGIONS: RegionId[] = [
  'obsidian_vault',
  'ashborn_citadel',
  'frost_sanctum',
  'sunken_ziggurat',
];

export function regionAtPosition(x: number, z: number): RegionId {
  for (const rId of DUNGEON_REGIONS) {
    const b = REGIONS[rId].bounds;
    if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) return rId;
  }
  for (const rId of OVERWORLD_REGIONS) {
    const b = REGIONS[rId].bounds;
    if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) return rId;
  }
  return 'oakhaven';
}

export const ROADS: { points: [number, number][]; width: number; color: string; style?: 'dirt' | 'cobble' | 'boardwalk' | 'stone' | 'trail' | 'mountain' }[] = [
  // Oakhaven East-West main street (bridges Silver River cleanly at [26, 2])
  { points: [[-28, 2], [26, 2]], width: 4.2, color: '#9c8b6e', style: 'cobble' },
  // Oakhaven South Avenue (plaza south edge down to meadow slimes/rats)
  { points: [[0, 10], [0, 26]], width: 3.8, color: '#9c8b6e', style: 'cobble' },
  // Oakhaven dock & riverside fishing spur
  { points: [[0, 22], [14, 22]], width: 2.8, color: '#968466', style: 'boardwalk' },
  // Oakhaven North Promenade loop cleanly flanking Town Hall (between Bank/Shop and Hall)
  { points: [[-8.2, 2], [-8.2, -19], [0, -24]], width: 2.8, color: '#9c8b6e', style: 'cobble' },
  { points: [[8.0, 2], [8.0, -19], [0, -24]], width: 2.8, color: '#9c8b6e', style: 'cobble' },
  // West road to Whispering Woods & Starfall Glade
  { points: [[-28, 2], [-48, 4], [-72, 2], [-96, -2], [-114, -4]], width: 3.5, color: '#7a6c50', style: 'dirt' },
  // Whispering Woods south spur to Briar King grove & Amber Steppes
  { points: [[-48, 4], [-58, 18], [-58, 36], [-70, 68]], width: 3.2, color: '#9e8b5f', style: 'trail' },
  // Whispering Woods mob loop (Briar King & Wolves clearing)
  { points: [[-58, 18], [-48, 16]], width: 2.6, color: '#7f704e', style: 'trail' },
  // Whispering Woods footpath to Briar Dig Site
  { points: [[-72, 2], [-72, -6]], width: 2.2, color: '#6e6045', style: 'trail' },
  // Starfall Glade spurs (north to Moonwell Pavilion, south to Wisps)
  { points: [[-114, -4], [-114, -18]], width: 3.0, color: '#8f92b5', style: 'stone' },
  { points: [[-114, -4], [-114, 14]], width: 2.6, color: '#787aa3', style: 'stone' },
  // Starfall Glade temple approach walkway
  { points: [[-104, -18], [-124, -18]], width: 2.4, color: '#9a9ec2', style: 'stone' },
  // South-west highway from Oakhaven directly to Amber Steppes & Raider camp
  { points: [[0, 26], [-24, 44], [-48, 56], [-70, 68], [-94, 78], [-108, 80]], width: 3.4, color: '#a89262', style: 'dirt' },
  // Amber Steppes footpath to ruined watchtower
  { points: [[-48, 56], [-52, 74], [-52, 84]], width: 2.2, color: '#9c8656', style: 'trail' },
  // East road across Silver River bridge to Sunspire Port & Golden Dunes oasis
  { points: [[26, 2], [38, 6], [52, 10], [66, 8], [84, 12], [102, 16], [122, 18]], width: 3.6, color: '#b5a37e', style: 'cobble' },
  // Sunspire dock & harbour spur
  { points: [[52, 10], [56, 28]], width: 3.0, color: '#ab9975', style: 'boardwalk' },
  // Sunspire east ridge spur to Moss Giants
  { points: [[66, 8], [76, 4]], width: 2.6, color: '#9c8c6c', style: 'stone' },
  // Golden Dunes southern desert road to Sunken Ziggurat (skirts safely WEST of Oasis pool!)
  { points: [[102, 16], [94, 34], [100, 52], [122, 62], [122, 66]], width: 3.4, color: '#c4ab74', style: 'dirt' },
  // Golden Dunes sandstone steps leading to Ziggurat obelisks
  { points: [[112, 66], [132, 66]], width: 2.6, color: '#d4b46e', style: 'stone' },
  // North-East highway to Highcrag Mines & Quarry (continues to Golem veins)
  { points: [[0, -24], [18, -32], [44, -44], [58, -50], [68, -56]], width: 3.4, color: '#8a8072', style: 'mountain' },
  // Highcrag Smelting Outpost spur
  { points: [[44, -44], [48, -34]], width: 2.6, color: '#82786c', style: 'mountain' },
  // Highcrag upper mine switchback trail
  { points: [[58, -50], [66, -42], [72, -48]], width: 2.2, color: '#787064', style: 'trail' },
  // North-West road to Sunken Fen & Frostpeak Keep
  { points: [[0, -24], [-22, -32], [-42, -46], [-48, -56], [-56, -78], [-64, -104], [-64, -124]], width: 3.3, color: '#69665c', style: 'dirt' },
  // Sunken Fen wooden boardwalk spur to Obsidian Vault Entrance
  { points: [[-48, -56], [-55, -56]], width: 2.8, color: '#6b533b', style: 'boardwalk' },
  // Sunken Fen marsh boardwalk loop skirting northern reeds
  { points: [[-42, -46], [-56, -42], [-68, -42]], width: 2.4, color: '#634d37', style: 'boardwalk' },
  // Frostpeak road west to Sanctum Gate (skirts north of glacial lake)
  { points: [[-64, -124], [-82, -134], [-102, -134]], width: 3.0, color: '#8d9ca8', style: 'mountain' },
  // Frostpeak forge spur
  { points: [[-64, -112], [-50, -112]], width: 2.6, color: '#8d9ca8', style: 'stone' },
  // North road to Cinderpeak Wastes (stops cleanly in front of Citadel Gate stairs)
  { points: [[0, -24], [0, -56], [0, -90]], width: 3.5, color: '#5c4b42', style: 'stone' },
  // Cinderpeak mob & ore spurs
  { points: [[0, -72], [-10, -72]], width: 2.6, color: '#5c4b42', style: 'mountain' },
  { points: [[0, -72], [10, -72]], width: 2.6, color: '#5c4b42', style: 'mountain' },
  // Northern alpine pass linking Frostpeak directly to Cinderpeak
  { points: [[-64, -104], [-38, -98], [-16, -90], [0, -90]], width: 2.9, color: '#7b8791', style: 'mountain' },
];

export const RIVERS: { points: [number, number][]; width: number; color: string }[] = [
  // Silver River winding between Oakhaven & Sunspire to the southern coast (passes directly under Oakhaven bridge at [26, 2])
  { points: [[24, -16], [26.5, 2], [24, 24], [18, 46]], width: 7.8, color: '#357ea8' },
  // Coastal bay south-east of Sunspire
  { points: [[46, 36], [70, 38], [96, 32]], width: 12, color: '#2d6d96' },
  // Misty marsh pool in Sunken Fen (shifted south-west so Vault Crypt sits on solid dry ground)
  { points: [[-78, -50], [-74, -68], [-54, -76]], width: 6.2, color: '#3a574f' },
  // Golden Dunes shimmering oasis pool
  { points: [[108, 30], [116, 36], [122, 28]], width: 9.0, color: '#2ca3b5' },
  // Frostpeak glacial lake (north-west)
  { points: [[-108, -118], [-94, -128], [-88, -114]], width: 11.0, color: '#78b8d6' },
  // Starfall Glade moonwell pool
  { points: [[-120, -14], [-114, -8], [-108, -14]], width: 7.0, color: '#4d67c4' },
];

export const BUILDINGS: BuildingDef[] = [
  // === OAKHAVEN ===
  { id: 'b_oak_hall', kind: 'keep', region: 'oakhaven', x: 0, z: -13.5, w: 11, d: 7, h: 6.5, rotation: 0, wallColor: '#c4baaa', roofColor: '#5c402c', label: 'Town Hall' },
  { id: 'b_oak_bank', kind: 'house', region: 'oakhaven', x: -14.5, z: -5.5, w: 6.5, d: 6, h: 4.5, rotation: 0, wallColor: '#cfc5b4', roofColor: '#3a5678', label: 'Oakhaven Bank' },
  { id: 'b_oak_shop', kind: 'house', region: 'oakhaven', x: 14, z: -5.5, w: 6.5, d: 6, h: 4.2, rotation: 0, wallColor: '#d1c2a9', roofColor: '#7a4b32', label: 'General Store' },
  { id: 'b_oak_inn', kind: 'inn', region: 'oakhaven', x: -13, z: 12, w: 8, d: 6.5, h: 4.8, rotation: Math.PI, wallColor: '#ccbeaa', roofColor: '#7d442b', label: 'Hearth Inn' },
  { id: 'b_oak_smithy', kind: 'smithy', region: 'oakhaven', x: 11, z: 12, w: 7.5, d: 6, h: 3.8, rotation: Math.PI, wallColor: '#8c8379', roofColor: '#453b34', label: 'Smithy' },
  { id: 'b_oak_bridge', kind: 'bridge', region: 'oakhaven', x: 26, z: 2, w: 9, d: 4.8, h: 0.7, rotation: 0, wallColor: '#8a6845' },
  { id: 'b_oak_dock', kind: 'dock', region: 'oakhaven', x: 18, z: 22, w: 7, d: 3.2, h: 0.5, rotation: 0, wallColor: '#7d5b3b' },
  { id: 'b_oak_estate', kind: 'estate', region: 'oakhaven', x: -14, z: 24, w: 9, d: 7, h: 4.2, rotation: Math.PI, wallColor: '#b59d7a', roofColor: '#46613e', label: 'Player Estate' },

  // === WHISPERING WOODS ===
  { id: 'b_woods_ruin1', kind: 'ruin', region: 'whispering_woods', x: -64, z: -8, w: 8, d: 8, h: 4.2, rotation: 0.15, wallColor: '#788078' },
  { id: 'b_woods_tent', kind: 'tent', region: 'whispering_woods', x: -42, z: 16, w: 4.5, d: 4.5, h: 3, rotation: -Math.PI / 2, wallColor: '#7d6346', roofColor: '#3f5c3a' },

  // === AMBER STEPPES ===
  { id: 'b_as_watch', kind: 'tower', region: 'amber_steppes', x: -57, z: 54, w: 6, d: 6, h: 9.2, rotation: -0.45, wallColor: '#b89f72', roofColor: '#8c3f28', label: 'Amber Watch' },
  { id: 'b_as_barn', kind: 'house', region: 'amber_steppes', x: -84, z: 58, w: 9, d: 6.5, h: 4.6, rotation: 0, wallColor: '#c9b385', roofColor: '#7d4d2a', label: 'Steppe Granary' },
  { id: 'b_as_camp1', kind: 'tent', region: 'amber_steppes', x: -108, z: 71, w: 5.5, d: 5, h: 3.2, rotation: 0, wallColor: '#7a523c', roofColor: '#8f3224', label: 'Ironfang Tent' },
  { id: 'b_as_camp2', kind: 'tent', region: 'amber_steppes', x: -118, z: 86, w: 5, d: 5, h: 3.0, rotation: Math.PI * 0.65, wallColor: '#7a523c', roofColor: '#702b22' },
  { id: 'b_as_ruin', kind: 'ruin', region: 'amber_steppes', x: -52, z: 88, w: 7, d: 7, h: 3.4, rotation: 0.25, wallColor: '#9e8d6a' },

  // === STARFALL GLADE ===
  { id: 'b_sg_sanctum', kind: 'temple', region: 'starfall_glade', x: -114, z: -26, w: 10, d: 8, h: 7.2, rotation: 0, wallColor: '#c9cde0', roofColor: '#484a99', label: 'Moonwell Pavilion' },
  { id: 'b_sg_p1', kind: 'pillar', region: 'starfall_glade', x: -104, z: -10, w: 1.8, d: 1.8, h: 6.2, wallColor: '#b3b9d9' },
  { id: 'b_sg_p2', kind: 'pillar', region: 'starfall_glade', x: -124, z: -10, w: 1.8, d: 1.8, h: 6.2, wallColor: '#b3b9d9' },
  { id: 'b_sg_ruin', kind: 'ruin', region: 'starfall_glade', x: -126, z: 22, w: 7.5, d: 7, h: 4.5, rotation: 0.4, wallColor: '#6d7391' },

  // === HIGHCRAG MINES ===
  { id: 'b_hc_tower', kind: 'tower', region: 'highcrag', x: 33, z: -31, w: 6, d: 6, h: 9.5, rotation: 0.35, wallColor: '#8a857c', roofColor: '#3d4c5c', label: 'Quarry Watch' },
  { id: 'b_hc_hall', kind: 'smithy', region: 'highcrag', x: 56, z: -32, w: 8, d: 6, h: 4.4, rotation: -Math.PI / 2, wallColor: '#7a756c', roofColor: '#4a3d35', label: 'Smelting Outpost' },

  // === SUNSPIRE PORT ===
  { id: 'b_ss_keep', kind: 'keep', region: 'sunspire', x: 64, z: -4, w: 14, d: 10, h: 8.5, rotation: 0, wallColor: '#d9ceb8', roofColor: '#2d5c8c', label: 'Sunspire Keep' },
  { id: 'b_ss_tower1', kind: 'tower', region: 'sunspire', x: 42, z: -1, w: 5, d: 5, h: 8, rotation: 0.55, wallColor: '#d1c5ad', roofColor: '#2d5c8c' },
  { id: 'b_ss_shop', kind: 'house', region: 'sunspire', x: 45, z: 20, w: 7, d: 5.5, h: 4.2, rotation: Math.PI * 0.72, wallColor: '#dfd4bf', roofColor: '#9c5132', label: 'Armoury' },
  { id: 'b_ss_temple', kind: 'temple', region: 'sunspire', x: 73, z: 21, w: 8, d: 7, h: 6.2, rotation: -Math.PI * 0.78, wallColor: '#e0d9cc', roofColor: '#416999', label: 'Tide Sanctuary' },
  { id: 'b_ss_dock', kind: 'dock', region: 'sunspire', x: 58, z: 32, w: 10, d: 4, h: 0.6, rotation: 0, wallColor: '#7d5b3b' },

  // === GOLDEN DUNES ===
  { id: 'b_gd_bazaar', kind: 'tent', region: 'golden_dunes', x: 106, z: 10, w: 7, d: 6, h: 3.6, rotation: 0, wallColor: '#d9bc7a', roofColor: '#b54a32', label: 'Oasis Bazaar' },
  { id: 'b_gd_inn', kind: 'house', region: 'golden_dunes', x: 129, z: 16, w: 8, d: 6.5, h: 4.5, rotation: -Math.PI / 2, wallColor: '#e0c690', roofColor: '#9c783c', label: 'Sunwell Inn' },
  { id: 'b_gd_ziggurat', kind: 'keep', region: 'golden_dunes', x: 122, z: 78, w: 15, d: 13, h: 9.5, rotation: Math.PI, wallColor: '#bfa060', roofColor: '#8f6c2e', label: 'Sunken Ziggurat' },
  { id: 'b_gd_obelisk1', kind: 'pillar', region: 'golden_dunes', x: 112, z: 66, w: 2.2, d: 2.2, h: 7.5, wallColor: '#d4b46e' },
  { id: 'b_gd_obelisk2', kind: 'pillar', region: 'golden_dunes', x: 132, z: 66, w: 2.2, d: 2.2, h: 7.5, wallColor: '#d4b46e' },

  // === SUNKEN FEN ===
  { id: 'b_fen_crypt', kind: 'temple', region: 'sunken_fen', x: -64, z: -56, w: 9, d: 8, h: 5.8, rotation: Math.PI / 2, wallColor: '#565a5e', roofColor: '#2f343d', label: 'Vault Entrance' },
  { id: 'b_fen_ruin', kind: 'ruin', region: 'sunken_fen', x: -34, z: -54, w: 7, d: 6, h: 3.6, rotation: -0.35, wallColor: '#626966' },

  // === FROSTPEAK ===
  { id: 'b_fp_keep', kind: 'keep', region: 'frostpeak', x: -64, z: -136, w: 13, d: 9, h: 8.2, rotation: 0, wallColor: '#a6bac9', roofColor: '#2d5878', label: 'Frostpeak Keep' },
  { id: 'b_fp_smithy', kind: 'smithy', region: 'frostpeak', x: -46, z: -118, w: 7.5, d: 6, h: 4.2, rotation: -0.58, wallColor: '#8a9fb0', roofColor: '#364d61', label: 'Rime Forge' },
  { id: 'b_fp_gate', kind: 'gate', region: 'frostpeak', x: -102, z: -142, w: 10, d: 3.2, h: 6.8, rotation: 0, wallColor: '#6fa0bf', label: 'Sanctum Gate' },

  // === CINDERPEAK WASTES ===
  { id: 'b_cp_gate', kind: 'gate', region: 'cinderpeak', x: 0, z: -56, w: 10, d: 3, h: 6.5, rotation: 0, wallColor: '#453533' },
  { id: 'b_cp_citadel', kind: 'keep', region: 'cinderpeak', x: 0, z: -102, w: 12, d: 8, h: 8.5, rotation: 0, wallColor: '#3d2a28', roofColor: '#7a2c1c', label: 'Ashborn Gate' },

  // === OBSIDIAN VAULT (DUNGEON) ===
  { id: 'b_ov_wall_n', kind: 'wall', region: 'obsidian_vault', x: 200, z: -32, w: 66, d: 3, h: 7, wallColor: '#2b2533' },
  { id: 'b_ov_wall_s', kind: 'wall', region: 'obsidian_vault', x: 200, z: 32, w: 66, d: 3, h: 7, wallColor: '#2b2533' },
  { id: 'b_ov_wall_w', kind: 'wall', region: 'obsidian_vault', x: 168, z: 0, w: 3, d: 66, h: 7, wallColor: '#2b2533' },
  { id: 'b_ov_wall_e', kind: 'wall', region: 'obsidian_vault', x: 232, z: 0, w: 3, d: 66, h: 7, wallColor: '#2b2533' },
  { id: 'b_ov_p1', kind: 'pillar', region: 'obsidian_vault', x: 192, z: -10, w: 2.2, d: 2.2, h: 6.8, wallColor: '#3f354d' },
  { id: 'b_ov_p2', kind: 'pillar', region: 'obsidian_vault', x: 208, z: -10, w: 2.2, d: 2.2, h: 6.8, wallColor: '#3f354d' },
  { id: 'b_ov_p3', kind: 'pillar', region: 'obsidian_vault', x: 192, z: 10, w: 2.2, d: 2.2, h: 6.8, wallColor: '#3f354d' },
  { id: 'b_ov_p4', kind: 'pillar', region: 'obsidian_vault', x: 208, z: 10, w: 2.2, d: 2.2, h: 6.8, wallColor: '#3f354d' },

  // === ASHBORN CITADEL (BOSS ARENA) ===
  { id: 'b_ac_wall_n', kind: 'wall', region: 'ashborn_citadel', x: 200, z: -140, w: 60, d: 3, h: 8, wallColor: '#36211d' },
  { id: 'b_ac_wall_s', kind: 'wall', region: 'ashborn_citadel', x: 200, z: -80, w: 60, d: 3, h: 8, wallColor: '#36211d' },
  { id: 'b_ac_wall_w', kind: 'wall', region: 'ashborn_citadel', x: 171, z: -110, w: 3, d: 60, h: 8, wallColor: '#36211d' },
  { id: 'b_ac_wall_e', kind: 'wall', region: 'ashborn_citadel', x: 229, z: -110, w: 3, d: 60, h: 8, wallColor: '#36211d' },
  { id: 'b_ac_p1', kind: 'pillar', region: 'ashborn_citadel', x: 190, z: -100, w: 2.5, d: 2.5, h: 8, wallColor: '#4f2c24' },
  { id: 'b_ac_p2', kind: 'pillar', region: 'ashborn_citadel', x: 210, z: -100, w: 2.5, d: 2.5, h: 8, wallColor: '#4f2c24' },
  { id: 'b_ac_p3', kind: 'pillar', region: 'ashborn_citadel', x: 190, z: -120, w: 2.5, d: 2.5, h: 8, wallColor: '#4f2c24' },
  { id: 'b_ac_p4', kind: 'pillar', region: 'ashborn_citadel', x: 210, z: -120, w: 2.5, d: 2.5, h: 8, wallColor: '#4f2c24' },

  // === FROST SANCTUM (BOSS DUNGEON) ===
  { id: 'b_fs_wall_n', kind: 'wall', region: 'frost_sanctum', x: 332, z: -31, w: 64, d: 3, h: 8, wallColor: '#284057' },
  { id: 'b_fs_wall_s', kind: 'wall', region: 'frost_sanctum', x: 332, z: 31, w: 64, d: 3, h: 8, wallColor: '#284057' },
  { id: 'b_fs_wall_w', kind: 'wall', region: 'frost_sanctum', x: 301, z: 0, w: 3, d: 64, h: 8, wallColor: '#284057' },
  { id: 'b_fs_wall_e', kind: 'wall', region: 'frost_sanctum', x: 363, z: 0, w: 3, d: 64, h: 8, wallColor: '#284057' },
  { id: 'b_fs_p1', kind: 'pillar', region: 'frost_sanctum', x: 320, z: -12, w: 2.4, d: 2.4, h: 7.5, wallColor: '#5da6cf' },
  { id: 'b_fs_p2', kind: 'pillar', region: 'frost_sanctum', x: 344, z: -12, w: 2.4, d: 2.4, h: 7.5, wallColor: '#5da6cf' },
  { id: 'b_fs_p3', kind: 'pillar', region: 'frost_sanctum', x: 320, z: 12, w: 2.4, d: 2.4, h: 7.5, wallColor: '#5da6cf' },
  { id: 'b_fs_p4', kind: 'pillar', region: 'frost_sanctum', x: 344, z: 12, w: 2.4, d: 2.4, h: 7.5, wallColor: '#5da6cf' },

  // === SUNKEN ZIGGURAT (BOSS DUNGEON) ===
  { id: 'b_sz_wall_n', kind: 'wall', region: 'sunken_ziggurat', x: 332, z: -141, w: 64, d: 3, h: 8.5, wallColor: '#69502b' },
  { id: 'b_sz_wall_s', kind: 'wall', region: 'sunken_ziggurat', x: 332, z: -79, w: 64, d: 3, h: 8.5, wallColor: '#69502b' },
  { id: 'b_sz_wall_w', kind: 'wall', region: 'sunken_ziggurat', x: 301, z: -110, w: 3, d: 64, h: 8.5, wallColor: '#69502b' },
  { id: 'b_sz_wall_e', kind: 'wall', region: 'sunken_ziggurat', x: 363, z: -110, w: 3, d: 64, h: 8.5, wallColor: '#69502b' },
  { id: 'b_sz_p1', kind: 'pillar', region: 'sunken_ziggurat', x: 320, z: -98, w: 2.5, d: 2.5, h: 8, wallColor: '#a68242' },
  { id: 'b_sz_p2', kind: 'pillar', region: 'sunken_ziggurat', x: 344, z: -98, w: 2.5, d: 2.5, h: 8, wallColor: '#a68242' },
  { id: 'b_sz_p3', kind: 'pillar', region: 'sunken_ziggurat', x: 320, z: -122, w: 2.5, d: 2.5, h: 8, wallColor: '#a68242' },
  { id: 'b_sz_p4', kind: 'pillar', region: 'sunken_ziggurat', x: 344, z: -122, w: 2.5, d: 2.5, h: 8, wallColor: '#a68242' },
];

export const WORLD_OBJECTS: WorldObjectDef[] = [
  // === WAYSTONES (Fast Travel Network — neatly beside roads!) ===
  { id: 'ws_oakhaven', kind: 'waystone', name: 'Oakhaven Waystone', region: 'oakhaven', x: -4.8, z: 6.8, actionLabel: 'Attune', examine: 'A warm runic obelisk linking the kingdoms of Valeheart.' },
  { id: 'ws_woods', kind: 'waystone', name: 'Woods Waystone', region: 'whispering_woods', x: -43.5, z: -1.5, actionLabel: 'Attune', examine: 'Mossy marker guiding travellers out of the Whispering Woods.' },
  { id: 'ws_amber', kind: 'waystone', name: 'Amber Steppes Waystone', region: 'amber_steppes', x: -72, z: 62, actionLabel: 'Attune', examine: 'Sun-warmed sandstone marker overlooking the golden wheat sea.' },
  { id: 'ws_starfall', kind: 'waystone', name: 'Starfall Waystone', region: 'starfall_glade', x: -106, z: -8, actionLabel: 'Attune', examine: 'Shimmers with quiet violet stardust beneath the twilight canopy.' },
  { id: 'ws_highcrag', kind: 'waystone', name: 'Highcrag Waystone', region: 'highcrag', x: 37, z: -36.5, actionLabel: 'Attune', examine: 'Carved quarry stone humming with iron energy.' },
  { id: 'ws_sunspire', kind: 'waystone', name: 'Sunspire Waystone', region: 'sunspire', x: 47, z: 4, actionLabel: 'Attune', examine: 'Sea-weathered waystone near the keep courtyard.' },
  { id: 'ws_dunes', kind: 'waystone', name: 'Golden Dunes Waystone', region: 'golden_dunes', x: 112, z: 23, actionLabel: 'Attune', examine: 'Gilded obelisk rising above the oasis bazaar.' },
  { id: 'ws_fen', kind: 'waystone', name: 'Sunken Fen Waystone', region: 'sunken_fen', x: -42, z: -40, actionLabel: 'Attune', examine: 'Pale marker rising above the barrow fog.' },
  { id: 'ws_frost', kind: 'waystone', name: 'Frostpeak Waystone', region: 'frostpeak', x: -58, z: -120, actionLabel: 'Attune', examine: 'Rime-crusted standing stone singing in the mountain wind.' },
  { id: 'ws_cinder', kind: 'waystone', name: 'Cinderpeak Waystone', region: 'cinderpeak', x: 6.5, z: -64, actionLabel: 'Attune', examine: 'Charred obsidian obelisk radiating warmth.' },

  // === OAKHAVEN STATIONS & GATHERING ===
  { id: 'obj_oak_bank', kind: 'bank_chest', name: 'Bank Booth', region: 'oakhaven', x: -14.5, z: -1.2, actionLabel: 'Bank', examine: 'Safely store treasures across six organized tabs.' },
  { id: 'obj_oak_furnace', kind: 'furnace', name: 'Oakhaven Furnace', region: 'oakhaven', x: 11, z: 8, actionLabel: 'Smelt', examine: 'Smelt raw metal ores into glowing ingots.' },
  { id: 'obj_oak_anvil', kind: 'anvil', name: 'Smithing Anvil', region: 'oakhaven', x: 15, z: 8, actionLabel: 'Smith', examine: 'Hammer bars into weapons, armour, and arrowheads.' },
  { id: 'obj_oak_range', kind: 'range', name: 'Hearth Range', region: 'oakhaven', x: -8, z: 12, actionLabel: 'Cook', examine: 'Cook raw fish, feasts, pies, and Hearth Bread.' },
  { id: 'obj_oak_wheel', kind: 'spinning_wheel', name: 'Craft Workbench', region: 'oakhaven', x: 4.5, z: -6.5, actionLabel: 'Craft', examine: 'Craft leather armour, jewellery, bows, and arrows.' },
  { id: 'obj_oak_herblore', kind: 'herblore_table', name: 'Apothecary Table', region: 'oakhaven', x: -4.5, z: -6.5, actionLabel: 'Brew', examine: 'Combine vials and herbs into potent draughts and elixirs.' },
  { id: 'obj_oak_altar', kind: 'prayer_altar', name: 'Shrine of Dawn', region: 'oakhaven', x: 1.5, z: -20, actionLabel: 'Pray', examine: 'Restores your Prayer points to full.' },
  { id: 'obj_oak_stall_bakery', kind: 'thieving_stall', name: 'Bakery Stall', region: 'oakhaven', x: -4.5, z: 11, levelReq: 1, skill: 'thieving', xp: 30, yieldItemId: 'bread', coinRange: [8, 22], respawnSec: 8, actionLabel: 'Pilfer', examine: 'Fresh loaves and a few loose coins left unguarded.' },
  { id: 'obj_oak_estate_plot', kind: 'construction_plot', name: 'Estate Plot', region: 'oakhaven', x: -14, z: 19.5, skill: 'construction', actionLabel: 'Build / Manage', examine: 'Construct and upgrade your personal Valeheart Estate.' },
  { id: 'obj_oak_board', kind: 'noticeboard', name: 'Town Noticeboard', region: 'oakhaven', x: 4.8, z: 6.8, actionLabel: 'Inspect', examine: 'News of quests, rival factions, and bounties around Valeheart.' },
  { id: 'obj_oak_fire', kind: 'campfire', name: 'Village Campfire', region: 'oakhaven', x: 4.5, z: 13.5, actionLabel: 'Cook', examine: 'A crackling oak fire warm enough to cook fish and venison.' },

  // Farming Patches (Oakhaven)
  { id: 'farm_oak_1', kind: 'farming_patch', name: 'Allotment Patch', region: 'oakhaven', x: -20, z: 6, levelReq: 1, skill: 'farming', actionLabel: 'Farm', examine: 'Plant Wheat, Sunleaf, Moonherb, or Emberroot seeds.' },
  { id: 'farm_oak_2', kind: 'farming_patch', name: 'Herb Patch', region: 'oakhaven', x: -20, z: 10.5, levelReq: 1, skill: 'farming', actionLabel: 'Farm', examine: 'Rich loam ideal for medicinal potion herbs.' },
  { id: 'farm_oak_3', kind: 'farming_patch', name: 'Estate Garden', region: 'oakhaven', x: -20, z: 15, levelReq: 1, skill: 'farming', actionLabel: 'Farm', examine: 'Sunlit plot sheltered by the oak hedge.' },

  // Oakhaven Starter Trees
  { id: 'tree_oak_1', kind: 'tree', variant: 'normal', name: 'Tree', region: 'oakhaven', x: -13, z: -16, levelReq: 1, skill: 'woodcutting', xp: 28, yieldItemId: 'logs', respawnSec: 12, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'A sturdy woodland tree ideal for beginners.' },
  { id: 'tree_oak_2', kind: 'tree', variant: 'normal', name: 'Tree', region: 'oakhaven', x: -17, z: -12, levelReq: 1, skill: 'woodcutting', xp: 28, yieldItemId: 'logs', respawnSec: 12, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'A sturdy woodland tree.' },
  { id: 'tree_oak_3', kind: 'tree', variant: 'normal', name: 'Tree', region: 'oakhaven', x: 16, z: -14, levelReq: 1, skill: 'woodcutting', xp: 28, yieldItemId: 'logs', respawnSec: 12, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'A healthy green tree.' },
  { id: 'tree_oak_4', kind: 'tree', variant: 'oak', name: 'Oak Tree', region: 'oakhaven', x: -22, z: -2, levelReq: 15, skill: 'woodcutting', xp: 45, yieldItemId: 'oak_logs', respawnSec: 15, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'A thick-trunked Oak yielding fine building logs.' },
  { id: 'tree_oak_5', kind: 'tree', variant: 'oak', name: 'Oak Tree', region: 'oakhaven', x: 8, z: 27, levelReq: 15, skill: 'woodcutting', xp: 45, yieldItemId: 'oak_logs', respawnSec: 15, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'An old Oak shading the river bank.' },
  { id: 'tree_oak_6', kind: 'tree', variant: 'willow', name: 'Willow Tree', region: 'oakhaven', x: 20, z: 14, levelReq: 30, skill: 'woodcutting', xp: 75, yieldItemId: 'willow_logs', respawnSec: 18, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Graceful riverside willow with drooping branches.' },

  // Oakhaven Starter Mining
  { id: 'ore_oak_cop1', kind: 'ore', variant: 'copper', name: 'Copper Rock', region: 'oakhaven', x: 20.2, z: -2.8, levelReq: 1, skill: 'mining', xp: 24, yieldItemId: 'copper_ore', respawnSec: 10, requireTool: 'mining', actionLabel: 'Mine', examine: 'A boulder veined with warm ochre copper.' },
  { id: 'ore_oak_tin1', kind: 'ore', variant: 'tin', name: 'Tin Rock', region: 'oakhaven', x: 20, z: -5, levelReq: 1, skill: 'mining', xp: 24, yieldItemId: 'tin_ore', respawnSec: 10, requireTool: 'mining', actionLabel: 'Mine', examine: 'Bright silvery tin deposits.' },
  { id: 'ore_oak_cop2', kind: 'ore', variant: 'copper', name: 'Copper Rock', region: 'oakhaven', x: 19, z: -9, levelReq: 1, skill: 'mining', xp: 24, yieldItemId: 'copper_ore', respawnSec: 10, requireTool: 'mining', actionLabel: 'Mine', examine: 'A boulder veined with copper ore.' },
  { id: 'ore_oak_iron1', kind: 'ore', variant: 'iron', name: 'Iron Rock', region: 'oakhaven', x: 18.2, z: -13.2, levelReq: 15, skill: 'mining', xp: 45, yieldItemId: 'iron_ore', respawnSec: 14, requireTool: 'mining', actionLabel: 'Mine', examine: 'Dense rust-coloured ironstone.' },

  // Oakhaven Fishing & Hunting
  { id: 'fish_oak_1', kind: 'fishing_spot', variant: 'shrimp', name: 'Fishing Spot (Shrimps)', region: 'oakhaven', x: 22.5, z: 18, levelReq: 1, skill: 'fishing', xp: 26, yieldItemId: 'raw_shrimp', respawnSec: 3, requireTool: 'fishing', actionLabel: 'Fish', examine: 'Ripples shimmer with tiny river shrimps.' },
  { id: 'fish_oak_2', kind: 'fishing_spot', variant: 'trout', name: 'Fishing Spot (Trout)', region: 'oakhaven', x: 22.5, z: 24, levelReq: 15, skill: 'fishing', xp: 55, yieldItemId: 'raw_trout', respawnSec: 4, requireTool: 'fishing', actionLabel: 'Fish', examine: 'Flashes of silver trout dart beneath the pier.' },
  { id: 'hunt_oak_rabbit', kind: 'hunting_spot', variant: 'rabbit', name: 'Rabbit Tracks', region: 'oakhaven', x: -7, z: 24, levelReq: 1, skill: 'hunter', xp: 34, yieldItemId: 'cowhide', respawnSec: 9, requireTool: 'hunter', actionLabel: 'Track', examine: 'Fresh meadow prints for pelts and feathers.' },
  { id: 'agil_oak_log', kind: 'agility_obstacle', name: 'Agility Log Jump', region: 'oakhaven', x: -25, z: 8, levelReq: 1, skill: 'agility', xp: 32, agilityDest: { x: -34, z: 8 }, actionLabel: 'Cross', examine: 'A nimble shortcut across the ditch to Whispering Woods.' },

  // === WHISPERING WOODS ===
  { id: 'tree_ww_1', kind: 'tree', variant: 'oak', name: 'Oak Tree', region: 'whispering_woods', x: -38, z: -6, levelReq: 15, skill: 'woodcutting', xp: 45, yieldItemId: 'oak_logs', respawnSec: 15, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'A tall forest oak.' },
  { id: 'tree_ww_2', kind: 'tree', variant: 'willow', name: 'Willow Tree', region: 'whispering_woods', x: -49, z: -12, levelReq: 30, skill: 'woodcutting', xp: 75, yieldItemId: 'willow_logs', respawnSec: 16, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Mossy willow swaying softly.' },
  { id: 'tree_ww_3', kind: 'tree', variant: 'yew', name: 'Yew Tree', region: 'whispering_woods', x: -62, z: 12, levelReq: 45, skill: 'woodcutting', xp: 130, yieldItemId: 'yew_logs', respawnSec: 22, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Ancient crimson-bark yew prized for longbows.' },
  { id: 'tree_ww_4', kind: 'tree', variant: 'yew', name: 'Yew Tree', region: 'whispering_woods', x: -70, z: 22, levelReq: 45, skill: 'woodcutting', xp: 130, yieldItemId: 'yew_logs', respawnSec: 22, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Deep forest yew dripping with amber sap.' },
  { id: 'hunt_ww_fox', kind: 'hunting_spot', variant: 'fox', name: 'Fox Trail', region: 'whispering_woods', x: -50, z: 20, levelReq: 15, skill: 'hunter', xp: 68, yieldItemId: 'cowhide', respawnSec: 12, requireTool: 'hunter', actionLabel: 'Trap', examine: 'Snare nimble red foxes for soft pelts.' },
  { id: 'hunt_ww_stag', kind: 'hunting_spot', variant: 'stag', name: 'Stag Clearing', region: 'whispering_woods', x: -76, z: -6, levelReq: 35, skill: 'hunter', xp: 125, yieldItemId: 'antlers', respawnSec: 18, requireTool: 'hunter', actionLabel: 'Track', examine: 'Noble Whisper Stags roam near the old shrine.' },
  { id: 'obj_ww_stall_spice', kind: 'thieving_stall', name: 'Ranger Spice Stall', region: 'whispering_woods', x: -42, z: 13, levelReq: 30, skill: 'thieving', xp: 68, yieldItemId: 'moonherb', coinRange: [25, 65], respawnSec: 12, actionLabel: 'Pilfer', examine: 'Exotic forest herbs and silver coin pouches.' },
  { id: 'rc_air_altar', kind: 'runecraft_altar', name: 'Gale Altar (Air / Nature)', region: 'whispering_woods', x: -64, z: -1.8, altarElement: 'air', skill: 'runecrafting', actionLabel: 'Bind Runes', examine: 'Ancient stone circle humming with wind and nature energy. 2x Air/Nature runes!' },
  { id: 'chest_ww_secret', kind: 'chest', name: 'Druid Coffer', region: 'whispering_woods', x: -75, z: -15, actionLabel: 'Open', examine: 'A moss-covered chest tucked behind the ruins.', lootTable: [{ itemId: 'rune_essence', qtyMin: 15, qtyMax: 25, chance: 1 }, { itemId: 'nature_rune', qtyMin: 10, qtyMax: 18, chance: 1 }, { itemId: 'coins', qtyMin: 250, qtyMax: 450, chance: 1 }] },
  { id: 'puzzle_briar_1', kind: 'rune_pillar', name: 'North Briar Rune', region: 'whispering_woods', x: -63.5, z: 22, questId: 'roots_of_briar', puzzleIndex: 1, actionLabel: 'Attune', examine: 'One of three corrupted woodland stones. Attune them to weaken the Briar.' },
  { id: 'puzzle_briar_2', kind: 'rune_pillar', name: 'East Briar Rune', region: 'whispering_woods', x: -52, z: 27, questId: 'roots_of_briar', puzzleIndex: 2, actionLabel: 'Attune', examine: 'Glows faintly when touched.' },
  { id: 'puzzle_briar_3', kind: 'rune_pillar', name: 'West Briar Rune', region: 'whispering_woods', x: -65, z: 28, questId: 'roots_of_briar', puzzleIndex: 3, actionLabel: 'Attune', examine: 'Twined with sleeping brambles.' },

  // === AMBER STEPPES ===
  { id: 'obj_as_range', kind: 'range', name: 'Watchfire Range', region: 'amber_steppes', x: -78, z: 62, actionLabel: 'Cook', examine: 'Roast prime venison and bake honey cakes.' },
  { id: 'obj_as_stall_honey', kind: 'thieving_stall', name: 'Honey & Comb Stall', region: 'amber_steppes', x: -74, z: 75, levelReq: 18, skill: 'thieving', xp: 52, yieldItemId: 'honey', coinRange: [20, 48], respawnSec: 9, actionLabel: 'Pilfer', examine: 'Sweet golden hives from the steppe meadows.' },
  { id: 'tree_as_amber1', kind: 'tree', variant: 'amber', name: 'Amberwood Tree', region: 'amber_steppes', x: -54, z: 72, levelReq: 25, skill: 'woodcutting', xp: 70, yieldItemId: 'amber_logs', respawnSec: 15, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Warm golden-leafed timber dripping with sweet resin.' },
  { id: 'tree_as_amber2', kind: 'tree', variant: 'amber', name: 'Amberwood Tree', region: 'amber_steppes', x: -60, z: 80, levelReq: 25, skill: 'woodcutting', xp: 70, yieldItemId: 'amber_logs', respawnSec: 15, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Resin-rich amberwood swaying in the plains breeze.' },
  { id: 'tree_as_amber3', kind: 'tree', variant: 'amber', name: 'Amberwood Tree', region: 'amber_steppes', x: -94, z: 68, levelReq: 25, skill: 'woodcutting', xp: 70, yieldItemId: 'amber_logs', respawnSec: 15, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Tall sun-gold steppe canopy.' },
  { id: 'hunt_as_venison1', kind: 'hunting_spot', variant: 'stag', name: 'Steppe Elk Trail', region: 'amber_steppes', x: -86, z: 82, levelReq: 20, skill: 'hunter', xp: 85, yieldItemId: 'raw_venison', respawnSec: 12, requireTool: 'hunter', actionLabel: 'Track', examine: 'Prime plains elk yielding hearty venison.' },
  { id: 'hunt_as_venison2', kind: 'hunting_spot', variant: 'fox', name: 'Honey Bee Apiary', region: 'amber_steppes', x: -64, z: 76, levelReq: 12, skill: 'hunter', xp: 52, yieldItemId: 'honey', respawnSec: 9, requireTool: 'hunter', actionLabel: 'Harvest', examine: 'Carefully gather rich golden Meadow Honey.' },
  { id: 'ore_as_iron', kind: 'ore', variant: 'iron', name: 'Plains Iron Vein', region: 'amber_steppes', x: -48, z: 66, levelReq: 15, skill: 'mining', xp: 45, yieldItemId: 'iron_ore', respawnSec: 12, requireTool: 'mining', actionLabel: 'Mine', examine: 'Exposed red-iron ridge beneath the grass.' },
  { id: 'chest_as_raider', kind: 'chest', name: 'Ironfang Spoils Chest', region: 'amber_steppes', x: -112, z: 78, actionLabel: 'Open', examine: 'Plundered coins and draughts guarded by raiders.', lootTable: [{ itemId: 'honey_cake', qtyMin: 2, qtyMax: 3, chance: 1 }, { itemId: 'ironfang_medallion', qtyMin: 1, qtyMax: 2, chance: 1 }, { itemId: 'coins', qtyMin: 420, qtyMax: 800, chance: 1 }] },
  { id: 'agil_as_leap', kind: 'agility_obstacle', name: 'Canyon Ditch Leap', region: 'amber_steppes', x: -44, z: 48, levelReq: 22, skill: 'agility', xp: 62, agilityDest: { x: -62, z: 64 }, actionLabel: 'Leap', examine: 'Vault across the gulch straight to Amber Watch.' },

  // === STARFALL GLADE ===
  { id: 'obj_sg_herblore', kind: 'herblore_table', name: 'Moonwell Alembic', region: 'starfall_glade', x: -109, z: -20, actionLabel: 'Brew', examine: 'Distil Voidbloom and Frost Lotus into master elixirs.' },
  { id: 'obj_sg_altar', kind: 'prayer_altar', name: 'Starfall Font', region: 'starfall_glade', x: -124.2, z: -8.5, actionLabel: 'Pray', examine: 'Moon-silver waters restore Prayer and soothe the spirit.' },
  { id: 'rc_astral_altar', kind: 'runecraft_altar', name: 'Starlight Altar (Nature / Blood)', region: 'starfall_glade', x: -126, z: -4, altarElement: 'blood', skill: 'runecrafting', actionLabel: 'Bind Runes', examine: 'Harmonic twilight circle radiating astral energy. 2x Blood/Nature runes!' },
  { id: 'tree_sg_magic1', kind: 'tree', variant: 'magic', name: 'Starfall Magic Tree', region: 'starfall_glade', x: -102, z: 12, levelReq: 65, skill: 'woodcutting', xp: 245, yieldItemId: 'magic_logs', respawnSec: 26, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Luminous indigo-crowned tree humming with stardust.' },
  { id: 'tree_sg_magic2', kind: 'tree', variant: 'magic', name: 'Starfall Magic Tree', region: 'starfall_glade', x: -128, z: 8, levelReq: 65, skill: 'woodcutting', xp: 245, yieldItemId: 'magic_logs', respawnSec: 26, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Ancient shimmering branches.' },
  { id: 'tree_sg_yew', kind: 'tree', variant: 'yew', name: 'Whisper Yew', region: 'starfall_glade', x: -104, z: -24, levelReq: 45, skill: 'woodcutting', xp: 130, yieldItemId: 'yew_logs', respawnSec: 20, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Dense violet-barked yew.' },
  { id: 'hunt_sg_bloom1', kind: 'hunting_spot', variant: 'wyrm', name: 'Voidbloom Patch', region: 'starfall_glade', x: -127.5, z: -15.5, levelReq: 25, skill: 'hunter', xp: 110, yieldItemId: 'voidbloom', respawnSec: 12, requireTool: 'hunter', actionLabel: 'Gather', examine: 'Luminous twilight flowers prized for Berserker & Scholar elixirs.' },
  { id: 'hunt_sg_bloom2', kind: 'hunting_spot', variant: 'wyrm', name: 'Voidbloom Patch', region: 'starfall_glade', x: -108, z: 18, levelReq: 25, skill: 'hunter', xp: 110, yieldItemId: 'voidbloom', respawnSec: 12, requireTool: 'hunter', actionLabel: 'Gather', examine: 'Pulsing arcane petals.' },
  { id: 'chest_sg_star', kind: 'chest', name: 'Astral Reliquary', region: 'starfall_glade', x: -128, z: 26, actionLabel: 'Open', examine: 'A star-etched chest guarded by wisps.', lootTable: [{ itemId: 'voidbloom', qtyMin: 3, qtyMax: 6, chance: 1 }, { itemId: 'uncut_emerald', qtyMin: 1, qtyMax: 2, chance: 1 }, { itemId: 'xp_incense', qtyMin: 1, qtyMax: 1, chance: 1 }, { itemId: 'coins', qtyMin: 550, qtyMax: 950, chance: 1 }] },

  // === HIGHCRAG MINES ===
  { id: 'ore_hc_iron1', kind: 'ore', variant: 'iron', name: 'Iron Vein', region: 'highcrag', x: 30, z: -48, levelReq: 15, skill: 'mining', xp: 45, yieldItemId: 'iron_ore', respawnSec: 12, requireTool: 'mining', actionLabel: 'Mine', examine: 'Rich mountain iron.' },
  { id: 'ore_hc_iron2', kind: 'ore', variant: 'iron', name: 'Iron Vein', region: 'highcrag', x: 35, z: -52, levelReq: 15, skill: 'mining', xp: 45, yieldItemId: 'iron_ore', respawnSec: 12, requireTool: 'mining', actionLabel: 'Mine', examine: 'Dense iron ore.' },
  { id: 'ore_hc_coal1', kind: 'ore', variant: 'coal', name: 'Coal Seam', region: 'highcrag', x: 42, z: -56, levelReq: 30, skill: 'mining', xp: 70, yieldItemId: 'coal', respawnSec: 14, requireTool: 'mining', actionLabel: 'Mine', examine: 'Black seam of furnace coal.' },
  { id: 'ore_hc_coal2', kind: 'ore', variant: 'coal', name: 'Coal Seam', region: 'highcrag', x: 47, z: -58, levelReq: 30, skill: 'mining', xp: 70, yieldItemId: 'coal', respawnSec: 14, requireTool: 'mining', actionLabel: 'Mine', examine: 'High-grade anthracite coal.' },
  { id: 'ore_hc_mith1', kind: 'ore', variant: 'mithril', name: 'Mithril Vein', region: 'highcrag', x: 56, z: -56, levelReq: 40, skill: 'mining', xp: 105, yieldItemId: 'mithril_ore', respawnSec: 18, requireTool: 'mining', actionLabel: 'Mine', examine: 'Sparkling azure ore prized by smiths.' },
  { id: 'ore_hc_mith2', kind: 'ore', variant: 'mithril', name: 'Mithril Vein', region: 'highcrag', x: 61, z: -46, levelReq: 40, skill: 'mining', xp: 105, yieldItemId: 'mithril_ore', respawnSec: 18, requireTool: 'mining', actionLabel: 'Mine', examine: 'Rich mithril deposit.' },
  { id: 'ore_hc_adam1', kind: 'ore', variant: 'adamant', name: 'Adamantite Vein', region: 'highcrag', x: 73, z: -56, levelReq: 55, skill: 'mining', xp: 155, yieldItemId: 'adamant_ore', respawnSec: 22, requireTool: 'mining', actionLabel: 'Mine', examine: 'Heavy emerald rock hard to crack.' },
  { id: 'ore_hc_rune1', kind: 'ore', variant: 'runite', name: 'Runite Vein', region: 'highcrag', x: 74, z: -64, levelReq: 70, skill: 'mining', xp: 260, yieldItemId: 'runite_ore', respawnSec: 32, requireTool: 'mining', actionLabel: 'Mine', examine: 'Legendary teal ore humming with pure strength.' },
  { id: 'obj_hc_furnace', kind: 'furnace', name: 'Quarry Smelter', region: 'highcrag', x: 51, z: -28, actionLabel: 'Smelt', examine: 'A blazing twin-bellows smelter.' },
  { id: 'obj_hc_anvil', kind: 'anvil', name: 'Highcrag Anvil', region: 'highcrag', x: 47.5, z: -28.5, actionLabel: 'Smith', examine: 'Reinforced dwarven anvil.' },
  { id: 'agil_hc_cliff', kind: 'agility_obstacle', name: 'Ridge Shortcut', region: 'highcrag', x: 24, z: -27, levelReq: 35, skill: 'agility', xp: 75, agilityDest: { x: 40, z: -46 }, actionLabel: 'Scale', examine: 'Quick foothold climb straight to the quarry heart.' },
  { id: 'chest_hc_secret', kind: 'chest', name: 'Foreman Lockbox', region: 'highcrag', x: 68, z: -36, actionLabel: 'Open', examine: 'A stout iron chest.', lootTable: [{ itemId: 'uncut_sapphire', qtyMin: 1, qtyMax: 2, chance: 1 }, { itemId: 'coal', qtyMin: 6, qtyMax: 12, chance: 1 }, { itemId: 'coins', qtyMin: 350, qtyMax: 650, chance: 1 }] },

  // === SUNSPIRE PORT ===
  { id: 'obj_ss_bank', kind: 'bank_chest', name: 'Sunspire Bank', region: 'sunspire', x: 56, z: 3, actionLabel: 'Bank', examine: 'Royal coastal vault.' },
  { id: 'obj_ss_altar', kind: 'prayer_altar', name: 'Altar of the Tide', region: 'sunspire', x: 72, z: 15, actionLabel: 'Pray', examine: 'Restores Prayer points to maximum.' },
  { id: 'rc_water_altar', kind: 'runecraft_altar', name: 'Tide Obelisk (Water / Earth)', region: 'sunspire', x: 80, z: 20, altarElement: 'water', skill: 'runecrafting', actionLabel: 'Bind Runes', examine: 'Bind Rune Essence into Water and Earth runes. 2x Water/Earth yield!' },
  { id: 'fish_ss_salmon', kind: 'fishing_spot', variant: 'salmon', name: 'Fishing Spot (Salmon)', region: 'sunspire', x: 54, z: 32, levelReq: 30, skill: 'fishing', xp: 85, yieldItemId: 'raw_salmon', respawnSec: 4, requireTool: 'fishing', actionLabel: 'Fish', examine: 'Plump salmon leaping near the breakwater.' },
  { id: 'fish_ss_lobster', kind: 'fishing_spot', variant: 'lobster', name: 'Fishing Spot (Lobster)', region: 'sunspire', x: 61, z: 33, levelReq: 45, skill: 'fishing', xp: 125, yieldItemId: 'raw_lobster', respawnSec: 5, requireTool: 'fishing', actionLabel: 'Fish', examine: 'Deep cages brimming with coastal lobsters.' },
  { id: 'fish_ss_shark', kind: 'fishing_spot', variant: 'shark', name: 'Fishing Spot (Shark)', region: 'sunspire', x: 68, z: 32, levelReq: 60, skill: 'fishing', xp: 205, yieldItemId: 'raw_shark', respawnSec: 6, requireTool: 'fishing', actionLabel: 'Fish', examine: 'Grey fins slice through the sunlit swell.' },
  { id: 'obj_ss_stall_silk', kind: 'thieving_stall', name: 'Silk Stall', region: 'sunspire', x: 40, z: 16, levelReq: 15, skill: 'thieving', xp: 48, yieldItemId: 'silk', coinRange: [15, 42], respawnSec: 10, actionLabel: 'Pilfer', examine: 'Bolts of gleaming Sunspire silk.' },
  { id: 'obj_ss_stall_gem', kind: 'thieving_stall', name: 'Gem Stall', region: 'sunspire', x: 44, z: 16, levelReq: 45, skill: 'thieving', xp: 110, yieldItemId: 'uncut_sapphire', coinRange: [40, 95], respawnSec: 14, actionLabel: 'Pilfer', examine: 'Uncut gems gleaming on velvet cloth.' },
  { id: 'agil_ss_rampart', kind: 'agility_obstacle', name: 'Rampart Vault', region: 'sunspire', x: 39, z: 12, levelReq: 18, skill: 'agility', xp: 52, agilityDest: { x: 56, z: -2 }, actionLabel: 'Vault', examine: 'Parkour line across the Sunspire guard wall.' },
  { id: 'chest_ss_ledger', kind: 'chest', name: 'Dockmaster Crate', region: 'sunspire', x: 65, z: 27, actionLabel: 'Search', examine: 'Sealed harbour manifests.', lootTable: [{ itemId: 'sunspire_ledger', qtyMin: 1, qtyMax: 1, chance: 1 }, { itemId: 'coins', qtyMin: 180, qtyMax: 320, chance: 1 }] },

  // === GOLDEN DUNES ===
  { id: 'obj_gd_bank', kind: 'bank_chest', name: 'Oasis Vault', region: 'golden_dunes', x: 122.4, z: 12.2, actionLabel: 'Bank', examine: 'Sand-sealed merchant bank chest.' },
  { id: 'obj_gd_range', kind: 'range', name: 'Sunwell Hearth', region: 'golden_dunes', x: 132, z: 22, actionLabel: 'Cook', examine: 'Bake spiced stews, crab, and the Royal Sun Feast.' },
  { id: 'obj_gd_stall_spice', kind: 'thieving_stall', name: 'Saffron Spice Stall', region: 'golden_dunes', x: 106, z: 22, levelReq: 40, skill: 'thieving', xp: 95, yieldItemId: 'sun_spice', coinRange: [35, 85], respawnSec: 11, actionLabel: 'Pilfer', examine: 'Rare Sun Spice and sweet Oasis Dates.' },
  { id: 'tree_gd_palm1', kind: 'tree', variant: 'palm', name: 'Oasis Palm', region: 'golden_dunes', x: 104, z: 34, levelReq: 20, skill: 'woodcutting', xp: 62, yieldItemId: 'palm_logs', respawnSec: 14, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Tall palm leaning toward the turquoise pool.' },
  { id: 'tree_gd_palm2', kind: 'tree', variant: 'palm', name: 'Oasis Palm', region: 'golden_dunes', x: 125, z: 34, levelReq: 20, skill: 'woodcutting', xp: 62, yieldItemId: 'palm_logs', respawnSec: 14, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Sun-bleached palm timber.' },
  { id: 'fish_gd_crab', kind: 'fishing_spot', variant: 'crab', name: 'Oasis Pool (Dune Crab)', region: 'golden_dunes', x: 114, z: 32, levelReq: 25, skill: 'fishing', xp: 75, yieldItemId: 'raw_crab', respawnSec: 4, requireTool: 'fishing', actionLabel: 'Fish', examine: 'Armoured crabs dart among turquoise reeds.' },
  { id: 'hunt_gd_dates', kind: 'hunting_spot', variant: 'rabbit', name: 'Date Palm Grove', region: 'golden_dunes', x: 118, z: 24, levelReq: 10, skill: 'hunter', xp: 45, yieldItemId: 'oasis_dates', respawnSec: 8, requireTool: 'hunter', actionLabel: 'Forage', examine: 'Sweet stackable desert fruit.' },
  { id: 'ore_gd_mith', kind: 'ore', variant: 'mithril', name: 'Sandstone Mithril', region: 'golden_dunes', x: 138, z: 46, levelReq: 40, skill: 'mining', xp: 105, yieldItemId: 'mithril_ore', respawnSec: 16, requireTool: 'mining', actionLabel: 'Mine', examine: 'Azure metal gleaming out of red desert rock.' },
  { id: 'ore_gd_adam', kind: 'ore', variant: 'adamant', name: 'Dune Adamantite', region: 'golden_dunes', x: 142, z: 58, levelReq: 55, skill: 'mining', xp: 155, yieldItemId: 'adamant_ore', respawnSec: 20, requireTool: 'mining', actionLabel: 'Mine', examine: 'Emerald ore baked hard by the desert sun.' },
  { id: 'rc_sun_altar', kind: 'runecraft_altar', name: 'Solar Altar (Fire / Chaos)', region: 'golden_dunes', x: 102, z: 62, altarElement: 'fire', skill: 'runecrafting', actionLabel: 'Bind Runes', examine: 'Sun-bleached obelisk radiating scorching rune energy.' },
  { id: 'portal_to_ziggurat', kind: 'portal', name: 'Sunken Ziggurat Entrance', region: 'golden_dunes', x: 122, z: 70, targetRegion: 'sunken_ziggurat', targetX: 332, targetZ: -88, actionLabel: 'Enter Ziggurat', examine: 'Golden steps descending into Pharaoh Khepri’s tomb.' },
  { id: 'chest_gd_oasis', kind: 'chest', name: 'Nomad Cache', region: 'golden_dunes', x: 140, z: 76, actionLabel: 'Open', examine: 'Half-buried gilded coffer.', lootTable: [{ itemId: 'sun_spice', qtyMin: 3, qtyMax: 6, chance: 1 }, { itemId: 'sun_scarab', qtyMin: 1, qtyMax: 2, chance: 1 }, { itemId: 'spiced_stew', qtyMin: 2, qtyMax: 2, chance: 1 }, { itemId: 'coins', qtyMin: 600, qtyMax: 1100, chance: 1 }] },

  // === SUNKEN FEN ===
  { id: 'tree_fen_magic1', kind: 'tree', variant: 'magic', name: 'Magic Tree', region: 'sunken_fen', x: -72, z: -34, levelReq: 65, skill: 'woodcutting', xp: 240, yieldItemId: 'magic_logs', respawnSec: 28, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Luminous silver-blue branches shimmering in the mist.' },
  { id: 'tree_fen_willow1', kind: 'tree', variant: 'willow', name: 'Willow Tree', region: 'sunken_fen', x: -46, z: -32, levelReq: 30, skill: 'woodcutting', xp: 75, yieldItemId: 'willow_logs', respawnSec: 16, requireTool: 'woodcutting', actionLabel: 'Chop', examine: 'Twisted fen willow.' },
  { id: 'hunt_fen_wyrm', kind: 'hunting_spot', variant: 'wyrm', name: 'Wyrmling Burrow', region: 'sunken_fen', x: -64, z: -50, levelReq: 55, skill: 'hunter', xp: 190, yieldItemId: 'antlers', respawnSec: 20, requireTool: 'hunter', actionLabel: 'Snare', examine: 'Rare marsh beasts hiding near the shallow pool.' },
  { id: 'portal_to_vault', kind: 'portal', name: 'Obsidian Vault Entrance', region: 'sunken_fen', x: -57.2, z: -56, targetRegion: 'obsidian_vault', targetX: 200, targetZ: 22, actionLabel: 'Enter Vault', examine: 'Heavy iron steps descending into Baron Vaelkor’s barrow crypt.' },

  // === FROSTPEAK ===
  { id: 'obj_fp_furnace', kind: 'furnace', name: 'Rime Furnace', region: 'frostpeak', x: -48, z: -108, actionLabel: 'Smelt', examine: 'Blazing hearth capable of tempering Frostcrystal Ore.' },
  { id: 'obj_fp_anvil', kind: 'anvil', name: 'Glacier Anvil', region: 'frostpeak', x: -43, z: -112, actionLabel: 'Smith', examine: 'Shape Froststeel Plate and the mighty Glacier Halberd.' },
  { id: 'obj_fp_altar', kind: 'prayer_altar', name: 'Shrine of Winter', region: 'frostpeak', x: -64, z: -129, actionLabel: 'Pray', examine: 'Restores Prayer points amidst quiet snow.' },
  { id: 'ore_fp_frost1', kind: 'ore', variant: 'frost', name: 'Frostcrystal Vein', region: 'frostpeak', x: -78, z: -102, levelReq: 52, skill: 'mining', xp: 165, yieldItemId: 'frost_ore', respawnSec: 18, requireTool: 'mining', actionLabel: 'Mine', examine: 'Shining sky-blue mineral humming with ancient cold.' },
  { id: 'ore_fp_frost2', kind: 'ore', variant: 'frost', name: 'Frostcrystal Vein', region: 'frostpeak', x: -84, z: -138, levelReq: 52, skill: 'mining', xp: 165, yieldItemId: 'frost_ore', respawnSec: 18, requireTool: 'mining', actionLabel: 'Mine', examine: 'Pure glacial ore for Froststeel armour.' },
  { id: 'ore_fp_rune', kind: 'ore', variant: 'runite', name: 'Glacial Runite Vein', region: 'frostpeak', x: -112, z: -104, levelReq: 70, skill: 'mining', xp: 270, yieldItemId: 'runite_ore', respawnSec: 28, requireTool: 'mining', actionLabel: 'Mine', examine: 'A pristine teal deposit encased in permafrost.' },
  { id: 'fish_fp_salmon', kind: 'fishing_spot', variant: 'frost_salmon', name: 'Ice Hole (Frost Salmon)', region: 'frostpeak', x: -96, z: -120, levelReq: 48, skill: 'fishing', xp: 155, yieldItemId: 'raw_frost_salmon', respawnSec: 5, requireTool: 'fishing', actionLabel: 'Fish', examine: 'Chilled waters teeming with Frost Salmon.' },
  { id: 'hunt_fp_lotus', kind: 'hunting_spot', variant: 'stag', name: 'Frost Lotus Drift', region: 'frostpeak', x: -82, z: -126, levelReq: 30, skill: 'hunter', xp: 120, yieldItemId: 'frost_lotus', respawnSec: 12, requireTool: 'hunter', actionLabel: 'Gather', examine: 'Delicate crystalline petals used for Frost Ward Draughts.' },
  { id: 'agil_fp_ice', kind: 'agility_obstacle', name: 'Ice Ridge Shortcut', region: 'frostpeak', x: -50, z: -98, levelReq: 42, skill: 'agility', xp: 110, agilityDest: { x: -64, z: -116 }, actionLabel: 'Vault', examine: 'Leap across the glacier crevasse.' },
  { id: 'portal_to_frost_sanctum', kind: 'portal', name: 'Frost Sanctum Portal', region: 'frostpeak', x: -102, z: -138, targetRegion: 'frost_sanctum', targetX: 332, targetZ: 22, actionLabel: 'Enter Sanctum', examine: 'Icy archway leading down to Cryovax the Frostwyrm.' },
  { id: 'chest_fp_jarl', kind: 'chest', name: 'Glacier Explorer’s Chest', region: 'frostpeak', x: -116, z: -134, actionLabel: 'Open', examine: 'Packed with frost wards and shards.', lootTable: [{ itemId: 'frost_ward_draught', qtyMin: 2, qtyMax: 2, chance: 1 }, { itemId: 'frost_shard', qtyMin: 2, qtyMax: 4, chance: 1 }, { itemId: 'coins', qtyMin: 750, qtyMax: 1300, chance: 1 }] },

  // === CINDERPEAK WASTES ===
  { id: 'ore_cp_adam', kind: 'ore', variant: 'adamant', name: 'Adamantite Vein', region: 'cinderpeak', x: -12, z: -74, levelReq: 55, skill: 'mining', xp: 155, yieldItemId: 'adamant_ore', respawnSec: 20, requireTool: 'mining', actionLabel: 'Mine', examine: 'Scorched green mineral vein.' },
  { id: 'ore_cp_rune', kind: 'ore', variant: 'runite', name: 'Runite Vein', region: 'cinderpeak', x: 14, z: -78, levelReq: 70, skill: 'mining', xp: 260, yieldItemId: 'runite_ore', respawnSec: 30, requireTool: 'mining', actionLabel: 'Mine', examine: 'Blazing runite deposit near the volcanic fault.' },
  { id: 'rc_fire_altar', kind: 'runecraft_altar', name: 'Ember Altar (Fire / Chaos / Blood)', region: 'cinderpeak', x: -14, z: -86, altarElement: 'fire', skill: 'runecrafting', actionLabel: 'Bind Runes', examine: 'Forge Fire, Chaos, and Blood runes from raw essence. 2x yield!' },
  { id: 'agil_cp_lava', kind: 'agility_obstacle', name: 'Lava Stone Leap', region: 'cinderpeak', x: 12, z: -64, levelReq: 50, skill: 'agility', xp: 125, agilityDest: { x: 12, z: -84 }, actionLabel: 'Leap', examine: 'Hop across cooling basalt stones to save time.' },
  { id: 'portal_to_citadel', kind: 'portal', name: 'Ashborn Citadel Gate', region: 'cinderpeak', x: 0, z: -96, targetRegion: 'ashborn_citadel', targetX: 200, targetZ: -88, actionLabel: 'Enter Citadel', examine: 'A roaring obsidian archway leading to Ignaroth the Ashborn.' },

  // === OBSIDIAN VAULT (INTERIOR) ===
  { id: 'portal_vault_exit', kind: 'portal', name: 'Ascend to Sunken Fen', region: 'obsidian_vault', x: 200, z: 27, targetRegion: 'sunken_fen', targetX: -56, targetZ: -54, actionLabel: 'Exit Vault', examine: 'Climb back up into the misty twilight.' },
  { id: 'obj_ov_font', kind: 'prayer_altar', name: 'Sanctum Font', region: 'obsidian_vault', x: 192, z: 24, actionLabel: 'Restore', examine: 'Quiet shrine restoring Prayer points inside the vault.' },
  { id: 'obj_ov_brazier1', kind: 'brazier', name: 'West Crypt Brazier', region: 'obsidian_vault', x: 186, z: 8, questId: 'undying_baron', puzzleIndex: 1, actionLabel: 'Light', examine: 'An ancient violet brazier guarding the inner sanctum.' },
  { id: 'obj_ov_brazier2', kind: 'brazier', name: 'East Crypt Brazier', region: 'obsidian_vault', x: 214, z: 8, questId: 'undying_baron', puzzleIndex: 2, actionLabel: 'Light', examine: 'Ignite both braziers to weaken Baron Vaelkor’s ward.' },
  { id: 'chest_ov_relic', kind: 'chest', name: 'Barrow Treasure Chest', region: 'obsidian_vault', x: 200, z: -26, actionLabel: 'Open', examine: 'Piled with royal silver and uncut rubies.', lootTable: [{ itemId: 'uncut_ruby', qtyMin: 1, qtyMax: 2, chance: 1 }, { itemId: 'blood_rune', qtyMin: 8, qtyMax: 16, chance: 1 }, { itemId: 'coins', qtyMin: 850, qtyMax: 1500, chance: 1 }] },

  // === ASHBORN CITADEL (BOSS ARENA) ===
  { id: 'portal_citadel_exit', kind: 'portal', name: 'Exit to Cinderpeak', region: 'ashborn_citadel', x: 200, z: -84, targetRegion: 'cinderpeak', targetX: 0, targetZ: -90, actionLabel: 'Retreat', examine: 'Escape the heat of the Citadel.' },
  { id: 'obj_ac_font', kind: 'prayer_altar', name: 'Emberlight Shrine', region: 'ashborn_citadel', x: 190, z: -86, actionLabel: 'Restore', examine: 'Recharges Prayer before facing Ignaroth.' },
  { id: 'chest_ac_hoard', kind: 'chest', name: 'Ashborn Hoard', region: 'ashborn_citadel', x: 200, z: -134, actionLabel: 'Open', examine: 'Gleaming spoils of the volcanic lord.', lootTable: [{ itemId: 'diamond', qtyMin: 1, qtyMax: 2, chance: 1 }, { itemId: 'runite_ore', qtyMin: 3, qtyMax: 5, chance: 1 }, { itemId: 'coins', qtyMin: 2500, qtyMax: 4500, chance: 1 }] },

  // === FROST SANCTUM (BOSS DUNGEON) ===
  { id: 'portal_fs_exit', kind: 'portal', name: 'Exit to Frostpeak', region: 'frost_sanctum', x: 332, z: 26, targetRegion: 'frostpeak', targetX: -102, targetZ: -132, actionLabel: 'Exit Sanctum', examine: 'Ascend back to the snowy pass.' },
  { id: 'obj_fs_font', kind: 'prayer_altar', name: 'Glacial Healing Font', region: 'frost_sanctum', x: 322, z: 24, actionLabel: 'Restore', examine: 'Quiet shrine restoring Prayer points.' },
  { id: 'chest_fs_hoard', kind: 'chest', name: 'Cryovax Hoard', region: 'frost_sanctum', x: 332, z: -24, actionLabel: 'Open', examine: 'Treasures encased in translucent frost.', lootTable: [{ itemId: 'frost_ore', qtyMin: 3, qtyMax: 5, chance: 1 }, { itemId: 'frost_ward_draught', qtyMin: 2, qtyMax: 2, chance: 1 }, { itemId: 'coins', qtyMin: 2200, qtyMax: 3800, chance: 1 }] },

  // === SUNKEN ZIGGURAT (BOSS DUNGEON) ===
  { id: 'portal_sz_exit', kind: 'portal', name: 'Exit to Golden Dunes', region: 'sunken_ziggurat', x: 332, z: -84, targetRegion: 'golden_dunes', targetX: 122, targetZ: 64, actionLabel: 'Exit Ziggurat', examine: 'Return to the desert daylight.' },
  { id: 'obj_sz_font', kind: 'prayer_altar', name: 'Sunwell Font', region: 'sunken_ziggurat', x: 322, z: -86, actionLabel: 'Restore', examine: 'Warm golden basin restoring Prayer points.' },
  { id: 'chest_sz_hoard', kind: 'chest', name: 'Pharaoh’s Treasury', region: 'sunken_ziggurat', x: 332, z: -134, actionLabel: 'Open', examine: 'Gilded relics sealed for millennia.', lootTable: [{ itemId: 'emerald', qtyMin: 2, qtyMax: 3, chance: 1 }, { itemId: 'sun_feast', qtyMin: 1, qtyMax: 1, chance: 1 }, { itemId: 'coins', qtyMin: 2400, qtyMax: 4200, chance: 1 }] },

  // === ANCIENT ARCHAEOLOGY EXCAVATION SITES ===
  { id: 'arch_briar_dig', kind: 'archaeology_site', variant: 'briar', name: 'Briar Dig Site', region: 'whispering_woods', x: -72, z: -4, levelReq: 15, skill: 'mining', xp: 68, yieldItemId: 'relic_briar_totem', respawnSec: 38, requireTool: 'mining', actionLabel: 'Excavate', examine: 'Half-buried druidic stones hiding Heartwood Totem Relics.' },
  { id: 'arch_starfall_dig', kind: 'archaeology_site', variant: 'starfall', name: 'Astral Ruin Dig', region: 'starfall_glade', x: -132, z: -24, levelReq: 35, skill: 'runecrafting', xp: 125, yieldItemId: 'relic_star_astrolabe', respawnSec: 42, requireTool: 'mining', actionLabel: 'Excavate', examine: 'Toppled moonwell observatory yielding Starfall Astrolabes.' },
  { id: 'arch_dunes_dig', kind: 'archaeology_site', variant: 'sun', name: 'Sunblade Excavation', region: 'golden_dunes', x: 138, z: 38, levelReq: 40, skill: 'mining', xp: 145, yieldItemId: 'relic_sunblade_hilt', respawnSec: 45, requireTool: 'mining', actionLabel: 'Excavate', examine: 'Wind-swept temple trench holding ancient Solar Hilt Relics.' },
  { id: 'arch_frost_dig', kind: 'archaeology_site', variant: 'frost', name: 'Glacial Relic Dig', region: 'frostpeak', x: -116, z: -116, levelReq: 45, skill: 'mining', xp: 165, yieldItemId: 'relic_frost_core', respawnSec: 45, requireTool: 'mining', actionLabel: 'Excavate', examine: 'Frozen monolith trench brimming with Glacial Core Relics.' },

  // === DISCOVERIES: LORE STONES, SECRET WALLS & REPAIRABLE BRIDGE ===
  { id: 'lore_oakhaven_founder', kind: 'lore_stone', name: 'Founder’s Marker', region: 'oakhaven', x: 14, z: -15, actionLabel: 'Read', examine: 'Weathered granite tablet chronicling the founding of Oakhaven along the Silver River.' },
  { id: 'lore_woods_druid', kind: 'lore_stone', name: 'Briar Circle Inscription', region: 'whispering_woods', x: -70, z: 16, actionLabel: 'Read', examine: 'Moss-draped stone carved with warning runes from the ancient grove-keepers.' },
  { id: 'lore_steppes_camp', kind: 'lore_stone', name: 'Abandoned Scout Journal', region: 'amber_steppes', x: -96, z: 65, actionLabel: 'Inspect', examine: 'A weathered satchel beside a burned-out lantern containing notes on Ironfang raids.' },
  { id: 'lore_starfall_moon', kind: 'lore_stone', name: 'Moonwell Tablet', region: 'starfall_glade', x: -98, z: -18, actionLabel: 'Read', examine: 'Silver script humming with quiet starlight, recalling when the glade watched over the valley.' },
  { id: 'lore_highcrag_survey', kind: 'lore_stone', name: 'Surveyor’s Obelisk', region: 'highcrag', x: 64, z: -26, actionLabel: 'Read', examine: 'Chiselled iron ore chart marking the deepest veins of Highcrag ridge.' },
  { id: 'lore_dunes_pharaoh', kind: 'lore_stone', name: 'Sunken Dynasty Stele', region: 'golden_dunes', x: 132, z: 54, actionLabel: 'Read', examine: 'Sand-scoured hieroglyphs naming Pharaoh Khepri and the golden solar ward.' },
  { id: 'lore_frost_watch', kind: 'lore_stone', name: 'Jarl’s Cairn Rune', region: 'frostpeak', x: -74, z: -112, actionLabel: 'Read', examine: 'Frost-rimmed marker left by the first watchmen who sealed Cryovax beneath the ice.' },

  // === SECRET CRACKED WALLS (Hidden Treasure Caches) ===
  { id: 'secret_woods_cache', kind: 'secret_wall', name: 'Cracked Ruin Wall', region: 'whispering_woods', x: -69, z: -14, actionLabel: 'Search Wall', examine: 'Loose ivy-covered masonry hides a hollow alcove behind the Briar ruin.' },
  { id: 'secret_vault_alcove', kind: 'secret_wall', name: 'Fractured Crypt Masonry', region: 'obsidian_vault', x: 176, z: -16, actionLabel: 'Search Wall', examine: 'A faint draft slips between cracked obsidian blocks—something glints inside.' },
  { id: 'secret_ziggurat_niche', kind: 'secret_wall', name: 'Loose Sandstone Seal', region: 'golden_dunes', x: 108, z: 76, actionLabel: 'Search Wall', examine: 'An unmarked sandstone slab shifts slightly beside the Ziggurat flank.' },

  // === REPAIRABLE BROKEN BRIDGE (Shortcut across Sunken Fen marsh) ===
  { id: 'obj_broken_bridge_fen', kind: 'broken_bridge', name: 'Broken Fen Footbridge', region: 'sunken_fen', x: -72, z: -46, levelReq: 20, skill: 'construction', xp: 140, actionLabel: 'Repair (3 Planks, 2 Iron Bars)', examine: 'Rotted pilings span the misty marsh gap. Repair it to unlock a swift shortcut.' },

  // === ADDITIONAL AGILITY SHORTCUTS ===
  { id: 'agil_oakhaven_hedge', kind: 'agility_obstacle', name: 'Riverside Stile', region: 'oakhaven', x: 20, z: 10, levelReq: 8, skill: 'agility', xp: 32, agilityDest: { x: 20, z: -2 }, actionLabel: 'Vault', examine: 'Hop swiftly along the Silver River embankment.' },
  { id: 'agil_dunes_ledge', kind: 'agility_obstacle', name: 'Sandstone Ledge Vault', region: 'golden_dunes', x: 108, z: 46, levelReq: 38, skill: 'agility', xp: 95, agilityDest: { x: 126, z: 48 }, actionLabel: 'Vault', examine: 'Spring across the wind-carved dune ridge toward the southern road.' },
];

export function distToSegment(px: number, pz: number, x1: number, z1: number, x2: number, z2: number): number {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const l2 = dx * dx + dz * dz;
  if (l2 === 0) return Math.hypot(px - x1, pz - z1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / l2));
  return Math.hypot(px - (x1 + t * dx), pz - (z1 + t * dz));
}

export function isNearRoad(x: number, z: number, pad = 2.0): boolean {
  for (const r of ROADS) {
    const req = r.width * 0.5 + pad;
    for (let i = 0; i < r.points.length - 1; i++) {
      if (distToSegment(x, z, r.points[i][0], r.points[i][1], r.points[i + 1][0], r.points[i + 1][1]) < req) {
        return true;
      }
    }
  }
  return false;
}

export function isNearPlaza(x: number, z: number, pad = 2.0): boolean {
  return Math.abs(x) < 9.5 + pad && Math.abs(z - 1.5) < 9.5 + pad;
}

export const OAKHAVEN_FOUNTAIN = { x: 0, z: 1.5, radius: 2.35 };

export function isNearFountain(x: number, z: number, pad = 0.5): boolean {
  return Math.hypot(x - OAKHAVEN_FOUNTAIN.x, z - OAKHAVEN_FOUNTAIN.z) < OAKHAVEN_FOUNTAIN.radius + pad;
}

export function isNearRiver(x: number, z: number, pad = 0.4): boolean {
  for (const r of RIVERS) {
    const req = r.width * 0.5 + pad;
    for (let i = 0; i < r.points.length - 1; i++) {
      if (distToSegment(x, z, r.points[i][0], r.points[i][1], r.points[i + 1][0], r.points[i + 1][1]) < req) {
        return true;
      }
    }
  }
  return false;
}

export function isNearBuilding(x: number, z: number, pad = 2.2): boolean {
  for (const b of BUILDINGS) {
    if (b.region === 'obsidian_vault' || b.region === 'ashborn_citadel' || b.region === 'frost_sanctum' || b.region === 'sunken_ziggurat') continue;
    const rot = b.rotation ?? 0;
    const dx = x - b.x;
    const dz = z - b.z;
    const cos = Math.cos(-rot);
    const sin = Math.sin(-rot);
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    if (Math.abs(lx) < b.w * 0.5 + pad && Math.abs(lz) < b.d * 0.5 + pad) {
      return true;
    }
  }
  return false;
}

export function isNearWorldObject(x: number, z: number, pad = 2.8): boolean {
  for (const o of WORLD_OBJECTS) {
    if (Math.hypot(x - o.x, z - o.z) < pad) return true;
  }
  return false;
}

function organicJitter(i: number, seed: number, amp: number): number {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return ((s - Math.floor(s)) - 0.5) * 2 * amp;
}

const RAW_DECOR_TREES: { x: number; z: number; region: RegionId; scale: number; variant: 'pine' | 'oak' | 'dead' | 'cypress' | 'palm' | 'snow_pine' | 'starfall' }[] = [
  // Perimeter & ambience trees around Oakhaven
  ...Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2 + organicJitter(i, 11, 0.08);
    const dist = 32 + organicJitter(i, 17, 3.2);
    return {
      x: Math.cos(angle) * dist,
      z: Math.sin(angle) * dist,
      region: 'oakhaven' as RegionId,
      scale: 0.9 + (i % 4) * 0.14,
      variant: (i % 2 === 0 ? 'oak' : 'pine') as 'oak' | 'pine',
    };
  }).filter((t) => !(t.x > 16 && t.z > -10 && t.z < 12) && !(t.x < -20 && t.z > -6 && t.z < 14) && !(Math.abs(t.x) < 12 && t.z < -18)),
  // Whispering woods organic clusters
  ...[-82, -74, -68, -58, -48, -38].flatMap((x, xi) =>
    [-20, -10, 10, 26, 34].map((z, zi) => {
      const id = xi * 10 + zi;
      return {
        x: x + organicJitter(id, 23, 3.4),
        z: z + organicJitter(id, 29, 3.4),
        region: 'whispering_woods' as RegionId,
        scale: 0.95 + ((xi + zi) % 3) * 0.24,
        variant: (zi % 2 === 0 ? 'pine' : 'oak') as 'pine' | 'oak',
      };
    })
  ),
  // Sunken Fen cypress/dead trees
  ...[-82, -70, -54, -40, -28].flatMap((x, xi) =>
    [-80, -68, -54, -36].map((z, zi) => {
      const id = xi * 10 + zi;
      return {
        x: x + organicJitter(id, 37, 3.8),
        z: z + organicJitter(id, 41, 3.8),
        region: 'sunken_fen' as RegionId,
        scale: 0.92 + ((xi + zi) % 3) * 0.22,
        variant: (zi % 2 === 0 ? 'cypress' : 'dead') as 'cypress' | 'dead',
      };
    })
  ),
  // Amber Steppes scattered golden oaks
  ...[-130, -116, -98, -80, -60, -40].flatMap((x, xi) =>
    [46, 62, 86, 98].map((z, zi) => {
      const id = xi * 10 + zi;
      return {
        x: x + organicJitter(id, 47, 4.2),
        z: z + organicJitter(id, 53, 4.2),
        region: 'amber_steppes' as RegionId,
        scale: 0.95 + ((xi + zi) % 3) * 0.22,
        variant: 'oak' as const,
      };
    })
  ).filter((t) => !(t.x > -90 && t.x < -56 && t.z > 50 && t.z < 72)),
  // Starfall Glade luminous twilight trees
  ...[-136, -124, -108, -96].flatMap((x, xi) =>
    [-38, -22, 6, 22, 34].map((z, zi) => {
      const id = xi * 10 + zi;
      return {
        x: x + organicJitter(id, 59, 3.0),
        z: z + organicJitter(id, 61, 3.0),
        region: 'starfall_glade' as RegionId,
        scale: 1.02 + ((xi + zi) % 3) * 0.22,
        variant: 'starfall' as const,
      };
    })
  ).filter((t) => Math.hypot(t.x + 114, t.z + 12) > 10),
  // Golden Dunes oasis palms
  ...[
    { x: 100, z: 26 }, { x: 128, z: 26 }, { x: 106, z: 42 }, { x: 126, z: 42 },
    { x: 136, z: 28 }, { x: 96, z: 36 }, { x: 112, z: 46 }, { x: 132, z: 54 },
  ].map((p, i) => ({ x: p.x, z: p.z, region: 'golden_dunes' as RegionId, scale: 1.0 + (i % 3) * 0.16, variant: 'palm' as const })),
  // Frostpeak snow-capped pines
  ...[-120, -104, -88, -70, -52, -32].flatMap((x, xi) =>
    [-148, -132, -110, -94].map((z, zi) => {
      const id = xi * 10 + zi;
      return {
        x: x + organicJitter(id, 67, 3.6),
        z: z + organicJitter(id, 71, 3.6),
        region: 'frostpeak' as RegionId,
        scale: 1.02 + ((xi + zi) % 3) * 0.25,
        variant: 'snow_pine' as const,
      };
    })
  ).filter((t) => Math.hypot(t.x + 96, t.z + 120) > 12 && Math.hypot(t.x + 64, t.z + 132) > 10),
];

export const DECOR_TREES = RAW_DECOR_TREES.filter(
  (t) =>
    !isNearRoad(t.x, t.z, 2.2) &&
    !isNearPlaza(t.x, t.z, 2.2) &&
    !isNearBuilding(t.x, t.z, 2.4) &&
    !isNearWorldObject(t.x, t.z, 2.6) &&
    !isNearRiver(t.x, t.z, 1.4) &&
    !isNearFountain(t.x, t.z, 1.5)
);

export function groundHeightAt(x: number, z: number): number {
  // Flat dungeons
  if (x > 152) return 0;
  // Gentle flat heartland around Oakhaven center
  const dTown = Math.hypot(x, z - 4);
  if (dTown < 26) return 0;
  let h = 0;
  // Highcrag elevation north-east
  if (x > 14 && z < -14) {
    const t = Math.min(1, Math.hypot(x - 46, z + 46) < 38 ? 1 - Math.hypot(x - 46, z + 46) / 48 : 0);
    h += t * 1.1;
  }
  // Cinderpeak ridge far north
  if (z < -48 && x > -24) {
    const t = Math.min(1, (-48 - z) / 55);
    h += t * 1.25;
  }
  // Frostpeak alpine lift north-west
  if (x < -22 && z < -86) {
    const t = Math.min(1, (-86 - z) / 60);
    h += t * 1.35;
  }
  // Golden Dunes rolling sand swells far east
  if (x > 92) {
    const t = Math.min(1, (x - 92) / 38);
    h += t * (0.4 + Math.sin(x * 0.08 + z * 0.05) * 0.35);
  }
  // Amber Steppes gentle rolling hills
  if (z > 38 && x < -26) {
    h += Math.sin(x * 0.06) * Math.cos(z * 0.05) * 0.32;
  }
  h += Math.sin(x * 0.045) * Math.cos(z * 0.045) * 0.16;
  return h;
}

export function isNearBridge(x: number, z: number): number | null {
  for (const b of BUILDINGS) {
    if (b.kind === 'bridge') {
      const halfW = b.w * 0.52;
      const halfD = b.d * 0.52;
      if (Math.abs(x - b.x) <= halfW && Math.abs(z - b.z) <= halfD) {
        return b.h;
      }
    }
  }
  return null;
}

