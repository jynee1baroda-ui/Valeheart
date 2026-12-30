import React, { useMemo, useState } from 'react';
import {
  ArrowUp,
  ArrowUpDown,
  Backpack,
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Coins,
  Compass,
  Crown,
  Layers,
  Lock,
  Map as MapIcon,
  Save,
  Search,
  Settings,
  Shield,
  Sparkles,
  Star,
  Sword,
  Trash2,
  Unlock,
  Wand2,
} from 'lucide-react';
import { GameEngine } from '../game/gameEngine';
import { gameAudio } from '../game/audio';
import {
  EngineSnapshot,
  EquipmentSlot,
  ItemCategory,
  ItemSortMode,
  ModalState,
  SkillId,
  CombatStyle,
} from '../game/types';
import { SKILL_ORDER, SKILLS } from '../game/data/skills';
import { ITEMS } from '../game/data/items';
import {
  CATEGORY_LABEL,
  getActiveGearSets,
  isNeededForActiveQuest,
  isUpgradeForPlayer,
  isValuableItem,
  RARITY_HEX,
} from '../game/data/itemDatabase';
import { PRAYERS, SPELLS } from '../game/data/combatData';
import { QUEST_ORDER, QUESTS } from '../game/data/quests';
import { FACTION_ORDER, FACTIONS } from '../game/data/factions';
import { PETS } from '../game/data/collections';
import { formatNumber, progressToNextLevel, xpForLevel } from '../game/xp';
import { ItemIcon, SkillIcon } from './IconGlyph';
import { ItemTooltipRequest } from './ItemTooltip';
import { RichContextMenuState } from './ItemContextMenu';

export type SideTab = 'combat' | 'skills' | 'quests' | 'inventory' | 'equipment' | 'prayer' | 'magic' | 'menu';

interface SidePanelsProps {
  engine: GameEngine;
  snapshot: EngineSnapshot;
  activeTab: SideTab;
  setActiveTab: (tab: SideTab) => void;
  onOpenModal: (m: ModalState) => void;
  onContextMenu: (c: RichContextMenuState | null) => void;
  onTooltip: (req: ItemTooltipRequest | null) => void;
  onInspect3D: (itemId: string) => void;
  onConfirm: (opts: { title: string; message: string; confirmLabel?: string; danger?: boolean; onConfirm: () => void }) => void;
}

const EQUIP_LAYOUT: (EquipmentSlot | null)[] = [
  null, 'head', null,
  'cape', 'neck', 'ammo',
  'weapon', 'body', 'shield',
  null, 'legs', null,
  'hands', 'feet', 'ring',
];

type PackFilter = 'all' | 'gear' | 'food' | 'potions' | 'craft' | 'quest';

function matchesPackFilter(cat: ItemCategory, filter: PackFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'gear') return cat === 'weapon' || cat === 'armour' || cat === 'jewellery' || cat === 'tool' || cat === 'ammo';
  if (filter === 'food') return cat === 'food';
  if (filter === 'potions') return cat === 'potion';
  if (filter === 'craft') return cat === 'resource' || cat === 'rune' || cat === 'seed' || cat === 'gem' || cat === 'bones';
  if (filter === 'quest') return cat === 'quest' || cat === 'clue' || cat === 'casket' || cat === 'relic' || cat === 'currency';
  return true;
}

export const SidePanels: React.FC<SidePanelsProps> = ({
  engine,
  snapshot,
  activeTab,
  setActiveTab,
  onOpenModal,
  onContextMenu,
  onTooltip,
  onInspect3D,
  onConfirm,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [dropMode, setDropMode] = useState(false);
  const [lockMode, setLockMode] = useState(false);
  const [favMode, setFavMode] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedSlots, setSelectedSlots] = useState<number[]>([]);
  const [packFilter, setPackFilter] = useState<PackFilter>('all');
  const [packSearch, setPackSearch] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [dragFromIdx, setDragFromIdx] = useState<number | null>(null);
  const [skillHover, setSkillHover] = useState<SkillId | null>(null);

  const { save, levels, combatLevel, totalLevel, totalXp, equipBonuses } = snapshot;
  const lockedSlots = useMemo(() => new Set(save.lockedSlots ?? []), [save.lockedSlots]);
  const favoriteSlots = useMemo(() => new Set(save.favoriteSlots ?? []), [save.favoriteSlots]);
  const recentSet = useMemo(() => new Set((save.recentItemIds ?? []).slice(0, 4)), [save.recentItemIds]);
  const activeSets = useMemo(() => getActiveGearSets(save.equipment), [save.equipment]);
  const compact = Boolean(save.settings.compactInventory);

  const tabs: { id: SideTab; label: string; icon: React.ReactNode }[] = [
    { id: 'combat', label: 'Combat', icon: <Sword size={14} /> },
    { id: 'skills', label: 'Skills', icon: <Sparkles size={14} /> },
    { id: 'quests', label: 'Quests', icon: <BookOpen size={14} /> },
    { id: 'inventory', label: 'Pack', icon: <Backpack size={14} /> },
    { id: 'equipment', label: 'Gear', icon: <Shield size={14} /> },
    { id: 'prayer', label: 'Prayer', icon: <Crown size={14} /> },
    { id: 'magic', label: 'Spells', icon: <Wand2 size={14} /> },
    { id: 'menu', label: 'World', icon: <Settings size={14} /> },
  ];

  const usedSlots = save.inventory.filter(Boolean).length;
  const totalCoins = save.inventory.reduce((acc, s) => (s && s.itemId === 'coins' ? acc + s.qty : acc), 0);

  const requestSafeDrop = (idx: number, qty: number | 'all' = 'all') => {
    const slot = save.inventory[idx];
    if (!slot) return;
    const def = ITEMS[slot.itemId];
    if (!def) return;
    const actualQty = qty === 'all' ? slot.qty : Math.min(slot.qty, qty);
    if (isValuableItem(def, actualQty) || def.category === 'quest') {
      onConfirm({
        title: def.category === 'quest' ? 'Drop Quest Item?' : 'Drop Valuable Item?',
        message: `Drop ${actualQty > 1 ? `${actualQty.toLocaleString()}× ` : ''}${def.name}${def.value * actualQty > 0 ? ` (worth ${(def.value * actualQty).toLocaleString()} gp)` : ''} onto the ground?`,
        confirmLabel: 'Drop Item',
        danger: true,
        onConfirm: () => engine.dropInventorySlot(idx, actualQty),
      });
      return;
    }
    engine.dropInventorySlot(idx, actualQty);
  };

  const toggleMode = (target: 'lock' | 'drop' | 'fav' | 'select') => {
    setLockMode(target === 'lock' ? (v) => !v : false);
    setDropMode(target === 'drop' ? (v) => !v : false);
    setFavMode(target === 'fav' ? (v) => !v : false);
    if (target === 'select') {
      setSelectMode((v) => {
        if (v) setSelectedSlots([]);
        return !v;
      });
    } else {
      setSelectMode(false);
      setSelectedSlots([]);
    }
  };

  const toggleSlotSelected = (idx: number) => {
    if (!save.inventory[idx]) return;
    setSelectedSlots((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };

  const hoveredSkill = skillHover ? SKILLS[skillHover] : null;
  const hoveredSkillXp = skillHover ? save.skillXp[skillHover] ?? 0 : 0;
  const hoveredSkillProg = skillHover ? progressToNextLevel(hoveredSkillXp) : null;
  const hoveredSkillRem = skillHover
    ? Math.max(0, xpForLevel(Math.min(99, levels[skillHover] + 1)) - hoveredSkillXp)
    : 0;

  return (
    <div className="pointer-events-auto flex flex-col items-end gap-1.5">
      {/* Skill Quick Hover Card */}
      {hoveredSkill && skillHover && activeTab === 'skills' && !collapsed && (
        <div className="w-[292px] rpg-panel rounded-md p-3 text-xs space-y-1.5 pointer-events-none">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SkillIcon skill={skillHover} color={hoveredSkill.accent} size={18} />
              <span className="font-display font-bold text-[#f7ebd2]">{hoveredSkill.name}</span>
            </div>
            <span className="font-mono text-[#f5d26a] tabular-nums">Lv {levels[skillHover]}</span>
          </div>
          <p className="text-[10.5px] text-[#c7bca7] leading-snug">{hoveredSkill.description}</p>
          <div className="space-y-1 pt-1 border-t border-[#c4a058]/18">
            <div className="flex justify-between font-mono text-[10px] tabular-nums text-[#dfd0ad]">
              <span>{hoveredSkillXp.toLocaleString()} XP</span>
              <span>{levels[skillHover] >= 99 ? 'Mastered' : `${hoveredSkillRem.toLocaleString()} to next`}</span>
            </div>
            <div className="w-full h-1.5 bg-black/75 rounded-full overflow-hidden">
              <div
                className="h-full transition-all"
                style={{ width: `${(hoveredSkillProg?.ratio ?? 0) * 100}%`, backgroundColor: hoveredSkill.accent }}
              />
            </div>
            <div className="text-[9.5px] text-[#9e927f]">Click to open full unlock guide</div>
          </div>
        </div>
      )}

      {/* Main Dock Panel */}
      <div className="w-[292px] rpg-panel rounded-md overflow-hidden flex flex-col">
        {/* Header Bar */}
        <div className="rpg-panel-header flex items-center justify-between px-3 py-1.5">
          <div className="flex items-center gap-2">
            <span className="font-display text-xs font-semibold tracking-wide text-[#f5e1af]">
              {tabs.find((t) => t.id === activeTab)?.label}
            </span>
            {activeTab === 'inventory' && !collapsed && (
              <span className={`font-mono text-[10px] tabular-nums ${usedSlots >= 27 ? 'text-[#f08e84]' : 'text-[#9e927f]'}`}>
                {usedSlots}/28
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-[10px] font-mono text-[#b8aa93] tabular-nums">
            {activeTab === 'inventory' && !collapsed ? (
              <>
                <button
                  type="button"
                  onClick={() => toggleMode('fav')}
                  title="Favorite mode (protect favorite slots on Deposit Except Fav)"
                  className={`p-1 rounded-[3px] border transition-colors ${
                    favMode ? 'bg-[#6b5320]/80 border-[#ffd86b] text-[#ffe59c]' : 'bg-[#1a140e] border-[#c4a058]/24 text-[#b8aa93] hover:text-[#f7ebd2]'
                  }`}
                >
                  <Star size={10} />
                </button>
                <button
                  type="button"
                  onClick={() => toggleMode('lock')}
                  title="Lock mode (protect from drop, sell & deposit)"
                  className={`p-1 rounded-[3px] border transition-colors ${
                    lockMode ? 'bg-[#6b5320]/80 border-[#e5bd67] text-[#ffe59c]' : 'bg-[#1a140e] border-[#c4a058]/24 text-[#b8aa93] hover:text-[#f7ebd2]'
                  }`}
                >
                  {lockMode ? <Lock size={10} /> : <Unlock size={10} />}
                </button>
                <button
                  type="button"
                  onClick={() => toggleMode('select')}
                  title="Bulk select slots"
                  className={`p-1 rounded-[3px] border transition-colors ${
                    selectMode ? 'bg-[#2c526e]/80 border-[#7fd4f0] text-[#e6f9ff]' : 'bg-[#1a140e] border-[#c4a058]/24 text-[#b8aa93] hover:text-[#f7ebd2]'
                  }`}
                >
                  <CheckSquare size={10} />
                </button>
                <button
                  type="button"
                  onClick={() => toggleMode('drop')}
                  title="Quick-drop mode (or Shift+Click)"
                  className={`p-1 rounded-[3px] border transition-colors ${
                    dropMode ? 'bg-[#7d2e24]/80 border-[#e87264] text-[#ffd7d2]' : 'bg-[#1a140e] border-[#c4a058]/24 text-[#b8aa93] hover:text-[#f7ebd2]'
                  }`}
                >
                  <Trash2 size={10} />
                </button>
              </>
            ) : (
              <span>Lv {combatLevel}</span>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="text-[#b8aa93] hover:text-[#f7ebd2] p-0.5 ml-0.5"
              title={collapsed ? 'Expand panel' : 'Collapse panel'}
            >
              {collapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
        </div>

        {/* Body */}
        {!collapsed && (
          <div className={`${activeTab === 'inventory' ? 'h-[364px]' : 'h-[322px]'} overflow-y-auto rpg-scroll p-2.5 bg-[#120e0a]/68`}>
            {/* COMBAT TAB */}
            {activeTab === 'combat' && (
              <div className="space-y-3">
                <div className="rpg-panel-inset rounded p-2.5">
                  <div className="text-[#f7ebd2] font-semibold text-xs">
                    {save.equipment.weapon ? ITEMS[save.equipment.weapon]?.name : 'Unarmed'}
                  </div>
                  <div className="text-[11px] text-[#9e927f] tabular-nums mt-0.5">
                    Combat Lv {combatLevel} · Speed {equipBonuses.attackSpeed.toFixed(1)}s
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {([
                    { id: 'accurate', name: 'Accurate', sub: '+Attack XP' },
                    { id: 'aggressive', name: 'Aggressive', sub: '+Strength XP' },
                    { id: 'defensive', name: 'Defensive', sub: '+Defence XP' },
                    { id: 'ranged', name: 'Ranged', sub: 'Bows & Arrows' },
                    { id: 'magic', name: 'Spellcast', sub: 'Runes & Staves' },
                  ] as { id: CombatStyle; name: string; sub: string }[]).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => engine.setCombatStyle(st.id)}
                      className={`p-2 rounded text-left border transition-colors ${
                        save.combatStyle === st.id
                          ? 'bg-[#7f5d22]/50 border-[#e5bd67] text-[#fff6e0]'
                          : 'bg-[#15110c] border-[#c4a058]/22 text-[#c9bca6] hover:border-[#c4a058]/55'
                      }`}
                    >
                      <div className="text-xs font-semibold">{st.name}</div>
                      <div className="text-[10px] text-[#9e927f]">{st.sub}</div>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => engine.triggerSpecialAttack()}
                  className="rpg-btn w-full py-2 px-3 rounded text-xs font-semibold flex items-center justify-between"
                >
                  <span>
                    {save.equipment.weapon && ITEMS[save.equipment.weapon]?.specialAttack
                      ? ITEMS[save.equipment.weapon].specialAttack!.name
                      : 'Power Strike'}
                  </span>
                  <span className="font-mono tabular-nums text-[#f5ca56]">{Math.floor(save.specEnergy)}%</span>
                </button>

                <label className="flex items-center justify-between text-xs text-[#c7bca7] px-1 pt-0.5 cursor-pointer">
                  <span>Auto-retaliate</span>
                  <input
                    type="checkbox"
                    checked={save.settings.autoRetaliate}
                    onChange={(e) => engine.updateSettings({ autoRetaliate: e.target.checked })}
                    className="accent-[#d4a84f]"
                  />
                </label>

                {save.slayerTask && (
                  <div className="rpg-panel-inset rounded p-2 text-xs space-y-0.5">
                    <div className="text-[#f0c756] font-semibold">Slayer Contract</div>
                    <div className="text-[#dfd4be] tabular-nums">
                      {save.slayerTask.remaining}/{save.slayerTask.total} {save.slayerTask.enemyName}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* SKILLS TAB */}
            {activeTab === 'skills' && (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-1">
                  {SKILL_ORDER.map((sid: SkillId) => {
                    const def = SKILLS[sid];
                    const xp = save.skillXp[sid] ?? 0;
                    const prog = progressToNextLevel(xp);
                    return (
                      <button
                        key={sid}
                        type="button"
                        onClick={() => onOpenModal({ type: 'skill_guide', skillId: sid })}
                        onMouseEnter={() => setSkillHover(sid)}
                        onMouseLeave={() => setSkillHover(null)}
                        className="rpg-slot border border-[#c4a058]/20 rounded px-1.5 py-1.5 flex flex-col gap-1 hover:border-[#e5bd67]/75 transition-colors text-left"
                      >
                        <div className="flex items-center justify-between w-full">
                          <SkillIcon skill={sid} color={def.accent} size={15} />
                          <span className="font-mono text-xs font-semibold tabular-nums text-[#f7ebd2]">{levels[sid]}</span>
                        </div>
                        <div className="text-[9.5px] text-[#c4b69d] truncate">{def.name}</div>
                        <div className="w-full h-[3px] bg-black/75 rounded-full overflow-hidden">
                          <div className="h-full" style={{ width: `${prog.ratio * 100}%`, backgroundColor: def.accent }} />
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between px-1 pt-1.5 border-t border-[#c4a058]/20 text-[11px] font-mono tabular-nums text-[#dfd0ad]">
                  <span>Total {totalLevel}</span>
                  <span>{formatNumber(totalXp)} XP</span>
                </div>
              </div>
            )}

            {/* QUESTS & FACTIONS TAB */}
            {activeTab === 'quests' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenModal({ type: 'codex', codexTab: 'diaries' })}
                    className="rpg-btn py-1.5 px-2 rounded text-[10.5px] font-semibold flex items-center justify-center gap-1"
                  >
                    <Crown size={11} className="text-[#f5ca56]" /> Codex ({snapshot.diariesDoneCount}/5)
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModal({ type: save.activeClue ? 'clue' : 'codex', codexTab: 'collection' })}
                    className="rpg-btn py-1.5 px-2 rounded text-[10.5px] font-semibold flex items-center justify-center gap-1"
                  >
                    <Compass size={11} className="text-[#7fd4f0]" /> {save.activeClue ? 'Active Clue' : `Log ${snapshot.collectionCount}/${snapshot.collectionTotal}`}
                  </button>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs pb-1 border-b border-[#c4a058]/20">
                    <span className="font-semibold text-[#f3ead8]">Quest Journal</span>
                    <span className="font-mono text-[#f5ca56] tabular-nums">{save.questPoints} QP</span>
                  </div>
                  <div className="space-y-1.5">
                    {QUEST_ORDER.map((qid) => {
                      const q = QUESTS[qid];
                      const st = save.quests[qid];
                      const statusColor = st?.completed
                        ? 'text-[#66e0a3]'
                        : st?.started
                        ? 'text-[#f5ca56]'
                        : 'text-[#ded3be]';
                      return (
                        <div key={qid} className="rpg-panel-inset rounded p-2 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-xs font-semibold truncate ${statusColor}`}>{q.name}</span>
                            <span className="text-[10px] text-[#9e927f] shrink-0">{q.difficulty}</span>
                          </div>
                          <div className="text-[10px] text-[#a89b87] leading-snug">{q.storyHook}</div>
                          {st?.started && !st.completed && (
                            <div className="pt-1 space-y-0.5">
                              {q.objectives.map((obj, idx) => {
                                const done = engine.isQuestObjectiveDone(qid, idx);
                                return (
                                  <div key={obj.id} className={`text-[10px] ${done ? 'text-[#66e0a3] line-through' : 'text-[#e0d4be]'}`}>
                                    {done ? '✓' : '·'} {obj.label}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                          {q.rewards.items && q.rewards.items.length > 0 && (
                            <div className="flex items-center gap-1 pt-0.5 flex-wrap">
                              {q.rewards.items.map((rw) => {
                                const rDef = ITEMS[rw.itemId];
                                if (!rDef) return null;
                                return (
                                  <div
                                    key={rw.itemId}
                                    onMouseEnter={(e) => onTooltip({ itemId: rDef.id, qty: rw.qty, x: e.clientX, y: e.clientY, contextHint: 'Quest reward' })}
                                    onMouseLeave={() => onTooltip(null)}
                                    className="flex items-center gap-1 rounded bg-[#140f0b] border border-[#c4a058]/22 px-1 py-0.5 text-[9px] text-[#d9cbb0]"
                                  >
                                    <ItemIcon icon={rDef.icon} color={rDef.color} rarity={rDef.rarity} itemId={rDef.id} size={13} />
                                    <span>{rw.qty > 1 ? `${rw.qty}×` : ''} {rDef.name}</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#c4a058]/25">
                  <div className="text-xs font-semibold text-[#f3ead8]">Factions &amp; Bounties</div>
                  <div className="space-y-1.5">
                    {FACTION_ORDER.map((fid) => {
                      const f = FACTIONS[fid];
                      const kills = save.factionKills?.[fid] ?? 0;
                      const unlocked = kills >= f.milestoneKills;
                      const pct = Math.min(100, Math.round((kills / f.milestoneKills) * 100));
                      return (
                        <div key={fid} className="rpg-panel-inset rounded p-2 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold truncate" style={{ color: f.color }}>{f.name}</span>
                            <span className="text-[10px] font-mono tabular-nums text-[#dfd4be]">
                              {kills}/{f.milestoneKills}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-black/70 rounded-full overflow-hidden">
                            <div className="h-full transition-all" style={{ width: `${pct}%`, backgroundColor: f.color }} />
                          </div>
                          <div className="flex items-center justify-between gap-1 text-[9.5px]">
                            <span className="text-[#a89b87] truncate">{f.milestoneBonus}</span>
                            {unlocked && <span className="text-[#66e0a3] font-semibold shrink-0">Active</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* INVENTORY TAB (Full Overhaul: Search, Sort, Categories, Drag Swap, Merge/Split, Bulk Select, Presets, History) */}
            {activeTab === 'inventory' && (
              <div className="flex flex-col h-full gap-1.5">
                {/* Search + Sort Row */}
                <div className="flex items-center gap-1">
                  <div className="relative flex-1 min-w-0">
                    <Search size={10} className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[#948875]" />
                    <input
                      type="text"
                      value={packSearch}
                      onChange={(e) => setPackSearch(e.target.value)}
                      placeholder="Filter pack..."
                      className="w-full pl-5 pr-1.5 py-0.5 text-[10px] rounded bg-[#0f0b08] border border-[#c4a058]/24 text-[#f3ead8] placeholder:text-[#7e7262] outline-none focus:border-[#e5bd67]"
                    />
                  </div>
                  <select
                    value={save.inventorySort ?? 'name'}
                    onChange={(e) => engine.sortInventory(e.target.value as ItemSortMode)}
                    aria-label="Sort pack"
                    title="Sort inventory (keeps locked & favorite slots first)"
                    className="bg-[#0f0b08] border border-[#c4a058]/24 rounded px-1 py-0.5 text-[9.5px] text-[#e8dcc4]"
                  >
                    <option value="name">Name</option>
                    <option value="rarity">Rarity</option>
                    <option value="category">Type</option>
                    <option value="quantity">Qty</option>
                    <option value="value">Value</option>
                    <option value="recent">Recent</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => engine.mergeInventoryStacks()}
                    title="Merge duplicate stackable items"
                    className="p-1 rounded bg-[#16110c] border border-[#c4a058]/24 text-[#b8aa93] hover:text-[#f7ebd2] hover:border-[#e5bd67]"
                  >
                    <Layers size={10} />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowPresets((v) => !v); setShowHistory(false); }}
                    title="Inventory presets"
                    className={`p-1 rounded border ${showPresets ? 'bg-[#6b4f1f]/65 border-[#e5bd67] text-[#fff2cc]' : 'bg-[#16110c] border-[#c4a058]/24 text-[#b8aa93] hover:text-[#f7ebd2]'}`}
                  >
                    <ArrowUpDown size={10} />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowHistory((v) => !v); setShowPresets(false); }}
                    title="Recent item activity"
                    className={`p-1 rounded border ${showHistory ? 'bg-[#6b4f1f]/65 border-[#e5bd67] text-[#fff2cc]' : 'bg-[#16110c] border-[#c4a058]/24 text-[#b8aa93] hover:text-[#f7ebd2]'}`}
                  >
                    <Clock size={10} />
                  </button>
                </div>

                {/* Category Filter Tabs */}
                <div className="grid grid-cols-6 gap-0.5">
                  {([
                    { id: 'all', label: 'All' },
                    { id: 'gear', label: 'Gear' },
                    { id: 'food', label: 'Food' },
                    { id: 'potions', label: 'Pot' },
                    { id: 'craft', label: 'Mat' },
                    { id: 'quest', label: 'Qst' },
                  ] as { id: PackFilter; label: string }[]).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPackFilter(f.id)}
                      className={`py-0.5 text-[9px] rounded border transition-colors ${
                        packFilter === f.id
                          ? 'bg-[#7f5d22]/55 border-[#e5bd67] text-[#fff6e0]'
                          : 'bg-[#15110c] border-[#c4a058]/16 text-[#9e927f] hover:text-[#f3ead8]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Quick Presets Drawer */}
                {showPresets && (
                  <div className="rpg-panel-inset rounded p-1.5 space-y-1">
                    <div className="text-[9.5px] font-semibold text-[#f5d26a]">Pack Presets</div>
                    <div className="grid grid-cols-3 gap-1">
                      {[0, 1, 2].map((pi) => {
                        const preset = save.inventoryPresets?.[pi];
                        return (
                          <div key={pi} className="rounded bg-[#17120d] border border-[#c4a058]/20 p-1 space-y-0.5">
                            <div className="text-[8.5px] text-[#e8dcc4] truncate">{preset?.name ?? `Set ${pi + 1}`}</div>
                            <div className="flex gap-0.5">
                              {preset && (
                                <button type="button" onClick={() => engine.loadInventoryPreset(pi)} className="flex-1 rpg-btn-primary text-[8px] rounded py-0.5">
                                  Use
                                </button>
                              )}
                              <button type="button" onClick={() => engine.saveInventoryPreset(pi, preset?.name || `Set ${pi + 1}`)} className="flex-1 rpg-btn text-[8px] rounded py-0.5">
                                Save
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Recent Item History Drawer */}
                {showHistory && (
                  <div className="rpg-panel-inset rounded p-1.5 max-h-24 overflow-y-auto rpg-scroll space-y-0.5">
                    <div className="text-[9.5px] font-semibold text-[#f5d26a]">Recent Items</div>
                    {(save.itemHistory ?? []).length === 0 ? (
                      <div className="text-[9.5px] text-[#9e927f]">No recent item activity.</div>
                    ) : (
                      (save.itemHistory ?? []).slice(0, 10).map((h) => (
                        <div key={h.id} className="flex justify-between text-[9px] text-[#dfd4be]">
                          <span className="truncate">
                            {h.action} {h.qty.toLocaleString()}× {ITEMS[h.itemId]?.name ?? h.itemId}
                          </span>
                          <span className="font-mono text-[#8f826f] ml-1">{h.time}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Bulk Selection Action Bar */}
                {selectMode && selectedSlots.length > 0 && (
                  <div className="flex items-center justify-between gap-1 px-1.5 py-1 rounded bg-[#1d2b38] border border-[#7fd4f0]/45 text-[9.5px]">
                    <span className="text-[#d6f4ff] font-mono">{selectedSlots.length} sel</span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => { engine.bulkLockSlots(selectedSlots, true); setSelectedSlots([]); }} className="rpg-btn px-1.5 py-0.5 rounded">Lock</button>
                      <button type="button" onClick={() => { engine.bulkDepositSlots(selectedSlots, save.lastBankTab ?? 0); setSelectedSlots([]); }} className="rpg-btn px-1.5 py-0.5 rounded">Bank</button>
                      <button
                        type="button"
                        onClick={() => {
                          onConfirm({
                            title: 'Drop Selected Items?',
                            message: `Drop ${selectedSlots.length} selected unlocked slots onto the ground?`,
                            confirmLabel: 'Drop Selected',
                            danger: true,
                            onConfirm: () => {
                              engine.bulkDropSlots(selectedSlots);
                              setSelectedSlots([]);
                            },
                          });
                        }}
                        className="px-1.5 py-0.5 rounded bg-[#7d2e24] text-[#fff0ee] border border-[#e87264]"
                      >
                        Drop
                      </button>
                    </div>
                  </div>
                )}

                {/* 28-Slot Inventory Grid */}
                <div className={`grid grid-cols-4 ${compact ? 'gap-1' : 'gap-1.5'} flex-1 content-start`}>
                  {save.inventory.map((slot, idx) => {
                    if (!slot) {
                      return (
                        <div
                          key={idx}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => {
                            if (dragFromIdx !== null) {
                              engine.swapInventorySlots(dragFromIdx, idx);
                              setDragFromIdx(null);
                            }
                          }}
                          className={`${compact ? 'h-9' : 'h-11'} rpg-panel-inset rounded opacity-55`}
                        />
                      );
                    }
                    const def = ITEMS[slot.itemId];
                    if (!def) return <div key={idx} className={`${compact ? 'h-9' : 'h-11'} rpg-panel-inset rounded`} />;
                    const isLocked = lockedSlots.has(idx);
                    const isFav = favoriteSlots.has(idx);
                    const isSel = selectedSlots.includes(idx);
                    const isLitLight = Boolean(def.lightRadius && save.activeLightId === def.id && !slot.noted);
                    const isRecent = recentSet.has(def.id);
                    const questNeed = isNeededForActiveQuest(def.id, save);
                    const upgrade = !slot.noted && isUpgradeForPlayer(def.id, save, levels);
                    const q = packSearch.trim().toLowerCase();
                    const matches =
                      matchesPackFilter(def.category, packFilter) &&
                      (!q || def.name.toLowerCase().includes(q) || CATEGORY_LABEL[def.category].toLowerCase().includes(q));
                    const rHex = RARITY_HEX[def.rarity];

                    return (
                      <button
                        key={idx}
                        type="button"
                        draggable
                        onDragStart={() => setDragFromIdx(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragFromIdx !== null) {
                            engine.swapInventorySlots(dragFromIdx, idx);
                            setDragFromIdx(null);
                          }
                        }}
                        onClick={(e) => {
                          onTooltip(null);
                          if (selectMode) {
                            toggleSlotSelected(idx);
                          } else if (lockMode) {
                            engine.toggleLockSlot(idx);
                          } else if (favMode) {
                            engine.toggleFavoriteSlot(idx);
                          } else if ((e.shiftKey && save.settings.shiftToDrop !== false) || dropMode) {
                            requestSafeDrop(idx, 'all');
                          } else {
                            engine.useInventorySlot(idx);
                          }
                        }}
                        onMouseEnter={(e) =>
                          onTooltip({
                            itemId: def.id,
                            qty: slot.qty,
                            noted: slot.noted,
                            locked: isLocked,
                            favorited: isFav,
                            x: e.clientX,
                            y: e.clientY,
                            contextHint: selectMode
                              ? 'Click to toggle bulk selection'
                              : lockMode
                                ? 'Click to lock/unlock'
                                : favMode
                                  ? 'Click to favorite'
                                  : dropMode
                                    ? 'Click to drop'
                                    : save.settings.shiftToDrop !== false
                                      ? 'Shift+Click: Drop · Right-Click: Options'
                                      : 'Right-Click: Options',
                          })
                        }
                        onMouseMove={(e) =>
                          onTooltip({
                            itemId: def.id,
                            qty: slot.qty,
                            noted: slot.noted,
                            locked: isLocked,
                            favorited: isFav,
                            x: e.clientX,
                            y: e.clientY,
                            contextHint: selectMode
                              ? 'Click to toggle bulk selection'
                              : lockMode
                                ? 'Click to lock/unlock'
                                : favMode
                                  ? 'Click to favorite'
                                  : dropMode
                                    ? 'Click to drop'
                                    : save.settings.shiftToDrop !== false
                                      ? 'Shift+Click: Drop · Right-Click: Options'
                                      : 'Right-Click: Options',
                          })
                        }
                        onMouseLeave={() => onTooltip(null)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          onTooltip(null);
                          const canSplit = (def.stackable || slot.noted) && slot.qty > 1;
                          onContextMenu({
                            x: e.clientX,
                            y: e.clientY,
                            title: def.name,
                            qtyConfig: slot.qty > 1 ? {
                              title: def.name,
                              subtitle: `${CATEGORY_LABEL[def.category]} · Slot ${idx + 1}`,
                              ownedCount: slot.qty,
                              verb: 'Drop',
                              onExecuteQty: (amt) => requestSafeDrop(idx, amt),
                            } : undefined,
                            actions: [
                              {
                                label: slot.noted
                                  ? 'Examine Note'
                                  : def.lightRadius
                                    ? (isLitLight ? 'Extinguish' : 'Light')
                                    : def.category === 'clue'
                                      ? 'Read Clue'
                                      : def.category === 'casket'
                                        ? 'Open Casket'
                                        : def.slot
                                          ? 'Equip'
                                          : def.healAmount
                                            ? 'Eat'
                                            : def.potionEffect
                                              ? 'Drink'
                                              : def.prayerXp
                                                ? 'Bury'
                                                : def.burnXp
                                                  ? 'Light fire'
                                                  : 'Use',
                                onSelect: () => engine.useInventorySlot(idx),
                              },
                              ...(canSplit
                                ? [
                                    {
                                      label: `Split Half (${Math.floor(slot.qty / 2)})`,
                                      onSelect: () => engine.splitInventoryStack(idx, Math.floor(slot.qty / 2)),
                                    },
                                  ]
                                : []),
                              { label: 'Inspect 3D', onSelect: () => onInspect3D(def.id) },
                              { label: isFav ? 'Remove Favorite' : 'Mark Favorite', onSelect: () => engine.toggleFavoriteSlot(idx) },
                              { label: isLocked ? 'Unlock Slot' : 'Lock Slot', onSelect: () => engine.toggleLockSlot(idx) },
                              { label: 'Drop Stack', danger: true, onSelect: () => requestSafeDrop(idx, 'all') },
                              { label: 'Examine', onSelect: () => engine.addLog('game', `${def.name}: ${def.description}`) },
                            ],
                          });
                        }}
                        className={`relative ${compact ? 'h-9' : 'h-11'} rpg-slot border rounded flex items-center justify-center transition-all hover:brightness-115 ${
                          !matches ? 'opacity-20' : ''
                        }`}
                        style={{
                          borderColor: isSel
                            ? '#7fd4f0'
                            : dropMode && !isLocked
                              ? '#e87264'
                              : isLitLight
                                ? '#ffbe55'
                                : isLocked
                                  ? '#f5ca56'
                                  : isFav
                                    ? '#e5c158aa'
                                    : isRecent
                                      ? `${rHex}cc`
                                      : `${rHex}55`,
                          boxShadow: isSel
                            ? '0 0 0 1px #7fd4f0, inset 0 0 10px rgba(127,212,240,0.28)'
                            : isRecent
                              ? `inset 0 0 10px ${rHex}25`
                              : undefined,
                        }}
                      >
                        <ItemIcon
                          icon={def.icon}
                          color={def.color}
                          secondaryColor={def.secondaryColor}
                          rarity={def.rarity}
                          itemId={def.id}
                          noted={slot.noted}
                          size={compact ? 21 : 25}
                        />
                        {slot.qty > 1 && (
                          <span className="absolute top-0.5 left-1 font-mono text-[9px] font-bold text-[#ffd973] drop-shadow-[0_1px_2px_rgba(0,0,0,1)] tabular-nums">
                            {formatNumber(slot.qty)}
                          </span>
                        )}
                        {upgrade && (
                          <ArrowUp size={9} className="absolute top-0.5 right-0.5 text-[#6be89c] drop-shadow-[0_1px_2px_rgba(0,0,0,1)]" />
                        )}
                        {!upgrade && questNeed && (
                          <span className="absolute top-0.5 right-1 font-mono text-[9px] font-bold text-[#ffd86b] drop-shadow-[0_1px_2px_rgba(0,0,0,1)]">
                            !
                          </span>
                        )}
                        {isLitLight && (
                          <span className="absolute bottom-0.5 left-1 text-[7.5px] font-mono font-bold uppercase text-[#ffd266]">
                            Lit
                          </span>
                        )}
                        {isLocked && (
                          <Lock size={8} className="absolute bottom-0.5 right-0.5 text-[#ffd970]" />
                        )}
                        {!isLocked && isFav && (
                          <Star size={8} className="absolute bottom-0.5 right-0.5 text-[#ffd970] fill-[#ffd970]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Capacity Bar & Gold Footer */}
                <div className="space-y-1 pt-1 border-t border-[#c4a058]/20">
                  <div className="w-full h-1 bg-black/75 rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${Math.min(100, (usedSlots / 28) * 100)}%`,
                        backgroundColor: usedSlots >= 27 ? '#e86b58' : usedSlots >= 22 ? '#f5b342' : '#7ce0a5',
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1 font-mono text-[#f5d26a] tabular-nums">
                      <Coins size={10} /> {totalCoins.toLocaleString()} gp
                    </span>
                    <span className="text-[#948875]">
                      {selectMode ? 'Click to select' : favMode ? 'Mark favorites' : lockMode ? 'Lock slots' : dropMode ? 'Click to drop' : `${28 - usedSlots} free`}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* EQUIPMENT TAB */}
            {activeTab === 'equipment' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 gap-1.5 max-w-[206px] mx-auto">
                  {EQUIP_LAYOUT.map((slot, i) => {
                    if (!slot) return <div key={i} />;
                    const itemId = save.equipment[slot];
                    const def = itemId ? ITEMS[itemId] : null;
                    const rHex = def ? RARITY_HEX[def.rarity] : undefined;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => {
                          onTooltip(null);
                          if (def) engine.unequipSlot(slot);
                        }}
                        onContextMenu={(e) => {
                          if (!def) return;
                          e.preventDefault();
                          onTooltip(null);
                          onContextMenu({
                            x: e.clientX,
                            y: e.clientY,
                            title: def.name,
                            actions: [
                              { label: 'Unequip', onSelect: () => engine.unequipSlot(slot) },
                              { label: 'Inspect 3D', onSelect: () => onInspect3D(def.id) },
                              { label: 'Examine', onSelect: () => engine.addLog('game', `${def.name}: ${def.description}`) },
                            ],
                          });
                        }}
                        onMouseEnter={(e) =>
                          def &&
                          onTooltip({
                            itemId: def.id,
                            qty: slot === 'ammo' ? snapshot.equippedAmmoQty : 1,
                            x: e.clientX,
                            y: e.clientY,
                            contextHint: 'Click to unequip · Right-click: Inspect 3D',
                          })
                        }
                        onMouseMove={(e) =>
                          def &&
                          onTooltip({
                            itemId: def.id,
                            qty: slot === 'ammo' ? snapshot.equippedAmmoQty : 1,
                            x: e.clientX,
                            y: e.clientY,
                            contextHint: 'Click to unequip · Right-click: Inspect 3D',
                          })
                        }
                        onMouseLeave={() => onTooltip(null)}
                        className={`relative aspect-square rounded border flex flex-col items-center justify-center gap-0.5 transition-all hover:brightness-115 ${
                          def ? 'rpg-slot' : 'rpg-panel-inset opacity-70'
                        }`}
                        style={def && rHex ? { borderColor: `${rHex}88` } : undefined}
                      >
                        {def ? (
                          <ItemIcon
                            icon={def.icon}
                            color={def.color}
                            secondaryColor={def.secondaryColor}
                            rarity={def.rarity}
                            itemId={def.id}
                            size={26}
                          />
                        ) : (
                          <span className="text-[9.5px] text-[#7a6f60] capitalize">{slot}</span>
                        )}
                        {slot === 'ammo' && def && snapshot.equippedAmmoQty > 0 && (
                          <span className="absolute top-0.5 left-1 font-mono text-[9px] font-bold text-[#ffd973] tabular-nums">
                            {formatNumber(snapshot.equippedAmmoQty)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="rpg-panel-inset rounded p-2.5 grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px] font-mono tabular-nums">
                  <div className="flex justify-between"><span className="text-[#9e927f]">Melee Atk</span><span>+{equipBonuses.attack}</span></div>
                  <div className="flex justify-between"><span className="text-[#9e927f]">Melee Str</span><span>+{equipBonuses.strength}</span></div>
                  <div className="flex justify-between"><span className="text-[#9e927f]">Defence</span><span>+{equipBonuses.defence}</span></div>
                  <div className="flex justify-between"><span className="text-[#9e927f]">Prayer</span><span>+{equipBonuses.prayer}</span></div>
                  <div className="flex justify-between"><span className="text-[#9e927f]">Ranged</span><span>+{equipBonuses.rangedAttack}</span></div>
                  <div className="flex justify-between"><span className="text-[#9e927f]">Magic</span><span>+{equipBonuses.magicAttack}</span></div>
                  <div className="flex justify-between"><span className="text-[#9e927f]">Speed</span><span>{equipBonuses.attackSpeed.toFixed(1)}s</span></div>
                  <div className="flex justify-between"><span className="text-[#9e927f]">Range</span><span>{equipBonuses.range}m</span></div>
                </div>

                {activeSets.length > 0 && (
                  <div className="rpg-panel-inset rounded p-2 space-y-1">
                    <div className="text-[10px] font-semibold text-[#9ed4ff]">Active Set Bonuses</div>
                    {activeSets.map((entry) => (
                      <div key={entry.set.id} className="text-[10px] text-[#e0effd] leading-snug">
                        <span className="font-semibold text-[#7ec8ff]">{entry.set.name}</span> ({entry.ownedCount}/{entry.set.requiredCount}): {entry.set.bonusText}
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onOpenModal({ type: 'codex', codexTab: 'collection' })}
                  className="rpg-btn w-full py-1.5 px-2.5 rounded text-[11px] flex items-center justify-between"
                >
                  <span className="text-[#b8aa93]">Companion</span>
                  <span className="text-[#f5d26a] truncate max-w-[140px]">
                    {save.activePetId && PETS[save.activePetId] ? PETS[save.activePetId].name : 'None'}
                  </span>
                </button>
              </div>
            )}

            {/* PRAYER TAB */}
            {activeTab === 'prayer' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs pb-1 border-b border-[#c4a058]/20">
                  <span className="text-[#d9cba8]">Sacred Vows</span>
                  <span className="font-mono text-[#73d0eb] tabular-nums">
                    {Math.ceil(save.prayerPoints)}/{snapshot.maxPrayer}
                  </span>
                </div>
                {PRAYERS.map((p) => {
                  const active = save.activePrayers.includes(p.id);
                  const unlocked = levels.prayer >= p.level;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => engine.togglePrayer(p.id)}
                      disabled={!unlocked}
                      className={`w-full p-2 rounded border text-left flex items-center justify-between gap-2 transition-colors ${
                        active
                          ? 'bg-[#2c526e]/65 border-[#7fd4f0] text-[#f0fbff]'
                          : unlocked
                          ? 'bg-[#17130f] border-[#c4a058]/22 text-[#ded3be] hover:border-[#c4a058]/60'
                          : 'bg-[#120f0c] border-[#c4a058]/10 text-[#6e6456] opacity-65'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{p.name}</div>
                        <div className="text-[10px] text-[#9e927f] truncate">{p.description}</div>
                      </div>
                      <span className="text-[10px] font-mono shrink-0">Lv {p.level}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* SPELLBOOK TAB */}
            {activeTab === 'magic' && (
              <div className="space-y-1.5">
                {SPELLS.map((sp) => {
                  const unlocked = levels.magic >= sp.level;
                  const active = sp.type === 'combat' && save.activeSpellId === sp.id && save.combatStyle === 'magic';
                  const hasRunes = sp.runes.every((r) => engine.countItem(r.itemId) >= r.qty);
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => engine.selectOrCastSpell(sp.id)}
                      disabled={!unlocked}
                      className={`w-full p-2 rounded border text-left flex items-center justify-between gap-2 transition-colors ${
                        active
                          ? 'bg-[#4f3b7d]/65 border-[#b996f5] text-[#f5efff]'
                          : unlocked
                          ? 'bg-[#17130f] border-[#c4a058]/22 text-[#ded3be] hover:border-[#c4a058]/60'
                          : 'bg-[#120f0c] border-[#c4a058]/10 text-[#6e6456] opacity-65'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: sp.color }} />
                          <span className="text-xs font-semibold truncate">{sp.name}</span>
                        </div>
                        <div className="text-[10px] text-[#9e927f] truncate">
                          {sp.runes.length === 0 ? 'Free cast' : sp.runes.map((r) => `${r.qty} ${ITEMS[r.itemId]?.name.replace(' Rune', '')}`).join(' · ')}
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono shrink-0 ${hasRunes ? 'text-[#c9b48a]' : 'text-[#df786d]'}`}>
                        Lv {sp.level}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* WORLD / SYSTEM MENU */}
            {activeTab === 'menu' && (
              <div className="space-y-2">
                <button type="button" onClick={() => onOpenModal({ type: 'world_map' })} className="rpg-btn w-full py-2 px-3 rounded text-xs flex items-center gap-2">
                  <MapIcon size={14} /> World Map ({snapshot.atlasCompletionPct}%)
                </button>
                <button type="button" onClick={() => onOpenModal({ type: 'codex', codexTab: 'diaries' })} className="rpg-btn w-full py-2 px-3 rounded text-xs flex items-center gap-2">
                  <Crown size={14} className="text-[#f5ca56]" /> Codex, Diaries &amp; Pets
                </button>
                {save.activeClue && (
                  <button type="button" onClick={() => onOpenModal({ type: 'clue' })} className="rpg-btn w-full py-2 px-3 rounded text-xs flex items-center gap-2">
                    <Compass size={14} className="text-[#7fd4f0]" /> Active Clue Scroll
                  </button>
                )}
                <button type="button" onClick={() => onOpenModal({ type: 'estate' })} className="rpg-btn w-full py-2 px-3 rounded text-xs flex items-center gap-2">
                  <Crown size={14} /> Oakhaven Estate
                </button>
                <button type="button" onClick={() => onOpenModal({ type: 'slayer' })} className="rpg-btn w-full py-2 px-3 rounded text-xs flex items-center gap-2">
                  <Sword size={14} /> Slayer Contract
                </button>
                <button type="button" onClick={() => onOpenModal({ type: 'saves' })} className="rpg-btn w-full py-2 px-3 rounded text-xs flex items-center gap-2">
                  <Save size={14} /> Save &amp; Character Slots
                </button>
                <button type="button" onClick={() => onOpenModal({ type: 'settings' })} className="rpg-btn w-full py-2 px-3 rounded text-xs flex items-center gap-2">
                  <Settings size={14} /> Settings &amp; Options
                </button>
                <button type="button" onClick={() => onOpenModal({ type: 'trade_reserved' })} className="rpg-btn w-full py-2 px-3 rounded text-xs flex items-center gap-2 opacity-80">
                  <Sparkles size={14} /> Trading Exchange (Reserved)
                </button>
                <button type="button" onClick={() => engine.manualSave()} className="rpg-btn-primary w-full py-2 rounded text-xs mt-1">
                  Quick Save Now
                </button>
              </div>
            )}
          </div>
        )}

        {/* Bottom Tab Dock */}
        <div className="grid grid-cols-8 bg-gradient-to-b from-[#17120c] to-[#0f0c08] border-t border-[#c4a058]/36">
          {tabs.map((t) => {
            const isAct = activeTab === t.id && !collapsed;
            const packFull = t.id === 'inventory' && usedSlots >= 27;
            const hasActiveQuest =
              t.id === 'quests' &&
              QUEST_ORDER.some((qid) => save.quests[qid]?.started && !save.quests[qid]?.completed);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (activeTab !== t.id || collapsed) gameAudio.play('tab');
                  setActiveTab(t.id);
                  setCollapsed(false);
                }}
                title={t.label}
                className={`relative py-2.5 flex flex-col items-center justify-center gap-0.5 transition-all duration-150 border-t-2 ${
                  isAct
                    ? 'border-[#f4cc6c] bg-[radial-gradient(ellipse_at_top,rgba(202,152,62,0.34),rgba(52,38,16,0.22))] text-[#ffe599] shadow-[inset_0_1px_0_rgba(255,235,175,0.25)]'
                    : 'border-transparent text-[#9e927f] hover:text-[#f3ead8] hover:bg-[#261d14]'
                }`}
              >
                {t.icon}
                {packFull && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#e86b58]" />
                )}
                {hasActiveQuest && !isAct && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#f5ca56]" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
