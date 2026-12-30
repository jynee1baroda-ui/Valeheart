import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Footprints, Map as MapIcon, PackageOpen, Settings, Swords, Utensils, Volume2, VolumeX } from 'lucide-react';
import { GameEngine } from './game/gameEngine';
import {
  createNewSave,
  DEFAULT_APPEARANCE,
  DEFAULT_KEYBINDS,
  deleteSave,
  listSaveSlots,
  loadGame,
  saveGame,
} from './game/saveSystem';
import { gameAudio } from './game/audio';
import { AppearanceConfig, EngineSnapshot, HoverInfo, ModalState } from './game/types';
import { REGIONS } from './game/data/worldData';
import { ITEMS } from './game/data/items';
import { RARITY_HEX } from './game/data/itemDatabase';
import { SKILLS } from './game/data/skills';
import { QUEST_ORDER, QUESTS } from './game/data/quests';
import { WorldScene } from './render/WorldScene';
import { RARITY_COLOR_HEX } from './render/models';
import { TitleScreen } from './components/TitleScreen';
import { Minimap } from './components/Minimap';
import { ChatLog } from './components/ChatLog';
import { SidePanels, SideTab } from './components/SidePanels';
import { ContextMenu, Modals } from './components/Modals';
import { RichContextMenuState } from './components/ItemContextMenu';
import { ItemTooltipCard, ItemTooltipRequest } from './components/ItemTooltip';
import { ItemInspector3D } from './components/ItemInspector3D';
import { ConfirmModal } from './components/QuantityControls';
import { SettingsModal, formatKeyCode } from './components/SettingsModal';
import { GuideModal } from './components/GuideModal';
import { TutorialTracker } from './components/TutorialTracker';
import { ItemIcon, SkillIcon } from './components/IconGlyph';
import { TUTORIAL_STEPS } from './game/data/tutorial';

export default function App() {
  const engineRef = useRef<GameEngine | null>(null);
  if (!engineRef.current) {
    const initial = loadGame(1) ?? createNewSave(1, 'Adventurer', DEFAULT_APPEARANCE);
    engineRef.current = new GameEngine(initial);
  }
  const engine = engineRef.current;

  const [snapshot, setSnapshot] = useState<EngineSnapshot>(() => engine.getSnapshot());
  const [onTitle, setOnTitle] = useState(true);
  const [slots, setSlots] = useState(() => listSaveSlots());
  const [activeTab, setActiveTab] = useState<SideTab>('inventory');
  const [modal, setModal] = useState<ModalState>({ type: 'none' });
  const [titleSettingsOpen, setTitleSettingsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const [contextMenu, setContextMenu] = useState<RichContextMenuState | null>(null);
  const [tooltipReq, setTooltipReq] = useState<ItemTooltipRequest | null>(null);
  const [inspectItemId, setInspectItemId] = useState<string | null>(null);
  const [confirmReq, setConfirmReq] = useState<{
    title: string;
    message: string;
    confirmLabel?: string;
    danger?: boolean;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    const unsub = engine.subscribe(setSnapshot);
    engine.onOpenDialogue = (npcId) => setModal({ type: 'dialogue', npcId });
    engine.onOpenBank = () => setModal({ type: 'bank' });
    engine.onOpenShop = (shopId) => setModal({ type: 'shop', shopId });
    engine.onOpenProduction = (productionCategory) => setModal({ type: 'production', productionCategory });
    engine.onOpenEstate = () => setModal({ type: 'estate' });
    engine.onOpenSlayer = () => setModal({ type: 'slayer' });
    engine.onOpenClue = () => setModal({ type: 'clue' });
    engine.onOpenCodex = (codexTab) => setModal({ type: 'codex', codexTab: codexTab ?? 'diaries' });
    engine.onPlayerDeath = () => setModal({ type: 'death' });
    return () => {
      unsub();
    };
  }, [engine]);

  // Customizable keyboard shortcuts for RPG tabs, combat, looting, options & Escape
  const activeKeybinds = useMemo(
    () => ({ ...DEFAULT_KEYBINDS, ...(snapshot.save.settings.keybinds ?? {}) }),
    [snapshot.save.settings.keybinds]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Escape' || e.key === 'Escape') {
        if (confirmReq) {
          setConfirmReq(null);
          return;
        }
        if (inspectItemId) {
          setInspectItemId(null);
          return;
        }
        setModal({ type: 'none' });
        setTitleSettingsOpen(false);
        setGuideOpen(false);
        setContextMenu(null);
        setTooltipReq(null);
        return;
      }
      if (modal.type === 'settings' || titleSettingsOpen) {
        if (!e.repeat && e.code === activeKeybinds.settings) {
          if (onTitle) setTitleSettingsOpen(false);
          else setModal({ type: 'none' });
        }
        return;
      }
      if (onTitle || modal.type === 'death') return;
      if (e.code === activeKeybinds.settings) {
        if (!e.repeat) setModal((m) => (m.type === 'settings' ? { type: 'none' } : { type: 'settings' }));
      } else if (e.code === activeKeybinds.map) {
        if (!e.repeat) {
          engine.notifyOpenedMapOrSkills();
          setModal((m) => (m.type === 'world_map' ? { type: 'none' } : { type: 'world_map' }));
        }
      } else if (e.code === activeKeybinds.pack) {
        setActiveTab('inventory');
      } else if (e.code === activeKeybinds.skills) {
        engine.notifyOpenedMapOrSkills();
        setActiveTab('skills');
      } else if (e.code === activeKeybinds.gear) {
        setActiveTab('equipment');
      } else if (e.code === activeKeybinds.eat) {
        if (!e.repeat) engine.eatBestFood();
      } else if (e.code === activeKeybinds.run) {
        if (!e.repeat) engine.toggleRun();
      } else if (e.code === activeKeybinds.loot) {
        if (modal.type !== 'none') return;
        if (!e.repeat) engine.lootNearestItem();
      } else if (e.code === activeKeybinds.strike) {
        if (modal.type !== 'none') return;
        e.preventDefault();
        if (!e.repeat) engine.attackNearestOrTarget();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onTitle, modal.type, titleSettingsOpen, inspectItemId, confirmReq, activeKeybinds, engine]);

  const handleLoadSlot = (slotId: number) => {
    gameAudio.unlock();
    const loaded = loadGame(slotId);
    if (loaded) {
      engine.loadSave(loaded);
      setOnTitle(false);
    }
  };

  const handleCreateSlot = (slotId: number, name: string, appearance: AppearanceConfig) => {
    gameAudio.unlock();
    const created = createNewSave(slotId, name, appearance);
    saveGame(created);
    engine.loadSave(created);
    setSlots(listSaveSlots());
    setOnTitle(false);
  };

  const handleDeleteSlot = (slotId: number) => {
    deleteSave(slotId);
    setSlots(listSaveSlots());
  };

  const handleReturnToTitle = () => {
    setModal({ type: 'none' });
    setSlots(listSaveSlots());
    setOnTitle(true);
  };

  const currentRegion = useMemo(() => REGIONS[snapshot.save.region], [snapshot.save.region]);
  const activeQuestId = useMemo(
    () => QUEST_ORDER.find((qid) => snapshot.save.quests[qid]?.started && !snapshot.save.quests[qid]?.completed) ?? null,
    [snapshot.save.quests]
  );
  const activeBuffs = (snapshot.save.activeBuffs ?? []).filter((b) => b.expiresAt > Date.now());

  const nearbyLoot = useMemo(() => {
    const px = snapshot.save.x;
    const pz = snapshot.save.z;
    return snapshot.groundItems
      .filter((gi) => gi.region === snapshot.save.region && Math.hypot(gi.x - px, gi.z - pz) <= 16)
      .slice(0, 6);
  }, [snapshot.groundItems, snapshot.save.region, snapshot.save.x, snapshot.save.z]);

  const cfg = snapshot.save.settings;
  const cbClass =
    cfg.colorblindMode && cfg.colorblindMode !== 'none' ? `cb-${cfg.colorblindMode}` : '';
  const rootAccessClasses = `${cfg.highContrast ? 'high-contrast' : ''} ${cfg.reducedMotion ? 'reduced-motion' : ''}`.trim();

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#120f0b] text-[#f3ead8] ${rootAccessClasses}`}>
      {/* SVG Color Vision Filter Definitions (applied only to 3D viewport wrapper so fixed modals stay crisp) */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="cb-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="cb-protanopia">
            <feColorMatrix
              type="matrix"
              values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="cb-tritanopia">
            <feColorMatrix
              type="matrix"
              values="0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      {/* Full-Viewport Live 3D World */}
      <div className={`absolute inset-0 ${cbClass}`}>
        <WorldScene
          engine={engine}
          snapshot={snapshot}
          isTitleScreen={onTitle}
          controlsBlocked={modal.type !== 'none' || titleSettingsOpen || guideOpen || inspectItemId !== null || confirmReq !== null}
          onHover={setHoverInfo}
          onContextMenu={(menu) => setContextMenu(menu)}
        />
      </div>

      {/* Atmospheric Title Screen over live orbiting Oakhaven */}
      {onTitle && (
        <TitleScreen
          slots={slots}
          onLoadSlot={handleLoadSlot}
          onCreateSlot={handleCreateSlot}
          onDeleteSlot={handleDeleteSlot}
          onOpenSettings={() => setTitleSettingsOpen(true)}
        />
      )}

      {/* Title Screen Options Modal */}
      {onTitle && titleSettingsOpen && (
        <SettingsModal
          engine={engine}
          settings={cfg}
          onClose={() => setTitleSettingsOpen(false)}
        />
      )}

      {/* Active Gameplay HUD */}
      {!onTitle && (
        <div
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3"
          style={cfg.uiScale && Math.abs(cfg.uiScale - 1) > 0.01 ? { zoom: cfg.uiScale } : undefined}
        >
          {/* TOP-CENTER HOVER ACTION BANNER (zero layout jitter!) */}
          {hoverInfo && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 rpg-panel rounded px-3.5 py-1 text-xs flex items-center gap-2 whitespace-nowrap">
              <span className="font-semibold" style={{ color: hoverInfo.color ?? '#f3ead8' }}>
                {hoverInfo.action}
              </span>
              <span className="text-[#f7ebd2]">{hoverInfo.label}</span>
              {hoverInfo.sublabel && <span className="text-[#a89b87] font-mono text-[10.5px]">· {hoverInfo.sublabel}</span>}
            </div>
          )}

          {/* TOP ROW */}
          <div className="flex items-start justify-between gap-4">
            {/* Top-Left: Region + Target Enemy HP + Quest + Buffs */}
            <div className="flex flex-col gap-2 items-start">
              <div className="rpg-panel rounded px-3 py-1.5 flex items-center gap-2 text-xs">
                <span className="font-display font-semibold text-[#f7ebd2] tracking-wide">{currentRegion.name}</span>
                <span className="text-[#786b58]">·</span>
                <span className="text-[#b8aa93] text-[11px]">{currentRegion.subtitle}</span>
              </div>

              {snapshot.targetEnemyId && snapshot.targetEnemyName && (
                <div className="rpg-panel rounded px-3 py-2 min-w-[216px] space-y-1">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-display font-semibold text-[#f7ebd2] truncate">
                      {snapshot.targetEnemyName}
                    </span>
                    <span className="font-mono text-[11px] text-[#c7bca7] tabular-nums">
                      Lv {snapshot.targetEnemyLevel}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-black/80 rounded-[2px] overflow-hidden border border-[#5a221d]/55">
                    <div
                      className="h-full bg-gradient-to-r from-[#a82d24] to-[#de4b3e] transition-all duration-150"
                      style={{ width: `${Math.max(0, (snapshot.targetEnemyHp / Math.max(1, snapshot.targetEnemyMaxHp)) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between font-mono text-[10px] text-[#b8aa93] tabular-nums">
                    <span>{snapshot.targetEnemyHp} / {snapshot.targetEnemyMaxHp} HP</span>
                    {snapshot.targetEnemyEnraged && <span className="text-[#f59c42]">Enraged</span>}
                  </div>
                </div>
              )}

              {/* Active Buff Timers */}
              {activeBuffs.length > 0 && (
                <div className="flex flex-wrap gap-1.5 max-w-[260px]">
                  {activeBuffs.map((b) => {
                    const secsLeft = Math.max(1, Math.ceil((b.expiresAt - Date.now()) / 1000));
                    const mins = Math.floor(secsLeft / 60);
                    const secs = secsLeft % 60;
                    return (
                      <div
                        key={b.id}
                        className="rpg-panel rounded px-2 py-0.5 text-[10px] font-mono tabular-nums flex items-center gap-1.5"
                        style={{ borderColor: `${b.color}88` }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: b.color }} />
                        <span className="text-[#f3ead8] truncate max-w-[110px]">{b.label}</span>
                        <span className="text-[#b8aa93]">
                          {mins > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : `${secs}s`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Compact Active Quest Tracker */}
              {activeQuestId && QUESTS[activeQuestId] && (
                <button
                  onClick={() => setActiveTab('quests')}
                  className="rpg-panel rounded px-3 py-1.5 text-left max-w-[244px] hover:border-[#e5bd67]/80 transition-colors"
                >
                  <div className="text-[10.5px] font-display font-semibold text-[#f5ca56] truncate">
                    {QUESTS[activeQuestId].name}
                  </div>
                  {(() => {
                    const q = QUESTS[activeQuestId];
                    const nextIdx = q.objectives.findIndex((_, idx) => !engine.isQuestObjectiveDone(activeQuestId, idx));
                    const label = nextIdx >= 0 ? q.objectives[nextIdx].label : 'Return to turn in quest!';
                    return <div className="text-[10px] text-[#dfd4be] truncate">{label}</div>;
                  })()}
                </button>
              )}

              {/* Live World Event Beacon Banner */}
              {snapshot.worldEvent && snapshot.worldEvent.claimsLeft > 0 && (
                <button
                  onClick={() => engine.interactWorldEvent()}
                  className="rpg-panel rounded px-3 py-1.5 text-left max-w-[244px] hover:border-[#7fd4f0] transition-colors"
                  style={{ borderColor: `${snapshot.worldEvent.color}88` }}
                >
                  <div className="text-[10.5px] font-display font-semibold truncate" style={{ color: snapshot.worldEvent.color }}>
                    {snapshot.worldEvent.name}
                  </div>
                  <div className="text-[10px] text-[#dfd4be] truncate">
                    {REGIONS[snapshot.worldEvent.region].name} · Click to track/claim
                  </div>
                </button>
              )}

              {/* Compact New Player Tutorial Checklist */}
              {!snapshot.save.tutorialDismissed &&
                (snapshot.save.tutorialStep ?? TUTORIAL_STEPS.length) < TUTORIAL_STEPS.length && (
                  <TutorialTracker
                    stepIndex={snapshot.save.tutorialStep ?? 0}
                    guideBeaconOn={snapshot.save.tutorialGuideOn !== false}
                    onToggleBeacon={() => engine.toggleTutorialGuide()}
                    onOpenGuide={() => setGuideOpen(true)}
                    onDismiss={() => engine.dismissTutorial()}
                  />
                )}
            </div>

            {/* Top-Right: Circular SVG Status Gauge Orbs + Brass Minimap */}
            <Minimap
              engine={engine}
              snapshot={snapshot}
              onOpenMap={() => {
                engine.notifyOpenedMapOrSkills();
                setModal({ type: 'world_map' });
              }}
            />
          </div>

          {/* CENTER FLOATING FEEDBACK: Level-up, Quest Complete & Gathering Progress */}
          <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
            {snapshot.levelUpToast && (
              <div className="rpg-panel rounded-md px-5 py-2.5 border-[#f5ca56] flex items-center gap-3 shadow-2xl">
                <SkillIcon skill={snapshot.levelUpToast.skill} color={SKILLS[snapshot.levelUpToast.skill].accent} size={24} />
                <div>
                  <div className="font-display text-sm font-bold text-[#ffe078]">
                    {SKILLS[snapshot.levelUpToast.skill].name} Level {snapshot.levelUpToast.level}!
                  </div>
                  <div className="text-[11px] text-[#dfd4be]">New tiers and abilities unlocked</div>
                </div>
              </div>
            )}

            {snapshot.questToast && (
              <div className="rpg-panel rounded-md px-5 py-2.5 border-[#66e0a3] text-center shadow-2xl">
                <div className="font-display text-sm font-bold text-[#66e0a3]">
                  Quest Complete: {snapshot.questToast.name}
                </div>
                <div className="text-[11px] text-[#dfd4be] font-mono">+{snapshot.questToast.points} Quest Points</div>
              </div>
            )}

            {snapshot.actionBanner && (
              <div className="rpg-panel rounded px-4 py-1.5 min-w-[210px] space-y-1">
                <div className="text-[11px] text-center text-[#f3ead8]">{snapshot.actionBanner.text}</div>
                <div className="w-full h-1.5 bg-black/75 rounded-[2px] overflow-hidden">
                  <div
                    className="h-full bg-[#e5bd67] transition-all duration-75"
                    style={{ width: `${Math.round(snapshot.actionBanner.progress * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Subtle Floating XP Drop Feed near minimap */}
          {cfg.showFloatingXp !== false && (
            <div className="pointer-events-none absolute top-44 right-4 flex flex-col items-end gap-1">
              {snapshot.xpPopup.map((xp) => (
                <div
                  key={xp.id}
                  className="animate-xp-drop font-mono text-xs font-semibold tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] flex items-center gap-1"
                  style={{ color: xp.color }}
                >
                  <SkillIcon skill={xp.skill} color={xp.color} size={13} />
                  +{xp.amount}
                </div>
              ))}
            </div>
          )}

          {/* BOTTOM ROW: ChatLog + Center Nearby Loot & Quick Action Bar + SidePanels */}
          <div className="flex items-end justify-between gap-3">
            <ChatLog logs={snapshot.logs} fontSize={cfg.chatFontSize} />

            {/* Bottom-Center: Nearby Loot Strip + Compact Action / Keybind Bar */}
            <div className="pointer-events-none flex flex-col items-center gap-1.5 max-w-[38vw] min-w-0">
              {nearbyLoot.length > 0 && (
                <div className="pointer-events-auto rpg-panel rounded px-2 py-1.5 flex items-center gap-1.5 flex-wrap justify-center">
                  {nearbyLoot.map((gi) => {
                    const def = ITEMS[gi.itemId];
                    const rCol = RARITY_COLOR_HEX[def?.rarity ?? 'common'] ?? '#e8d9be';
                    const rHex = RARITY_HEX[def?.rarity ?? 'common'];
                    return (
                      <button
                        key={gi.id}
                        type="button"
                        onClick={() => {
                          setTooltipReq(null);
                          engine.interactGroundItem(gi.id);
                        }}
                        onMouseEnter={(e) =>
                          def &&
                          setTooltipReq({
                            itemId: def.id,
                            qty: gi.qty,
                            x: e.clientX,
                            y: e.clientY,
                            contextHint: 'Click to walk & pick up',
                          })
                        }
                        onMouseMove={(e) =>
                          def &&
                          setTooltipReq({
                            itemId: def.id,
                            qty: gi.qty,
                            x: e.clientX,
                            y: e.clientY,
                            contextHint: 'Click to walk & pick up',
                          })
                        }
                        onMouseLeave={() => setTooltipReq(null)}
                        className="flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] bg-[#17120c] border hover:brightness-115 hover:bg-[#241c13] text-[10.5px] transition-all whitespace-nowrap"
                        style={{ borderColor: `${rHex}88` }}
                      >
                        <ItemIcon
                          icon={def?.icon ?? 'sack'}
                          color={def?.color ?? rCol}
                          secondaryColor={def?.secondaryColor}
                          rarity={def?.rarity}
                          itemId={def?.id}
                          size={15}
                        />
                        <span style={{ color: rCol }} className="font-medium max-w-[100px] truncate">
                          {def?.name ?? gi.itemId}
                        </span>
                        {gi.qty > 1 && <span className="font-mono text-[#ffd76a] tabular-nums">×{gi.qty}</span>}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => engine.lootAllNearby()}
                    className="rpg-btn-primary px-2 py-0.5 rounded-[3px] text-[10.5px] flex items-center gap-1 whitespace-nowrap"
                    title="Loot All Nearby (G)"
                  >
                    <PackageOpen size={11} /> Loot All
                  </button>
                </div>
              )}

              <div className="pointer-events-auto rpg-panel rounded px-1.5 py-1 flex items-center gap-1 text-[10.5px]">
                <button
                  onClick={() => engine.eatBestFood()}
                  className="px-2 py-1 rounded-[3px] hover:bg-[#2d2318] flex items-center gap-1 text-[#dfd4be] whitespace-nowrap"
                  title={`Eat best food (${formatKeyCode(activeKeybinds.eat)})`}
                >
                  <Utensils size={11} className="text-[#78e0a8]" /> Eat{' '}
                  <span className="font-mono text-[9.5px] text-[#9e927f]">{formatKeyCode(activeKeybinds.eat)}</span>
                </button>
                <button
                  onClick={() => engine.toggleRun()}
                  className={`px-2 py-1 rounded-[3px] hover:bg-[#2d2318] flex items-center gap-1 whitespace-nowrap ${
                    snapshot.save.running ? 'text-[#f7d86e]' : 'text-[#b8aa93]'
                  }`}
                  title={`Toggle run (${formatKeyCode(activeKeybinds.run)})`}
                >
                  <Footprints size={11} /> Run{' '}
                  <span className="font-mono text-[9.5px] text-[#9e927f]">{formatKeyCode(activeKeybinds.run)}</span>
                </button>
                <button
                  onClick={() => engine.attackNearestOrTarget()}
                  className="px-2 py-1 rounded-[3px] hover:bg-[#2d2318] flex items-center gap-1 text-[#f2a298] whitespace-nowrap"
                  title={`Attack / Special (${formatKeyCode(activeKeybinds.strike)})`}
                >
                  <Swords size={11} /> Strike{' '}
                  <span className="font-mono text-[9.5px] text-[#9e927f]">
                    {activeKeybinds.strike === 'Space' ? 'Spc' : formatKeyCode(activeKeybinds.strike)}
                  </span>
                </button>
                <button
                  onClick={() => engine.lootNearestItem()}
                  className="px-2 py-1 rounded-[3px] hover:bg-[#2d2318] flex items-center gap-1 text-[#f5d26a] whitespace-nowrap"
                  title={`Pick up nearest loot (${formatKeyCode(activeKeybinds.loot)})`}
                >
                  <PackageOpen size={11} /> Loot{' '}
                  <span className="font-mono text-[9.5px] text-[#9e927f]">{formatKeyCode(activeKeybinds.loot)}</span>
                </button>
                <button
                  onClick={() => {
                    engine.notifyOpenedMapOrSkills();
                    setModal((m) => (m.type === 'world_map' ? { type: 'none' } : { type: 'world_map' }));
                  }}
                  className="px-2 py-1 rounded-[3px] hover:bg-[#2d2318] flex items-center gap-1 text-[#c9d6e0] whitespace-nowrap"
                  title={`World Map (${formatKeyCode(activeKeybinds.map)})`}
                >
                  <MapIcon size={11} /> Map{' '}
                  <span className="font-mono text-[9.5px] text-[#9e927f]">{formatKeyCode(activeKeybinds.map)}</span>
                </button>
                <button
                  onClick={() => setGuideOpen((o) => !o)}
                  className="px-2 py-1 rounded-[3px] hover:bg-[#2d2318] flex items-center gap-1 text-[#ffe08a] whitespace-nowrap"
                  title="Adventurer's Guide & Tutorial"
                >
                  <BookOpen size={11} /> Guide
                </button>
                <button
                  onClick={() => {
                    const anyOn = cfg.sfxEnabled || cfg.musicEnabled;
                    engine.updateSettings({ sfxEnabled: !anyOn, musicEnabled: !anyOn });
                  }}
                  className="px-2 py-1 rounded-[3px] hover:bg-[#2d2318] flex items-center gap-1 text-[#d7c6a1] whitespace-nowrap"
                  title={cfg.sfxEnabled || cfg.musicEnabled ? 'Mute Audio' : 'Unmute Audio'}
                  aria-label={cfg.sfxEnabled || cfg.musicEnabled ? 'Mute Audio' : 'Unmute Audio'}
                >
                  {cfg.sfxEnabled || cfg.musicEnabled ? (
                    <Volume2 size={12} className="text-[#e8c66f]" />
                  ) : (
                    <VolumeX size={12} className="text-[#9e927f]" />
                  )}
                </button>
                <button
                  onClick={() => setModal((m) => (m.type === 'settings' ? { type: 'none' } : { type: 'settings' }))}
                  className="px-2 py-1 rounded-[3px] hover:bg-[#2d2318] flex items-center gap-1 text-[#e5d2a4] whitespace-nowrap"
                  title={`Settings & Options (${formatKeyCode(activeKeybinds.settings)})`}
                >
                  <Settings size={11} /> Options
                </button>
              </div>
            </div>

            <SidePanels
              engine={engine}
              snapshot={snapshot}
              activeTab={activeTab}
              setActiveTab={(tab) => {
                if (tab === 'skills') engine.notifyOpenedMapOrSkills();
                setActiveTab(tab);
              }}
              onOpenModal={setModal}
              onContextMenu={setContextMenu}
              onTooltip={setTooltipReq}
              onInspect3D={setInspectItemId}
              onConfirm={setConfirmReq}
            />
          </div>
        </div>
      )}

      {/* Interactive Modals */}
      {!onTitle && (
        <Modals
          engine={engine}
          snapshot={snapshot}
          modal={modal}
          closeModal={() => {
            setTooltipReq(null);
            setModal({ type: 'none' });
          }}
          openModal={setModal}
          onReturnToTitle={handleReturnToTitle}
          onTooltip={setTooltipReq}
          onContextMenu={setContextMenu}
          onInspect3D={setInspectItemId}
          onConfirm={setConfirmReq}
        />
      )}

      {/* Adventurer's Guide & Tutorial Modal */}
      {!onTitle && (
        <GuideModal
          open={guideOpen}
          stepIndex={snapshot.save.tutorialStep ?? 0}
          tutorialDismissed={Boolean(snapshot.save.tutorialDismissed)}
          guideBeaconOn={snapshot.save.tutorialGuideOn !== false}
          onClose={() => setGuideOpen(false)}
          onRestartTutorial={() => engine.restartTutorial()}
          onToggleBeacon={() => engine.toggleTutorialGuide()}
        />
      )}

      {/* Rich Viewport-Clamped Item Tooltip */}
      {!onTitle && tooltipReq && !contextMenu && !inspectItemId && (
        <ItemTooltipCard request={tooltipReq} snapshot={snapshot} />
      )}

      {/* Interactive 3D Item Inspector */}
      {inspectItemId && (
        <ItemInspector3D itemId={inspectItemId} onClose={() => setInspectItemId(null)} />
      )}

      {/* Safe In-Game Confirmation Dialog */}
      {confirmReq && (
        <ConfirmModal
          title={confirmReq.title}
          message={confirmReq.message}
          confirmLabel={confirmReq.confirmLabel}
          danger={confirmReq.danger}
          onConfirm={() => {
            const fn = confirmReq.onConfirm;
            setConfirmReq(null);
            fn();
          }}
          onCancel={() => setConfirmReq(null)}
        />
      )}

      {/* Right-Click Context Action Menu */}
      {contextMenu && (
        <ContextMenu menu={contextMenu} onClose={() => setContextMenu(null)} />
      )}
    </div>
  );
}
