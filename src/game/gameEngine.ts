import {
  ActiveBuffRuntime,
  ActiveEnemyRuntime,
  BankPreset,
  ClueTier,
  CombatStyle,
  CombatWeakness,
  DayPhase,
  DiaryTaskDef,
  EngineSnapshot,
  EquipmentSlot,
  FactionId,
  GroundItem,
  HistoryEntry,
  InventoryPreset,
  ItemDefinition,
  ItemSortMode,
  ItemStack,
  LogMessage,
  PlayerActionKind,
  ProjectileRuntime,
  RegionId,
  SaveData,
  SkillId,
  SlashArcRuntime,
  TownId,
  TrackedTarget,
  TransferQtyMode,
  VfxBurstRuntime,
  VfxKind,
  WeatherType,
  WorldEventRuntime,
  WorldFloatingText,
  WorldObjectDef,
} from './types';
import { ITEMS } from './data/items';
import { ACTIVITY_BANK_PRESETS, compareItemStacks } from './data/itemDatabase';
import { SKILLS } from './data/skills';
import { RECIPES } from './data/recipes';
import { PRAYERS, SLAYER_POOL, SPELLS } from './data/combatData';
import { ENEMIES, ENEMY_SPAWNS, NPCS, SHOPS } from './data/npcsAndEnemies';
import { FACTIONS } from './data/factions';
import { QUESTS } from './data/quests';
import { DIARIES } from './data/diaries';
import { CLUE_BY_ID, rollClueChain } from './data/clues';
import { ALL_COLLECTION_ITEM_IDS, PETS, townForRegion, TOWNS, getRepTier } from './data/collections';
import { TUTORIAL_STEPS, TutorialStepKey } from './data/tutorial';
import {
  BUILDINGS,
  isNearRiver,
  OAKHAVEN_FOUNTAIN,
  REGIONS,
  regionAtPosition,
  WORLD_OBJECTS,
} from './data/worldData';
import { computeCombatLevel, computeEquipmentBonuses, levelForXp } from './xp';
import { saveGame, sanitizeSettings } from './saveSystem';
import { gameAudio } from './audio';

export const ESTATE_UPGRADES = [
  { key: 'built' as const, name: 'Timber Cottage', level: 1, xp: 180, planks: 4, coins: 150, desc: 'Raises your personal Oakhaven Estate cottage.' },
  { key: 'furnace' as const, name: 'Estate Furnace', level: 10, xp: 260, planks: 4, coins: 350, desc: 'Smelt ores right on your lawn.' },
  { key: 'anvil' as const, name: 'Private Anvil', level: 15, xp: 340, planks: 5, coins: 500, desc: 'Forge weapons beside your home.' },
  { key: 'herbGarden' as const, name: 'Herb Garden Bed', level: 20, xp: 400, planks: 5, coins: 650, desc: 'Decorative medicinal garden that boosts Farming yields.' },
  { key: 'storage' as const, name: 'Vault Chest (Bank)', level: 25, xp: 480, planks: 6, coins: 850, desc: 'Access your 6-tab bank at your estate.' },
  { key: 'altar' as const, name: 'Household Shrine', level: 32, xp: 620, planks: 6, coins: 1200, desc: 'Restore Prayer points at home.' },
  { key: 'banner' as const, name: 'Heraldic Banner', level: 42, xp: 900, planks: 8, coins: 2000, desc: 'Grants a permanent +8% XP aura across all skills.' },
];

function actionGerund(label: string): string {
  const low = label.toLowerCase();
  if (low === 'chop') return 'Chopping';
  if (low === 'mine') return 'Mining';
  if (low === 'fish') return 'Fishing';
  if (low === 'trap') return 'Trapping';
  if (low === 'track') return 'Tracking';
  if (low === 'snare') return 'Snaring';
  if (low === 'excavate') return 'Excavating';
  return `${label}ing`;
}

const WORLD_EVENT_SITES: { region: RegionId; x: number; z: number; placeLabel: string }[] = [
  { region: 'oakhaven', x: 16, z: -16, placeLabel: 'Northeast Oakhaven Meadow' },
  { region: 'whispering_woods', x: -38, z: 22, placeLabel: 'Whispering Woods South Glade' },
  { region: 'amber_steppes', x: -82, z: 46, placeLabel: 'Amber Steppes North Ridge' },
  { region: 'highcrag', x: 40, z: -60, placeLabel: 'Highcrag North Terrace' },
  { region: 'sunspire', x: 84, z: 18, placeLabel: 'Sunspire East Promontory' },
  { region: 'starfall_glade', x: -96, z: -22, placeLabel: 'Starfall Moonwell Clearing' },
  { region: 'golden_dunes', x: 96, z: 66, placeLabel: 'Golden Dunes Caravan Pass' },
  { region: 'frostpeak', x: -46, z: -136, placeLabel: 'Frostpeak Watch Shelf' },
];

const WORLD_EVENT_TYPES: { kind: WorldEventRuntime['kind']; title: string; color: string }[] = [
  { kind: 'starfall_meteor', title: 'Fallen Starfall Meteor', color: '#7cc9ff' },
  { kind: 'traveling_caravan', title: 'Gilded Caravan Chest', color: '#f5c249' },
  { kind: 'cursed_chest', title: 'Cursed Reliquary', color: '#b474ff' },
];

type PendingTarget =
  | { kind: 'enemy'; spawnId: string }
  | { kind: 'object'; objectId: string }
  | { kind: 'npc'; npcId: string }
  | { kind: 'ground'; groundId: string }
  | null;

export class GameEngine {
  public save: SaveData;
  private listeners = new Set<(snap: EngineSnapshot) => void>();

  public moveTarget: { x: number; z: number } | null = null;
  public pendingTarget: PendingTarget = null;
  public playerFacing = 0;
  public playerAction: PlayerActionKind = 'idle';
  public playerAnimPulse = 0;

  private actionCooldown = 0;
  private playerAttackCooldown = 0;
  private nextLogId = 1;
  private nextFloatId = 1;
  private nextProjId = 1;
  private nextGroundId = 1;
  private autosaveTimer = 0;
  private regenTimer = 0;
  private poisonTimer = 0;
  private lastEmit = 0;
  private dirty = true;

  public logs: LogMessage[] = [];
  public floatingTexts: WorldFloatingText[] = [];
  public xpPopup: { id: number; skill: SkillId; amount: number; color: string }[] = [];
  public actionBanner: { text: string; progress: number } | null = null;
  public levelUpToast: { skill: SkillId; level: number; until: number } | null = null;
  public questToast: { name: string; points: number; until: number } | null = null;
  public depletedObjects: Record<string, number> = {};
  public groundItems: GroundItem[] = [];
  public enemies: ActiveEnemyRuntime[] = [];
  public projectiles: ProjectileRuntime[] = [];
  public activeRipples: { x: number; z: number; color: string; createdAt: number }[] = [];
  public vfxBursts: VfxBurstRuntime[] = [];
  public slashArcs: SlashArcRuntime[] = [];
  public cameraShake = 0;
  private nextVfxId = 1;
  private enemyWanderTimers = new Map<string, { nextAt: number; targetX: number; targetZ: number }>();
  private queuedSpecial = false;
  private keyboardMovingThisFrame = false;
  private petPrayerTimer = 0;
  private worldEventTimer = 0;
  private worldEventSpawnIdx = 0;
  private worldEventSeq = 1;
  private lastWeaknessCalloutAt = 0;
  private weather: WeatherType = 'clear';
  private weatherTarget: WeatherType = 'clear';
  private weatherIntensity = 0;
  private weatherTimer = 95;
  private thunderTimer = 18;

  public worldEvent: WorldEventRuntime | null = null;
  public targetEnemyId: string | null = null;
  public gatheringObjectId: string | null = null;
  private gatheringProgress = 0;
  private gatheringDuration = 2.0;
  private tutorialOrigin: { x: number; z: number } | null = null;

  public onOpenDialogue?: (npcId: string) => void;
  public onOpenBank?: () => void;
  public onOpenShop?: (shopId: string) => void;
  public onOpenProduction?: (category: 'smelting' | 'smithing' | 'cooking' | 'fletching' | 'crafting' | 'herblore' | 'runecrafting' | 'construction') => void;
  public onOpenEstate?: () => void;
  public onOpenSlayer?: () => void;
  public onOpenClue?: () => void;
  public onOpenCodex?: (tab?: 'diaries' | 'collection' | 'bestiary' | 'reputation') => void;
  public onPlayerDeath?: () => void;

  constructor(initialSave: SaveData) {
    this.save = initialSave;
    this.initEnemies();
    this.worldEventTimer = 18;
    gameAudio.configure(this.save.settings);
    gameAudio.setMood(REGIONS[this.save.region]?.musicMood ?? 'town');
    this.addLog('game', `Welcome to Valeheart, ${this.save.playerName}. Click anywhere to walk, or click trees, ores, NPCs, and monsters to interact.`);
  }

  private initEnemies() {
    this.enemies = ENEMY_SPAWNS.map((sp) => {
      const def = ENEMIES[sp.defId];
      return {
        spawnId: sp.id,
        defId: sp.defId,
        region: sp.region,
        x: sp.x,
        z: sp.z,
        homeX: sp.x,
        homeZ: sp.z,
        hp: def.maxHp,
        maxHp: def.maxHp,
        alive: true,
        respawnAt: 0,
        facing: Math.random() * Math.PI * 2,
        lastAttackAt: 0,
        lastSlamAt: 0,
        inCombatWithPlayer: false,
        poisonTicks: 0,
        poisonDmg: 0,
        stunUntil: 0,
        enraged: false,
        attackAnimUntil: 0,
        hitFlashUntil: 0,
      };
    });
  }

  public loadSave(save: SaveData) {
    this.save = save;
    this.moveTarget = null;
    this.pendingTarget = null;
    this.targetEnemyId = null;
    this.gatheringObjectId = null;
    this.playerAction = 'idle';
    this.actionBanner = null;
    this.groundItems = [];
    this.depletedObjects = {};
    this.projectiles = [];
    this.initEnemies();
    gameAudio.configure(this.save.settings);
    gameAudio.setMood(REGIONS[this.save.region]?.musicMood ?? 'town');
    this.addLog('game', `Loaded ${save.playerName} (Slot ${save.slotId}).`);
    this.emit(true);
  }

  public subscribe(fn: (snap: EngineSnapshot) => void) {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  public emit(force = false) {
    const now = performance.now();
    if (!force && now - this.lastEmit < 60) {
      this.dirty = true;
      return;
    }
    this.dirty = false;
    this.lastEmit = now;
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public getLevels(): Record<SkillId, number> {
    const out = {} as Record<SkillId, number>;
    for (const k of Object.keys(SKILLS) as SkillId[]) {
      out[k] = levelForXp(this.save.skillXp[k] ?? 0);
    }
    return out;
  }

  public getEffectiveLevels(): Record<SkillId, number> {
    const lvls = this.getLevels();
    const now = Date.now();
    for (const k of Object.keys(this.save.tempBoosts) as SkillId[]) {
      const b = this.save.tempBoosts[k];
      if (b && b.expiresAt > now) {
        lvls[k] = Math.max(1, lvls[k] + b.amount);
      }
    }
    return lvls;
  }

  public getMaxHp(): number {
    return this.getLevels().hitpoints * 10;
  }

  public getMaxPrayer(): number {
    return this.getLevels().prayer * 10;
  }

  public getSnapshot(): EngineSnapshot {
    const levels = this.getLevels();
    const effectiveLevels = this.getEffectiveLevels();
    const equipBonuses = computeEquipmentBonuses(this.save.equipment);
    let totalLevel = 0;
    let totalXp = 0;
    for (const k of Object.keys(SKILLS) as SkillId[]) {
      totalLevel += levels[k];
      totalXp += Math.floor(this.save.skillXp[k] ?? 0);
    }
    const target = this.targetEnemyId ? this.enemies.find((e) => e.spawnId === this.targetEnemyId && e.alive) : null;
    const targetDef = target ? ENEMIES[target.defId] : null;
    return {
      save: this.save,
      combatLevel: computeCombatLevel(levels),
      totalLevel,
      totalXp,
      maxHp: levels.hitpoints * 10,
      maxPrayer: levels.prayer * 10,
      levels,
      effectiveLevels,
      equipBonuses,
      playerAction: this.playerAction,
      targetEnemyId: target?.spawnId ?? null,
      targetEnemyName: targetDef?.name ?? null,
      targetEnemyHp: target?.hp ?? 0,
      targetEnemyMaxHp: target?.maxHp ?? 0,
      targetEnemyLevel: targetDef?.combatLevel ?? 0,
      targetEnemyEnraged: target?.enraged ?? false,
      gatheringObjectId: this.gatheringObjectId,
      logs: this.logs,
      floatingTexts: this.floatingTexts,
      xpPopup: this.xpPopup,
      actionBanner: this.actionBanner,
      levelUpToast: this.levelUpToast && this.levelUpToast.until > Date.now() ? this.levelUpToast : null,
      questToast: this.questToast && this.questToast.until > Date.now() ? this.questToast : null,
      depletedObjects: this.depletedObjects,
      groundItems: this.groundItems,
      enemies: this.enemies,
      projectiles: this.projectiles,
      activeRipples: this.activeRipples,
      playerFacing: this.playerFacing,
      playerAnimPulse: this.playerAnimPulse,
      equippedAmmoQty: this.getEquippedAmmoQty(),
      worldTime: this.save.worldTime ?? 0.42,
      dayPhase: this.getDayPhase(),
      weather: this.weather,
      weatherIntensity: this.weatherIntensity,
      activeLightRadius: this.getActiveLightSource()?.radius ?? 0,
      worldEvent: this.worldEvent,
      atlasCompletionPct: this.getAtlasCompletionPct(),
      diariesDoneCount: DIARIES.filter((d) => (this.save.claimedDiaries ?? []).includes(d.id)).length,
      collectionCount: (this.save.collectionItems ?? []).length,
      collectionTotal: ALL_COLLECTION_ITEM_IDS.length,
    };
  }

  public getDayPhase(): DayPhase {
    const t = (((this.save.worldTime ?? 0.42) % 1) + 1) % 1;
    if (t >= 0.21 && t < 0.30) return 'dawn';
    if (t >= 0.30 && t < 0.48) return 'morning';
    if (t >= 0.48 && t < 0.65) return 'afternoon';
    if (t >= 0.65 && t < 0.74) return 'sunset';
    if (t >= 0.74 && t < 0.82) return 'dusk';
    if (t >= 0.82 && t < 0.96) return 'night';
    return 'late_night';
  }

  public getActiveLightSource(): { itemId: string; radius: number; color: string } | null {
    const id = this.save.activeLightId;
    if (id && this.countItem(id) > 0) {
      const def = ITEMS[id];
      if (def?.lightRadius) {
        return { itemId: id, radius: def.lightRadius, color: def.lightColor ?? '#ffaa44' };
      }
    }
    return null;
  }

  public toggleLightSource(itemId: string) {
    const def = ITEMS[itemId];
    if (!def?.lightRadius) return;
    if (this.countItem(itemId) <= 0) return;
    if (this.save.activeLightId === itemId) {
      this.save.activeLightId = null;
      this.addLog('game', `You extinguish your ${def.name}.`);
      gameAudio.play('click');
    } else {
      this.save.activeLightId = itemId;
      this.addLog('game', `You light your ${def.name}. Warm radiance pushes back the dark.`);
      gameAudio.play('fire');
      this.completeTutorialStep('toggle_light');
    }
    this.emit(true);
  }

  public getTutorialStepIndex(): number {
    return typeof this.save.tutorialStep === 'number' ? this.save.tutorialStep : TUTORIAL_STEPS.length;
  }

  public completeTutorialStep(stepKey: TutorialStepKey) {
    if (this.save.tutorialDismissed) return;
    const idx = this.getTutorialStepIndex();
    if (idx < 0 || idx >= TUTORIAL_STEPS.length) return;
    const current = TUTORIAL_STEPS[idx];
    if (current.key !== stepKey) return;

    if (current.coinsReward > 0) this.addItem('coins', current.coinsReward, true);
    if (current.bonusItemId) this.addItem(current.bonusItemId, current.bonusQty ?? 1, true);
    if (current.bonusSkill && current.bonusXp) this.grantXp(current.bonusSkill, current.bonusXp, true);

    this.save.tutorialStep = idx + 1;
    gameAudio.play(idx + 1 >= TUTORIAL_STEPS.length ? 'level_up' : 'discover');
    this.pushFloating(
      this.save.x,
      2.9,
      this.save.z,
      idx + 1 >= TUTORIAL_STEPS.length ? 'Training Complete!' : `Guide Step Complete!`,
      'level',
      2200
    );
    this.addLog(
      'quest',
      idx + 1 >= TUTORIAL_STEPS.length
        ? `Guide Complete! Reward: ${current.rewardText}. Open the Adventurer's Guide anytime for tips.`
        : `Step complete: ${current.title} (+${current.rewardText}).`
    );
    if (idx + 1 >= TUTORIAL_STEPS.length) {
      this.save.tutorialDismissed = true;
      this.spawnVfx(this.save.x, 1.5, this.save.z, '#ffd966', 'level_burst', 20);
    }
    this.manualSave(true);
    this.emit(true);
  }

  public dismissTutorial() {
    this.save.tutorialDismissed = true;
    gameAudio.play('click');
    this.emit(true);
  }

  public restartTutorial() {
    this.save.tutorialStep = 0;
    this.save.tutorialDismissed = false;
    this.save.tutorialGuideOn = true;
    this.tutorialOrigin = { x: this.save.x, z: this.save.z };
    this.addLog('quest', 'New Player Guide restarted. Follow the golden beacon!');
    gameAudio.play('click');
    this.emit(true);
  }

  public toggleTutorialGuide() {
    this.save.tutorialGuideOn = this.save.tutorialGuideOn === false;
    gameAudio.play('click');
    this.emit(true);
  }

  public notifyOpenedMapOrSkills() {
    this.completeTutorialStep('open_guide_or_map');
  }

  public getTutorialTarget(): { x: number; z: number; label: string } | null {
    if (this.save.tutorialDismissed || this.save.tutorialGuideOn === false) return null;
    const idx = this.getTutorialStepIndex();
    if (idx < 0 || idx >= TUTORIAL_STEPS.length) return null;
    const step = TUTORIAL_STEPS[idx];
    const hint = step.targetHint;
    if (!hint) return null;
    if (typeof hint === 'object') return hint;
    if (hint === 'npc_aldric') {
      const npc = NPCS.mayor_aldric;
      return npc ? { x: npc.x, z: npc.z, label: 'Mayor Aldric' } : null;
    }
    const wantKind =
      hint === 'nearest_tree' ? 'tree' : hint === 'nearest_rock' ? 'ore' : 'fishing_spot';
    let best: { x: number; z: number; label: string; d: number } | null = null;
    for (const o of WORLD_OBJECTS) {
      if (o.kind !== wantKind) continue;
      if (o.region !== 'oakhaven' && this.save.region === 'oakhaven') continue;
      if (o.levelReq && o.levelReq > 5) continue;
      const d = Math.hypot(o.x - this.save.x, o.z - this.save.z);
      if (!best || d < best.d) {
        best = { x: o.x, z: o.z, label: o.name, d };
      }
    }
    return best ? { x: best.x, z: best.z, label: best.label } : null;
  }

  public getAtlasCompletionPct(): number {
    const regionsPct = Math.min(1, this.save.discoveredRegions.length / Object.keys(REGIONS).length);
    const questsPct = Math.min(1, Object.values(this.save.quests).filter((q) => q.completed).length / Object.keys(QUESTS).length);
    const diariesPct = Math.min(1, (this.save.claimedDiaries ?? []).length / DIARIES.length);
    const collPct = Math.min(1, (this.save.collectionItems ?? []).length / Math.max(1, ALL_COLLECTION_ITEM_IDS.length));
    const waystonesTotal = WORLD_OBJECTS.filter((o) => o.kind === 'waystone').length || 1;
    const wayPct = Math.min(1, this.save.unlockedWaystones.length / waystonesTotal);
    return Math.round((regionsPct * 0.25 + questsPct * 0.25 + diariesPct * 0.2 + collPct * 0.2 + wayPct * 0.1) * 100);
  }

  public hasDiarySeal(diaryId: string): boolean {
    return (this.save.claimedDiaries ?? []).includes(diaryId);
  }

  public isDiaryTaskDone(task: DiaryTaskDef): boolean {
    const lvls = this.getLevels();
    switch (task.checkType) {
      case 'waystone':
        return Boolean(task.targetId && this.save.unlockedWaystones.includes(task.targetId));
      case 'quest':
        return Boolean(task.targetId && this.save.quests[task.targetId]?.completed);
      case 'estate':
        return Boolean(this.save.estate.built);
      case 'kill':
        return this.save.totalKills >= (task.count ?? 1);
      case 'region':
        return Boolean(task.targetId && this.save.discoveredRegions.includes(task.targetId as RegionId));
      case 'boss':
        return Boolean(task.targetId && (this.save.bossKills[task.targetId] ?? 0) >= (task.count ?? 1));
      case 'skill':
        return Boolean(task.skill && lvls[task.skill] >= (task.level ?? 1));
      case 'clue':
        return (this.save.cluesCompleted ?? 0) >= (task.count ?? 1);
      case 'collection':
        return (this.save.collectionItems ?? []).length >= (task.count ?? 1);
      default:
        return false;
    }
  }

  public isDiaryComplete(diaryId: string): boolean {
    const d = DIARIES.find((x) => x.id === diaryId);
    if (!d) return false;
    return d.tasks.every((t) => this.isDiaryTaskDone(t));
  }

  public claimDiary(diaryId: string) {
    const d = DIARIES.find((x) => x.id === diaryId);
    if (!d || this.hasDiarySeal(diaryId) || !this.isDiaryComplete(diaryId)) return;
    if (!this.save.claimedDiaries) this.save.claimedDiaries = [];
    this.save.claimedDiaries.push(diaryId);
    this.addItem('coins', d.rewardCoins, true);
    for (const [sk, amt] of Object.entries(d.rewardXp)) {
      this.grantXp(sk as SkillId, amt ?? 0, true);
    }
    for (const it of d.rewardItems ?? []) {
      this.addItem(it.itemId, it.qty, true);
    }
    const tid = townForRegion(d.region);
    if (tid) this.addReputation(tid, 120, d.sealName);
    this.addLog('quest', `Achievement Diary Claimed: ${d.title}! Unlocked ${d.sealName}.`);
    this.pushFloating(this.save.x, 3.3, this.save.z, `${d.sealName}!`, 'level', 2600);
    this.spawnVfx(this.save.x, 1.5, this.save.z, d.sealColor, 'level_burst', 24);
    gameAudio.play('quest_complete');
    this.manualSave(true);
    this.emit(true);
  }

  public recordCollection(itemId: string) {
    if (!ALL_COLLECTION_ITEM_IDS.includes(itemId)) return;
    if (!this.save.collectionItems) this.save.collectionItems = [];
    if (!this.save.collectionItems.includes(itemId)) {
      this.save.collectionItems.push(itemId);
      const name = ITEMS[itemId]?.name ?? itemId;
      this.addLog('quest', `Collection Log: Discovered ${name}! (${this.save.collectionItems.length}/${ALL_COLLECTION_ITEM_IDS.length})`);
    }
  }

  public addReputation(townId: TownId, amount: number, reason?: string) {
    if (amount <= 0) return;
    if (!this.save.reputation) this.save.reputation = {};
    const prev = this.save.reputation[townId] ?? 0;
    const next = prev + amount;
    this.save.reputation[townId] = next;
    const prevTier = getRepTier(prev);
    const nextTier = getRepTier(next);
    if (nextTier.title !== prevTier.title) {
      this.addLog('quest', `Reputation Up: You are now ${nextTier.title} in ${TOWNS[townId].name}! (${nextTier.discountPct}% shop discount)`);
      this.pushFloating(this.save.x, 3.0, this.save.z, `${nextTier.title}!`, 'level', 2200);
      gameAudio.play('level_up');
    } else if (reason && amount >= 25) {
      this.addLog('quest', `+${amount} ${TOWNS[townId].name} Standing (${reason}).`);
    }
  }

  public getShopDiscountPct(shopId: string): number {
    const town = (Object.values(TOWNS) as (typeof TOWNS)[TownId][]).find((t) => t.shopIds.includes(shopId));
    if (!town) return 0;
    const pts = this.save.reputation?.[town.id] ?? 0;
    return getRepTier(pts).discountPct;
  }

  public unlockPet(petId: string): boolean {
    const pet = PETS[petId];
    if (!pet) return false;
    if (!this.save.unlockedPets) this.save.unlockedPets = [];
    if (this.save.unlockedPets.includes(petId)) return false;
    this.save.unlockedPets.push(petId);
    if (!this.save.activePetId) this.save.activePetId = petId;
    this.addLog('quest', `NEW COMPANION PET: ${pet.name} (${pet.title}) has joined your journey!`);
    this.pushFloating(this.save.x, 3.5, this.save.z, `Pet: ${pet.name}!`, 'level', 2800);
    this.spawnVfx(this.save.x, 1.5, this.save.z, pet.accentColor, 'level_burst', 26);
    gameAudio.play('quest_complete');
    this.manualSave(true);
    this.emit(true);
    return true;
  }

  public summonPet(petId: string | null) {
    if (petId && !(this.save.unlockedPets ?? []).includes(petId)) return;
    this.save.activePetId = petId;
    if (petId && PETS[petId]) {
      this.addLog('game', `${PETS[petId].name} now follows at your side.`);
      this.spawnVfx(this.save.x, 1.0, this.save.z, PETS[petId].accentColor, 'magic_burst', 12);
    } else {
      this.addLog('game', 'Companion pet dismissed.');
    }
    gameAudio.play('click');
    this.emit(true);
  }

  public setTrackedTarget(target: TrackedTarget | null) {
    this.save.trackedTarget = target;
    gameAudio.play('click');
    this.emit(true);
  }

  public openClueScroll(invIndex: number) {
    const slot = this.save.inventory[invIndex];
    if (!slot) return;
    const def = ITEMS[slot.itemId];
    if (!def?.clueTier) return;
    const tier: ClueTier = def.clueTier;
    const current = this.save.activeClue;
    if (current && current.tier === tier) {
      this.onOpenClue?.();
      return;
    }
    const stepIds = rollClueChain(tier);
    if (stepIds.length === 0) return;
    this.save.activeClue = {
      tier,
      stepIds,
      stepIndex: 0,
      totalSteps: stepIds.length,
    };
    const first = CLUE_BY_ID[stepIds[0]];
    if (first) {
      this.save.trackedTarget = { label: `Clue: ${first.title}`, region: first.region, x: first.x, z: first.z, kind: 'clue' };
    }
    this.addLog('quest', `Unfolded ${def.name}! Follow the riddle or press Track on Map.`);
    gameAudio.play('click');
    this.onOpenClue?.();
    this.emit(true);
  }

  public digForClue() {
    const clue = this.save.activeClue;
    if (!clue) {
      this.addLog('game', 'You have no active Treasure Trail clue scroll.');
      return;
    }
    const stepId = clue.stepIds[clue.stepIndex];
    const step = CLUE_BY_ID[stepId];
    if (!step) return;
    const dist = Math.hypot(this.save.x - step.x, this.save.z - step.z);
    if (this.save.region !== step.region || dist > step.radius) {
      const regName = REGIONS[step.region]?.name ?? step.region;
      const hintDir = this.save.region === step.region
        ? `${Math.round(dist)}m ${step.z < this.save.z ? 'N' : 'S'}${step.x < this.save.x ? 'W' : 'E'}`
        : `Travel to ${regName}`;
      this.addLog('game', `You dig, finding only soil. Clue compass: ${hintDir}.`);
      this.pushFloating(this.save.x, 2.2, this.save.z, hintDir, 'miss', 1600);
      gameAudio.play('error');
      return;
    }
    this.playerAnimPulse++;
    this.spawnVfx(this.save.x, 0.6, this.save.z, '#f0c954', 'ore_sparks', 16);
    if (clue.stepIndex + 1 < clue.stepIds.length) {
      clue.stepIndex += 1;
      const next = CLUE_BY_ID[clue.stepIds[clue.stepIndex]];
      if (next) {
        this.save.trackedTarget = { label: `Clue: ${next.title}`, region: next.region, x: next.x, z: next.z, kind: 'clue' };
      }
      this.addLog('quest', `You uncover the next clue lead! (${clue.stepIndex + 1}/${clue.stepIds.length})`);
      this.pushFloating(this.save.x, 2.6, this.save.z, 'Next Clue!', 'level', 1900);
      gameAudio.play('coin');
    } else {
      const tier = clue.tier;
      this.removeItem(`clue_${tier}`, 1);
      this.save.activeClue = null;
      if (this.save.trackedTarget?.kind === 'clue') this.save.trackedTarget = null;
      this.addItem(`casket_${tier}`, 1, true);
      this.save.cluesCompleted = (this.save.cluesCompleted ?? 0) + 1;
      const tid = townForRegion(step.region);
      if (tid) this.addReputation(tid, tier === 'hard' ? 60 : tier === 'medium' ? 40 : 25, 'Treasure Trail');
      this.addLog('quest', `TREASURE FOUND! Unearthed a ${tier.toUpperCase()} Reward Casket!`);
      this.pushFloating(this.save.x, 3.0, this.save.z, 'Casket Found!', 'level', 2400);
      gameAudio.play('quest_complete');
      this.manualSave(true);
    }
    this.emit(true);
  }

  public openCasket(invIndex: number) {
    const slot = this.save.inventory[invIndex];
    if (!slot) return;
    const def = ITEMS[slot.itemId];
    if (!def || def.category !== 'casket') return;
    const tier: ClueTier = def.clueTier ?? 'easy';
    slot.qty -= 1;
    if (slot.qty <= 0) this.save.inventory[invIndex] = null;

    const coins = tier === 'hard' ? 2800 + Math.floor(Math.random() * 2200) : tier === 'medium' ? 1100 + Math.floor(Math.random() * 900) : 450 + Math.floor(Math.random() * 400);
    this.addItem('coins', coins, true);
    if (tier === 'easy') {
      this.addItem('uncut_sapphire', 2, true);
      this.addItem('cooked_salmon', 3, true);
      if (Math.random() < 0.18) this.addItem('ranger_crest_cape', 1, true);
      if (Math.random() < 0.18) this.unlockPet('pet_meadow_fox');
    } else if (tier === 'medium') {
      this.addItem('uncut_emerald', 2, true);
      this.addItem('nature_rune', 12, true);
      if (Math.random() < 0.25) this.addItem('ranger_crest_cape', 1, true);
      if (Math.random() < 0.15) this.addItem('gilded_helm', 1, true);
      if (Math.random() < 0.18) this.unlockPet('pet_star_owl');
    } else {
      this.addItem('uncut_ruby', 2, true);
      this.addItem('blood_rune', 14, true);
      if (Math.random() < 0.35) this.addItem('gilded_helm', 1, true);
      if (Math.random() < 0.3) this.addItem('ranger_crest_cape', 1, true);
      if (Math.random() < 0.2) this.addItem('relic_star_astrolabe', 1, true);
      if (Math.random() < 0.22) this.unlockPet('pet_void_wisp');
    }
    this.spawnVfx(this.save.x, 1.5, this.save.z, '#ffd15c', 'level_burst', 26);
    this.pushFloating(this.save.x, 2.9, this.save.z, `Casket Looted!`, 'level', 2200);
    gameAudio.play('quest_complete');
    this.manualSave(true);
    this.emit(true);
  }

  private spawnNextWorldEvent() {
    const site = WORLD_EVENT_SITES[this.worldEventSpawnIdx % WORLD_EVENT_SITES.length];
    const template = WORLD_EVENT_TYPES[this.worldEventSpawnIdx % WORLD_EVENT_TYPES.length];
    this.worldEventSpawnIdx++;
    const now = Date.now();
    this.worldEvent = {
      id: `we_${this.worldEventSeq++}`,
      kind: template.kind,
      name: template.title,
      subtitle: site.placeLabel,
      region: site.region,
      x: site.x,
      z: site.z,
      color: template.color,
      expiresAt: now + 150_000,
      claimsLeft: 1,
    };
    this.addLog('quest', `WORLD EVENT: ${template.title} appeared at ${site.placeLabel} (${REGIONS[site.region].name})!`);
    gameAudio.play('teleport');
    this.emit(true);
  }

  public interactWorldEvent() {
    const ev = this.worldEvent;
    if (!ev || ev.claimsLeft <= 0) return;
    const dist = Math.hypot(ev.x - this.save.x, ev.z - this.save.z);
    if (ev.region !== this.save.region || dist > 5.5) {
      this.save.trackedTarget = { label: ev.name, region: ev.region, x: ev.x, z: ev.z, kind: 'event' };
      this.addLog('game', `${ev.name} is marked on your compass and map! (${REGIONS[ev.region].name})`);
      if (ev.region === this.save.region) {
        this.moveTarget = { x: ev.x, z: ev.z };
        this.addRipple(ev.x, ev.z, ev.color);
      }
      this.emit(true);
      return;
    }
    ev.claimsLeft = 0;
    this.save.worldEventsClaimed = (this.save.worldEventsClaimed ?? 0) + 1;
    if (this.save.trackedTarget?.kind === 'event') this.save.trackedTarget = null;
    if (ev.kind === 'starfall_meteor') {
      this.addItem('runite_ore', 2, true);
      this.addItem('cosmic_rune', 6, true);
      this.grantXp('mining', 380);
      if (Math.random() < 0.25) this.addItem('relic_star_astrolabe', 1, true);
      if (Math.random() < 0.14) this.unlockPet('pet_star_owl');
    } else if (ev.kind === 'traveling_caravan') {
      this.addItem('coins', 950 + Math.floor(Math.random() * 550), true);
      this.addItem('sun_feast', 1, true);
      this.addItem('clue_medium', 1, true);
    } else {
      this.addItem('uncut_emerald', 2, true);
      this.addItem('blood_rune', 10, true);
      this.addItem('clue_easy', 1, true);
      this.grantXp('slayer', 320);
      if (Math.random() < 0.22) this.addItem('relic_briar_totem', 1, true);
    }
    const tid = townForRegion(ev.region);
    if (tid) this.addReputation(tid, 35, ev.name);
    this.spawnVfx(ev.x, 1.5, ev.z, ev.color, 'level_burst', 28);
    this.pushFloating(ev.x, 3.0, ev.z, `${ev.name} Claimed!`, 'level', 2400);
    this.addLog('quest', `Claimed spoils from ${ev.name}!`);
    gameAudio.play('quest_complete');
    this.worldEvent = null;
    this.worldEventTimer = 115;
    this.manualSave(true);
    this.emit(true);
  }

  private nextHistoryId = 1;

  private pushHistory(bucket: 'itemHistory' | 'bankHistory', itemId: string, qty: number, action: HistoryEntry['action']) {
    if (!itemId || qty <= 0) return;
    if (!this.save[bucket]) this.save[bucket] = [];
    const list = this.save[bucket]!;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    list.unshift({ id: this.nextHistoryId++, itemId, qty, action, time });
    if (list.length > 40) list.length = 40;
  }

  private recordRecentItem(itemId: string) {
    if (!this.save.recentItemIds) this.save.recentItemIds = [];
    const list = this.save.recentItemIds;
    const idx = list.indexOf(itemId);
    if (idx >= 0) list.splice(idx, 1);
    list.unshift(itemId);
    if (list.length > 18) list.length = 18;
  }

  public setTransferPrefs(partial: Partial<Pick<SaveData, 'lastTransferQty' | 'customQtyAmount' | 'lastBankTab'>>) {
    if (partial.lastTransferQty !== undefined) this.save.lastTransferQty = partial.lastTransferQty;
    if (partial.customQtyAmount !== undefined) this.save.customQtyAmount = Math.max(1, Math.min(99999, Math.floor(partial.customQtyAmount)));
    if (partial.lastBankTab !== undefined) this.save.lastBankTab = Math.max(0, Math.min(this.save.bankTabs.length - 1, partial.lastBankTab));
    this.emit(true);
  }

  public canItemBeNoted(itemId: string): boolean {
    const def = ITEMS[itemId];
    if (!def) return false;
    if (itemId === 'coins' || def.category === 'quest' || def.category === 'clue' || def.category === 'casket') return false;
    return !def.stackable;
  }

  public toggleLockSlot(index: number) {
    if (!this.save.lockedSlots) this.save.lockedSlots = [];
    const pos = this.save.lockedSlots.indexOf(index);
    if (pos >= 0) {
      this.save.lockedSlots.splice(pos, 1);
      this.addLog('game', `Unlocked pack slot ${index + 1}.`);
    } else {
      this.save.lockedSlots.push(index);
      this.addLog('game', `Locked pack slot ${index + 1} (protected from drop, sell & deposit all).`);
    }
    gameAudio.play('click');
    this.emit(true);
  }

  public toggleFavoriteSlot(index: number) {
    if (!this.save.favoriteSlots) this.save.favoriteSlots = [];
    const pos = this.save.favoriteSlots.indexOf(index);
    if (pos >= 0) {
      this.save.favoriteSlots.splice(pos, 1);
      this.addLog('game', `Removed favorite mark from slot ${index + 1}.`);
    } else {
      this.save.favoriteSlots.push(index);
      this.addLog('game', `Marked slot ${index + 1} as favorite.`);
    }
    gameAudio.play('click');
    this.emit(true);
  }

  public toggleLockBankItem(itemId: string) {
    if (!this.save.lockedBankItems) this.save.lockedBankItems = [];
    const name = ITEMS[itemId]?.name ?? itemId;
    const pos = this.save.lockedBankItems.indexOf(itemId);
    if (pos >= 0) {
      this.save.lockedBankItems.splice(pos, 1);
      this.addLog('game', `Unlocked ${name} in bank.`);
    } else {
      this.save.lockedBankItems.push(itemId);
      this.addLog('game', `Locked ${name} in bank (protected from bulk withdrawal).`);
    }
    gameAudio.play('click');
    this.emit(true);
  }

  public swapInventorySlots(fromIdx: number, toIdx: number) {
    if (fromIdx === toIdx) return;
    if (fromIdx < 0 || toIdx < 0 || fromIdx >= this.save.inventory.length || toIdx >= this.save.inventory.length) return;
    const a = this.save.inventory[fromIdx];
    const b = this.save.inventory[toIdx];
    // Merge identical stackable / noted items when dragged onto each other
    if (a && b && a.itemId === b.itemId && Boolean(a.noted) === Boolean(b.noted) && (a.noted || ITEMS[a.itemId]?.stackable)) {
      b.qty += a.qty;
      this.save.inventory[fromIdx] = null;
      this.save.lockedSlots = (this.save.lockedSlots ?? []).filter((i) => i !== fromIdx);
      this.save.favoriteSlots = (this.save.favoriteSlots ?? []).filter((i) => i !== fromIdx);
      gameAudio.play('click');
      this.emit(true);
      return;
    }
    this.save.inventory[fromIdx] = b;
    this.save.inventory[toIdx] = a;
    const remapIdx = (arr?: number[]) => {
      if (!arr) return [];
      const hasA = arr.includes(fromIdx);
      const hasB = arr.includes(toIdx);
      const next = arr.filter((i) => i !== fromIdx && i !== toIdx);
      if (hasA) next.push(toIdx);
      if (hasB) next.push(fromIdx);
      return next;
    };
    this.save.lockedSlots = remapIdx(this.save.lockedSlots);
    this.save.favoriteSlots = remapIdx(this.save.favoriteSlots);
    gameAudio.play('click');
    this.emit(true);
  }

  public splitInventoryStack(index: number, splitQty: number) {
    const slot = this.save.inventory[index];
    if (!slot) return;
    const def = ITEMS[slot.itemId];
    if (!def || (!def.stackable && !slot.noted)) return;
    const qty = Math.max(1, Math.min(slot.qty - 1, Math.floor(splitQty)));
    if (slot.qty <= 1 || qty < 1) return;
    const empty = this.save.inventory.findIndex((s) => s === null);
    if (empty === -1) {
      this.addLog('game', 'No free slot to split that stack into.');
      gameAudio.play('error');
      return;
    }
    slot.qty -= qty;
    this.save.inventory[empty] = { itemId: slot.itemId, qty, ...(slot.noted ? { noted: true } : {}) };
    this.addLog('game', `Split ${qty}× ${def.name} into slot ${empty + 1}.`);
    gameAudio.play('click');
    this.emit(true);
  }

  public mergeInventoryStacks() {
    let merged = 0;
    const seen = new Map<string, number>();
    for (let i = 0; i < this.save.inventory.length; i++) {
      const slot = this.save.inventory[i];
      if (!slot) continue;
      const def = ITEMS[slot.itemId];
      if (!def?.stackable && !slot.noted) continue;
      const key = `${slot.itemId}::${slot.noted ? '1' : '0'}`;
      const firstIdx = seen.get(key);
      if (firstIdx !== undefined && this.save.inventory[firstIdx]) {
        this.save.inventory[firstIdx]!.qty += slot.qty;
        this.save.inventory[i] = null;
        this.save.lockedSlots = (this.save.lockedSlots ?? []).filter((x) => x !== i);
        this.save.favoriteSlots = (this.save.favoriteSlots ?? []).filter((x) => x !== i);
        merged++;
      } else {
        seen.set(key, i);
      }
    }
    this.addLog('game', merged > 0 ? `Merged ${merged} duplicate stack${merged > 1 ? 's' : ''}.` : 'All stackable items are already combined.');
    gameAudio.play('click');
    this.emit(true);
  }

  public sortInventory(sortMode: ItemSortMode) {
    const lockedSet = new Set(this.save.lockedSlots ?? []);
    const favSet = new Set(this.save.favoriteSlots ?? []);
    const entries = this.save.inventory.map((stack, i) => ({
      stack,
      locked: lockedSet.has(i),
      fav: favSet.has(i),
    }));
    const filled = entries.filter((e) => e.stack !== null);
    filled.sort((a, b) => {
      if (a.locked !== b.locked) return a.locked ? -1 : 1;
      if (a.fav !== b.fav) return a.fav ? -1 : 1;
      return compareItemStacks(a.stack!, b.stack!, sortMode, this.save.recentItemIds);
    });
    const nextInv: (ItemStack | null)[] = new Array(this.save.inventory.length).fill(null);
    const nextLocked: number[] = [];
    const nextFav: number[] = [];
    filled.forEach((entry, idx) => {
      nextInv[idx] = entry.stack;
      if (entry.locked) nextLocked.push(idx);
      if (entry.fav) nextFav.push(idx);
    });
    this.save.inventory = nextInv;
    this.save.lockedSlots = nextLocked;
    this.save.favoriteSlots = nextFav;
    this.save.inventorySort = sortMode;
    this.addLog('game', `Sorted pack by ${sortMode}.`);
    gameAudio.play('click');
    this.emit(true);
  }

  public bulkDepositSlots(indices: number[], tabIndex = 0) {
    let moved = 0;
    const locked = new Set(this.save.lockedSlots ?? []);
    const tab = this.save.bankTabs[tabIndex] ?? this.save.bankTabs[0];
    for (const i of indices) {
      if (locked.has(i)) continue;
      const slot = this.save.inventory[i];
      if (!slot) continue;
      const existing = tab.find((s) => s.itemId === slot.itemId);
      if (existing) existing.qty += slot.qty;
      else tab.push({ itemId: slot.itemId, qty: slot.qty });
      this.pushHistory('bankHistory', slot.itemId, slot.qty, 'deposited');
      this.save.inventory[i] = null;
      this.save.favoriteSlots = (this.save.favoriteSlots ?? []).filter((f) => f !== i);
      moved++;
    }
    if (moved > 0) {
      this.addLog('game', `Deposited ${moved} selected slot${moved > 1 ? 's' : ''} into bank.`);
      gameAudio.play('click');
    }
    this.emit(true);
  }

  public bulkDropSlots(indices: number[]) {
    const locked = new Set(this.save.lockedSlots ?? []);
    let dropped = 0;
    for (const i of indices) {
      if (locked.has(i)) continue;
      const slot = this.save.inventory[i];
      if (!slot) continue;
      this.dropInventorySlot(i, 'all');
      dropped++;
    }
    if (dropped > 0) this.addLog('game', `Dropped ${dropped} selected slot${dropped > 1 ? 's' : ''}.`);
  }

  public bulkLockSlots(indices: number[], lock: boolean) {
    if (!this.save.lockedSlots) this.save.lockedSlots = [];
    const set = new Set(this.save.lockedSlots);
    for (const i of indices) {
      if (!this.save.inventory[i]) continue;
      if (lock) set.add(i);
      else set.delete(i);
    }
    this.save.lockedSlots = Array.from(set);
    this.addLog('game', `${lock ? 'Locked' : 'Unlocked'} ${indices.length} pack slot${indices.length > 1 ? 's' : ''}.`);
    gameAudio.play('click');
    this.emit(true);
  }

  public saveInventoryPreset(index: number, name: string) {
    if (!this.save.inventoryPresets) this.save.inventoryPresets = [];
    const preset: InventoryPreset = {
      id: `inv_preset_${index + 1}`,
      name: name.trim().slice(0, 18) || `Pack ${index + 1}`,
      slots: this.save.inventory.map((s) => (s ? { ...s } : null)),
    };
    this.save.inventoryPresets[index] = preset;
    this.addLog('game', `Saved Pack Preset "${preset.name}".`);
    gameAudio.play('click');
    this.manualSave(true);
    this.emit(true);
  }

  public loadInventoryPreset(index: number, fromBank = false) {
    const preset = this.save.inventoryPresets?.[index];
    if (!preset) return;
    // Pull matching items from bank when invoked from bank, otherwise arrange existing pack items
    if (fromBank) {
      this.bankDepositAllInventory(false);
      for (const target of preset.slots) {
        if (!target) continue;
        const def = ITEMS[target.itemId];
        if (!def) continue;
        const got = this.takeItemFromBank(target.itemId, target.qty);
        if (got > 0) this.addItem(target.itemId, got, false, target.noted && this.canItemBeNoted(target.itemId));
      }
      this.addLog('game', `Loaded Pack Preset "${preset.name}" from bank.`);
    } else {
      // Rearrange items currently in pack to match preset order
      const pool = this.save.inventory.filter((x): x is ItemStack => x !== null).map((x) => ({ ...x }));
      const next: (ItemStack | null)[] = new Array(this.save.inventory.length).fill(null);
      preset.slots.forEach((target, idx) => {
        if (!target || idx >= next.length) return;
        const pIdx = pool.findIndex((p) => p.itemId === target.itemId && Boolean(p.noted) === Boolean(target.noted));
        if (pIdx >= 0) {
          next[idx] = pool.splice(pIdx, 1)[0];
        }
      });
      for (const rem of pool) {
        const empty = next.findIndex((s) => s === null);
        if (empty >= 0) next[empty] = rem;
      }
      this.save.inventory = next;
      this.addLog('game', `Arranged pack to match "${preset.name}" (open a bank to withdraw missing items).`);
    }
    gameAudio.play('click');
    this.emit(true);
  }

  private takeItemFromBank(itemId: string, qty: number): number {
    let grabbed = 0;
    for (const tab of this.save.bankTabs) {
      for (let i = tab.length - 1; i >= 0 && grabbed < qty; i--) {
        if (tab[i].itemId !== itemId) continue;
        const take = Math.min(tab[i].qty, qty - grabbed);
        tab[i].qty -= take;
        grabbed += take;
        if (tab[i].qty <= 0) tab.splice(i, 1);
      }
    }
    return grabbed;
  }

  public bankDepositWornGear() {
    let count = 0;
    const slots = Object.keys(this.save.equipment) as EquipmentSlot[];
    for (const s of slots) {
      const itemId = this.save.equipment[s];
      if (!itemId) continue;
      const qty = s === 'ammo' ? Math.max(1, this.save.ammoQty ?? 1) : 1;
      const tab = this.save.bankTabs[0];
      const existing = tab.find((x) => x.itemId === itemId);
      if (existing) existing.qty += qty;
      else tab.push({ itemId, qty });
      this.pushHistory('bankHistory', itemId, qty, 'deposited');
      delete this.save.equipment[s];
      if (s === 'ammo') delete this.save.ammoQty;
      count++;
    }
    if (count > 0) {
      this.addLog('game', `Deposited ${count} equipped items into bank.`);
      gameAudio.play('click');
    }
    this.emit(true);
  }

  public saveBankPreset(index: number, name: string) {
    if (!this.save.bankPresets) this.save.bankPresets = [];
    const preset: BankPreset = {
      id: `preset_${index + 1}`,
      name: name.trim().slice(0, 18) || `Preset ${index + 1}`,
      equipment: { ...this.save.equipment },
      inventory: this.save.inventory.filter((x): x is ItemStack => x !== null).map((x) => ({ itemId: x.itemId, qty: x.qty })),
    };
    this.save.bankPresets[index] = preset;
    this.addLog('game', `Saved Bank Preset "${preset.name}".`);
    gameAudio.play('click');
    this.manualSave(true);
    this.emit(true);
  }

  public loadBankPreset(index: number) {
    const preset = this.save.bankPresets?.[index];
    if (!preset) return;
    this.bankDepositAllInventory(false);
    this.bankDepositWornGear();
    for (const [s, itemId] of Object.entries(preset.equipment) as [EquipmentSlot, string | undefined][]) {
      if (!itemId) continue;
      if (this.takeItemFromBank(itemId, 1) > 0) {
        this.save.equipment[s] = itemId;
        if (s === 'ammo') this.save.ammoQty = Math.max(1, this.takeItemFromBank(itemId, 99) + 1);
      }
    }
    for (const st of preset.inventory) {
      const got = this.takeItemFromBank(st.itemId, st.qty);
      if (got > 0) this.addItem(st.itemId, got);
    }
    this.addLog('game', `Loaded Bank Preset "${preset.name}".`);
    gameAudio.play('click');
    this.emit(true);
  }

  public loadActivityPreset(presetId: string) {
    const preset = ACTIVITY_BANK_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    this.bankDepositAllInventory(false);
    this.bankDepositWornGear();
    let equippedCount = 0;
    for (const [slot, candidates] of Object.entries(preset.preferredEquipment) as [EquipmentSlot, string[] | undefined][]) {
      if (!candidates) continue;
      for (const itemId of candidates) {
        if (this.takeItemFromBank(itemId, 1) > 0) {
          this.save.equipment[slot] = itemId;
          if (slot === 'ammo') this.save.ammoQty = Math.max(1, this.takeItemFromBank(itemId, 199) + 1);
          equippedCount++;
          break;
        }
      }
    }
    let itemsCount = 0;
    for (const entry of preset.preferredItems) {
      for (const itemId of entry.itemIds) {
        const got = this.takeItemFromBank(itemId, entry.qty);
        if (got > 0) {
          this.addItem(itemId, got);
          itemsCount += got;
          break;
        }
      }
    }
    this.addLog('game', `Equipped "${preset.name}" kit (${equippedCount} gear · ${itemsCount} supplies).`);
    gameAudio.play('equip');
    this.emit(true);
  }

  public getEquippedAmmoQty(): number {
    if (!this.save.equipment.ammo) return 0;
    return this.save.ammoQty ?? 1;
  }

  public getBuffValue(stat: ActiveBuffRuntime['stat']): number {
    const now = Date.now();
    const list = this.save.activeBuffs ?? [];
    let sum = 0;
    for (const b of list) {
      if (b.stat === stat && b.expiresAt > now) {
        sum += b.value;
      }
    }
    return sum;
  }

  public applyBuff(buff: NonNullable<ItemDefinition['buff']>) {
    if (!this.save.activeBuffs) this.save.activeBuffs = [];
    const expiresAt = Date.now() + buff.durationSec * 1000;
    const idx = this.save.activeBuffs.findIndex((b) => b.id === buff.id);
    const entry: ActiveBuffRuntime = {
      id: buff.id,
      label: buff.label,
      stat: buff.stat,
      value: buff.value,
      color: buff.color,
      expiresAt,
    };
    if (idx >= 0) this.save.activeBuffs[idx] = entry;
    else this.save.activeBuffs.push(entry);
    this.addLog('skill', `Buff active: ${buff.label} (${Math.round(buff.durationSec / 60 * 10) / 10}m).`);
  }

  private getFactionXpMult(skill: SkillId): number {
    const fk = this.save.factionKills ?? {};
    let mult = 1.0;
    if ((fk.briar_pack ?? 0) >= FACTIONS.briar_pack.milestoneKills && (skill === 'woodcutting' || skill === 'hunter')) mult += 0.1;
    if ((fk.ironfang_raiders ?? 0) >= FACTIONS.ironfang_raiders.milestoneKills && (skill === 'mining' || skill === 'smithing')) mult += 0.1;
    if ((fk.dusk_cult ?? 0) >= FACTIONS.dusk_cult.milestoneKills && (skill === 'magic' || skill === 'runecrafting')) mult += 0.1;
    if ((fk.frost_tide ?? 0) >= FACTIONS.frost_tide.milestoneKills && (skill === 'defence' || skill === 'fishing')) mult += 0.1;
    if ((fk.ashborn_legion ?? 0) >= FACTIONS.ashborn_legion.milestoneKills && (skill === 'attack' || skill === 'strength')) mult += 0.1;
    return mult;
  }

  public spawnVfx(x: number, y: number, z: number, color: string, kind: VfxKind, count = 10) {
    this.vfxBursts = [
      ...this.vfxBursts.slice(-18),
      { id: this.nextVfxId++, x, y, z, color, kind, count, createdAt: Date.now() },
    ];
  }

  public triggerShake(amount: number) {
    if (this.save.settings.reducedMotion) return;
    this.cameraShake = Math.min(1.0, Math.max(this.cameraShake, amount));
  }

  public spawnSlash(x: number, y: number, z: number, facing: number, color: string, scale = 1.0) {
    this.slashArcs = [
      ...this.slashArcs.slice(-6),
      { id: this.nextVfxId++, x, y, z, facing, color, scale, createdAt: Date.now(), duration: 240 },
    ];
  }

  public addLog(channel: LogMessage['channel'], text: string) {
    const d = new Date();
    const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    this.logs = [...this.logs.slice(-79), { id: this.nextLogId++, time, channel, text }];
    this.emit();
  }

  private pushFloating(x: number, y: number, z: number, text: string, kind: WorldFloatingText['kind'], duration = 1250) {
    this.floatingTexts = [
      ...this.floatingTexts.slice(-24),
      { id: this.nextFloatId++, x, y, z, text, kind, createdAt: Date.now(), duration },
    ];
  }

  public addRipple(x: number, z: number, color = '#e6c26e') {
    this.activeRipples = [...this.activeRipples.slice(-8), { x, z, color, createdAt: Date.now() }];
  }

  public grantXp(skill: SkillId, rawAmount: number, showPopup = true) {
    if (rawAmount <= 0) return;
    const bannerMult = this.save.estate.banner ? 1.08 : 1.0;
    const buffMult = 1 + this.getBuffValue('xp_boost');
    const factionMult = this.getFactionXpMult(skill);
    const amount = Math.max(1, Math.round(rawAmount * bannerMult * buffMult * factionMult));
    const prevLvl = levelForXp(this.save.skillXp[skill] ?? 0);
    this.save.skillXp[skill] = (this.save.skillXp[skill] ?? 0) + amount;
    const newLvl = levelForXp(this.save.skillXp[skill]);

    if (showPopup && this.save.settings.showFloatingXp) {
      const id = this.nextFloatId++;
      this.xpPopup = [...this.xpPopup.slice(-5), { id, skill, amount, color: SKILLS[skill].accent }];
    }

    if (newLvl > prevLvl) {
      this.levelUpToast = { skill, level: newLvl, until: Date.now() + 4800 };
      this.addLog('skill', `Congratulations! You advanced a ${SKILLS[skill].name} level — now level ${newLvl}.`);
      this.pushFloating(this.save.x, 3.0, this.save.z, `${SKILLS[skill].name} Lv ${newLvl}!`, 'level', 2000);
      this.spawnVfx(this.save.x, 1.5, this.save.z, SKILLS[skill].accent, 'level_burst', 20);
      this.triggerShake(0.28);
      gameAudio.play('level_up');
      if (skill === 'hitpoints') {
        this.save.hp = Math.min(this.getMaxHp(), this.save.hp + (newLvl - prevLvl) * 10);
      }
      if (skill === 'prayer') {
        this.save.prayerPoints = Math.min(this.getMaxPrayer(), this.save.prayerPoints + (newLvl - prevLvl) * 10);
      }
      this.manualSave(true);
    }
    this.emit();
  }

  // === INVENTORY & ITEMS ===
  public countItem(itemId: string): number {
    let total = 0;
    for (const slot of this.save.inventory) {
      if (slot && slot.itemId === itemId && !slot.noted) total += slot.qty;
    }
    return total;
  }

  public countAllItem(itemId: string): number {
    let total = 0;
    for (const slot of this.save.inventory) {
      if (slot && slot.itemId === itemId) total += slot.qty;
    }
    return total;
  }

  public freeSlots(): number {
    return this.save.inventory.filter((s) => s === null).length;
  }

  public hasTool(kind: 'woodcutting' | 'mining' | 'fishing' | 'hunter'): { id: string; power: number } | null {
    let best: { id: string; power: number } | null = null;
    const check = (itemId: string | undefined) => {
      if (!itemId) return;
      const def = ITEMS[itemId];
      if (def?.toolTier?.skill === kind) {
        if (!best || def.toolTier.power > best.power) {
          best = { id: itemId, power: def.toolTier.power };
        }
      }
    };
    check(this.save.equipment.weapon);
    for (const s of this.save.inventory) {
      if (s && !s.noted) check(s.itemId);
    }
    return best;
  }

  public addItem(itemId: string, qty = 1, notify = false, noted = false): boolean {
    const def = ITEMS[itemId];
    if (!def || qty <= 0) return false;
    const asNoted = Boolean(noted && this.canItemBeNoted(itemId));
    this.recordCollection(itemId);
    this.recordRecentItem(itemId);
    if (notify) this.pushHistory('itemHistory', itemId, qty, 'acquired');
    if (def.stackable || asNoted) {
      const existing = this.save.inventory.find((s) => s && s.itemId === itemId && Boolean(s.noted) === asNoted);
      if (existing) {
        existing.qty += qty;
        if (notify) this.addLog('loot', `Received ${qty}× ${def.name}${asNoted ? ' (noted)' : ''}.`);
        this.emit();
        return true;
      }
      const empty = this.save.inventory.findIndex((s) => s === null);
      if (empty === -1) {
        this.addLog('game', `Your inventory is full! ${def.name} dropped to the ground.`);
        this.spawnGroundItem(itemId, qty, this.save.x, this.save.z);
        return false;
      }
      this.save.inventory[empty] = { itemId, qty, ...(asNoted ? { noted: true } : {}) };
      if (notify) this.addLog('loot', `Received ${qty}× ${def.name}${asNoted ? ' (noted)' : ''}.`);
      this.emit();
      return true;
    }

    let added = 0;
    for (let i = 0; i < qty; i++) {
      const empty = this.save.inventory.findIndex((s) => s === null);
      if (empty === -1) {
        this.addLog('game', `Inventory full! Remaining ${def.name} dropped on the ground.`);
        this.spawnGroundItem(itemId, qty - added, this.save.x, this.save.z);
        break;
      }
      this.save.inventory[empty] = { itemId, qty: 1 };
      added++;
    }
    if (notify && added > 0) this.addLog('loot', `Received ${added > 1 ? `${added}× ` : ''}${def.name}.`);
    this.emit();
    return added === qty;
  }

  public removeItem(itemId: string, qty = 1, includeNoted = false): boolean {
    const avail = includeNoted ? this.countAllItem(itemId) : this.countItem(itemId);
    if (avail < qty) return false;
    let remaining = qty;
    for (let i = 0; i < this.save.inventory.length && remaining > 0; i++) {
      const slot = this.save.inventory[i];
      if (!slot || slot.itemId !== itemId) continue;
      if (!includeNoted && slot.noted) continue;
      if (slot.qty > remaining) {
        slot.qty -= remaining;
        remaining = 0;
      } else {
        remaining -= slot.qty;
        this.save.inventory[i] = null;
        this.save.lockedSlots = (this.save.lockedSlots ?? []).filter((x) => x !== i);
        this.save.favoriteSlots = (this.save.favoriteSlots ?? []).filter((x) => x !== i);
      }
    }
    this.emit();
    return true;
  }

  public spawnGroundItem(itemId: string, qty: number, x: number, z: number, scatter = true) {
    const def = ITEMS[itemId];
    const reg = regionAtPosition(x, z);
    // Merge nearby identical stackable items so coin piles stay clean
    if (def?.stackable) {
      const existing = this.groundItems.find(
        (g) => g.itemId === itemId && g.region === reg && Math.hypot(g.x - x, g.z - z) < 1.6
      );
      if (existing) {
        existing.qty += qty;
        existing.despawnAt = Date.now() + 180_000;
        this.emit();
        return;
      }
    }
    let gx = x;
    let gz = z;
    if (scatter) {
      // Spiral offset so multi-item boss loot fans out cleanly
      const nearbyCount = this.groundItems.filter((g) => Math.hypot(g.x - x, g.z - z) < 2.5).length;
      const angle = nearbyCount * 1.15 + Math.random() * 0.45;
      const dist = nearbyCount === 0 ? 0.25 : Math.min(2.2, 0.72 + nearbyCount * 0.26);
      gx = x + Math.cos(angle) * dist;
      gz = z + Math.sin(angle) * dist;
    }
    this.groundItems.push({
      id: `gi_${this.nextGroundId++}`,
      itemId,
      qty,
      region: reg,
      x: gx,
      z: gz,
      despawnAt: Date.now() + 180_000,
    });
    this.emit();
  }

  public dropInventorySlot(index: number, qtyMode: TransferQtyMode = 'all') {
    const slot = this.save.inventory[index];
    if (!slot) return;
    if ((this.save.lockedSlots ?? []).includes(index)) {
      this.addLog('game', 'That slot is locked! Unlock it before dropping.');
      gameAudio.play('error');
      return;
    }
    const def = ITEMS[slot.itemId];
    const dropQty = qtyMode === 'all' ? slot.qty : Math.max(1, Math.min(slot.qty, Math.floor(qtyMode)));
    if (dropQty >= slot.qty) {
      this.save.inventory[index] = null;
      this.save.favoriteSlots = (this.save.favoriteSlots ?? []).filter((f) => f !== index);
    } else {
      slot.qty -= dropQty;
    }
    // Drop slightly in front of the player, nudged clear of solid buildings/fountain/water
    const rawFx = this.save.x + Math.sin(this.playerFacing) * 0.95;
    const rawFz = this.save.z + Math.cos(this.playerFacing) * 0.95;
    const { x: fx, z: fz } = this.resolveSolidCollisions(rawFx, rawFz, 0.35);
    this.spawnGroundItem(slot.itemId, dropQty, fx, fz, false);
    this.pushHistory('itemHistory', slot.itemId, dropQty, 'dropped');
    this.addRipple(fx, fz, '#d4b46c');
    this.pushFloating(fx, 1.5, fz, `Dropped ${def?.name ?? slot.itemId}`, 'loot', 1200);
    this.addLog('game', `Dropped ${dropQty > 1 ? `${dropQty}× ` : ''}${def?.name ?? slot.itemId}.`);
    gameAudio.play('click');
    this.emit(true);
  }

  private collectGroundItem(groundId: string): boolean {
    const idx = this.groundItems.findIndex((g) => g.id === groundId);
    if (idx === -1) return false;
    const gi = this.groundItems[idx];
    const def = ITEMS[gi.itemId];
    const ok = this.addItem(gi.itemId, gi.qty, true);
    if (ok) {
      this.groundItems.splice(idx, 1);
      const label = `${gi.qty > 1 ? `+${gi.qty} ` : '+'}${def?.name ?? gi.itemId}`;
      this.pushFloating(gi.x, 1.8, gi.z, label, 'loot', 1450);
      this.spawnVfx(gi.x, 0.7, gi.z, '#f5ca56', 'hit_spark', 6);
      gameAudio.play('coin');
      this.emit(true);
      return true;
    }
    // If partial stack failed due to full pack, remove original so addItem doesn't duplicate
    this.groundItems.splice(idx, 1);
    this.emit(true);
    return false;
  }

  public lootNearestItem(maxDist = 18) {
    if (this.playerAction === 'dead') return;
    let best = null as (typeof this.groundItems)[number] | null;
    let bestDist = maxDist;
    for (const gi of this.groundItems) {
      if (gi.region !== this.save.region) continue;
      const d = Math.hypot(gi.x - this.save.x, gi.z - this.save.z);
      if (d < bestDist) {
        bestDist = d;
        best = gi;
      }
    }
    if (!best) {
      this.addLog('game', 'No loot nearby to pick up.');
      return;
    }
    if (bestDist <= 2.8) {
      this.collectGroundItem(best.id);
    } else {
      this.interactGroundItem(best.id);
    }
  }

  public lootAllNearby(maxDist = 4.5) {
    if (this.playerAction === 'dead') return;
    const inReach = this.groundItems
      .filter((gi) => gi.region === this.save.region && Math.hypot(gi.x - this.save.x, gi.z - this.save.z) <= maxDist)
      .map((gi) => gi.id);
    if (inReach.length === 0) {
      this.lootNearestItem(18);
      return;
    }
    let collected = 0;
    for (const id of inReach) {
      if (this.collectGroundItem(id)) collected++;
    }
    if (collected > 1) {
      this.addLog('loot', `Collected ${collected} nearby drops.`);
    }
  }

  public useInventorySlot(index: number) {
    const slot = this.save.inventory[index];
    if (!slot) return;
    const def = ITEMS[slot.itemId];
    if (!def) return;
    if (slot.noted) {
      this.addLog('game', `${def.name} (Bank Note): Deposit this note at any bank or sell it to a merchant.`);
      gameAudio.play('click');
      return;
    }

    // Clue Scroll & Treasure Casket
    if (def.category === 'clue') {
      this.openClueScroll(index);
      return;
    }
    if (def.category === 'casket') {
      this.openCasket(index);
      return;
    }

    // Usable light source (torch, lantern, candle)
    if (def.lightRadius) {
      this.toggleLightSource(def.id);
      return;
    }

    // Equip wearable/weapon
    if (def.slot) {
      this.equipFromInventory(index);
      return;
    }

    // Eat food
    if (def.healAmount) {
      const maxHp = this.getMaxHp();
      const healed = Math.min(maxHp - this.save.hp, def.healAmount);
      this.save.hp = Math.min(maxHp, this.save.hp + def.healAmount);
      if (def.prayerRestore) {
        this.save.prayerPoints = Math.min(this.getMaxPrayer(), this.save.prayerPoints + def.prayerRestore);
      }
      if (def.energyRestore) {
        this.save.runEnergy = Math.min(100, this.save.runEnergy + def.energyRestore);
      }
      if (def.buff) this.applyBuff(def.buff);
      slot.qty -= 1;
      if (slot.qty <= 0) this.save.inventory[index] = null;
      this.addLog('game', `You eat ${def.name}${healed > 0 ? ` and recover ${healed} HP` : ''}.`);
      this.pushFloating(this.save.x, 2.3, this.save.z, `+${Math.max(0, healed)}`, 'heal');
      this.spawnVfx(this.save.x, 1.3, this.save.z, def.buff?.color ?? '#5ee09a', 'heal_burst', 10);
      gameAudio.play('eat');
      this.emit(true);
      return;
    }

    // Drink potion / draught / incense
    if (def.potionEffect || def.buff) {
      const eff = def.potionEffect;
      if (eff) {
        if (eff.skill && eff.boost && eff.duration) {
          const exp = Date.now() + eff.duration * 1000;
          if (def.id === 'super_combat_potion') {
            this.save.tempBoosts.attack = { amount: eff.boost, expiresAt: exp };
            this.save.tempBoosts.strength = { amount: eff.boost, expiresAt: exp };
            this.save.tempBoosts.defence = { amount: eff.boost, expiresAt: exp };
          } else {
            this.save.tempBoosts[eff.skill] = { amount: eff.boost, expiresAt: exp };
          }
        }
        if (eff.curePoison) {
          this.save.poisonTicks = 0;
          this.save.poisonDmg = 0;
        }
        if (eff.heal) {
          this.save.hp = Math.min(this.getMaxHp(), this.save.hp + eff.heal);
          this.pushFloating(this.save.x, 2.3, this.save.z, `+${eff.heal}`, 'heal');
        }
        if (eff.prayer) {
          this.save.prayerPoints = Math.min(this.getMaxPrayer(), this.save.prayerPoints + eff.prayer);
        }
        if (eff.energy) {
          this.save.runEnergy = Math.min(100, this.save.runEnergy + eff.energy);
        }
      }
      if (def.energyRestore && !eff?.energy) {
        this.save.runEnergy = Math.min(100, this.save.runEnergy + def.energyRestore);
      }
      if (def.prayerRestore && !eff?.prayer) {
        this.save.prayerPoints = Math.min(this.getMaxPrayer(), this.save.prayerPoints + def.prayerRestore);
      }
      if (def.buff) this.applyBuff(def.buff);
      slot.qty -= 1;
      if (slot.qty <= 0) this.save.inventory[index] = null;
      this.addLog('game', `You use ${def.name}.`);
      this.spawnVfx(this.save.x, 1.4, this.save.z, def.buff?.color ?? def.color, 'magic_burst', 12);
      gameAudio.play('potion');
      this.emit(true);
      return;
    }

    // Bury bones
    if (def.prayerXp) {
      slot.qty -= 1;
      if (slot.qty <= 0) this.save.inventory[index] = null;
      this.addLog('skill', `You bury the ${def.name.toLowerCase()}.`);
      this.grantXp('prayer', def.prayerXp);
      gameAudio.play('bury');
      this.playerAnimPulse++;
      this.emit(true);
      return;
    }

    // Firemaking: light logs
    if (def.burnXp && def.burnLevel) {
      const fmLevel = this.getLevels().firemaking;
      if (fmLevel < def.burnLevel) {
        this.addLog('game', `You need Firemaking level ${def.burnLevel} to light ${def.name}.`);
        gameAudio.play('error');
        return;
      }
      if (this.countItem('tinderbox') < 1) {
        this.addLog('game', 'You need a Tinderbox in your pack to light a fire.');
        gameAudio.play('error');
        return;
      }
      slot.qty -= 1;
      if (slot.qty <= 0) this.save.inventory[index] = null;
      this.grantXp('firemaking', def.burnXp);
      this.addLog('skill', `You strike your tinderbox and ignite the ${def.name.toLowerCase()}.`);
      gameAudio.play('fire');
      this.pushFloating(this.save.x, 2.0, this.save.z, 'Fire lit!', 'xp');
      this.onOpenProduction?.('cooking');
      this.emit(true);
      return;
    }

    // Seed hint -> guide or open nearest patch
    if (def.farmResult) {
      this.addLog('game', `Take ${def.name} to a Farming Patch in western Oakhaven to plant it.`);
      return;
    }

    this.addLog('game', `${def.name}: ${def.description}`);
  }

  public equipFromInventory(index: number) {
    const slot = this.save.inventory[index];
    if (!slot || slot.noted) return;
    const def = ITEMS[slot.itemId];
    if (!def?.slot) return;

    // Check requirements
    const lvls = this.getLevels();
    if (def.requirements) {
      for (const [sk, req] of Object.entries(def.requirements)) {
        if ((lvls[sk as SkillId] ?? 1) < (req ?? 1)) {
          this.addLog('game', `You need ${SKILLS[sk as SkillId].name} level ${req} to equip ${def.name}.`);
          gameAudio.play('error');
          return;
        }
      }
    }

    const equipSlot = def.slot;
    // Ammo stacks directly without deleting arrows
    if (equipSlot === 'ammo') {
      const prev = this.save.equipment.ammo;
      const prevQty = this.save.ammoQty ?? 1;
      if (prev === slot.itemId) {
        this.save.ammoQty = prevQty + slot.qty;
        this.save.inventory[index] = null;
      } else {
        this.save.equipment.ammo = slot.itemId;
        this.save.ammoQty = slot.qty;
        this.save.inventory[index] = prev ? { itemId: prev, qty: prevQty } : null;
      }
      gameAudio.play('click');
      this.addLog('game', `Equipped ${this.save.ammoQty}× ${def.name}.`);
      this.emit(true);
      return;
    }

    const prevId = this.save.equipment[equipSlot];
    this.save.equipment[equipSlot] = slot.itemId;
    if (prevId) {
      this.save.inventory[index] = { itemId: prevId, qty: 1 };
    } else {
      slot.qty -= 1;
      if (slot.qty <= 0) this.save.inventory[index] = null;
    }

    // Two-handed weapons unequip shield
    if (equipSlot === 'weapon' && def.stats?.twoHanded && this.save.equipment.shield) {
      const sh = this.save.equipment.shield;
      delete this.save.equipment.shield;
      this.addItem(sh, 1);
    }
    if (equipSlot === 'shield' && this.save.equipment.weapon && ITEMS[this.save.equipment.weapon]?.stats?.twoHanded) {
      const w = this.save.equipment.weapon;
      delete this.save.equipment.weapon;
      this.addItem(w, 1);
    }

    // Auto-match combat style hint for bows/staves
    if (equipSlot === 'weapon') {
      if (def.weaponStyle === 'bow') this.save.combatStyle = 'ranged';
      else if (def.weaponStyle === 'staff') this.save.combatStyle = 'magic';
      else if (this.save.combatStyle === 'ranged' || this.save.combatStyle === 'magic') {
        this.save.combatStyle = 'accurate';
      }
    }

    gameAudio.play('equip');
    this.addLog('game', `Equipped ${def.name}.`);
    this.emit(true);
  }

  public unequipSlot(slot: EquipmentSlot) {
    const itemId = this.save.equipment[slot];
    if (!itemId) return;
    const isAmmo = slot === 'ammo';
    const qty = isAmmo ? Math.max(1, this.save.ammoQty ?? 1) : 1;
    if (this.freeSlots() === 0 && !(isAmmo && this.countItem(itemId) > 0)) {
      this.addLog('game', 'Your inventory is full.');
      gameAudio.play('error');
      return;
    }
    delete this.save.equipment[slot];
    if (isAmmo) delete this.save.ammoQty;
    this.addItem(itemId, qty);
    gameAudio.play('click');
    this.emit(true);
  }

  public eatBestFood(): boolean {
    if (this.playerAction === 'dead') return false;
    let bestIdx = -1;
    let bestHeal = 0;
    this.save.inventory.forEach((slot, idx) => {
      if (!slot || slot.noted) return;
      const d = ITEMS[slot.itemId];
      if (d?.healAmount && d.healAmount > bestHeal) {
        bestHeal = d.healAmount;
        bestIdx = idx;
      }
    });
    if (bestIdx === -1) {
      this.addLog('game', 'No food in your pack! Cook fish or buy bread.');
      gameAudio.play('error');
      return false;
    }
    this.useInventorySlot(bestIdx);
    return true;
  }

  public toggleRun() {
    this.save.running = !this.save.running;
    gameAudio.play('click');
    this.emit(true);
  }

  // === BANK ===
  public bankDeposit(invIndex: number, tabIndex: number, qtyMode: TransferQtyMode) {
    const slot = this.save.inventory[invIndex];
    if (!slot) return;
    if ((this.save.lockedSlots ?? []).includes(invIndex)) {
      this.addLog('game', 'That slot is locked! Unlock it before depositing.');
      gameAudio.play('error');
      return;
    }
    const def = ITEMS[slot.itemId];
    if (!def) return;
    const targetTab = this.save.bankTabs[tabIndex] ? tabIndex : 0;
    const locked = new Set(this.save.lockedSlots ?? []);
    // Count available matching items (respecting slot locks and noted state cleanly)
    let available = 0;
    for (let i = 0; i < this.save.inventory.length; i++) {
      if (locked.has(i)) continue;
      const s = this.save.inventory[i];
      if (!s || s.itemId !== slot.itemId) continue;
      available += s.qty;
    }
    const want = qtyMode === 'all' ? available : Math.max(1, Math.min(Math.floor(qtyMode), def.stackable || slot.noted ? Math.max(slot.qty, available) : available));
    let remaining = Math.min(want, available);
    let deposited = 0;
    // Prefer taking from clicked slot first, then other unlocked matching slots
    const order = [invIndex, ...this.save.inventory.map((_, i) => i).filter((i) => i !== invIndex)];
    for (const i of order) {
      if (remaining <= 0) break;
      if (locked.has(i)) continue;
      const s = this.save.inventory[i];
      if (!s || s.itemId !== slot.itemId) continue;
      const take = Math.min(s.qty, remaining);
      s.qty -= take;
      remaining -= take;
      deposited += take;
      if (s.qty <= 0) {
        this.save.inventory[i] = null;
        this.save.favoriteSlots = (this.save.favoriteSlots ?? []).filter((f) => f !== i);
      }
    }
    if (deposited <= 0) return;

    // Depositing automatically unnotes items into a clean bank stack
    const tab = this.save.bankTabs[targetTab];
    const existing = tab.find((s) => s.itemId === slot.itemId);
    if (existing) existing.qty += deposited;
    else tab.push({ itemId: slot.itemId, qty: deposited });
    this.pushHistory('bankHistory', slot.itemId, deposited, 'deposited');
    if (this.save.settings.rememberLastQty !== false) this.save.lastTransferQty = qtyMode;
    this.save.lastBankTab = targetTab;
    gameAudio.play('click');
    this.emit(true);
  }

  public bankWithdraw(tabIndex: number, stackIndex: number, qtyMode: TransferQtyMode, asNote = false) {
    const tab = this.save.bankTabs[tabIndex];
    const stack = tab?.[stackIndex];
    if (!stack) return;
    const def = ITEMS[stack.itemId];
    if (!def) return;
    if ((this.save.lockedBankItems ?? []).includes(stack.itemId)) {
      this.addLog('game', `${def.name} is locked in your vault. Unlock it first to withdraw.`);
      gameAudio.play('error');
      return;
    }
    const want = qtyMode === 'all' ? stack.qty : Math.max(1, Math.min(Math.floor(qtyMode), stack.qty));
    const useNote = Boolean(asNote && this.canItemBeNoted(def.id));
    if (asNote && !useNote && !def.stackable) {
      this.addLog('game', `${def.name} cannot be withdrawn as a bank note.`);
    }
    const hasMatchingStack = this.save.inventory.some((s) => s && s.itemId === def.id && Boolean(s.noted) === useNote);
    const maxFit = def.stackable || useNote
      ? hasMatchingStack || this.freeSlots() > 0
        ? want
        : 0
      : Math.min(want, this.freeSlots());
    if (maxFit <= 0) {
      this.addLog('game', 'Not enough space in your inventory.');
      gameAudio.play('error');
      return;
    }
    stack.qty -= maxFit;
    if (stack.qty <= 0) tab.splice(stackIndex, 1);
    this.addItem(def.id, maxFit, false, useNote);
    this.pushHistory('bankHistory', def.id, maxFit, 'withdrawn');
    if (this.save.settings.rememberLastQty !== false) this.save.lastTransferQty = qtyMode;
    this.save.lastBankTab = tabIndex;
    gameAudio.play('click');
    this.emit(true);
  }

  public bankDepositAllInventory(protectFavorites = true) {
    const locked = new Set(this.save.lockedSlots ?? []);
    const favs = new Set(protectFavorites ? (this.save.favoriteSlots ?? []) : []);
    let moved = 0;
    const targetTab = this.save.bankTabs[this.save.lastBankTab ?? 0] ? (this.save.lastBankTab ?? 0) : 0;
    for (let i = 0; i < this.save.inventory.length; i++) {
      if (locked.has(i) || favs.has(i)) continue;
      const slot = this.save.inventory[i];
      if (!slot) continue;
      const tab = this.save.bankTabs[targetTab];
      const existing = tab.find((s) => s.itemId === slot.itemId);
      if (existing) existing.qty += slot.qty;
      else tab.push({ itemId: slot.itemId, qty: slot.qty });
      this.pushHistory('bankHistory', slot.itemId, slot.qty, 'deposited');
      this.save.inventory[i] = null;
      this.save.favoriteSlots = (this.save.favoriteSlots ?? []).filter((f) => f !== i);
      moved++;
    }
    gameAudio.play('click');
    if (moved > 0) {
      const keptNote = locked.size > 0 || favs.size > 0 ? ' (protected locked/favorite slots kept safe).' : '.';
      this.addLog('game', `Deposited ${moved} pack slot${moved > 1 ? 's' : ''} into bank${keptNote}`);
    } else {
      this.addLog('game', 'No unprotected items to deposit.');
    }
    this.emit(true);
  }

  public bankWithdrawAllFromTab(tabIndex: number, asNote = false) {
    const tab = this.save.bankTabs[tabIndex];
    if (!tab) return;
    const lockedBank = new Set(this.save.lockedBankItems ?? []);
    let withdrew = 0;
    for (let i = tab.length - 1; i >= 0; i--) {
      const st = tab[i];
      if (lockedBank.has(st.itemId)) continue;
      const def = ITEMS[st.itemId];
      if (!def) continue;
      const useNote = Boolean(asNote && this.canItemBeNoted(def.id));
      const hasStack = this.save.inventory.some((s) => s && s.itemId === def.id && Boolean(s.noted) === useNote);
      const fit = def.stackable || useNote
        ? hasStack || this.freeSlots() > 0
          ? st.qty
          : 0
        : Math.min(st.qty, this.freeSlots());
      if (fit <= 0) continue;
      st.qty -= fit;
      if (st.qty <= 0) tab.splice(i, 1);
      this.addItem(def.id, fit, false, useNote);
      this.pushHistory('bankHistory', def.id, fit, 'withdrawn');
      withdrew += fit;
    }
    gameAudio.play('click');
    this.addLog('game', withdrew > 0 ? `Withdrew ${withdrew.toLocaleString()} item${withdrew > 1 ? 's' : ''} from vault.` : 'No unlocked items could fit in your pack.');
    this.emit(true);
  }

  public bankSortTab(tabIndex: number, sortMode: ItemSortMode = 'name') {
    const tab = this.save.bankTabs[tabIndex];
    if (!tab) return;
    tab.sort((a, b) => compareItemStacks(a, b, sortMode, this.save.recentItemIds));
    this.save.bankSort = sortMode;
    gameAudio.play('click');
    this.emit(true);
  }

  public bankRenameTab(tabIndex: number, name: string) {
    if (!this.save.bankTabNames[tabIndex]) return;
    const clean = name.trim().slice(0, 14);
    if (!clean) return;
    this.save.bankTabNames[tabIndex] = clean;
    this.manualSave(true);
    this.emit(true);
  }

  public bankMoveTab(fromIdx: number, toIdx: number) {
    if (fromIdx === toIdx) return;
    if (fromIdx < 0 || toIdx < 0 || fromIdx >= this.save.bankTabs.length || toIdx >= this.save.bankTabs.length) return;
    const [tab] = this.save.bankTabs.splice(fromIdx, 1);
    const [name] = this.save.bankTabNames.splice(fromIdx, 1);
    this.save.bankTabs.splice(toIdx, 0, tab);
    this.save.bankTabNames.splice(toIdx, 0, name);
    this.save.lastBankTab = toIdx;
    gameAudio.play('click');
    this.manualSave(true);
    this.emit(true);
  }

  public bankMoveItemToTab(fromTab: number, stackIdx: number, toTab: number) {
    if (fromTab === toTab) return;
    const src = this.save.bankTabs[fromTab];
    const dst = this.save.bankTabs[toTab];
    const stack = src?.[stackIdx];
    if (!src || !dst || !stack) return;
    src.splice(stackIdx, 1);
    const existing = dst.find((s) => s.itemId === stack.itemId);
    if (existing) existing.qty += stack.qty;
    else dst.push({ itemId: stack.itemId, qty: stack.qty });
    this.addLog('game', `Moved ${ITEMS[stack.itemId]?.name ?? stack.itemId} to "${this.save.bankTabNames[toTab]}".`);
    gameAudio.play('click');
    this.emit(true);
  }

  // === SHOPS ===
  public shopBuy(shopId: string, itemId: string, qtyMode: TransferQtyMode = 1) {
    const shop = SHOPS[shopId];
    const def = ITEMS[itemId];
    if (!shop || !def) return;
    const entry = shop.stock.find((s) => s.itemId === itemId);
    const discPct = this.getShopDiscountPct(shopId);
    const unitPrice = Math.max(1, Math.round(def.value * (entry?.priceMult ?? 1) * (1 - discPct / 100)));
    const coins = this.countItem('coins');
    const maxAfford = Math.floor(coins / unitPrice);
    const maxSpace = def.stackable
      ? this.countItem(itemId) > 0 || this.freeSlots() > 0
        ? Math.max(1, maxAfford)
        : 0
      : this.freeSlots();
    const desired = qtyMode === 'all' ? Math.min(maxAfford, maxSpace) : Math.max(1, Math.floor(qtyMode));
    const qty = qtyMode === 'all' ? desired : Math.min(desired, maxSpace > 0 ? maxSpace : 0);
    if (maxAfford <= 0 || coins < unitPrice * (qtyMode === 'all' ? 1 : desired)) {
      const needTotal = unitPrice * (qtyMode === 'all' ? 1 : desired);
      this.addLog('game', `You need ${needTotal.toLocaleString()} coins to buy ${qtyMode === 'all' ? '' : `${desired}× `}${def.name}.`);
      gameAudio.play('error');
      return;
    }
    if (qty <= 0) {
      this.addLog('game', 'Not enough inventory space.');
      gameAudio.play('error');
      return;
    }
    const finalQty = Math.min(qty, maxAfford);
    const total = unitPrice * finalQty;
    this.removeItem('coins', total);
    this.addItem(itemId, finalQty);
    this.pushHistory('itemHistory', itemId, finalQty, 'bought');
    if (this.save.settings.rememberLastQty !== false) this.save.lastTransferQty = qtyMode;
    this.addLog('loot', `Bought ${finalQty > 1 ? `${finalQty}× ` : ''}${def.name} for ${total.toLocaleString()} coins${discPct > 0 ? ` (${discPct}% rep discount!)` : ''}.`);
    gameAudio.play('coin');
    this.emit(true);
  }

  public shopSell(shopId: string, invIndex: number, qtyMode: TransferQtyMode) {
    const shop = SHOPS[shopId];
    const slot = this.save.inventory[invIndex];
    if (!shop || !slot) return;
    if ((this.save.lockedSlots ?? []).includes(invIndex)) {
      this.addLog('game', 'That slot is locked! Unlock it before selling.');
      gameAudio.play('error');
      return;
    }
    if (slot.itemId === 'coins') {
      this.addLog('game', 'You cannot sell Gold Coins.');
      return;
    }
    const def = ITEMS[slot.itemId];
    if (!def) return;
    if (def.category === 'quest') {
      this.addLog('game', `${def.name} is a quest item and cannot be sold.`);
      gameAudio.play('error');
      return;
    }
    const locked = new Set(this.save.lockedSlots ?? []);
    let avail = 0;
    for (let i = 0; i < this.save.inventory.length; i++) {
      if (locked.has(i)) continue;
      const s = this.save.inventory[i];
      if (!s || s.itemId !== slot.itemId) continue;
      avail += s.qty;
    }
    const want = qtyMode === 'all' ? avail : Math.max(1, Math.min(avail, Math.floor(qtyMode)));
    if (want <= 0) return;
    let remaining = want;
    let sold = 0;
    const order = [invIndex, ...this.save.inventory.map((_, i) => i).filter((i) => i !== invIndex)];
    for (const i of order) {
      if (remaining <= 0) break;
      if (locked.has(i)) continue;
      const s = this.save.inventory[i];
      if (!s || s.itemId !== slot.itemId) continue;
      const take = Math.min(s.qty, remaining);
      s.qty -= take;
      remaining -= take;
      sold += take;
      if (s.qty <= 0) {
        this.save.inventory[i] = null;
        this.save.favoriteSlots = (this.save.favoriteSlots ?? []).filter((f) => f !== i);
      }
    }
    if (sold <= 0) return;
    const discPct = this.getShopDiscountPct(shopId);
    const earn = Math.max(1, Math.floor(def.value * (shop.buyMultiplier + discPct * 0.004) * sold));
    this.addItem('coins', earn);
    this.pushHistory('itemHistory', slot.itemId, sold, 'sold');
    if (this.save.settings.rememberLastQty !== false) this.save.lastTransferQty = qtyMode;
    this.addLog('loot', `Sold ${sold > 1 ? `${sold}× ` : ''}${def.name} for ${earn.toLocaleString()} coins.`);
    gameAudio.play('coin');
    this.emit(true);
  }

  // === CRAFTING & PRODUCTION ===
  public isNearMatchingAltar(altarElement?: string): boolean {
    if (!altarElement) return false;
    const matchGroups: Record<string, string[]> = {
      air: ['air', 'nature'],
      water: ['water', 'earth'],
      fire: ['fire', 'chaos', 'blood'],
    };
    return WORLD_OBJECTS.some(
      (o) =>
        o.kind === 'runecraft_altar' &&
        o.altarElement &&
        (matchGroups[o.altarElement]?.includes(altarElement) ?? false) &&
        Math.hypot(o.x - this.save.x, o.z - this.save.z) < 9.5
    );
  }

  public craftRecipe(recipeId: string, silent = false): boolean {
    const r = RECIPES.find((x) => x.id === recipeId);
    if (!r) return false;
    const lvl = this.getLevels()[r.skill];
    if (lvl < r.level) {
      if (!silent) {
        this.addLog('game', `You need ${SKILLS[r.skill].name} level ${r.level} to craft ${r.name}.`);
        gameAudio.play('error');
      }
      return false;
    }
    for (const inp of r.inputs) {
      if (this.countItem(inp.itemId) < inp.qty) {
        if (!silent) {
          this.addLog('game', `Missing ${inp.qty}× ${ITEMS[inp.itemId]?.name ?? inp.itemId}.`);
          gameAudio.play('error');
        }
        return false;
      }
    }
    const saveCoal = this.hasDiarySeal('diary_highcrag_sunspire') && r.category === 'smelting' && Math.random() < 0.2;
    for (const inp of r.inputs) {
      if (saveCoal && inp.itemId === 'coal') continue;
      this.removeItem(inp.itemId, inp.qty);
    }
    const altarBonus = r.category === 'runecrafting' && this.isNearMatchingAltar(r.altarElement);
    const outQty = altarBonus ? r.output.qty * 2 : r.output.qty;
    let xpGain = altarBonus ? Math.round(r.xp * 1.25) : r.xp;
    if (this.hasDiarySeal('diary_highcrag_sunspire') && (r.category === 'smithing' || r.category === 'crafting')) {
      xpGain = Math.round(xpGain * 1.15);
    }
    if (this.save.activePetId === 'pet_star_owl' && r.category === 'runecrafting') {
      xpGain = Math.round(xpGain * 1.06);
    }
    this.addItem(r.output.itemId, outQty);
    this.pushHistory('itemHistory', r.output.itemId, outQty, 'crafted');
    this.grantXp(r.skill, xpGain);
    if (!silent) {
      this.addLog(
        'skill',
        `Crafted ${outQty > 1 ? `${outQty}× ` : ''}${ITEMS[r.output.itemId]?.name ?? r.name}${altarBonus ? ' (Altar Resonance ×2!)' : ''}.`
      );
      this.spawnVfx(
        this.save.x,
        1.3,
        this.save.z,
        altarBonus ? '#c48aff' : r.category === 'smithing' || r.category === 'smelting' ? '#ffaa44' : '#e8c468',
        altarBonus ? 'magic_burst' : 'ore_sparks',
        8
      );
      this.playerAnimPulse++;
      this.playerAction = r.category === 'smithing' || r.category === 'smelting' ? 'smith' : r.category === 'cooking' ? 'cook' : 'build';
      gameAudio.play(r.category === 'smithing' ? 'smith' : r.category === 'cooking' ? 'fire' : r.category === 'runecrafting' ? 'magic' : 'craft');
      this.emit(true);
    }
    return true;
  }

  public craftRecipeBatch(recipeId: string, maxCount: number): number {
    const r = RECIPES.find((x) => x.id === recipeId);
    if (!r) return 0;
    let crafted = 0;
    for (let i = 0; i < maxCount; i++) {
      if (!this.craftRecipe(recipeId, true)) break;
      crafted++;
    }
    if (crafted > 0) {
      const altarBonus = r.category === 'runecrafting' && this.isNearMatchingAltar(r.altarElement);
      const totalOut = crafted * r.output.qty * (altarBonus ? 2 : 1);
      this.addLog(
        'skill',
        `Crafted ${totalOut > 1 ? `${totalOut}× ` : ''}${ITEMS[r.output.itemId]?.name ?? r.name}${altarBonus ? ' (Altar Resonance ×2!)' : ''}.`
      );
      this.spawnVfx(this.save.x, 1.3, this.save.z, altarBonus ? '#c48aff' : '#ffaa44', altarBonus ? 'magic_burst' : 'ore_sparks', 12);
      this.playerAnimPulse++;
      this.playerAction = r.category === 'smithing' || r.category === 'smelting' ? 'smith' : r.category === 'cooking' ? 'cook' : 'build';
      gameAudio.play(r.category === 'smithing' ? 'smith' : r.category === 'cooking' ? 'fire' : r.category === 'runecrafting' ? 'magic' : 'craft');
      this.emit(true);
    } else {
      this.craftRecipe(recipeId, false);
    }
    return crafted;
  }

  // === CONSTRUCTION ESTATE UPGRADES ===
  public buildEstateUpgrade(key: (typeof ESTATE_UPGRADES)[number]['key']) {
    if (this.save.estate[key]) return;
    const up = ESTATE_UPGRADES.find((u) => u.key === key);
    if (!up) return;
    const lvl = this.getLevels().construction;
    if (lvl < up.level) {
      this.addLog('game', `You need Construction level ${up.level} to build ${up.name}.`);
      gameAudio.play('error');
      return;
    }
    if (this.countItem('plank') < up.planks || this.countItem('coins') < up.coins) {
      this.addLog('game', `Need ${up.planks}× Oak Plank and ${up.coins} Gold Coins.`);
      gameAudio.play('error');
      return;
    }
    this.removeItem('plank', up.planks);
    this.removeItem('coins', up.coins);
    this.save.estate[key] = true;
    this.grantXp('construction', up.xp);
    this.addLog('skill', `Built ${up.name} at your Oakhaven Estate!`);
    this.pushFloating(this.save.x, 2.8, this.save.z, `${up.name} built!`, 'level', 1900);
    gameAudio.play('level_up');
    this.manualSave(true);
    this.emit(true);
  }

  // === MOVEMENT & INTERACTION ===
  public walkTo(x: number, z: number) {
    this.moveTarget = { x, z };
    this.pendingTarget = null;
    this.targetEnemyId = null;
    this.gatheringObjectId = null;
    this.actionBanner = null;
    this.playerAction = 'walk';
    this.addRipple(x, z, '#e6c26e');
    gameAudio.play('click');
    this.emit();
  }

  public interactEnemy(spawnId: string) {
    if (this.playerAction === 'dead') return;
    const enemy = this.enemies.find((e) => e.spawnId === spawnId && e.alive);
    if (!enemy) return;
    this.targetEnemyId = spawnId;
    this.gatheringObjectId = null;
    this.actionBanner = null;
    const equip = computeEquipmentBonuses(this.save.equipment);
    const attackRange = this.save.combatStyle === 'magic' ? 12.0 : equip.range;
    const dist = Math.hypot(enemy.x - this.save.x, enemy.z - this.save.z);
    if (dist <= attackRange + 0.5) {
      this.moveTarget = null;
      this.pendingTarget = null;
      this.playerFacing = Math.atan2(enemy.x - this.save.x, enemy.z - this.save.z);
      this.playerAction = 'combat';
      this.addRipple(enemy.x, enemy.z, '#e05348');
      if (this.playerAttackCooldown <= 0) {
        this.performPlayerAttack(enemy);
      } else {
        this.emit();
      }
      return;
    }
    this.pendingTarget = { kind: 'enemy', spawnId };
    this.moveTarget = { x: enemy.x, z: enemy.z };
    this.addRipple(enemy.x, enemy.z, '#e05348');
    gameAudio.play('click');
    this.emit();
  }

  public interactObject(objectId: string) {
    const obj = WORLD_OBJECTS.find((o) => o.id === objectId);
    if (!obj) return;
    this.pendingTarget = { kind: 'object', objectId };
    this.targetEnemyId = null;
    this.gatheringObjectId = null;
    this.actionBanner = null;
    this.moveTarget = { x: obj.x, z: obj.z };
    this.addRipple(obj.x, obj.z, '#78c9e0');
    gameAudio.play('click');
    this.emit();
  }

  public interactNpc(npcId: string) {
    const npc = NPCS[npcId];
    if (!npc) return;
    this.pendingTarget = { kind: 'npc', npcId };
    this.targetEnemyId = null;
    this.gatheringObjectId = null;
    this.actionBanner = null;
    this.moveTarget = { x: npc.x, z: npc.z };
    this.addRipple(npc.x, npc.z, '#f0d278');
    gameAudio.play('click');
    this.emit();
  }

  public interactGroundItem(groundId: string) {
    if (this.playerAction === 'dead') return;
    const gi = this.groundItems.find((g) => g.id === groundId);
    if (!gi) return;
    const dist = Math.hypot(gi.x - this.save.x, gi.z - this.save.z);
    if (dist <= 2.6) {
      this.collectGroundItem(gi.id);
      return;
    }
    this.pendingTarget = { kind: 'ground', groundId };
    this.targetEnemyId = null;
    this.gatheringObjectId = null;
    this.actionBanner = null;
    this.moveTarget = { x: gi.x, z: gi.z };
    this.addRipple(gi.x, gi.z, '#e8c45e');
    gameAudio.play('click');
    this.emit();
  }

  public moveByKeyboard(dx: number, dz: number, dt: number) {
    if (this.playerAction === 'dead') return;
    const mag = Math.hypot(dx, dz);
    if (mag < 0.01) return;
    this.keyboardMovingThisFrame = true;
    this.moveTarget = null;
    this.pendingTarget = null;
    this.targetEnemyId = null;
    this.queuedSpecial = false;
    this.gatheringObjectId = null;
    this.actionBanner = null;
    const speed = this.getMoveSpeed();
    const nx = this.save.x + (dx / mag) * speed * dt;
    const nz = this.save.z + (dz / mag) * speed * dt;
    this.applyPlayerPosition(nx, nz);
    this.playerFacing = Math.atan2(dx, dz);
    this.playerAction = 'walk';
    if (this.save.running && this.save.runEnergy > 0) {
      this.save.runEnergy = Math.max(0, this.save.runEnergy - dt * 2.2);
    }
    this.dirty = true;
  }

  private getMoveSpeed(): number {
    const agiBonus = 1 + (this.getLevels().agility - 1) * 0.004;
    const swiftMult = 1 + this.getBuffValue('swiftness');
    const isRun = this.save.running && this.save.runEnergy > 2;
    return (isRun ? 9.8 : 6.0) * agiBonus * swiftMult;
  }

  private isOnWalkableSpan(x: number, z: number): boolean {
    for (const b of BUILDINGS) {
      if (b.kind !== 'bridge' && b.kind !== 'dock') continue;
      const rot = b.rotation ?? 0;
      const dx = x - b.x;
      const dz = z - b.z;
      const cos = Math.cos(-rot);
      const sin = Math.sin(-rot);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) <= b.w * 0.5 + 0.85 && Math.abs(lz) <= b.d * 0.5 + 0.85) {
        return true;
      }
    }
    return false;
  }

  private resolveSolidCollisions(nx: number, nz: number, radius = 0.55): { x: number; z: number } {
    let x = nx;
    let z = nz;

    // Central Oakhaven fountain solid cylinder
    if (this.save.region === 'oakhaven' || Math.hypot(x, z - 1.5) < 8) {
      const fdx = x - OAKHAVEN_FOUNTAIN.x;
      const fdz = z - OAKHAVEN_FOUNTAIN.z;
      const dist = Math.hypot(fdx, fdz);
      const minR = OAKHAVEN_FOUNTAIN.radius + radius;
      if (dist < minR) {
        if (dist > 0.001) {
          x = OAKHAVEN_FOUNTAIN.x + (fdx / dist) * minR;
          z = OAKHAVEN_FOUNTAIN.z + (fdz / dist) * minR;
        } else {
          z = OAKHAVEN_FOUNTAIN.z + minR;
        }
      }
    }

    // Oriented AABB sliding collision against solid buildings & dungeon pillars
    for (const b of BUILDINGS) {
      if (b.kind === 'bridge' || b.kind === 'dock' || b.kind === 'gate') continue;
      if (b.id === 'b_oak_estate' && !this.save.estate.built) continue;
      if (b.region === 'obsidian_vault' || b.region === 'ashborn_citadel' || b.region === 'frost_sanctum' || b.region === 'sunken_ziggurat') {
        if (b.kind !== 'pillar') continue;
      }
      const rot = b.rotation ?? 0;
      const dx = x - b.x;
      const dz = z - b.z;
      const cos = Math.cos(-rot);
      const sin = Math.sin(-rot);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      const hw = b.w * 0.5 + radius;
      const hd = b.d * 0.5 + radius;
      if (Math.abs(lx) < hw && Math.abs(lz) < hd) {
        const penX = hw - Math.abs(lx);
        const penZ = hd - Math.abs(lz);
        let nlx = lx;
        let nlz = lz;
        if (penX < penZ) nlx = lx >= 0 ? hw : -hw;
        else nlz = lz >= 0 ? hd : -hd;
        const cosB = Math.cos(rot);
        const sinB = Math.sin(rot);
        x = b.x + nlx * cosB - nlz * sinB;
        z = b.z + nlx * sinB + nlz * cosB;
      }
    }

    // Prevent wading into rivers / lakes unless on a bridge or dock
    if (x < 152 && !this.isOnWalkableSpan(x, z) && isNearRiver(x, z, -0.15)) {
      if (!isNearRiver(this.save.x, this.save.z, -0.15) || this.isOnWalkableSpan(this.save.x, this.save.z)) {
        // Try sliding along X or Z independently
        if (!isNearRiver(x, this.save.z, -0.15) || this.isOnWalkableSpan(x, this.save.z)) {
          z = this.save.z;
        } else if (!isNearRiver(this.save.x, z, -0.15) || this.isOnWalkableSpan(this.save.x, z)) {
          x = this.save.x;
        } else {
          x = this.save.x;
          z = this.save.z;
        }
      }
    }

    return { x, z };
  }

  private applyPlayerPosition(nx: number, nz: number) {
    // Keep within dungeon walls when inside dungeons, otherwise clamp to expanded world perimeter
    let tx = nx;
    let tz = nz;
    if (this.save.region === 'obsidian_vault') {
      tx = Math.max(171, Math.min(229, nx));
      tz = Math.max(-29, Math.min(29, nz));
    } else if (this.save.region === 'ashborn_citadel') {
      tx = Math.max(174, Math.min(226, nx));
      tz = Math.max(-137, Math.min(-83, nz));
    } else if (this.save.region === 'frost_sanctum') {
      tx = Math.max(304, Math.min(360, nx));
      tz = Math.max(-28, Math.min(28, nz));
    } else if (this.save.region === 'sunken_ziggurat') {
      tx = Math.max(304, Math.min(360, nx));
      tz = Math.max(-138, Math.min(-82, nz));
    } else {
      tx = Math.max(-139, Math.min(147, nx));
      tz = Math.max(-153, Math.min(105, nz));
    }
    const resolved = this.resolveSolidCollisions(tx, tz, 0.55);
    this.save.x = resolved.x;
    this.save.z = resolved.z;

    if (!this.save.tutorialDismissed && this.getTutorialStepIndex() === 0) {
      if (!this.tutorialOrigin) {
        this.tutorialOrigin = { x: this.save.x, z: this.save.z };
      } else if (Math.hypot(this.save.x - this.tutorialOrigin.x, this.save.z - this.tutorialOrigin.z) >= 2.8) {
        this.completeTutorialStep('move');
      }
    }

    const newReg = regionAtPosition(this.save.x, this.save.z);
    if (newReg !== this.save.region) {
      this.save.region = newReg;
      gameAudio.setMood(REGIONS[newReg].musicMood);
      if (!this.save.discoveredRegions.includes(newReg)) {
        this.save.discoveredRegions.push(newReg);
        this.addLog('quest', `Discovered ${REGIONS[newReg].name} — ${REGIONS[newReg].subtitle}!`);
        this.grantXp('agility', 55);
      }
      this.emit(true);
    }
  }

  // === COMBAT CONTROLS ===
  public setCombatStyle(style: CombatStyle) {
    this.save.combatStyle = style;
    gameAudio.play('click');
    this.emit(true);
  }

  public togglePrayer(prayerId: string) {
    const def = PRAYERS.find((p) => p.id === prayerId);
    if (!def) return;
    if (this.getLevels().prayer < def.level) {
      this.addLog('game', `You need Prayer level ${def.level} to invoke ${def.name}.`);
      gameAudio.play('error');
      return;
    }
    const idx = this.save.activePrayers.indexOf(prayerId);
    if (idx >= 0) {
      this.save.activePrayers.splice(idx, 1);
      gameAudio.play('click');
    } else {
      if (this.save.prayerPoints <= 0) {
        this.addLog('game', 'Out of Prayer points! Recharge at any altar or bury bones.');
        gameAudio.play('error');
        return;
      }
      // Overheads are mutually exclusive
      if (def.group === 'overhead') {
        this.save.activePrayers = this.save.activePrayers.filter((id) => PRAYERS.find((p) => p.id === id)?.group !== 'overhead');
      }
      this.save.activePrayers.push(prayerId);
      gameAudio.play('prayer');
    }
    this.emit(true);
  }

  public selectOrCastSpell(spellId: string) {
    const spell = SPELLS.find((s) => s.id === spellId);
    if (!spell) return;
    if (this.getLevels().magic < spell.level) {
      this.addLog('game', `You need Magic level ${spell.level} for ${spell.name}.`);
      gameAudio.play('error');
      return;
    }
    if (spell.type === 'combat') {
      this.save.activeSpellId = spellId;
      this.save.combatStyle = 'magic';
      this.addLog('game', `Auto-cast set to ${spell.name}.`);
      gameAudio.play('click');
      this.emit(true);
      return;
    }
    // Check runes for utility spells
    for (const r of spell.runes) {
      if (this.countItem(r.itemId) < r.qty) {
        this.addLog('game', `Missing ${r.qty}× ${ITEMS[r.itemId]?.name ?? r.itemId} for ${spell.name}.`);
        gameAudio.play('error');
        return;
      }
    }
    if (spell.alchemy) {
      // Find best non-coin, non-quest item in inventory to convert to coins
      let bestIdx = -1;
      let bestVal = 0;
      this.save.inventory.forEach((slot, idx) => {
        if (!slot) return;
        const d = ITEMS[slot.itemId];
        if (!d || d.category === 'currency' || d.category === 'quest' || d.category === 'rune') return;
        if (d.value > bestVal) {
          bestVal = d.value;
          bestIdx = idx;
        }
      });
      if (bestIdx === -1) {
        this.addLog('game', 'No eligible items to alchemize in your pack.');
        return;
      }
      for (const r of spell.runes) this.removeItem(r.itemId, r.qty);
      const targetSlot = this.save.inventory[bestIdx]!;
      const targetDef = ITEMS[targetSlot.itemId];
      targetSlot.qty -= 1;
      if (targetSlot.qty <= 0) this.save.inventory[bestIdx] = null;
      const gold = Math.max(10, Math.floor(targetDef.value * 0.85));
      this.addItem('coins', gold);
      this.grantXp('magic', spell.xp);
      this.addLog('skill', `High Alchemy transmuted ${targetDef.name} into ${gold.toLocaleString()} coins!`);
      gameAudio.play('coin');
      this.emit(true);
      return;
    }
    for (const r of spell.runes) this.removeItem(r.itemId, r.qty);
    if (spell.teleportTo) {
      const reg = REGIONS[spell.teleportTo as RegionId];
      this.teleportTo(reg.id, reg.center.x, reg.center.z);
    }
    if (spell.curePoison) {
      this.save.poisonTicks = 0;
      this.save.poisonDmg = 0;
    }
    if (spell.healAmount) {
      this.save.hp = Math.min(this.getMaxHp(), this.save.hp + spell.healAmount);
      this.pushFloating(this.save.x, 2.5, this.save.z, `+${spell.healAmount}`, 'heal');
    }
    if (spell.xp > 0) this.grantXp('magic', spell.xp);
    gameAudio.play(spell.teleportTo ? 'teleport' : 'magic');
    this.emit(true);
  }

  private getActiveSpecialDef(): NonNullable<ItemDefinition['specialAttack']> {
    const weaponId = this.save.equipment.weapon;
    const wDef = weaponId ? ITEMS[weaponId] : null;
    if (wDef?.specialAttack) return wDef.specialAttack;
    return {
      name: 'Power Strike',
      cost: 50,
      damageMult: 1.35,
      accuracyMult: 1.25,
      description: 'Focused strike dealing extra damage.',
    };
  }

  private findNearestEnemy(maxRange = 24): ActiveEnemyRuntime | null {
    let best: ActiveEnemyRuntime | null = null;
    let bestDist = maxRange;
    for (const e of this.enemies) {
      if (!e.alive || e.region !== this.save.region) continue;
      const d = Math.hypot(e.x - this.save.x, e.z - this.save.z);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  public attackNearestOrTarget() {
    if (this.playerAction === 'dead') return;
    let target = this.targetEnemyId
      ? this.enemies.find((e) => e.spawnId === this.targetEnemyId && e.alive && e.region === this.save.region) ?? null
      : null;
    if (!target) {
      target = this.findNearestEnemy(26);
      if (!target) {
        this.addLog('game', 'No enemies nearby to attack.');
        return;
      }
      this.interactEnemy(target.spawnId);
      return;
    }
    const equip = computeEquipmentBonuses(this.save.equipment);
    const attackRange = this.save.combatStyle === 'magic' ? 12.0 : equip.range;
    const dist = Math.hypot(target.x - this.save.x, target.z - this.save.z);
    if (dist > attackRange + 0.8) {
      this.interactEnemy(target.spawnId);
      return;
    }
    this.playerFacing = Math.atan2(target.x - this.save.x, target.z - this.save.z);
    const sp = this.getActiveSpecialDef();
    if (this.playerAttackCooldown > 0) {
      if (this.save.specEnergy >= sp.cost) {
        this.queuedSpecial = true;
        this.addLog('game', `${sp.name} queued!`);
      }
      return;
    }
    if (this.save.specEnergy >= sp.cost) {
      this.triggerSpecialAttack();
    } else {
      this.performPlayerAttack(target);
    }
  }

  public triggerSpecialAttack() {
    if (this.playerAction === 'dead') return;
    const sp = this.getActiveSpecialDef();
    if (this.save.specEnergy < sp.cost) {
      this.addLog('game', `Need ${sp.cost}% Special Attack energy for ${sp.name}.`);
      gameAudio.play('error');
      return;
    }
    let target = this.targetEnemyId
      ? this.enemies.find((e) => e.spawnId === this.targetEnemyId && e.alive && e.region === this.save.region) ?? null
      : null;
    if (!target) {
      target = this.findNearestEnemy(20);
      if (!target) {
        this.addLog('game', 'Select an enemy nearby to unleash a special attack.');
        return;
      }
      this.targetEnemyId = target.spawnId;
    }
    const equip = computeEquipmentBonuses(this.save.equipment);
    const attackRange = this.save.combatStyle === 'magic' ? 12.0 : equip.range;
    const dist = Math.hypot(target.x - this.save.x, target.z - this.save.z);
    if (dist > attackRange + 0.8) {
      this.queuedSpecial = true;
      this.moveTarget = { x: target.x, z: target.z };
      this.pendingTarget = { kind: 'enemy', spawnId: target.spawnId };
      this.addLog('game', `Moving into range to unleash ${sp.name}...`);
      return;
    }
    if (this.playerAttackCooldown > 0) {
      this.queuedSpecial = true;
      this.addLog('game', `${sp.name} queued!`);
      return;
    }
    this.queuedSpecial = false;
    this.save.specEnergy -= sp.cost;
    this.playerFacing = Math.atan2(target.x - this.save.x, target.z - this.save.z);
    gameAudio.play('special');
    this.triggerShake(0.35);
    this.performPlayerAttack(target, {
      damageMult: sp.damageMult,
      accuracyMult: sp.accuracyMult,
      healRatio: sp.healRatio,
      aoe: sp.aoe,
      stunSec: sp.stunSec,
      specialName: sp.name,
    });
  }

  public teleportTo(region: RegionId, x: number, z: number) {
    this.save.region = region;
    this.save.x = x;
    this.save.z = z;
    this.moveTarget = null;
    this.pendingTarget = null;
    this.targetEnemyId = null;
    this.gatheringObjectId = null;
    this.actionBanner = null;
    if (!this.save.discoveredRegions.includes(region)) {
      this.save.discoveredRegions.push(region);
    }
    gameAudio.setMood(REGIONS[region].musicMood);
    gameAudio.play('teleport');
    this.addRipple(x, z, '#7ec9f0');
    this.addLog('game', `Arrived at ${REGIONS[region].name}.`);
    this.emit(true);
  }

  public respawnAtOakhaven() {
    this.save.hp = this.getMaxHp();
    this.save.prayerPoints = this.getMaxPrayer();
    this.save.runEnergy = 100;
    this.save.poisonTicks = 0;
    this.save.poisonDmg = 0;
    this.playerAction = 'idle';
    this.teleportTo('oakhaven', 0, 5.4);
    this.addLog('game', 'You awaken safely in Oakhaven with your gear intact.');
    this.emit(true);
  }

  // === SLAYER ===
  public assignSlayerTask() {
    if (this.save.slayerTask) {
      this.addLog('game', `You already have a task: slay ${this.save.slayerTask.remaining}× ${this.save.slayerTask.enemyName}.`);
      return;
    }
    const sl = this.getLevels().slayer;
    const eligible = SLAYER_POOL.filter((t) => sl >= t.minSlayer);
    const pick = eligible[Math.floor(Math.random() * eligible.length)] ?? SLAYER_POOL[0];
    const count = pick.countMin + Math.floor(Math.random() * (pick.countMax - pick.countMin + 1));
    this.save.slayerTask = {
      enemyDefId: pick.defId,
      enemyName: ENEMIES[pick.defId].name,
      remaining: count,
      total: count,
      region: pick.region,
      rewardPoints: pick.points,
      rewardCoins: pick.coins,
    };
    this.addLog('quest', `Slayer Assignment: Slay ${count}× ${ENEMIES[pick.defId].name} in ${REGIONS[pick.region].name}.`);
    gameAudio.play('click');
    this.emit(true);
  }

  public cancelSlayerTask() {
    if (!this.save.slayerTask) return;
    if (this.save.slayerPoints < 5 && this.countItem('coins') < 100) {
      this.addLog('game', 'Cancelling a contract requires 5 Slayer points or 100 coins.');
      return;
    }
    if (this.save.slayerPoints >= 5) this.save.slayerPoints -= 5;
    else this.removeItem('coins', 100);
    this.save.slayerTask = null;
    this.save.slayerStreak = 0;
    this.addLog('game', 'Cancelled your current Slayer task.');
    this.emit(true);
  }

  public buySlayerReward(rewardId: 'xp_tome' | 'rune_bundle' | 'shark_pack') {
    if (rewardId === 'xp_tome' && this.save.slayerPoints >= 15) {
      this.save.slayerPoints -= 15;
      this.grantXp('slayer', 650);
      this.grantXp('attack', 350);
      this.addLog('quest', 'Redeemed Hunter’s Manual for +650 Slayer & +350 Attack XP!');
    } else if (rewardId === 'rune_bundle' && this.save.slayerPoints >= 12) {
      this.save.slayerPoints -= 12;
      this.addItem('chaos_rune', 20);
      this.addItem('blood_rune', 12);
      this.addItem('nature_rune', 15);
      this.addLog('loot', 'Redeemed Arcane Satchel of runes!');
    } else if (rewardId === 'shark_pack' && this.save.slayerPoints >= 10) {
      this.save.slayerPoints -= 10;
      this.addItem('cooked_shark', 6);
      this.addItem('prayer_potion', 2);
      this.addLog('loot', 'Redeemed Boss Provision Pack!');
    } else {
      this.addLog('game', 'Not enough Slayer points.');
      gameAudio.play('error');
      return;
    }
    gameAudio.play('coin');
    this.emit(true);
  }

  // === QUESTS ===
  public acceptQuest(questId: string) {
    const q = QUESTS[questId];
    if (!q) return;
    const st = this.save.quests[questId];
    if (st?.completed) return;
    const lvls = this.getLevels();
    if (q.requirements.skills) {
      for (const [s, req] of Object.entries(q.requirements.skills)) {
        if ((lvls[s as SkillId] ?? 1) < (req ?? 1)) {
          this.addLog('game', `You need ${SKILLS[s as SkillId].name} level ${req} to begin "${q.name}".`);
          gameAudio.play('error');
          return;
        }
      }
    }
    if (q.requirements.quests) {
      for (const rq of q.requirements.quests) {
        if (!this.save.quests[rq]?.completed) {
          this.addLog('game', `Complete "${QUESTS[rq]?.name ?? rq}" first.`);
          gameAudio.play('error');
          return;
        }
      }
    }
    this.save.quests[questId] = { started: true, completed: false, kills: {}, flags: st?.flags ?? {} };
    this.addLog('quest', `Quest Started: ${q.name}!`);
    gameAudio.play('click');
    this.manualSave(true);
    this.emit(true);
  }

  public isQuestObjectiveDone(questId: string, objIdx: number): boolean {
    const q = QUESTS[questId];
    if (!q) return false;
    const obj = q.objectives[objIdx];
    const st = this.save.quests[questId];
    switch (obj.type) {
      case 'item':
        return this.countItem(obj.targetId!) >= (obj.count ?? 1);
      case 'skill':
        return this.getLevels()[obj.skill!] >= (obj.level ?? 1);
      case 'flag':
        return Boolean(st?.flags?.[obj.targetId!] || this.save.solvedPuzzles[obj.targetId!]);
      case 'build':
        return this.save.estate.built;
      case 'slayer':
        return this.save.slayerStreak >= (obj.count ?? 1) || this.save.slayerPoints >= 10;
      case 'kill':
        return (st?.kills?.[obj.targetId!] ?? 0) >= (obj.count ?? 1);
      default:
        return false;
    }
  }

  public canTurnInQuest(questId: string): boolean {
    const q = QUESTS[questId];
    const st = this.save.quests[questId];
    if (!q || !st?.started || st.completed) return false;
    return q.objectives.every((_, idx) => this.isQuestObjectiveDone(questId, idx));
  }

  public turnInQuest(questId: string) {
    const q = QUESTS[questId];
    if (!q || !this.canTurnInQuest(questId)) {
      this.addLog('game', `You have not yet completed all objectives for "${q?.name ?? questId}".`);
      gameAudio.play('error');
      return;
    }
    this.save.quests[questId].completed = true;
    this.save.questPoints += q.rewards.questPoints;
    if (q.rewards.coins) this.addItem('coins', q.rewards.coins, true);
    if (q.rewards.items) {
      for (const it of q.rewards.items) this.addItem(it.itemId, it.qty, true);
    }
    if (q.rewards.xp) {
      for (const [sk, amt] of Object.entries(q.rewards.xp)) {
        this.grantXp(sk as SkillId, amt ?? 0, true);
      }
    }
    const tid = townForRegion(this.save.region);
    if (tid) this.addReputation(tid, 50 + q.rewards.questPoints * 15, q.name);
    this.questToast = { name: q.name, points: q.rewards.questPoints, until: Date.now() + 5200 };
    this.addLog('quest', `Quest Complete: ${q.name}! (+${q.rewards.questPoints} QP)`);
    gameAudio.play('quest_complete');
    this.manualSave(true);
    this.emit(true);
  }

  // === MAIN TICK ===
  public update(dt: number) {
    const clampedDt = Math.min(0.08, dt);
    const now = Date.now();
    this.save.playTimeSec += clampedDt;

    // Clean expired visuals
    if (this.floatingTexts.length > 0) {
      this.floatingTexts = this.floatingTexts.filter((f) => now - f.createdAt < f.duration);
    }
    if (this.xpPopup.length > 0) {
      this.xpPopup = this.xpPopup.filter((_, i) => i >= this.xpPopup.length - 4);
    }
    if (this.activeRipples.length > 0) {
      this.activeRipples = this.activeRipples.filter((r) => now - r.createdAt < 900);
    }
    if (this.projectiles.length > 0) {
      this.projectiles = this.projectiles.filter((p) => now - p.startTime < p.duration);
    }
    if (this.groundItems.length > 0) {
      this.groundItems = this.groundItems.filter((g) => g.despawnAt > now);
    }
    if (this.vfxBursts.length > 0) {
      this.vfxBursts = this.vfxBursts.filter((v) => now - v.createdAt < 900);
    }
    if (this.slashArcs.length > 0) {
      this.slashArcs = this.slashArcs.filter((s) => now - s.createdAt < s.duration);
    }
    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - clampedDt * 2.8);
    }
    if (this.save.activeBuffs && this.save.activeBuffs.length > 0) {
      const before = this.save.activeBuffs.length;
      this.save.activeBuffs = this.save.activeBuffs.filter((b) => b.expiresAt > now);
      if (this.save.activeBuffs.length !== before) this.dirty = true;
    }

    // Respawn depleted objects
    for (const [objId, at] of Object.entries(this.depletedObjects)) {
      if (now >= at) {
        delete this.depletedObjects[objId];
        this.dirty = true;
      }
    }

    // Day/Night Living Cycle (~6 min full cycle)
    this.save.worldTime = ((this.save.worldTime ?? 0.42) + clampedDt / 360) % 1;

    // Gradual biome-aware weather transitions
    const curReg = REGIONS[this.save.region];
    if (curReg?.isDungeon) {
      this.weatherTarget = 'clear';
      this.weatherIntensity = Math.max(0, this.weatherIntensity - clampedDt * 0.4);
    } else {
      this.weatherTimer -= clampedDt;
      if (this.weatherTimer <= 0) {
        this.weatherTimer = 85 + Math.random() * 75;
        const r = Math.random();
        if (this.save.region === 'frostpeak') {
          this.weatherTarget = r < 0.58 ? 'snow' : r < 0.82 ? 'fog' : 'clear';
        } else if (this.save.region === 'sunken_fen') {
          this.weatherTarget = r < 0.45 ? 'fog' : r < 0.82 ? 'rain' : 'clear';
        } else if (this.save.region === 'golden_dunes' || this.save.region === 'cinderpeak') {
          this.weatherTarget = r < 0.72 ? 'clear' : 'fog';
        } else {
          this.weatherTarget = r < 0.48 ? 'clear' : r < 0.78 ? 'rain' : 'fog';
        }
        if (this.weatherTarget !== this.weather && this.weatherTarget !== 'clear') {
          const wName = this.weatherTarget === 'rain' ? 'Rain clouds gather overhead.' : this.weatherTarget === 'snow' ? 'Soft snowfall begins across the ridge.' : 'A rolling mist drifts across the valley.';
          this.addLog('game', wName);
        }
        this.dirty = true;
      }
      if (this.weatherTarget !== this.weather) {
        this.weatherIntensity = Math.max(0, this.weatherIntensity - clampedDt * 0.14);
        if (this.weatherIntensity <= 0.01) {
          this.weather = this.weatherTarget;
          this.dirty = true;
        }
      } else {
        const goal = this.weather === 'clear' ? 0 : 1;
        this.weatherIntensity += (goal - this.weatherIntensity) * Math.min(1, clampedDt * 0.22);
      }
      if (this.weather === 'rain' && this.weatherIntensity > 0.55) {
        this.thunderTimer -= clampedDt;
        if (this.thunderTimer <= 0) {
          this.thunderTimer = 18 + Math.random() * 26;
          if (this.save.settings.weatherEffects !== false) {
            gameAudio.play('thunder');
          }
        }
      }
    }

    // Timed Dynamic World Events
    if (this.worldEvent && now >= this.worldEvent.expiresAt) {
      this.addLog('game', `The ${this.worldEvent.name} has faded away.`);
      if (this.save.trackedTarget?.kind === 'event') this.save.trackedTarget = null;
      this.worldEvent = null;
      this.worldEventTimer = 105;
      this.dirty = true;
    } else if (!this.worldEvent) {
      this.worldEventTimer -= clampedDt;
      if (this.worldEventTimer <= 0) {
        this.spawnNextWorldEvent();
      }
    }

    // Cooldowns & energy
    if (this.actionCooldown > 0) this.actionCooldown -= clampedDt;
    if (this.playerAttackCooldown > 0) this.playerAttackCooldown -= clampedDt;
    if (this.save.specEnergy < 100) {
      const specMult = this.hasDiarySeal('diary_frontiers') ? 1.1 : 1.0;
      this.save.specEnergy = Math.min(100, this.save.specEnergy + clampedDt * 2.5 * specMult);
    }

    // Active Pet Prayer Regen (Void Wisp)
    if (this.save.activePetId === 'pet_void_wisp' && this.playerAction !== 'dead' && this.save.prayerPoints < this.getMaxPrayer()) {
      this.petPrayerTimer += clampedDt;
      if (this.petPrayerTimer >= 12) {
        this.petPrayerTimer = 0;
        this.save.prayerPoints = Math.min(this.getMaxPrayer(), this.save.prayerPoints + 1);
        this.dirty = true;
      }
    }

    // Active Prayer drain & Serenity regen
    const prayerRegen = this.getBuffValue('prayer_regen');
    if (prayerRegen > 0 && this.playerAction !== 'dead' && this.save.prayerPoints < this.getMaxPrayer()) {
      this.save.prayerPoints = Math.min(this.getMaxPrayer(), this.save.prayerPoints + prayerRegen * clampedDt);
    }
    if (this.save.activePrayers.length > 0 && this.playerAction !== 'dead') {
      let drain = 0;
      for (const pid of this.save.activePrayers) {
        drain += PRAYERS.find((p) => p.id === pid)?.drainPerSec ?? 0;
      }
      const prayerBonus = computeEquipmentBonuses(this.save.equipment).prayer;
      drain *= Math.max(0.45, 1 - prayerBonus * 0.025);
      this.save.prayerPoints = Math.max(0, this.save.prayerPoints - drain * clampedDt);
      if (this.save.prayerPoints <= 0) {
        this.save.activePrayers = [];
        this.addLog('game', 'Your Prayer points have run out.');
      }
    }

    // Gentle HP & Run energy regeneration (+ Well Fed / Vitality buff!)
    this.regenTimer += clampedDt;
    if (this.regenTimer >= 2.0 && this.playerAction !== 'dead') {
      this.regenTimer = 0;
      if (this.save.runEnergy < 100 && (!this.moveTarget || !this.save.running)) {
        const agi = this.getLevels().agility;
        this.save.runEnergy = Math.min(100, this.save.runEnergy + 2.4 + agi * 0.08);
      }
      const buffRegen = this.getBuffValue('regen');
      if (buffRegen > 0 && this.save.hp < this.getMaxHp()) {
        this.save.hp = Math.min(this.getMaxHp(), this.save.hp + Math.round(buffRegen));
        this.dirty = true;
      } else if (!this.targetEnemyId && this.save.hp < this.getMaxHp()) {
        this.save.hp = Math.min(this.getMaxHp(), this.save.hp + Math.max(2, Math.floor(this.getLevels().hitpoints * 0.2)));
      }
    }

    // Player poison DoT
    if (this.save.poisonTicks > 0 && this.playerAction !== 'dead') {
      this.poisonTimer += clampedDt;
      if (this.poisonTimer >= 2.6) {
        this.poisonTimer = 0;
        this.save.poisonTicks--;
        this.damagePlayer(this.save.poisonDmg, 'poison');
      }
    }

    // Movement toward target
    if (this.playerAction !== 'dead' && this.moveTarget) {
      let tx = this.moveTarget.x;
      let tz = this.moveTarget.z;
      let stopDist = 0.45;

      if (this.pendingTarget?.kind === 'enemy') {
        const spawnId = this.pendingTarget.spawnId;
        const e = this.enemies.find((x) => x.spawnId === spawnId && x.alive);
        if (e) {
          tx = e.x;
          tz = e.z;
          const equip = computeEquipmentBonuses(this.save.equipment);
          stopDist = this.save.combatStyle === 'magic' ? 11.5 : equip.range;
        }
      } else if (this.pendingTarget?.kind === 'object') {
        stopDist = 2.6;
      } else if (this.pendingTarget?.kind === 'npc') {
        stopDist = 3.0;
      } else if (this.pendingTarget?.kind === 'ground') {
        stopDist = 1.6;
      }

      const dx = tx - this.save.x;
      const dz = tz - this.save.z;
      const dist = Math.hypot(dx, dz);
      if (dist > stopDist) {
        const step = Math.min(dist - stopDist * 0.4, this.getMoveSpeed() * clampedDt);
        this.applyPlayerPosition(this.save.x + (dx / dist) * step, this.save.z + (dz / dist) * step);
        this.playerFacing = Math.atan2(dx, dz);
        if (this.save.running && this.save.runEnergy > 0) {
          this.save.runEnergy = Math.max(0, this.save.runEnergy - clampedDt * 2.0);
        }
        this.playerAction = 'walk';
        this.dirty = true;
      } else {
        this.moveTarget = null;
        if (this.pendingTarget) {
          const pending = this.pendingTarget;
          this.pendingTarget = null;
          this.executePendingInteraction(pending);
        } else {
          this.playerAction = 'idle';
          this.dirty = true;
        }
      }
    } else if (!this.keyboardMovingThisFrame && this.playerAction === 'walk') {
      this.playerAction = 'idle';
      this.dirty = true;
    }

    // Active Gathering Loop
    if (this.gatheringObjectId && this.playerAction !== 'dead') {
      const obj = WORLD_OBJECTS.find((o) => o.id === this.gatheringObjectId);
      if (!obj || this.depletedObjects[obj.id]) {
        this.gatheringObjectId = null;
        this.actionBanner = null;
        this.playerAction = 'idle';
      } else if (Math.hypot(obj.x - this.save.x, obj.z - this.save.z) > 3.8) {
        this.gatheringObjectId = null;
        this.actionBanner = null;
      } else {
        this.playerFacing = Math.atan2(obj.x - this.save.x, obj.z - this.save.z);
        this.gatheringProgress += clampedDt;
        this.actionBanner = {
          text: `${actionGerund(obj.actionLabel)} ${obj.name}`,
          progress: Math.min(1, this.gatheringProgress / this.gatheringDuration),
        };
        if (this.gatheringProgress >= this.gatheringDuration) {
          this.completeGatherTick(obj);
          this.gatheringProgress = 0;
        }
        this.dirty = true;
      }
    }

    // Active Combat Loop
    if (this.targetEnemyId && this.playerAction !== 'dead') {
      const e = this.enemies.find((x) => x.spawnId === this.targetEnemyId && x.alive);
      if (!e || e.region !== this.save.region) {
        this.targetEnemyId = null;
        this.queuedSpecial = false;
        if (!this.moveTarget) this.playerAction = 'idle';
      } else {
        const equip = computeEquipmentBonuses(this.save.equipment);
        const attackRange = this.save.combatStyle === 'magic' ? 12.0 : equip.range;
        const dist = Math.hypot(e.x - this.save.x, e.z - this.save.z);
        if (dist > attackRange + 0.5) {
          this.moveTarget = { x: e.x, z: e.z };
          this.pendingTarget = { kind: 'enemy', spawnId: e.spawnId };
        } else {
          this.playerFacing = Math.atan2(e.x - this.save.x, e.z - this.save.z);
          if (this.playerAttackCooldown <= 0) {
            if (this.queuedSpecial) {
              this.queuedSpecial = false;
              this.triggerSpecialAttack();
            } else {
              this.performPlayerAttack(e);
            }
          }
        }
      }
    }

    // Update Enemies (AI, aggro, attacks, boss slams, respawns)
    this.updateEnemies(clampedDt, now);

    // Autosave every 20s when enabled
    this.autosaveTimer += clampedDt;
    if (this.autosaveTimer >= 20) {
      this.autosaveTimer = 0;
      if (this.save.settings.autosaveEnabled !== false) {
        this.manualSave(true);
      }
    }

    this.keyboardMovingThisFrame = false;

    if (this.dirty) {
      this.emit();
    }
  }

  private executePendingInteraction(pending: NonNullable<PendingTarget>) {
    if (pending.kind === 'npc') {
      const npc = NPCS[pending.npcId];
      if (!npc) return;
      this.playerFacing = Math.atan2(npc.x - this.save.x, npc.z - this.save.z);
      this.playerAction = 'idle';
      if (npc.id === 'mayor_aldric') this.completeTutorialStep('talk_aldric');
      this.onOpenDialogue?.(npc.id);
      return;
    }
    if (pending.kind === 'ground') {
      this.collectGroundItem(pending.groundId);
      this.playerAction = 'idle';
      this.emit(true);
      return;
    }
    if (pending.kind === 'enemy') {
      this.targetEnemyId = pending.spawnId;
      this.playerAction = 'combat';
      return;
    }
    if (pending.kind === 'object') {
      const obj = WORLD_OBJECTS.find((o) => o.id === pending.objectId);
      if (!obj) return;
      this.handleObjectInteract(obj);
    }
  }

  private handleObjectInteract(obj: WorldObjectDef) {
    this.playerFacing = Math.atan2(obj.x - this.save.x, obj.z - this.save.z);

    if (this.depletedObjects[obj.id]) {
      this.addLog('game', `${obj.name} is currently depleted. It will respawn shortly.`);
      return;
    }

    switch (obj.kind) {
      case 'tree':
      case 'ore':
      case 'fishing_spot':
      case 'hunting_spot':
      case 'archaeology_site': {
        const req = obj.levelReq ?? 1;
        const skill = obj.skill ?? (obj.kind === 'archaeology_site' ? 'mining' : 'woodcutting');
        if (this.getLevels()[skill] < req) {
          this.addLog('game', `You need ${SKILLS[skill].name} level ${req} for ${obj.name}.`);
          gameAudio.play('error');
          return;
        }
        const tool = obj.requireTool ? this.hasTool(obj.requireTool) : null;
        if (obj.requireTool && !tool) {
          this.addLog('game', `You need a ${obj.requireTool === 'woodcutting' ? 'Hatchet' : obj.requireTool === 'mining' ? 'Pickaxe' : obj.requireTool === 'fishing' ? 'Fishing Rod' : 'Hunter Snare'}!`);
          gameAudio.play('error');
          return;
        }
        const power = tool?.power ?? 1;
        const skillBoost = 1 + (this.getLevels()[skill] - req) * 0.025;
        const phase = this.getDayPhase();
        const sunBonus = (phase === 'morning' || phase === 'afternoon') && (obj.kind === 'tree' || obj.kind === 'archaeology_site') ? 1.15 : 1.0;
        const gatherBuff = (1 + this.getBuffValue('gather_speed')) * sunBonus;
        this.gatheringDuration = Math.max(0.65, 2.8 / (power * 0.55 + 0.55) / Math.min(2.2, skillBoost) / gatherBuff);
        this.gatheringProgress = 0;
        this.gatheringObjectId = obj.id;
        this.playerAction = obj.kind === 'tree' ? 'chop' : obj.kind === 'ore' || obj.kind === 'archaeology_site' ? 'mine' : obj.kind === 'fishing_spot' ? 'fish' : 'hunt';
        this.addLog('skill', `You begin to ${obj.actionLabel.toLowerCase()} the ${obj.name}.`);
        break;
      }
      case 'furnace':
        this.onOpenProduction?.('smelting');
        break;
      case 'anvil':
        this.onOpenProduction?.('smithing');
        break;
      case 'range':
      case 'campfire':
        this.onOpenProduction?.('cooking');
        break;
      case 'spinning_wheel':
        this.onOpenProduction?.('crafting');
        break;
      case 'herblore_table':
        this.onOpenProduction?.('herblore');
        break;
      case 'runecraft_altar':
        this.onOpenProduction?.('runecrafting');
        break;
      case 'bank_chest':
        this.onOpenBank?.();
        break;
      case 'prayer_altar': {
        const bonusP = this.hasDiarySeal('diary_starfall_fen') ? 1 : 0;
        this.save.prayerPoints = this.getMaxPrayer() + bonusP;
        this.save.hp = Math.min(this.getMaxHp(), this.save.hp + Math.floor(this.getMaxHp() * 0.25));
        this.addLog('skill', 'You kneel at the altar. Your Prayer points are restored to full.');
        this.pushFloating(this.save.x, 2.5, this.save.z, 'Prayer Restored', 'heal');
        gameAudio.play('prayer');
        this.emit(true);
        break;
      }
      case 'waystone':
        if (!this.save.unlockedWaystones.includes(obj.id)) {
          this.save.unlockedWaystones.push(obj.id);
          this.addLog('quest', `Attuned ${obj.name}! Fast-travel unlocked on the World Map.`);
          this.grantXp('magic', 85);
          gameAudio.play('teleport');
        } else {
          this.addLog('game', `${obj.name} is attuned. Open the World Map to fast-travel between waystones.`);
        }
        this.emit(true);
        break;
      case 'portal':
        if (obj.targetRegion && obj.targetX !== undefined && obj.targetZ !== undefined) {
          this.teleportTo(obj.targetRegion, obj.targetX, obj.targetZ);
        }
        break;
      case 'thieving_stall': {
        const req = obj.levelReq ?? 1;
        if (this.getLevels().thieving < req) {
          this.addLog('game', `You need Thieving level ${req} to pilfer ${obj.name}.`);
          gameAudio.play('error');
          return;
        }
        const [minC, maxC] = obj.coinRange ?? [10, 25];
        const coins = minC + Math.floor(Math.random() * (maxC - minC + 1));
        this.addItem('coins', coins);
        if (obj.yieldItemId) this.addItem(obj.yieldItemId, 1, true);
        this.grantXp('thieving', obj.xp ?? 30);
        this.depletedObjects[obj.id] = Date.now() + (obj.respawnSec ?? 10) * 1000;
        this.addLog('skill', `Pilfered ${coins} coins from ${obj.name}.`);
        gameAudio.play('coin');
        this.playerAnimPulse++;
        this.emit(true);
        break;
      }
      case 'agility_obstacle': {
        const req = obj.levelReq ?? 1;
        if (this.getLevels().agility < req) {
          this.addLog('game', `You need Agility level ${req} to cross ${obj.name}.`);
          gameAudio.play('error');
          return;
        }
        if (obj.agilityDest) {
          this.save.x = obj.agilityDest.x;
          this.save.z = obj.agilityDest.z;
          this.save.region = regionAtPosition(this.save.x, this.save.z);
          this.grantXp('agility', obj.xp ?? 45);
          this.addLog('skill', `You swiftly clear the ${obj.name}!`);
          gameAudio.play('teleport');
          this.addRipple(this.save.x, this.save.z, '#7eb2f0');
          this.emit(true);
        }
        break;
      }
      case 'farming_patch': {
        this.handleFarmingPatch(obj.id);
        break;
      }
      case 'construction_plot':
        this.onOpenEstate?.();
        break;
      case 'chest': {
        if (this.save.openedChests.includes(obj.id)) {
          this.addLog('game', `You have already looted ${obj.name}.`);
          return;
        }
        this.save.openedChests.push(obj.id);
        for (const drop of obj.lootTable ?? []) {
          if (Math.random() <= drop.chance) {
            const qty = drop.qtyMin + Math.floor(Math.random() * (drop.qtyMax - drop.qtyMin + 1));
            this.addItem(drop.itemId, qty, true);
          }
        }
        this.addLog('loot', `You unlock and claim treasure from ${obj.name}!`);
        gameAudio.play('quest_complete');
        this.manualSave(true);
        this.emit(true);
        break;
      }
      case 'rune_pillar': {
        const flagKey = `briar_rune_${obj.puzzleIndex}`;
        if (this.save.solvedPuzzles[flagKey]) {
          this.addLog('game', `${obj.name} is already attuned.`);
          return;
        }
        this.save.solvedPuzzles[flagKey] = true;
        if (this.save.quests.roots_of_briar) {
          this.save.quests.roots_of_briar.flags[flagKey] = true;
        }
        this.grantXp('runecrafting', 140);
        this.addLog('quest', `Attuned ${obj.name}! The Briar King’s shield weakens.`);
        this.pushFloating(obj.x, 3.0, obj.z, 'Rune Attuned!', 'level');
        gameAudio.play('magic');
        this.manualSave(true);
        this.emit(true);
        break;
      }
      case 'brazier': {
        const flagKey = `vault_brazier_${obj.puzzleIndex}`;
        if (this.save.solvedPuzzles[flagKey]) {
          this.addLog('game', `${obj.name} already burns bright.`);
          return;
        }
        this.save.solvedPuzzles[flagKey] = true;
        if (this.save.quests.undying_baron) {
          this.save.quests.undying_baron.flags[flagKey] = true;
        }
        this.grantXp('firemaking', 220);
        this.addLog('quest', `Ignited ${obj.name}! Violet embers sweep across the Vault.`);
        this.pushFloating(obj.x, 3.0, obj.z, 'Brazier Lit!', 'level');
        gameAudio.play('fire');
        this.manualSave(true);
        this.emit(true);
        break;
      }
      case 'noticeboard':
        this.addLog('quest', 'Oakhaven Noticeboard: Talk to Mayor Aldric (Main Story), Chef Bram (Cooking), Smith Gorin (Mining/Smithing), Architect Rowan (Estate), and Slayer Master Kira (Bounties).');
        gameAudio.play('click');
        break;
      case 'lore_stone': {
        this.save.discoveredSecrets = this.save.discoveredSecrets ?? [];
        const firstRead = !this.save.discoveredSecrets.includes(obj.id);
        this.addLog('quest', `${obj.name}: ${obj.examine}`);
        if (firstRead) {
          this.save.discoveredSecrets.push(obj.id);
          this.grantXp('runecrafting', 55);
          this.addItem('coins', 75);
          this.pushFloating(obj.x, 2.8, obj.z, 'Lore Discovered!', 'level');
          gameAudio.play('discover');
          this.manualSave(true);
        } else {
          gameAudio.play('click');
        }
        this.emit(true);
        break;
      }
      case 'secret_wall': {
        this.save.discoveredSecrets = this.save.discoveredSecrets ?? [];
        if (this.save.discoveredSecrets.includes(obj.id)) {
          this.addLog('game', `You have already uncovered the cache behind ${obj.name}.`);
          gameAudio.play('click');
          break;
        }
        this.save.discoveredSecrets.push(obj.id);
        const coins = 240 + Math.floor(Math.random() * 260);
        this.addItem('coins', coins, true);
        if (obj.id === 'secret_woods_cache') {
          this.addItem('uncut_emerald', 1, true);
          this.addItem('warded_candle', 1, true);
        } else if (obj.id === 'secret_vault_alcove') {
          this.addItem('blood_rune', 12, true);
          this.addItem('uncut_ruby', 1, true);
        } else {
          this.addItem('sun_scarab', 1, true);
          this.addItem('sunstone_lantern', 1, true);
        }
        this.grantXp('thieving', 110);
        this.addLog('loot', `Secret uncovered! You shift ${obj.name} and claim ${coins} coins and hidden relics.`);
        this.pushFloating(obj.x, 2.9, obj.z, 'Secret Cache!', 'level');
        gameAudio.play('discover');
        this.manualSave(true);
        this.emit(true);
        break;
      }
      case 'broken_bridge': {
        this.save.repairedStructures = this.save.repairedStructures ?? [];
        if (this.save.repairedStructures.includes(obj.id)) {
          this.save.x = obj.x < -70 ? -64 : -78;
          this.save.z = -46;
          this.save.region = regionAtPosition(this.save.x, this.save.z);
          this.addLog('game', 'You cross the repaired Fen Footbridge.');
          gameAudio.play('teleport');
          this.addRipple(this.save.x, this.save.z, '#8ab4e6');
          this.emit(true);
          break;
        }
        const reqLvl = obj.levelReq ?? 20;
        if (this.getLevels().construction < reqLvl) {
          this.addLog('game', `You need Construction level ${reqLvl} to repair ${obj.name}.`);
          gameAudio.play('error');
          break;
        }
        if (this.countItem('plank') < 3 || this.countItem('iron_bar') < 2) {
          this.addLog('game', 'Repairing the bridge requires 3 Planks and 2 Iron Bars.');
          gameAudio.play('error');
          break;
        }
        this.removeItem('plank', 3);
        this.removeItem('iron_bar', 2);
        this.save.repairedStructures.push(obj.id);
        this.grantXp('construction', obj.xp ?? 140);
        this.addLog('quest', `You rebuild the ${obj.name}! The marsh shortcut is now open.`);
        this.pushFloating(obj.x, 2.8, obj.z, 'Bridge Repaired!', 'level');
        gameAudio.play('discover');
        this.manualSave(true);
        this.emit(true);
        break;
      }
    }
  }

  private handleFarmingPatch(patchId: string) {
    const plot = this.save.farmingPlots[patchId];
    const now = Date.now();
    if (plot?.cropId) {
      const seedDef = ITEMS[`${plot.cropId}_seed`];
      const info = seedDef?.farmResult;
      if (!info) return;
      if (now < plot.readyAt) {
        const secs = Math.ceil((plot.readyAt - now) / 1000);
        this.addLog('game', `${info.harvestName} is still growing (${secs}s left).`);
        return;
      }
      const bonus = this.save.estate.herbGarden ? 1 : 0;
      const yieldAmt = info.yieldMin + Math.floor(Math.random() * (info.yieldMax - info.yieldMin + 1)) + bonus;
      this.addItem(plot.cropId, yieldAmt, true);
      this.grantXp('farming', info.xp);
      delete this.save.farmingPlots[patchId];
      this.addLog('skill', `Harvested ${yieldAmt}× ${info.harvestName}${bonus ? ' (Estate Herb Bonus!)' : ''}!`);
      this.pushFloating(this.save.x, 2.2, this.save.z, `+${yieldAmt} ${info.harvestName}`, 'loot');
      this.spawnVfx(this.save.x, 0.8, this.save.z, '#9ce065', 'heal_burst', 10);
      gameAudio.play('craft');
      this.emit(true);
      return;
    }

    // Plant highest eligible seed in inventory
    const seedOrder = ['emberroot_seed', 'moonherb_seed', 'sunleaf_seed', 'wheat_seed'];
    const farmLvl = this.getLevels().farming;
    const chosen = seedOrder.find((sid) => this.countItem(sid) > 0 && farmLvl >= (ITEMS[sid]?.farmResult?.level ?? 1));
    if (!chosen) {
      this.addLog('game', 'Buy Wheat, Sunleaf, Moonherb, or Emberroot seeds from Merchant Orin to plant here.');
      gameAudio.play('error');
      return;
    }
    const info = ITEMS[chosen].farmResult!;
    this.removeItem(chosen, 1);
    this.save.farmingPlots[patchId] = {
      cropId: info.cropId,
      plantedAt: now,
      readyAt: now + info.growSeconds * 1000,
      watered: true,
    };
    this.addLog('skill', `Planted ${ITEMS[chosen].name}. Ready to harvest in ${info.growSeconds}s!`);
    gameAudio.play('craft');
    this.emit(true);
  }

  private completeGatherTick(obj: WorldObjectDef) {
    if (!obj.yieldItemId || !obj.skill) return;
    this.playerAnimPulse++;
    if (this.freeSlots() === 0 && !ITEMS[obj.yieldItemId]?.stackable) {
      this.addLog('game', 'Your inventory is full! Bank or drop items to continue.');
      this.gatheringObjectId = null;
      this.actionBanner = null;
      this.playerAction = 'idle';
      gameAudio.play('error');
      this.emit(true);
      return;
    }
    const heartland = this.save.region === 'oakhaven' || this.save.region === 'whispering_woods';
    const doubleChance =
      (heartland && this.hasDiarySeal('diary_oakhaven') ? 0.15 : 0) +
      (this.save.activePetId === 'pet_meadow_fox' ? 0.05 : 0) +
      (obj.kind === 'ore' && this.save.activePetId === 'pet_crag_golem' ? 0.05 : 0);
    const yieldQty = Math.random() < doubleChance ? 2 : 1;

    this.addItem(obj.yieldItemId, yieldQty);
    this.grantXp(obj.skill, obj.xp ?? 20);
    if (obj.skill === 'woodcutting') this.completeTutorialStep('chop_tree');
    else if (obj.skill === 'mining') this.completeTutorialStep('mine_ore');
    else if (obj.skill === 'fishing') this.completeTutorialStep('catch_fish');
    if (obj.kind === 'hunting_spot') {
      this.addItem('feathers', 4);
    }
    // Bonus uncut gem chance when mining!
    if ((obj.kind === 'ore' || obj.kind === 'archaeology_site') && Math.random() < (this.save.activePetId === 'pet_crag_golem' ? 0.14 : 0.09)) {
      const gem = this.getLevels().mining >= 40 ? 'uncut_ruby' : 'uncut_sapphire';
      this.addItem(gem, 1, true);
      this.pushFloating(obj.x, 2.7, obj.z, `+1 ${ITEMS[gem]?.name ?? 'Gem'}`, 'level');
      this.spawnVfx(obj.x, 1.3, obj.z, gem === 'uncut_ruby' ? '#ff5566' : '#55b8ff', 'level_burst', 14);
    }
    // Archaeology relic & pet discovery
    if (obj.kind === 'archaeology_site') {
      const relicBonus = this.hasDiarySeal('diary_frontiers') ? 0.1 : 0;
      const relicRoll = Math.random();
      const regionRelicMap: Record<string, string> = {
        arch_briar_dig: 'relic_briar_totem',
        arch_starfall_dig: 'relic_star_astrolabe',
        arch_dunes_dig: 'relic_sunblade_hilt',
        arch_frost_dig: 'relic_frost_core',
      };
      const relicId = regionRelicMap[obj.id];
      if (relicId && relicRoll < 0.22 + relicBonus) {
        this.addItem(relicId, 1, true);
        this.pushFloating(obj.x, 3.0, obj.z, `RELIC!`, 'level', 2200);
        this.spawnVfx(obj.x, 1.5, obj.z, '#ffd15c', 'level_burst', 20);
        gameAudio.play('quest_complete');
      } else if (Math.random() < 0.08) {
        this.addItem(obj.id === 'arch_briar_dig' ? 'clue_easy' : 'clue_medium', 1, true);
      }
      if (obj.id === 'arch_dunes_dig' && Math.random() < 0.03) this.unlockPet('pet_sun_scarab');
      if (obj.id === 'arch_starfall_dig' && Math.random() < 0.03) this.unlockPet('pet_star_owl');
    }
    // Rare skilling pet drops
    if (obj.kind === 'tree' && Math.random() < 0.008) this.unlockPet('pet_meadow_fox');
    if (obj.kind === 'ore' && Math.random() < 0.008) this.unlockPet('pet_crag_golem');
    if (obj.kind === 'fishing_spot' && this.save.region === 'frostpeak' && Math.random() < 0.012) this.unlockPet('pet_frost_wyrmling');

    const itemName = ITEMS[obj.yieldItemId]?.name ?? obj.yieldItemId;
    this.addLog('skill', `You gather ${yieldQty > 1 ? `${yieldQty}× ` : ''}${itemName}${yieldQty > 1 ? ' (Bonus!)' : ''}.`);
    this.pushFloating(obj.x, 2.2, obj.z, `+${yieldQty} ${itemName}`, 'loot', 1100);
    if (obj.kind === 'tree') {
      this.spawnVfx(obj.x, 2.0, obj.z, '#8c6239', 'wood_chips', 10);
    } else if (obj.kind === 'ore' || obj.kind === 'archaeology_site') {
      this.spawnVfx(obj.x, 1.1, obj.z, obj.kind === 'archaeology_site' ? '#e8c15e' : obj.variant === 'runite' ? '#38bdd6' : obj.variant === 'mithril' ? '#4c84cc' : '#ffcf6b', 'ore_sparks', 12);
    } else if (obj.kind === 'fishing_spot') {
      this.spawnVfx(obj.x, 0.35, obj.z, '#9ce3ff', 'water_splash', 12);
    } else {
      this.spawnVfx(obj.x, 0.9, obj.z, '#c7b07a', 'wood_chips', 8);
    }
    gameAudio.play(obj.kind === 'tree' ? 'chop' : obj.kind === 'ore' || obj.kind === 'archaeology_site' ? 'mine' : obj.kind === 'fishing_spot' ? 'fish' : 'craft');

    // Resource depletion & respawn for trees, ores, archaeology, and hunting spots
    if (obj.kind !== 'fishing_spot') {
      const depleteChance = obj.kind === 'tree' ? 0.34 : obj.kind === 'archaeology_site' ? 0.42 : 0.48;
      if (Math.random() < depleteChance) {
        this.depletedObjects[obj.id] = Date.now() + (obj.respawnSec ?? 12) * 1000;
        this.gatheringObjectId = null;
        this.actionBanner = null;
        this.playerAction = 'idle';
      }
    }
    this.emit(true);
  }

  // === COMBAT RESOLUTION ===
  private performPlayerAttack(
    target: ActiveEnemyRuntime,
    special?: { damageMult: number; accuracyMult: number; healRatio?: number; aoe?: boolean; stunSec?: number; specialName?: string }
  ) {
    const def = ENEMIES[target.defId];
    const eff = this.getEffectiveLevels();
    const equip = computeEquipmentBonuses(this.save.equipment);
    let resolvedStyle: CombatStyle = this.save.combatStyle;
    const now = Date.now();

    // Check active prayers
    let atkMult = 1;
    let strMult = 1;
    let rngMult = 1;
    let magMult = 1;
    for (const pid of this.save.activePrayers) {
      const p = PRAYERS.find((x) => x.id === pid);
      if (p?.boosts?.attack) atkMult += p.boosts.attack;
      if (p?.boosts?.strength) strMult += p.boosts.strength;
      if (p?.boosts?.ranged) rngMult += p.boosts.ranged;
      if (p?.boosts?.magic) magMult += p.boosts.magic;
    }

    const phase = this.getDayPhase();
    const arcaneNight = phase === 'night' || phase === 'late_night' || phase === 'dusk';
    let usedSpellElement: CombatWeakness | undefined;
    let attackRoll = 0;
    let maxHit = 12;
    let xpSkill: SkillId = 'attack';
    let projColor = '#e6d27a';

    if (resolvedStyle === 'magic') {
      const spell = SPELLS.find((s) => s.id === this.save.activeSpellId && s.type === 'combat') ?? SPELLS[0];
      const hasRunes = spell.runes.every((r) => this.countItem(r.itemId) >= r.qty);
      if (!hasRunes) {
        this.addLog('game', `Out of runes for ${spell.name}! Falling back to melee.`);
        this.save.combatStyle = 'accurate';
        resolvedStyle = 'accurate';
      } else {
        const saveRunes = this.hasDiarySeal('diary_starfall_fen') && Math.random() < 0.2;
        if (!saveRunes) {
          spell.runes.forEach((r) => this.removeItem(r.itemId, r.qty));
        }
        const owlBonus = this.save.activePetId === 'pet_star_owl' ? 1.06 : 1.0;
        const nightBonus = arcaneNight ? 1.12 : 1.0;
        this.grantXp('magic', Math.round(spell.xp * owlBonus * nightBonus), false);
        usedSpellElement = spell.id.includes('fire') || spell.id.includes('sun') || spell.id.includes('meteor')
          ? 'fire'
          : spell.id.includes('water') || spell.id.includes('ice') || spell.id.includes('frost')
            ? 'water'
            : spell.id.includes('wind') || spell.id.includes('air')
              ? 'air'
              : spell.id.includes('earth')
                ? 'earth'
                : 'magic';
        attackRoll = (eff.magic * magMult + equip.magicAttack) * 1.45 * (special?.accuracyMult ?? 1);
        maxHit = Math.round(((spell.maxHit ?? 24) + equip.magicDamage * 0.9 + eff.magic * 0.8) * magMult * (special?.damageMult ?? 1) * (arcaneNight ? 1.08 : 1.0));
        xpSkill = 'magic';
        projColor = spell.color;
        this.projectiles.push({
          id: this.nextProjId++,
          startX: this.save.x,
          startY: 1.5,
          startZ: this.save.z,
          targetX: target.x,
          targetY: 1.3,
          targetZ: target.z,
          color: projColor,
          kind: 'spell',
          startTime: now,
          duration: 340,
        });
        gameAudio.play('magic');
      }
    } else if (resolvedStyle === 'ranged') {
      const eqAmmo = this.save.equipment.ammo;
      const eqQty = this.save.ammoQty ?? 0;
      const arrowOrder = ['rune_arrow', 'mithril_arrow', 'steel_arrow', 'iron_arrow', 'bronze_arrow'];
      let usedAmmoId: string | null = null;
      if (eqAmmo && eqQty > 0) {
        usedAmmoId = eqAmmo;
        // 35% chance to recover arrows cleanly
        if (Math.random() > 0.35) {
          this.save.ammoQty = Math.max(0, eqQty - 1);
          if (this.save.ammoQty <= 0) {
            delete this.save.equipment.ammo;
            delete this.save.ammoQty;
            this.addLog('game', 'You fired your last equipped arrow!');
          }
        }
      } else {
        const packArrow = arrowOrder.find((id) => this.countItem(id) > 0);
        if (packArrow) {
          usedAmmoId = packArrow;
          if (Math.random() > 0.35) this.removeItem(packArrow, 1);
        }
      }
      if (!usedAmmoId) {
        this.addLog('game', 'Out of arrows! Craft arrows or buy more from a merchant.');
        this.save.combatStyle = 'accurate';
        resolvedStyle = 'accurate';
      } else {
        const ammoColor = ITEMS[usedAmmoId]?.color ?? '#e8d8b0';
        attackRoll = (eff.ranged * rngMult + equip.rangedAttack) * 1.4 * (special?.accuracyMult ?? 1);
        maxHit = Math.round((16 + eff.ranged * 1.4 + equip.rangedStrength * 1.35) * rngMult * (special?.damageMult ?? 1));
        xpSkill = 'ranged';
        this.projectiles.push({
          id: this.nextProjId++,
          startX: this.save.x,
          startY: 1.45,
          startZ: this.save.z,
          targetX: target.x,
          targetY: 1.2,
          targetZ: target.z,
          color: ammoColor,
          kind: 'arrow',
          startTime: now,
          duration: 270,
        });
        gameAudio.play('bow');
      }
    }

    if (resolvedStyle === 'accurate' || resolvedStyle === 'aggressive' || resolvedStyle === 'defensive') {
      attackRoll = (eff.attack * atkMult + equip.attack) * 1.35 * (special?.accuracyMult ?? 1);
      maxHit = Math.round((14 + eff.strength * 1.5 + equip.strength * 1.3) * strMult * (special?.damageMult ?? 1));
      xpSkill = resolvedStyle === 'aggressive' ? 'strength' : resolvedStyle === 'defensive' ? 'defence' : 'attack';
      const meleeWDef = this.save.equipment.weapon ? ITEMS[this.save.equipment.weapon] : null;
      this.spawnSlash(
        this.save.x,
        1.25,
        this.save.z,
        this.playerFacing,
        special ? '#ffd15c' : meleeWDef?.secondaryColor ?? meleeWDef?.color ?? '#fff2cc',
        special ? 1.55 : 1.15
      );
    }

    // Tactical Weakness & Diary/Pet Combat Modifiers
    const wDef = this.save.equipment.weapon ? ITEMS[this.save.equipment.weapon] : null;
    const attackStyleTag: CombatWeakness =
      resolvedStyle === 'magic'
        ? usedSpellElement ?? 'magic'
        : resolvedStyle === 'ranged'
          ? 'ranged'
          : wDef?.weaponStyle === 'halberd' || wDef?.weaponStyle === 'dagger'
            ? 'slash'
            : wDef?.weaponStyle === 'sword' || wDef?.weaponStyle === 'scimitar'
              ? 'slash'
              : 'crush';
    const isWeak = Boolean(
      def.weaknesses?.includes(attackStyleTag) ||
        (resolvedStyle === 'magic' && def.weaknesses?.includes('magic'))
    );
    if (isWeak) {
      attackRoll *= 1.15;
      maxHit = Math.round(maxHit * 1.2);
      if (now - this.lastWeaknessCalloutAt > 3500) {
        this.lastWeaknessCalloutAt = now;
        this.pushFloating(target.x, 3.0, target.z, `Weakness!`, 'crit', 1100);
      }
    }
    if (this.hasDiarySeal('diary_frontiers')) attackRoll *= 1.1;
    if (this.save.activePetId === 'pet_frost_wyrmling' && resolvedStyle === 'ranged') maxHit = Math.round(maxHit * 1.04);

    const defRoll = (def.defence + 8) * 1.1;
    const hitChance = Math.max(0.28, Math.min(0.95, attackRoll / (attackRoll + defRoll * 0.72)));

    this.playerAttackCooldown = Math.max(0.95, equip.attackSpeed);
    this.playerAnimPulse++;
    this.playerAction = resolvedStyle === 'magic' ? 'cast' : 'combat';
    target.inCombatWithPlayer = true;

    const dealHit = (enemy: ActiveEnemyRuntime, mult = 1) => {
      const lands = Math.random() <= hitChance;
      if (!lands) {
        this.pushFloating(enemy.x, 2.3, enemy.z, '0', 'miss');
        if (!special) gameAudio.play('miss');
        return 0;
      }
      const critChance = (special ? 0.38 : 0.16) + this.getBuffValue('crit_boost') + (this.save.activePetId === 'pet_sun_scarab' ? 0.04 : 0);
      const isCrit = Math.random() < critChance;
      const raw = Math.max(1, Math.floor((0.28 + Math.random() * 0.72) * maxHit * mult * (isCrit ? 1.3 : 1)));
      const dealt = Math.min(enemy.hp, raw);
      enemy.hp -= dealt;
      enemy.hitFlashUntil = now + 220;
      if (special?.stunSec) enemy.stunUntil = now + special.stunSec * 1000;
      // Briarfang inflicts poison ticks!
      if (this.save.equipment.weapon === 'briarfang' && enemy.poisonTicks <= 0 && Math.random() < 0.32) {
        enemy.poisonTicks = 4;
        enemy.poisonDmg = Math.max(4, Math.floor(dealt * 0.25));
        this.spawnVfx(enemy.x, 1.3, enemy.z, '#5ee07b', 'poison_puff', 8);
      }
      this.pushFloating(enemy.x, 2.5, enemy.z, `${dealt}`, isCrit || special ? 'crit' : 'hit');
      this.spawnVfx(
        enemy.x,
        1.25,
        enemy.z,
        resolvedStyle === 'magic' ? projColor : isCrit || special ? '#ffd15c' : '#ff6b4a',
        resolvedStyle === 'magic' ? 'magic_burst' : isCrit || special ? 'crit_burst' : 'hit_spark',
        isCrit || special ? 14 : 8
      );
      if (isCrit || special) this.triggerShake(special ? 0.32 : 0.16);
      this.grantXp(xpSkill, Math.max(8, Math.round(dealt * ENEMIES[enemy.defId].xpPerHp * 0.85)));
      this.grantXp('hitpoints', Math.max(4, Math.round(dealt * ENEMIES[enemy.defId].xpPerHp * 0.35)), false);
      gameAudio.play(isCrit || special ? 'crit' : 'hit');
      const totalHealRatio = (special?.healRatio ?? 0) + this.getBuffValue('lifesteal');
      if (totalHealRatio > 0) {
        const heal = Math.round(dealt * totalHealRatio);
        if (heal > 0) {
          this.save.hp = Math.min(this.getMaxHp(), this.save.hp + heal);
          this.pushFloating(this.save.x, 2.4, this.save.z, `+${heal}`, 'heal');
          this.spawnVfx(this.save.x, 1.3, this.save.z, '#6be8a5', 'heal_burst', 10);
        }
      }
      if (enemy.hp <= 0) {
        this.handleEnemyKilled(enemy);
      }
      return dealt;
    };

    if (special?.specialName) {
      this.addLog('combat', `Special Attack: ${special.specialName}!`);
    }
    dealHit(target, 1);

    if (special?.aoe) {
      for (const other of this.enemies) {
        if (other.spawnId !== target.spawnId && other.alive && other.region === this.save.region) {
          if (Math.hypot(other.x - target.x, other.z - target.z) <= 5.5) {
            dealHit(other, 0.72);
          }
        }
      }
    }
    this.emit(true);
  }

  private handleEnemyKilled(enemy: ActiveEnemyRuntime) {
    const def = ENEMIES[enemy.defId];
    enemy.alive = false;
    enemy.hp = 0;
    enemy.poisonTicks = 0;
    enemy.inCombatWithPlayer = false;
    enemy.telegraph = undefined;
    enemy.respawnAt = Date.now() + def.respawnSec * 1000;
    this.save.totalKills++;
    this.spawnVfx(enemy.x, 1.1, enemy.z, def.isBoss ? '#ffd15c' : def.accentColor, def.isBoss ? 'level_burst' : 'hit_spark', def.isBoss ? 24 : 12);

    // Track Faction bounty kills & unlock permanent XP aura milestones!
    if (def.faction) {
      if (!this.save.factionKills) this.save.factionKills = {};
      const fid: FactionId = def.faction;
      const prevF = this.save.factionKills[fid] ?? 0;
      const nextF = prevF + 1;
      this.save.factionKills[fid] = nextF;
      const fac = FACTIONS[fid];
      if (prevF < fac.milestoneKills && nextF >= fac.milestoneKills) {
        this.addLog('quest', `FACTION MILESTONE UNLOCKED: ${fac.name} — ${fac.milestoneBonus}!`);
        this.pushFloating(this.save.x, 3.2, this.save.z, `${fac.name} Aura!`, 'level', 2600);
        gameAudio.play('level_up');
      }
    }

    // Update quest kill counters for ALL active quests!
    for (const [qid, st] of Object.entries(this.save.quests)) {
      if (st.started && !st.completed) {
        st.kills[def.id] = (st.kills[def.id] ?? 0) + 1;
        const q = QUESTS[qid];
        if (q?.objectives.some((o) => o.type === 'kill' && o.targetId === def.id)) {
          this.addLog('quest', `Quest progress: Defeated ${def.name} (${st.kills[def.id]}).`);
        }
      }
    }

    if (def.isBoss) {
      this.save.bossKills[def.id] = (this.save.bossKills[def.id] ?? 0) + 1;
      this.addLog('quest', `BOSS DEFEATED: ${def.name}! Legendary spoils dropped.`);
      this.triggerShake(0.6);
      gameAudio.play('quest_complete');
      if (def.id === 'vaelkor' && Math.random() < 0.25) this.unlockPet('pet_void_wisp');
      if (def.id === 'cryovax' && Math.random() < 0.28) this.unlockPet('pet_frost_wyrmling');
      if ((def.id === 'khepri' || def.id === 'ignaroth') && Math.random() < 0.28) this.unlockPet('pet_sun_scarab');
    } else {
      this.addLog('combat', `You defeated ${def.name}.`);
    }

    // Bestiary tracking + Town Reputation
    if (!this.save.bestiaryKills) this.save.bestiaryKills = {};
    this.save.bestiaryKills[def.id] = (this.save.bestiaryKills[def.id] ?? 0) + 1;
    const tid = townForRegion(enemy.region);
    if (tid) this.addReputation(tid, def.isBoss ? 80 : 4, def.isBoss ? def.name : undefined);

    // Roll drop table (clue scrolls are already injected onto def.drops in npcsAndEnemies.ts)
    const goldMult = (this.hasDiarySeal('diary_woods_steppes') ? 1.1 : 1) * (this.save.activePetId === 'pet_sun_scarab' ? 1.08 : 1);
    for (const d of def.drops) {
      if (Math.random() <= d.chance) {
        let qty = d.qtyMin + Math.floor(Math.random() * (d.qtyMax - d.qtyMin + 1));
        if (d.itemId === 'coins') qty = Math.round(qty * goldMult);
        if (ITEMS[d.itemId]?.category === 'quest') {
          this.addItem(d.itemId, qty, true);
        } else {
          this.spawnGroundItem(d.itemId, qty, enemy.x, enemy.z);
        }
      }
    }

    // Slayer Task progress
    if (this.save.slayerTask && this.save.slayerTask.enemyDefId === def.id) {
      this.save.slayerTask.remaining -= 1;
      const slayerBonus = this.hasDiarySeal('diary_woods_steppes') ? 1.12 : 1.0;
      this.grantXp('slayer', Math.max(25, Math.round(def.maxHp * 0.45 * slayerBonus)));
      if (this.save.slayerTask.remaining <= 0) {
        const task = this.save.slayerTask;
        this.save.slayerPoints += task.rewardPoints;
        this.save.slayerStreak += 1;
        this.addItem('coins', task.rewardCoins, true);
        this.grantXp('slayer', Math.round((220 + task.rewardPoints * 14) * slayerBonus));
        this.addLog('quest', `Slayer Contract Complete! +${task.rewardPoints} Slayer pts & ${task.rewardCoins} coins.`);
        this.save.slayerTask = null;
        gameAudio.play('quest_complete');
      } else {
        this.addLog('skill', `Slayer: ${this.save.slayerTask.remaining}× ${def.name} left.`);
      }
    }

    if (this.targetEnemyId === enemy.spawnId) {
      this.targetEnemyId = null;
      this.queuedSpecial = false;
      this.playerAction = 'idle';
    }
    this.emit(true);
  }

  private damagePlayer(raw: number, kind: 'hit' | 'miss' | 'poison') {
    if (this.playerAction === 'dead') return;
    const dmg = Math.max(0, Math.round(raw));
    this.save.hp = Math.max(0, this.save.hp - dmg);
    this.pushFloating(this.save.x, 2.3, this.save.z, `${dmg}`, dmg === 0 ? 'miss' : kind);
    if (dmg > 0) gameAudio.play('hit');
    if (this.save.hp <= 0) {
      this.playerAction = 'dead';
      this.save.activePrayers = [];
      this.moveTarget = null;
      this.pendingTarget = null;
      this.targetEnemyId = null;
      this.gatheringObjectId = null;
      this.actionBanner = null;
      this.addLog('combat', 'You have fallen! Your gear remains safe — respawn in Oakhaven.');
      this.onPlayerDeath?.();
    }
    this.emit(true);
  }

  private updateEnemies(dt: number, now: number) {
    const equip = computeEquipmentBonuses(this.save.equipment);
    const eff = this.getEffectiveLevels();
    let defMult = 1;
    let protMelee = false;
    let protRanged = false;
    let protMagic = false;
    for (const pid of this.save.activePrayers) {
      const p = PRAYERS.find((x) => x.id === pid);
      if (p?.boosts?.defence) defMult += p.boosts.defence;
      if (p?.boosts?.protectMelee) protMelee = true;
      if (p?.boosts?.protectRanged) protRanged = true;
      if (p?.boosts?.protectMagic) protMagic = true;
    }

    for (const e of this.enemies) {
      const def = ENEMIES[e.defId];
      if (!e.alive) {
        if (now >= e.respawnAt) {
          e.alive = true;
          e.hp = e.maxHp;
          e.x = e.homeX;
          e.z = e.homeZ;
          e.enraged = false;
          e.inCombatWithPlayer = false;
          e.telegraph = undefined;
          this.dirty = true;
        }
        continue;
      }

      if (e.region !== this.save.region) continue;

      // Enemy poison DoT tick
      if (e.poisonTicks > 0 && now - e.lastAttackAt > 0 && Math.random() < dt * 0.42) {
        e.poisonTicks--;
        const pDmg = Math.min(e.hp, Math.max(1, e.poisonDmg));
        e.hp -= pDmg;
        this.pushFloating(e.x, 2.3, e.z, `${pDmg}`, 'poison');
        this.spawnVfx(e.x, 1.2, e.z, '#5ee07b', 'poison_puff', 6);
        if (e.hp <= 0) {
          this.handleEnemyKilled(e);
          continue;
        }
      }

      // Resolve boss slam telegraph!
      if (e.telegraph && now >= e.telegraph.triggersAt) {
        const d = Math.hypot(this.save.x - e.telegraph.x, this.save.z - e.telegraph.z);
        this.addRipple(e.telegraph.x, e.telegraph.z, '#ff5c33');
        this.spawnVfx(e.telegraph.x, 0.5, e.telegraph.z, '#ff6830', 'slam_wave', 20);
        this.triggerShake(0.45);
        gameAudio.play('slam');
        if (d <= e.telegraph.radius && def.bossMechanics) {
          let wardMult = 1;
          if (def.faction === 'ashborn_legion' || def.id === 'khepri') {
            wardMult *= 1 - Math.min(0.6, this.getBuffValue('fire_ward'));
          }
          if (def.faction === 'frost_tide') {
            wardMult *= 1 - Math.min(0.6, this.getBuffValue('frost_ward'));
          }
          const reduced = Math.round(def.bossMechanics.slamDamage * (protMagic || protMelee ? 0.55 : 1) * wardMult);
          this.damagePlayer(reduced, 'hit');
          this.addLog('combat', `${def.name}’s slam hit you for ${reduced}!${wardMult < 1 ? ' (Ward reduced!)' : ' Step out of glowing rings.'}`);
        } else {
          this.addLog('combat', `You evaded ${def.name}’s ground slam!`);
        }
        e.telegraph = undefined;
      }

      const distToPlayer = Math.hypot(this.save.x - e.x, this.save.z - e.z);
      if (def.aggressive && distToPlayer <= def.aggroRange && this.playerAction !== 'dead') {
        e.inCombatWithPlayer = true;
      }

      // Boss phase enrage check
      if (def.isBoss && def.bossMechanics && !e.enraged && e.hp / e.maxHp <= def.bossMechanics.enrageAtRatio) {
        e.enraged = true;
        this.addLog('combat', `${def.name} enters ${def.bossMechanics.phaseTitle}!`);
        this.pushFloating(e.x, 3.8, e.z, def.bossMechanics.phaseTitle, 'crit', 1900);
        this.spawnVfx(e.x, 2.0, e.z, def.accentColor, 'slam_wave', 22);
        this.triggerShake(0.48);
        gameAudio.play('slam');
      }

      const clampEnemy = (ex: number, ez: number): [number, number] => {
        if (e.region === 'obsidian_vault') {
          return [Math.max(172, Math.min(228, ex)), Math.max(-28, Math.min(28, ez))];
        }
        if (e.region === 'ashborn_citadel') {
          return [Math.max(175, Math.min(225, ex)), Math.max(-136, Math.min(-84, ez))];
        }
        if (e.region === 'frost_sanctum') {
          return [Math.max(305, Math.min(359, ex)), Math.max(-27, Math.min(27, ez))];
        }
        if (e.region === 'sunken_ziggurat') {
          return [Math.max(305, Math.min(359, ex)), Math.max(-137, Math.min(-83, ez))];
        }
        const b = REGIONS[e.region].bounds;
        return [Math.max(b.minX + 2, Math.min(b.maxX - 2, ex)), Math.max(b.minZ + 2, Math.min(b.maxZ - 2, ez))];
      };

      if (e.inCombatWithPlayer && this.playerAction !== 'dead') {
        if (distToPlayer > 18) {
          e.inCombatWithPlayer = false;
          e.telegraph = undefined;
          continue;
        }

        // Boss AoE slam trigger
        if (def.isBoss && def.bossMechanics && !e.telegraph && now - e.lastSlamAt > def.bossMechanics.slamCooldown * 1000 * (e.enraged ? 0.72 : 1)) {
          e.lastSlamAt = now;
          e.telegraph = {
            x: this.save.x,
            z: this.save.z,
            radius: def.bossMechanics.slamRadius,
            triggersAt: now + 2200,
          };
          this.addLog('combat', `Warning! ${def.name} channels a ground slam beneath you!`);
          this.dirty = true;
        }

        const atkDist = def.attackStyle === 'melee' ? 2.4 : 10.0;
        if (distToPlayer > atkDist && now > e.stunUntil) {
          const speed = (def.isBoss ? 4.4 : 3.8) * (e.enraged ? 1.2 : 1);
          const dx = this.save.x - e.x;
          const dz = this.save.z - e.z;
          const [cx, cz] = clampEnemy(e.x + (dx / distToPlayer) * speed * dt, e.z + (dz / distToPlayer) * speed * dt);
          e.x = cx;
          e.z = cz;
          e.facing = Math.atan2(dx, dz);
          this.dirty = true;
        } else if (now > e.stunUntil && now - e.lastAttackAt > def.attackSpeed * 1000 * (e.enraged ? 0.8 : 1)) {
          e.lastAttackAt = now;
          e.attackAnimUntil = now + 350;
          e.facing = Math.atan2(this.save.x - e.x, this.save.z - e.z);
          if (def.attackStyle === 'magic' || def.attackStyle === 'ranged') {
            this.projectiles.push({
              id: this.nextProjId++,
              startX: e.x,
              startY: 1.6,
              startZ: e.z,
              targetX: this.save.x,
              targetY: 1.2,
              targetZ: this.save.z,
              color: def.accentColor,
              kind: def.attackStyle === 'magic' ? 'spell' : 'arrow',
              startTime: now,
              duration: 360,
            });
          }
          const wyrmDef = this.save.activePetId === 'pet_frost_wyrmling' ? 1.04 : 1.0;
          const playerDef = (eff.defence * defMult + equip.defence * 0.85) * 1.15 * wyrmDef;
          const enemyAtk = (def.attack + 8) * 1.15;
          const chance = Math.max(0.18, Math.min(0.85, enemyAtk / (enemyAtk + playerDef * 0.85)));
          if (Math.random() <= chance) {
            let dmg = Math.max(1, Math.floor((0.25 + Math.random() * 0.75) * def.maxHit * (e.enraged ? 1.18 : 1)));
            if ((def.attackStyle === 'melee' && protMelee) || (def.attackStyle === 'ranged' && protRanged) || (def.attackStyle === 'magic' && protMagic)) {
              dmg = Math.round(dmg * 0.4);
            }
            if (def.faction === 'ashborn_legion') {
              dmg = Math.round(dmg * (1 - Math.min(0.45, this.getBuffValue('fire_ward'))));
            }
            if (def.faction === 'frost_tide') {
              dmg = Math.round(dmg * (1 - Math.min(0.45, this.getBuffValue('frost_ward'))));
            }
            this.damagePlayer(dmg, 'hit');
            if (def.poisonChance && Math.random() < def.poisonChance && this.save.poisonTicks <= 0) {
              this.save.poisonTicks = 5;
              this.save.poisonDmg = def.poisonDamage ?? 10;
              this.addLog('combat', `You have been poisoned by ${def.name}! Drink an Antipoison or cast Purify Blood.`);
            }
          } else {
            this.damagePlayer(0, 'miss');
          }
          // Auto-retaliate!
          if (this.save.settings.autoRetaliate && !this.targetEnemyId && !this.moveTarget && !this.gatheringObjectId) {
            this.targetEnemyId = e.spawnId;
          }
        }
      } else {
        // Gentle idle wandering around spawn point so the world feels alive!
        let w = this.enemyWanderTimers.get(e.spawnId);
        if (!w || now >= w.nextAt) {
          const sp = ENEMY_SPAWNS.find((s) => s.id === e.spawnId);
          const rad = sp?.wanderRadius ?? 3.5;
          const ang = Math.random() * Math.PI * 2;
          const distR = Math.random() * rad;
          const [wx, wz] = clampEnemy(e.homeX + Math.cos(ang) * distR, e.homeZ + Math.sin(ang) * distR);
          w = { nextAt: now + 3200 + Math.random() * 4800, targetX: wx, targetZ: wz };
          this.enemyWanderTimers.set(e.spawnId, w);
        }
        const dx = w.targetX - e.x;
        const dz = w.targetZ - e.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.35) {
          const speed = def.isBoss ? 1.0 : 1.35;
          const [wx, wz] = clampEnemy(e.x + (dx / d) * speed * dt, e.z + (dz / d) * speed * dt);
          e.x = wx;
          e.z = wz;
          e.facing = Math.atan2(dx, dz);
        }
      }
    }
  }

  public manualSave(silent = false): boolean {
    const ok = saveGame(this.save);
    if (!silent) {
      this.addLog('game', ok ? `Game saved to Slot ${this.save.slotId}.` : 'Save failed — browser storage unavailable.');
      gameAudio.play(ok ? 'click' : 'error');
    }
    return ok;
  }

  public updateSettings(patch: Partial<SaveData['settings']>, persist = true) {
    this.save.settings = sanitizeSettings({
      ...this.save.settings,
      ...patch,
      keybinds: patch.keybinds ? { ...this.save.settings.keybinds, ...patch.keybinds } : this.save.settings.keybinds,
    });
    gameAudio.configure(this.save.settings);
    if (persist) saveGame(this.save);
    this.emit(true);
  }
}
