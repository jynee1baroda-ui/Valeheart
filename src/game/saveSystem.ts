import { AppearanceConfig, GameSettings, GraphicsPreset, Keybinds, SaveData, SaveSlotSummary, SkillId } from './types';
import { computeCombatLevel, levelForXp, makeDefaultSkillXp } from './xp';
import { SKILLS } from './data/skills';

const SAVE_VERSION = 1;
const SLOT_PREFIX = 'valeheart_save_slot_';
const BACKUP_PREFIX = 'valeheart_backup_slot_';

export const DEFAULT_APPEARANCE: AppearanceConfig = {
  skinColor: '#d9b28c',
  hairColor: '#4f3726',
  tunicColor: '#365a44',
  pantsColor: '#4a3f35',
  capeColor: '#3e6e48',
};

export const DEFAULT_KEYBINDS: Keybinds = {
  eat: 'KeyF',
  run: 'KeyR',
  strike: 'Space',
  loot: 'KeyG',
  map: 'KeyM',
  pack: 'KeyI',
  skills: 'KeyK',
  gear: 'KeyC',
  settings: 'KeyO',
};

export const DEFAULT_SETTINGS: GameSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.25,
  sfxVolume: 0.55,
  autoRetaliate: true,
  autosaveEnabled: true,

  graphicsPreset: 'high',
  shadowQuality: 'medium',
  resolutionScale: 1.0,
  drawDistance: 440,
  fogScale: 1.0,
  exposure: 1.1,
  weatherEffects: true,
  ambientLife: true,
  showNpcNames: true,
  showEnemyBars: true,
  showGroundLabels: true,

  reducedMotion: false,
  screenShake: true,
  highContrast: false,
  colorblindMode: 'none',
  uiScale: 1.0,
  chatFontSize: 'normal',
  showFloatingXp: true,
  nightBrightness: 0.55,

  cameraZoom: 19,
  cameraFov: 48,
  cameraSensitivity: 1.0,
  zoomSensitivity: 1.0,
  invertOrbitX: false,
  invertOrbitY: false,
  invertZoom: false,
  movementMode: 'both',
  shiftToDrop: true,
  defaultTransferQty: 1,
  rememberLastQty: true,
  confirmLargeTransactions: true,
  compactInventory: false,
  keybinds: { ...DEFAULT_KEYBINDS },
};

export const GRAPHICS_PRESETS: Record<GraphicsPreset, Partial<GameSettings>> = {
  low: {
    graphicsPreset: 'low',
    shadowQuality: 'off',
    resolutionScale: 0.7,
    drawDistance: 240,
    fogScale: 1.35,
    weatherEffects: false,
    ambientLife: false,
  },
  medium: {
    graphicsPreset: 'medium',
    shadowQuality: 'low',
    resolutionScale: 0.85,
    drawDistance: 340,
    fogScale: 1.12,
    weatherEffects: true,
    ambientLife: true,
  },
  high: {
    graphicsPreset: 'high',
    shadowQuality: 'medium',
    resolutionScale: 1.0,
    drawDistance: 440,
    fogScale: 1.0,
    weatherEffects: true,
    ambientLife: true,
  },
  ultra: {
    graphicsPreset: 'ultra',
    shadowQuality: 'high',
    resolutionScale: 1.5,
    drawDistance: 560,
    fogScale: 0.78,
    weatherEffects: true,
    ambientLife: true,
  },
};

function clampNum(v: unknown, fallback: number, min: number, max: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;
}

export function sanitizeSettings(raw: Partial<GameSettings> | undefined): GameSettings {
  const s = { ...DEFAULT_SETTINGS, ...(raw ?? {}) };
  const kb = { ...DEFAULT_KEYBINDS, ...(raw?.keybinds ?? {}) };
  return {
    ...s,
    musicVolume: clampNum(s.musicVolume, DEFAULT_SETTINGS.musicVolume, 0, 1),
    sfxVolume: clampNum(s.sfxVolume, DEFAULT_SETTINGS.sfxVolume, 0, 1),
    resolutionScale: clampNum(s.resolutionScale, DEFAULT_SETTINGS.resolutionScale, 0.5, 2.0),
    drawDistance: clampNum(s.drawDistance, DEFAULT_SETTINGS.drawDistance, 180, 620),
    fogScale: clampNum(s.fogScale, DEFAULT_SETTINGS.fogScale, 0.45, 1.8),
    exposure: clampNum(s.exposure, DEFAULT_SETTINGS.exposure, 0.75, 1.5),
    uiScale: clampNum(s.uiScale, DEFAULT_SETTINGS.uiScale, 0.85, 1.2),
    cameraZoom: clampNum(s.cameraZoom, DEFAULT_SETTINGS.cameraZoom, 9, 34),
    cameraFov: clampNum(s.cameraFov, DEFAULT_SETTINGS.cameraFov, 36, 65),
    cameraSensitivity: clampNum(s.cameraSensitivity, DEFAULT_SETTINGS.cameraSensitivity, 0.35, 2.2),
    zoomSensitivity: clampNum(s.zoomSensitivity, DEFAULT_SETTINGS.zoomSensitivity, 0.35, 2.2),
    nightBrightness: clampNum(s.nightBrightness, DEFAULT_SETTINGS.nightBrightness ?? 0.55, 0.2, 1.0),
    keybinds: kb,
  };
}

export function createNewSave(slotId: number, playerName: string, appearance: AppearanceConfig): SaveData {
  const skillXp = makeDefaultSkillXp();
  const inv: (SaveData['inventory'][number])[] = new Array(28).fill(null);
  // Generous classic starter pack so every Phase 1 & Phase 2 system works immediately!
  const starter = [
    { itemId: 'coins', qty: 120 },
    { itemId: 'bronze_axe', qty: 1 },
    { itemId: 'bronze_pickaxe', qty: 1 },
    { itemId: 'fishing_rod', qty: 1 },
    { itemId: 'hunting_snare', qty: 1 },
    { itemId: 'tinderbox', qty: 1 },
    { itemId: 'bread', qty: 5 },
    { itemId: 'cooked_shrimp', qty: 4 },
    { itemId: 'wheat_seed', qty: 4 },
    { itemId: 'sunleaf_seed', qty: 3 },
    { itemId: 'vial', qty: 5 },
    { itemId: 'rune_essence', qty: 12 },
    { itemId: 'air_rune', qty: 25 },
    { itemId: 'water_rune', qty: 15 },
    { itemId: 'feathers', qty: 30 },
    { itemId: 'shortbow', qty: 1 },
    { itemId: 'bronze_arrow', qty: 40 },
    { itemId: 'apprentice_staff', qty: 1 },
    { itemId: 'torch', qty: 1 },
  ];
  starter.forEach((s, idx) => {
    inv[idx] = s;
  });

  return {
    version: SAVE_VERSION,
    slotId,
    savedAt: Date.now(),
    playTimeSec: 0,
    playerName: playerName.trim().slice(0, 18) || 'Adventurer',
    appearance,
    region: 'oakhaven',
    x: 0,
    z: 5.4,
    hp: 100,
    prayerPoints: 10,
    runEnergy: 100,
    specEnergy: 100,
    running: true,
    poisonTicks: 0,
    poisonDmg: 0,
    combatStyle: 'accurate',
    activeSpellId: 'wind_bolt',
    activePrayers: [],
    skillXp,
    tempBoosts: {},
    inventory: inv,
    equipment: {
      weapon: 'bronze_sword',
      shield: 'wooden_shield',
      cape: 'traveler_cape',
      feet: 'traveler_boots',
      hands: 'leather_gloves',
    },
    bankTabs: [
      [
        { itemId: 'logs', qty: 6 },
        { itemId: 'copper_ore', qty: 4 },
        { itemId: 'tin_ore', qty: 4 },
        { itemId: 'cooked_trout', qty: 4 },
      ],
      [],
      [],
      [],
      [],
      [],
    ],
    bankTabNames: ['Main', 'Gear', 'Resources', 'Magic', 'Potions', 'Relics'],
    quests: {},
    questPoints: 0,
    discoveredRegions: ['oakhaven'],
    unlockedWaystones: ['ws_oakhaven'],
    openedChests: [],
    solvedPuzzles: {},
    farmingPlots: {},
    estate: {
      built: false,
      furnace: false,
      anvil: false,
      altar: false,
      storage: false,
      herbGarden: false,
      banner: false,
    },
    slayerTask: null,
    slayerPoints: 0,
    slayerStreak: 0,
    totalKills: 0,
    bossKills: {},
    settings: { ...DEFAULT_SETTINGS, keybinds: { ...DEFAULT_KEYBINDS } },
    worldTime: 0.42,
    lockedSlots: [],
    bankPresets: [],
    reputation: { oakhaven: 0, amber_steppes: 0, sunspire: 0, golden_dunes: 0, frostpeak: 0 },
    bestiaryKills: {},
    collectionItems: [],
    unlockedPets: [],
    activePetId: null,
    claimedDiaries: [],
    activeClue: null,
    trackedTarget: null,
    cluesCompleted: 0,
    worldEventsClaimed: 0,
    activeLightId: 'torch',
    repairedStructures: [],
    discoveredSecrets: [],
    tutorialStep: 0,
    tutorialDismissed: false,
    tutorialGuideOn: true,
    favoriteSlots: [],
    lockedBankItems: [],
    lastBankTab: 0,
    lastTransferQty: 1,
    inventorySort: 'category',
    bankSort: 'name',
    recentItemIds: [],
    itemHistory: [],
    bankHistory: [],
    inventoryPresets: [],
    customQtyAmount: 20,
  };
}

function validateAndRepairSave(raw: unknown, slotId: number): SaveData | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Partial<SaveData>;
  if (typeof s.playerName !== 'string' || !s.skillXp || !Array.isArray(s.inventory)) {
    return null;
  }
  const base = createNewSave(slotId, s.playerName, s.appearance ?? DEFAULT_APPEARANCE);
  const repairedXp = makeDefaultSkillXp();
  for (const key of Object.keys(SKILLS) as SkillId[]) {
    const val = (s.skillXp as Record<string, unknown>)[key];
    repairedXp[key] = typeof val === 'number' && Number.isFinite(val) && val >= 0 ? val : repairedXp[key];
  }

  const inv = new Array(28).fill(null);
  for (let i = 0; i < 28; i++) {
    const slot = s.inventory[i];
    if (slot && typeof slot.itemId === 'string' && typeof slot.qty === 'number' && slot.qty > 0) {
      inv[i] = { itemId: slot.itemId, qty: Math.floor(slot.qty), ...(slot.noted ? { noted: true } : {}) };
    }
  }

  const tabs: SaveData['bankTabs'] = Array.isArray(s.bankTabs) && s.bankTabs.length === 6 ? s.bankTabs : base.bankTabs;

  return {
    ...base,
    ...s,
    version: SAVE_VERSION,
    slotId,
    skillXp: repairedXp,
    inventory: inv,
    bankTabs: tabs.map((t) => (Array.isArray(t) ? t.filter((x) => x && typeof x.itemId === 'string' && x.qty > 0) : [])),
    bankTabNames: Array.isArray(s.bankTabNames) && s.bankTabNames.length === 6 ? s.bankTabNames : base.bankTabNames,
    equipment: s.equipment && typeof s.equipment === 'object' ? s.equipment : base.equipment,
    quests: s.quests && typeof s.quests === 'object' ? s.quests : {},
    discoveredRegions: Array.isArray(s.discoveredRegions) && s.discoveredRegions.length > 0 ? s.discoveredRegions : ['oakhaven'],
    unlockedWaystones: Array.isArray(s.unlockedWaystones) && s.unlockedWaystones.length > 0 ? s.unlockedWaystones : ['ws_oakhaven'],
    openedChests: Array.isArray(s.openedChests) ? s.openedChests : [],
    solvedPuzzles: s.solvedPuzzles && typeof s.solvedPuzzles === 'object' ? s.solvedPuzzles : {},
    farmingPlots: s.farmingPlots && typeof s.farmingPlots === 'object' ? s.farmingPlots : {},
    estate: s.estate && typeof s.estate === 'object' ? { ...base.estate, ...s.estate } : base.estate,
    settings: sanitizeSettings(s.settings && typeof s.settings === 'object' ? s.settings : undefined),
    bossKills: s.bossKills && typeof s.bossKills === 'object' ? s.bossKills : {},
    activePrayers: Array.isArray(s.activePrayers) ? s.activePrayers : [],
    tempBoosts: s.tempBoosts && typeof s.tempBoosts === 'object' ? s.tempBoosts : {},
    worldTime: typeof s.worldTime === 'number' && Number.isFinite(s.worldTime) ? ((s.worldTime % 1) + 1) % 1 : 0.42,
    lockedSlots: Array.isArray(s.lockedSlots) ? s.lockedSlots.filter((n) => typeof n === 'number' && n >= 0 && n < 28) : [],
    bankPresets: Array.isArray(s.bankPresets) ? s.bankPresets.slice(0, 6) : [],
    reputation: s.reputation && typeof s.reputation === 'object' ? { ...base.reputation, ...s.reputation } : base.reputation,
    bestiaryKills: s.bestiaryKills && typeof s.bestiaryKills === 'object' ? s.bestiaryKills : {},
    collectionItems: Array.isArray(s.collectionItems) ? s.collectionItems.filter((x) => typeof x === 'string') : [],
    unlockedPets: Array.isArray(s.unlockedPets) ? s.unlockedPets.filter((x) => typeof x === 'string') : [],
    activePetId: typeof s.activePetId === 'string' ? s.activePetId : null,
    claimedDiaries: Array.isArray(s.claimedDiaries) ? s.claimedDiaries.filter((x) => typeof x === 'string') : [],
    activeClue: s.activeClue && typeof s.activeClue === 'object' ? s.activeClue : null,
    trackedTarget: s.trackedTarget && typeof s.trackedTarget === 'object' ? s.trackedTarget : null,
    cluesCompleted: typeof s.cluesCompleted === 'number' && Number.isFinite(s.cluesCompleted) ? s.cluesCompleted : 0,
    worldEventsClaimed: typeof s.worldEventsClaimed === 'number' && Number.isFinite(s.worldEventsClaimed) ? s.worldEventsClaimed : 0,
    activeLightId: typeof s.activeLightId === 'string' ? s.activeLightId : null,
    repairedStructures: Array.isArray(s.repairedStructures) ? s.repairedStructures.filter((x) => typeof x === 'string') : [],
    discoveredSecrets: Array.isArray(s.discoveredSecrets) ? s.discoveredSecrets.filter((x) => typeof x === 'string') : [],
    // Existing veteran saves lacking tutorialStep start with the checklist tucked away (restartable from Guide).
    tutorialStep:
      typeof s.tutorialStep === 'number' && Number.isFinite(s.tutorialStep)
        ? Math.max(0, Math.floor(s.tutorialStep))
        : 7,
    tutorialDismissed: typeof s.tutorialDismissed === 'boolean' ? s.tutorialDismissed : true,
    tutorialGuideOn: typeof s.tutorialGuideOn === 'boolean' ? s.tutorialGuideOn : true,
    favoriteSlots: Array.isArray(s.favoriteSlots) ? s.favoriteSlots.filter((n) => typeof n === 'number' && n >= 0 && n < 28) : [],
    lockedBankItems: Array.isArray(s.lockedBankItems) ? s.lockedBankItems.filter((x) => typeof x === 'string') : [],
    lastBankTab: typeof s.lastBankTab === 'number' && s.lastBankTab >= 0 && s.lastBankTab < 6 ? Math.floor(s.lastBankTab) : 0,
    lastTransferQty: s.lastTransferQty === 'all' || (typeof s.lastTransferQty === 'number' && s.lastTransferQty > 0) ? s.lastTransferQty : 1,
    inventorySort: typeof s.inventorySort === 'string' ? s.inventorySort : 'category',
    bankSort: typeof s.bankSort === 'string' ? s.bankSort : 'name',
    recentItemIds: Array.isArray(s.recentItemIds) ? s.recentItemIds.filter((x) => typeof x === 'string').slice(0, 20) : [],
    itemHistory: Array.isArray(s.itemHistory) ? s.itemHistory.slice(0, 30) : [],
    bankHistory: Array.isArray(s.bankHistory) ? s.bankHistory.slice(0, 30) : [],
    inventoryPresets: Array.isArray(s.inventoryPresets) ? s.inventoryPresets.slice(0, 6) : [],
    customQtyAmount: typeof s.customQtyAmount === 'number' && Number.isFinite(s.customQtyAmount) && s.customQtyAmount > 0 ? Math.floor(s.customQtyAmount) : 20,
  };
}

export function saveGame(data: SaveData): boolean {
  try {
    const slotKey = `${SLOT_PREFIX}${data.slotId}`;
    const backupKey = `${BACKUP_PREFIX}${data.slotId}`;
    const existing = localStorage.getItem(slotKey);
    if (existing) {
      localStorage.setItem(backupKey, existing);
    }
    const payload = JSON.stringify({ ...data, savedAt: Date.now() });
    localStorage.setItem(slotKey, payload);
    return true;
  } catch {
    return false;
  }
}

export function loadGame(slotId: number): SaveData | null {
  try {
    const raw = localStorage.getItem(`${SLOT_PREFIX}${slotId}`);
    if (raw) {
      const parsed = validateAndRepairSave(JSON.parse(raw), slotId);
      if (parsed) return parsed;
    }
    // Attempt automatic backup recovery
    const backup = localStorage.getItem(`${BACKUP_PREFIX}${slotId}`);
    if (backup) {
      const parsed = validateAndRepairSave(JSON.parse(backup), slotId);
      if (parsed) return parsed;
    }
  } catch {
    try {
      const backup = localStorage.getItem(`${BACKUP_PREFIX}${slotId}`);
      if (backup) return validateAndRepairSave(JSON.parse(backup), slotId);
    } catch {
      return null;
    }
  }
  return null;
}

export function deleteSave(slotId: number) {
  try {
    localStorage.removeItem(`${SLOT_PREFIX}${slotId}`);
    localStorage.removeItem(`${BACKUP_PREFIX}${slotId}`);
  } catch {
    // ignore storage errors
  }
}

export function listSaveSlots(): SaveSlotSummary[] {
  const slots: SaveSlotSummary[] = [];
  for (let slotId = 1; slotId <= 3; slotId++) {
    const raw = localStorage.getItem(`${SLOT_PREFIX}${slotId}`);
    if (!raw) {
      slots.push({ slotId, exists: false });
      continue;
    }
    const save = loadGame(slotId);
    if (!save) {
      slots.push({ slotId, exists: true, corrupted: true });
      continue;
    }
    const levels = {} as Record<SkillId, number>;
    let totalLevel = 0;
    for (const k of Object.keys(SKILLS) as SkillId[]) {
      const l = levelForXp(save.skillXp[k] ?? 0);
      levels[k] = l;
      totalLevel += l;
    }
    slots.push({
      slotId,
      exists: true,
      playerName: save.playerName,
      combatLevel: computeCombatLevel(levels),
      totalLevel,
      region: save.region,
      questPoints: save.questPoints,
      savedAt: save.savedAt,
      playTimeSec: save.playTimeSec,
      appearance: save.appearance,
    });
  }
  return slots;
}

export function exportSaveJson(data: SaveData): string {
  return JSON.stringify({ ...data, savedAt: Date.now() }, null, 2);
}

export function importSaveJson(jsonText: string, slotId: number): SaveData | null {
  try {
    const parsed = JSON.parse(jsonText);
    const save = validateAndRepairSave(parsed, slotId);
    if (save) {
      saveGame(save);
      return save;
    }
    return null;
  } catch {
    return null;
  }
}
