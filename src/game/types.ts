export type SkillId =
  // Gathering
  | 'mining'
  | 'woodcutting'
  | 'fishing'
  | 'farming'
  | 'hunter'
  // Production & Crafting
  | 'smithing'
  | 'crafting'
  | 'cooking'
  | 'firemaking'
  | 'fletching'
  | 'herblore'
  | 'construction'
  | 'runecrafting'
  // Combat
  | 'attack'
  | 'strength'
  | 'defence'
  | 'ranged'
  | 'magic'
  | 'prayer'
  | 'hitpoints'
  // Additional
  | 'agility'
  | 'thieving'
  | 'slayer';

export type SkillCategory = 'gathering' | 'production' | 'combat' | 'exploration';

export interface SkillDefinition {
  id: SkillId;
  name: string;
  category: SkillCategory;
  color: string;
  accent: string;
  description: string;
  unlocks: { level: number; label: string }[];
}

export type EquipmentSlot =
  | 'head'
  | 'cape'
  | 'neck'
  | 'ammo'
  | 'weapon'
  | 'body'
  | 'shield'
  | 'legs'
  | 'hands'
  | 'feet'
  | 'ring';

export type ItemCategory =
  | 'weapon'
  | 'armour'
  | 'tool'
  | 'resource'
  | 'food'
  | 'potion'
  | 'rune'
  | 'ammo'
  | 'seed'
  | 'bones'
  | 'gem'
  | 'jewellery'
  | 'quest'
  | 'clue'
  | 'casket'
  | 'relic'
  | 'misc'
  | 'currency';

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'relic';

export type ClueTier = 'easy' | 'medium' | 'hard';
export type CombatWeakness =
  | 'slash'
  | 'crush'
  | 'ranged'
  | 'magic'
  | 'fire'
  | 'water'
  | 'air'
  | 'earth'
  | 'shadow';

export type WeaponStyle = 'sword' | 'scimitar' | 'axe' | 'mace' | 'greatsword' | 'bow' | 'staff' | 'dagger' | 'halberd';

export interface ItemStats {
  attack?: number;
  strength?: number;
  defence?: number;
  rangedAttack?: number;
  rangedStrength?: number;
  magicAttack?: number;
  magicDamage?: number;
  prayer?: number;
  attackSpeed?: number; // seconds per swing
  range?: number; // attack distance in world units
  twoHanded?: boolean;
}

export interface ItemDefinition {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  value: number;
  stackable: boolean;
  description: string;
  color: string;
  secondaryColor?: string;
  icon: string; // glyph key
  slot?: EquipmentSlot;
  stats?: ItemStats;
  requirements?: Partial<Record<SkillId, number>>;
  weaponStyle?: WeaponStyle;
  toolTier?: {
    skill: 'woodcutting' | 'mining' | 'fishing' | 'hunter';
    power: number;
  };
  healAmount?: number;
  prayerRestore?: number;
  energyRestore?: number;
  buff?: {
    id: string;
    label: string;
    stat:
      | 'xp_boost'
      | 'gather_speed'
      | 'regen'
      | 'fire_ward'
      | 'frost_ward'
      | 'crit_boost'
      | 'lifesteal'
      | 'swiftness'
      | 'prayer_regen';
    value: number;
    durationSec: number;
    color: string;
  };
  potionEffect?: {
    skill?: SkillId;
    boost?: number;
    curePoison?: boolean;
    heal?: number;
    energy?: number;
    prayer?: number;
    duration?: number;
  };
  prayerXp?: number;
  burnXp?: number;
  burnLevel?: number;
  specialAttack?: {
    name: string;
    cost: number;
    damageMult: number;
    accuracyMult: number;
    healRatio?: number;
    aoe?: boolean;
    stunSec?: number;
    description: string;
  };
  farmResult?: {
    cropId: string;
    harvestName: string;
    level: number;
    xp: number;
    growSeconds: number;
    yieldMin: number;
    yieldMax: number;
  };
  clueTier?: ClueTier;
  petUnlockId?: string;
  lightRadius?: number;
  lightColor?: string;
}

export interface ItemStack {
  itemId: string;
  qty: number;
  noted?: boolean;
}

export type TransferQtyMode = 1 | 5 | 10 | 15 | 25 | 50 | 'all' | number;
export type ItemSortMode = 'name' | 'rarity' | 'category' | 'quantity' | 'value' | 'recent';

export interface HistoryEntry {
  id: number;
  itemId: string;
  qty: number;
  action: 'acquired' | 'deposited' | 'withdrawn' | 'bought' | 'sold' | 'dropped' | 'crafted';
  time: string;
}

export interface InventoryPreset {
  id: string;
  name: string;
  slots: (ItemStack | null)[];
}

export type CombatStyle = 'accurate' | 'aggressive' | 'defensive' | 'ranged' | 'magic';

export interface PrayerDef {
  id: string;
  name: string;
  level: number;
  drainPerSec: number;
  icon: string;
  description: string;
  group: 'defence' | 'strength' | 'attack' | 'ranged' | 'magic' | 'overhead' | 'valor';
  boosts?: {
    attack?: number;
    strength?: number;
    defence?: number;
    ranged?: number;
    magic?: number;
    protectMelee?: boolean;
    protectRanged?: boolean;
    protectMagic?: boolean;
  };
}

export interface SpellDef {
  id: string;
  name: string;
  level: number;
  xp: number;
  runes: ItemStack[];
  type: 'combat' | 'utility';
  maxHit?: number;
  cooldown?: number;
  color: string;
  element?: 'air' | 'water' | 'earth' | 'fire' | 'shadow';
  description: string;
  teleportTo?: string;
  healAmount?: number;
  curePoison?: boolean;
  alchemy?: boolean;
}

export type ProductionCategory =
  | 'smelting'
  | 'smithing'
  | 'cooking'
  | 'fletching'
  | 'crafting'
  | 'herblore'
  | 'runecrafting'
  | 'construction';

export interface RecipeDef {
  id: string;
  name: string;
  category: ProductionCategory;
  skill: SkillId;
  level: number;
  xp: number;
  inputs: ItemStack[];
  output: ItemStack;
  station: string;
  altarElement?: string;
  constructUpgrade?: string;
  description?: string;
}

export type RegionId =
  | 'oakhaven'
  | 'whispering_woods'
  | 'amber_steppes'
  | 'starfall_glade'
  | 'highcrag'
  | 'sunspire'
  | 'golden_dunes'
  | 'sunken_fen'
  | 'frostpeak'
  | 'cinderpeak'
  | 'obsidian_vault'
  | 'ashborn_citadel'
  | 'frost_sanctum'
  | 'sunken_ziggurat';

export type FactionId =
  | 'briar_pack'
  | 'ironfang_raiders'
  | 'dusk_cult'
  | 'frost_tide'
  | 'ashborn_legion';

export interface FactionDef {
  id: FactionId;
  name: string;
  title: string;
  color: string;
  bannerColor: string;
  description: string;
  homeRegion: RegionId;
  milestoneKills: number;
  milestoneBonus: string;
}

export interface ActiveBuffRuntime {
  id: string;
  label: string;
  stat:
    | 'xp_boost'
    | 'gather_speed'
    | 'regen'
    | 'fire_ward'
    | 'frost_ward'
    | 'crit_boost'
    | 'lifesteal'
    | 'swiftness'
    | 'prayer_regen';
  value: number;
  color: string;
  expiresAt: number;
}

export interface RegionDef {
  id: RegionId;
  name: string;
  subtitle: string;
  minLevel: number;
  maxLevel: number;
  groundColor: string;
  fogColor: string;
  fogDensity: number;
  skyTop: string;
  skyHorizon: string;
  ambientHex: string;
  sunHex: string;
  sunIntensity: number;
  isDungeon?: boolean;
  weather?: 'none' | 'pollen' | 'fireflies' | 'snow' | 'sand' | 'embers' | 'mist' | 'arcane';
  musicMood: 'town' | 'forest' | 'mountain' | 'coast' | 'swamp' | 'volcanic' | 'dungeon';
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  center: { x: number; z: number };
}

export type WorldObjectKind =
  | 'tree'
  | 'ore'
  | 'fishing_spot'
  | 'farming_patch'
  | 'hunting_spot'
  | 'furnace'
  | 'anvil'
  | 'range'
  | 'spinning_wheel'
  | 'herblore_table'
  | 'runecraft_altar'
  | 'prayer_altar'
  | 'bank_chest'
  | 'thieving_stall'
  | 'agility_obstacle'
  | 'construction_plot'
  | 'portal'
  | 'waystone'
  | 'chest'
  | 'campfire'
  | 'brazier'
  | 'rune_pillar'
  | 'noticeboard'
  | 'archaeology_site'
  | 'lore_stone'
  | 'secret_wall'
  | 'broken_bridge';

export interface WorldObjectDef {
  id: string;
  kind: WorldObjectKind;
  name: string;
  region: RegionId;
  x: number;
  z: number;
  rotation?: number;
  scale?: number;
  levelReq?: number;
  skill?: SkillId;
  xp?: number;
  yieldItemId?: string;
  respawnSec?: number;
  variant?: string;
  color?: string;
  actionLabel: string;
  examine: string;
  targetRegion?: RegionId;
  targetX?: number;
  targetZ?: number;
  lootTable?: { itemId: string; qtyMin: number; qtyMax: number; chance: number }[];
  questId?: string;
  puzzleIndex?: number;
  altarElement?: string;
  agilityDest?: { x: number; z: number };
  requireTool?: 'woodcutting' | 'mining' | 'fishing' | 'hunter';
  failChanceBase?: number;
  coinRange?: [number, number];
}

export interface BuildingDef {
  id: string;
  kind: 'house' | 'keep' | 'inn' | 'smithy' | 'temple' | 'tower' | 'ruin' | 'bridge' | 'dock' | 'wall' | 'gate' | 'estate' | 'arch' | 'pillar' | 'tent';
  region: RegionId;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rotation?: number;
  roofColor?: string;
  wallColor?: string;
  label?: string;
}

export type NpcRole = 'quest' | 'merchant' | 'banker' | 'trainer' | 'slayer' | 'guard' | 'ferryman' | 'service';

export interface DialogueOption {
  label: string;
  nextId?: string;
  action?:
    | { type: 'open_shop'; shopId: string }
    | { type: 'open_bank' }
    | { type: 'open_production'; category: ProductionCategory }
    | { type: 'open_slayer' }
    | { type: 'heal_full' }
    | { type: 'quest_accept'; questId: string }
    | { type: 'quest_turnin'; questId: string }
    | { type: 'quest_progress'; questId: string; flag: string }
    | { type: 'teleport'; x: number; z: number; region: RegionId }
    | { type: 'close' };
  requireQuestStage?: { questId: string; stage?: number; notCompleted?: boolean; completed?: boolean };
}

export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  options: DialogueOption[];
}

export interface NpcDef {
  id: string;
  name: string;
  title: string;
  role: NpcRole;
  region: RegionId;
  x: number;
  z: number;
  rotation?: number;
  cloakColor: string;
  tunicColor: string;
  hairColor: string;
  skinColor?: string;
  hat?: 'none' | 'crown' | 'wizard' | 'hood' | 'helm' | 'chef' | 'mitre';
  shopId?: string;
  questIds?: string[];
  dialogueRoot: string;
  dialogue: Record<string, DialogueNode>;
  examine: string;
}

export interface ShopDef {
  id: string;
  name: string;
  ownerName: string;
  description: string;
  stock: { itemId: string; qty: number; priceMult?: number }[];
  buyMultiplier: number; // merchant buys player items at % of value
}

export type EnemyArchetype =
  | 'slime'
  | 'rat'
  | 'goblin'
  | 'wolf'
  | 'skeleton'
  | 'bandit'
  | 'scorpion'
  | 'golem'
  | 'moss_giant'
  | 'wraith'
  | 'hydra'
  | 'demon'
  | 'briar_king'
  | 'vaelkor'
  | 'ignaroth'
  | 'cryovax'
  | 'khepri'
  | 'ice_giant'
  | 'mummy'
  | 'raider'
  | 'wisp';

export interface EnemyDrop {
  itemId: string;
  qtyMin: number;
  qtyMax: number;
  chance: number; // 0..1
}

export interface EnemyDef {
  id: string;
  name: string;
  archetype: EnemyArchetype;
  faction?: FactionId;
  combatLevel: number;
  maxHp: number;
  attack: number;
  strength: number;
  defence: number;
  maxHit: number;
  attackSpeed: number; // seconds
  aggressive: boolean;
  aggroRange: number;
  attackStyle: 'melee' | 'ranged' | 'magic';
  xpPerHp: number;
  slayerLevel?: number;
  poisonChance?: number;
  poisonDamage?: number;
  scale?: number;
  primaryColor: string;
  accentColor: string;
  isBoss?: boolean;
  isElite?: boolean;
  respawnSec: number;
  examine: string;
  weaknesses?: CombatWeakness[];
  drops: EnemyDrop[];
  bossMechanics?: {
    slamCooldown: number;
    slamRadius: number;
    slamDamage: number;
    enrageAtRatio: number;
    phaseTitle: string;
  };
}

export interface EnemySpawn {
  id: string;
  defId: string;
  region: RegionId;
  x: number;
  z: number;
  wanderRadius: number;
}

export interface QuestObjective {
  id: string;
  label: string;
  type: 'item' | 'kill' | 'flag' | 'skill' | 'object' | 'build' | 'slayer';
  targetId?: string;
  count?: number;
  skill?: SkillId;
  level?: number;
}

export interface QuestDef {
  id: string;
  name: string;
  category: 'main' | 'regional' | 'skill';
  difficulty: 'Novice' | 'Apprentice' | 'Adept' | 'Master' | 'Grandmaster';
  region: RegionId;
  giverNpcId: string;
  description: string;
  storyHook: string;
  requirements: {
    skills?: Partial<Record<SkillId, number>>;
    quests?: string[];
  };
  objectives: QuestObjective[];
  rewards: {
    xp?: Partial<Record<SkillId, number>>;
    items?: ItemStack[];
    coins?: number;
    questPoints: number;
    unlockNote?: string;
  };
}

export interface GroundItem {
  id: string;
  itemId: string;
  qty: number;
  region: RegionId;
  x: number;
  z: number;
  despawnAt: number;
}

export interface FarmingPlotState {
  cropId: string | null;
  plantedAt: number;
  readyAt: number;
  watered: boolean;
}

export interface EstateState {
  built: boolean;
  furnace: boolean;
  anvil: boolean;
  altar: boolean;
  storage: boolean;
  herbGarden: boolean;
  banner: boolean;
}

export interface SlayerAssignment {
  enemyDefId: string;
  enemyName: string;
  remaining: number;
  total: number;
  region: RegionId;
  rewardPoints: number;
  rewardCoins: number;
}

export interface AppearanceConfig {
  skinColor: string;
  hairColor: string;
  tunicColor: string;
  pantsColor: string;
  capeColor: string;
}

export type GraphicsPreset = 'low' | 'medium' | 'high' | 'ultra';
export type ShadowQuality = 'off' | 'low' | 'medium' | 'high';
export type ColorblindMode = 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';
export type ChatFontSize = 'compact' | 'normal' | 'large';
export type MovementMode = 'both' | 'wasd' | 'click';

export interface Keybinds {
  eat: string;
  run: string;
  strike: string;
  loot: string;
  map: string;
  pack: string;
  skills: string;
  gear: string;
  settings: string;
}

export interface GameSettings {
  // General & Audio
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  autoRetaliate: boolean;
  autosaveEnabled: boolean;

  // Graphics
  graphicsPreset: GraphicsPreset;
  shadowQuality: ShadowQuality;
  resolutionScale: number;
  drawDistance: number;
  fogScale: number;
  exposure: number;
  weatherEffects: boolean;
  ambientLife: boolean;
  showNpcNames: boolean;
  showEnemyBars: boolean;
  showGroundLabels: boolean;

  // Accessibility
  reducedMotion: boolean;
  screenShake: boolean;
  highContrast: boolean;
  colorblindMode: ColorblindMode;
  uiScale: number;
  chatFontSize: ChatFontSize;
  showFloatingXp: boolean;
  nightBrightness?: number;

  // Input & Controls
  cameraZoom: number;
  cameraFov: number;
  cameraSensitivity: number;
  zoomSensitivity: number;
  invertOrbitX: boolean;
  invertOrbitY: boolean;
  invertZoom: boolean;
  movementMode: MovementMode;
  shiftToDrop: boolean;
  defaultTransferQty?: TransferQtyMode;
  rememberLastQty?: boolean;
  confirmLargeTransactions?: boolean;
  compactInventory?: boolean;
  keybinds: Keybinds;
}

export interface LogMessage {
  id: number;
  time: string;
  channel: 'game' | 'loot' | 'combat' | 'quest' | 'skill';
  text: string;
}

export interface WorldFloatingText {
  id: number;
  x: number;
  y: number;
  z: number;
  text: string;
  kind: 'hit' | 'miss' | 'crit' | 'poison' | 'heal' | 'xp' | 'loot' | 'level';
  createdAt: number;
  duration: number;
}

export interface QuestProgressState {
  started: boolean;
  completed: boolean;
  kills: Record<string, number>;
  flags: Record<string, boolean>;
}

export type TownId = 'oakhaven' | 'sunspire' | 'amber_steppes' | 'frostpeak' | 'golden_dunes';
export type DayPhase = 'dawn' | 'morning' | 'afternoon' | 'sunset' | 'dusk' | 'night' | 'late_night';
export type WeatherType = 'clear' | 'rain' | 'fog' | 'snow';

export interface DiaryTaskDef {
  id: string;
  label: string;
  checkType: 'region' | 'quest' | 'skill' | 'kill' | 'boss' | 'estate' | 'collection' | 'clue' | 'waystone' | 'slayer';
  targetId?: string;
  count?: number;
  skill?: SkillId;
  level?: number;
}

export interface DiaryDef {
  id: string;
  region: RegionId;
  title: string;
  tier: 'Novice' | 'Adept' | 'Master';
  sealName: string;
  sealColor: string;
  perkDescription: string;
  tasks: DiaryTaskDef[];
  rewardCoins: number;
  rewardXp: Partial<Record<SkillId, number>>;
  rewardItems?: ItemStack[];
}

export interface ClueStepDef {
  id: string;
  tier: ClueTier;
  region: RegionId;
  title: string;
  riddle: string;
  hint: string;
  x: number;
  z: number;
  radius: number;
}

export interface ActiveClueState {
  tier: ClueTier;
  stepIndex: number;
  totalSteps: number;
  stepIds: string[];
}

export interface PetDef {
  id: string;
  name: string;
  title: string;
  sourceLabel: string;
  perkText: string;
  primaryColor: string;
  accentColor: string;
  archetype: 'fox' | 'owl' | 'golem' | 'wisp' | 'wyrmling' | 'scarab';
}

export interface TownRepDef {
  id: TownId;
  name: string;
  region: RegionId;
  crestColor: string;
  description: string;
  shopIds: string[];
}

export interface BankPreset {
  id: string;
  name: string;
  equipment: Partial<Record<EquipmentSlot, string>>;
  inventory: ItemStack[];
}

export interface TrackedTarget {
  label: string;
  region: RegionId;
  x: number;
  z: number;
  kind: 'quest' | 'clue' | 'slayer' | 'event' | 'custom';
}

export interface WorldEventRuntime {
  id: string;
  kind: 'starfall_meteor' | 'traveling_caravan' | 'cursed_chest';
  name: string;
  subtitle: string;
  region: RegionId;
  x: number;
  z: number;
  expiresAt: number;
  claimsLeft: number;
  color: string;
}

export interface SaveData {
  version: number;
  slotId: number;
  savedAt: number;
  playTimeSec: number;
  playerName: string;
  appearance: AppearanceConfig;
  region: RegionId;
  x: number;
  z: number;
  hp: number;
  prayerPoints: number;
  runEnergy: number;
  specEnergy: number;
  running: boolean;
  poisonTicks: number;
  poisonDmg: number;
  combatStyle: CombatStyle;
  activeSpellId: string;
  activePrayers: string[];
  skillXp: Record<SkillId, number>;
  tempBoosts: Partial<Record<SkillId, { amount: number; expiresAt: number }>>;
  activeBuffs?: ActiveBuffRuntime[];
  factionKills?: Partial<Record<FactionId, number>>;
  inventory: (ItemStack | null)[];
  equipment: Partial<Record<EquipmentSlot, string>>;
  ammoQty?: number;
  bankTabs: ItemStack[][];
  bankTabNames: string[];
  quests: Record<string, QuestProgressState>;
  questPoints: number;
  discoveredRegions: RegionId[];
  unlockedWaystones: string[];
  openedChests: string[];
  solvedPuzzles: Record<string, boolean>;
  farmingPlots: Record<string, FarmingPlotState>;
  estate: EstateState;
  slayerTask: SlayerAssignment | null;
  slayerPoints: number;
  slayerStreak: number;
  totalKills: number;
  bossKills: Record<string, number>;
  settings: GameSettings;
  // Living world, collections & QoL state
  worldTime?: number;
  lockedSlots?: number[];
  bankPresets?: BankPreset[];
  reputation?: Partial<Record<TownId, number>>;
  bestiaryKills?: Record<string, number>;
  collectionItems?: string[];
  unlockedPets?: string[];
  activePetId?: string | null;
  claimedDiaries?: string[];
  activeClue?: ActiveClueState | null;
  trackedTarget?: TrackedTarget | null;
  cluesCompleted?: number;
  worldEventsClaimed?: number;
  activeLightId?: string | null;
  repairedStructures?: string[];
  discoveredSecrets?: string[];
  tutorialStep?: number;
  tutorialDismissed?: boolean;
  tutorialGuideOn?: boolean;
  // Enhanced inventory & banking QoL
  favoriteSlots?: number[];
  lockedBankItems?: string[];
  lastBankTab?: number;
  lastTransferQty?: TransferQtyMode;
  inventorySort?: ItemSortMode;
  bankSort?: ItemSortMode;
  recentItemIds?: string[];
  itemHistory?: HistoryEntry[];
  bankHistory?: HistoryEntry[];
  inventoryPresets?: InventoryPreset[];
  customQtyAmount?: number;
}

export interface SaveSlotSummary {
  slotId: number;
  exists: boolean;
  playerName?: string;
  combatLevel?: number;
  totalLevel?: number;
  region?: RegionId;
  questPoints?: number;
  savedAt?: number;
  playTimeSec?: number;
  appearance?: AppearanceConfig;
  corrupted?: boolean;
}

export type PlayerActionKind =
  | 'idle'
  | 'walk'
  | 'combat'
  | 'chop'
  | 'mine'
  | 'fish'
  | 'cook'
  | 'smith'
  | 'pray'
  | 'thieve'
  | 'agility'
  | 'hunt'
  | 'farm'
  | 'cast'
  | 'build'
  | 'dead';

export interface ActiveEnemyRuntime {
  spawnId: string;
  defId: string;
  region: RegionId;
  x: number;
  z: number;
  homeX: number;
  homeZ: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  respawnAt: number;
  facing: number;
  lastAttackAt: number;
  lastSlamAt: number;
  inCombatWithPlayer: boolean;
  poisonTicks: number;
  poisonDmg: number;
  stunUntil: number;
  enraged: boolean;
  telegraph?: {
    x: number;
    z: number;
    radius: number;
    triggersAt: number;
  };
  attackAnimUntil: number;
  hitFlashUntil: number;
}

export interface ProjectileRuntime {
  id: number;
  startX: number;
  startY: number;
  startZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  color: string;
  kind: 'arrow' | 'spell';
  startTime: number;
  duration: number;
}

export type VfxKind =
  | 'wood_chips'
  | 'ore_sparks'
  | 'water_splash'
  | 'hit_spark'
  | 'crit_burst'
  | 'magic_burst'
  | 'heal_burst'
  | 'level_burst'
  | 'poison_puff'
  | 'slam_wave';

export interface VfxBurstRuntime {
  id: number;
  x: number;
  y: number;
  z: number;
  color: string;
  kind: VfxKind;
  count: number;
  createdAt: number;
}

export interface SlashArcRuntime {
  id: number;
  x: number;
  y: number;
  z: number;
  facing: number;
  color: string;
  scale: number;
  createdAt: number;
  duration: number;
}

export interface ModalState {
  type:
    | 'none'
    | 'dialogue'
    | 'bank'
    | 'shop'
    | 'production'
    | 'world_map'
    | 'skill_guide'
    | 'settings'
    | 'saves'
    | 'slayer'
    | 'trade_reserved'
    | 'estate'
    | 'codex'
    | 'clue'
    | 'death';
  npcId?: string;
  dialogueNodeId?: string;
  shopId?: string;
  productionCategory?: ProductionCategory;
  skillId?: SkillId;
  codexTab?: 'diaries' | 'collection' | 'bestiary' | 'reputation';
}

export interface ContextMenuAction {
  label: string;
  detail?: string;
  onSelect: () => void;
}

export interface ContextMenuState {
  x: number;
  y: number;
  title: string;
  actions: ContextMenuAction[];
}

export interface HoverInfo {
  label: string;
  action: string;
  sublabel?: string;
  color?: string;
}

export interface EngineSnapshot {
  save: SaveData;
  combatLevel: number;
  totalLevel: number;
  totalXp: number;
  maxHp: number;
  maxPrayer: number;
  levels: Record<SkillId, number>;
  effectiveLevels: Record<SkillId, number>;
  equipBonuses: {
    attack: number;
    strength: number;
    defence: number;
    rangedAttack: number;
    rangedStrength: number;
    magicAttack: number;
    magicDamage: number;
    prayer: number;
    attackSpeed: number;
    range: number;
  };
  playerAction: PlayerActionKind;
  targetEnemyId: string | null;
  targetEnemyName: string | null;
  targetEnemyHp: number;
  targetEnemyMaxHp: number;
  targetEnemyLevel: number;
  targetEnemyEnraged: boolean;
  gatheringObjectId: string | null;
  logs: LogMessage[];
  floatingTexts: WorldFloatingText[];
  xpPopup: { id: number; skill: SkillId; amount: number; color: string }[];
  actionBanner: { text: string; progress: number } | null;
  levelUpToast: { skill: SkillId; level: number; until: number } | null;
  questToast: { name: string; points: number; until: number } | null;
  depletedObjects: Record<string, number>;
  groundItems: GroundItem[];
  enemies: ActiveEnemyRuntime[];
  projectiles: ProjectileRuntime[];
  activeRipples: { x: number; z: number; color: string; createdAt: number }[];
  playerFacing: number;
  playerAnimPulse: number;
  equippedAmmoQty: number;
  worldTime: number;
  dayPhase: DayPhase;
  weather: WeatherType;
  weatherIntensity: number;
  activeLightRadius: number;
  worldEvent: WorldEventRuntime | null;
  atlasCompletionPct: number;
  diariesDoneCount: number;
  collectionCount: number;
  collectionTotal: number;
}
