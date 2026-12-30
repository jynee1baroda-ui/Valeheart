import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  BookmarkCheck,
  Clock,
  Lock,
  Pencil,
  ScrollText,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { GameEngine } from '../game/gameEngine';
import { ITEMS } from '../game/data/items';
import {
  ACTIVITY_BANK_PRESETS,
  CATEGORY_LABEL,
  compareItemStacks,
  countInBank,
  countInInventory,
  RARITY_HEX,
} from '../game/data/itemDatabase';
import { EngineSnapshot, ItemCategory, ItemSortMode, TransferQtyMode } from '../game/types';
import { formatNumber } from '../game/xp';
import { ItemIcon } from './IconGlyph';
import { ItemTooltipRequest } from './ItemTooltip';
import { QuantityBar } from './QuantityControls';
import { RichContextMenuState } from './ItemContextMenu';

interface BankModalProps {
  engine: GameEngine;
  snapshot: EngineSnapshot;
  onClose: () => void;
  onTooltip: (req: ItemTooltipRequest | null) => void;
  onContextMenu: (menu: RichContextMenuState) => void;
  onInspect3D: (itemId: string) => void;
  onConfirm: (opts: { title: string; message: string; confirmLabel?: string; danger?: boolean; onConfirm: () => void }) => void;
}

const SORT_OPTIONS: { id: ItemSortMode; label: string }[] = [
  { id: 'name', label: 'Name' },
  { id: 'rarity', label: 'Rarity' },
  { id: 'category', label: 'Category' },
  { id: 'quantity', label: 'Qty' },
  { id: 'value', label: 'Value' },
  { id: 'recent', label: 'Recent' },
];

const CATEGORY_FILTERS: { id: 'all' | 'gear' | 'food' | 'potions' | 'craft' | 'quest'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'gear', label: 'Gear' },
  { id: 'food', label: 'Food' },
  { id: 'potions', label: 'Potions' },
  { id: 'craft', label: 'Resources' },
  { id: 'quest', label: 'Quest/Clue' },
];

function matchesCategoryFilter(cat: ItemCategory, filter: string): boolean {
  if (filter === 'all') return true;
  if (filter === 'gear') return cat === 'weapon' || cat === 'armour' || cat === 'tool' || cat === 'ammo' || cat === 'jewellery';
  if (filter === 'food') return cat === 'food';
  if (filter === 'potions') return cat === 'potion';
  if (filter === 'craft') return cat === 'resource' || cat === 'rune' || cat === 'seed' || cat === 'gem' || cat === 'bones';
  if (filter === 'quest') return cat === 'quest' || cat === 'clue' || cat === 'casket' || cat === 'relic' || cat === 'currency';
  return true;
}

export const BankModal: React.FC<BankModalProps> = ({
  engine,
  snapshot,
  onClose,
  onTooltip,
  onContextMenu,
  onInspect3D,
  onConfirm,
}) => {
  const { save } = snapshot;
  const [tab, setTab] = useState<number>(() => Math.min(save.lastBankTab ?? 0, save.bankTabs.length - 1));
  const [qtyMode, setQtyMode] = useState<TransferQtyMode>(() =>
    save.settings.rememberLastQty !== false && save.lastTransferQty !== undefined
      ? save.lastTransferQty
      : save.settings.defaultTransferQty ?? 1
  );
  const [customQty, setCustomQty] = useState<number>(save.customQtyAmount ?? 20);
  const [asNote, setAsNote] = useState(false);
  const [search, setSearch] = useState('');
  const [searchAllTabs, setSearchAllTabs] = useState(true);
  const [catFilter, setCatFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<ItemSortMode>(save.bankSort ?? 'name');
  const [lockMode, setLockMode] = useState(false);
  const [editingTab, setEditingTab] = useState<number | null>(null);
  const [tabNameDraft, setTabNameDraft] = useState('');
  const [showPresets, setShowPresets] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [dragItem, setDragItem] = useState<{ fromTab: number; stackIdx: number } | null>(null);

  const lockedBank = useMemo(() => new Set(save.lockedBankItems ?? []), [save.lockedBankItems]);
  const lockedPack = useMemo(() => new Set(save.lockedSlots ?? []), [save.lockedSlots]);
  const favPack = useMemo(() => new Set(save.favoriteSlots ?? []), [save.favoriteSlots]);

  const totalUniqueStored = useMemo(
    () => save.bankTabs.reduce((acc, t) => acc + t.length, 0),
    [save.bankTabs]
  );
  const totalBankValue = useMemo(
    () =>
      save.bankTabs.reduce(
        (sum, t) => sum + t.reduce((s, st) => s + (ITEMS[st.itemId]?.value ?? 0) * st.qty, 0),
        0
      ),
    [save.bankTabs]
  );

  const handleQtyChange = (next: TransferQtyMode) => {
    setQtyMode(next);
    engine.setTransferPrefs({ lastTransferQty: next });
  };

  const handleCustomQtyChange = (n: number) => {
    setCustomQty(n);
    engine.setTransferPrefs({ customQtyAmount: n });
  };

  const displayedItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list: { tabIdx: number; stackIdx: number; itemId: string; qty: number }[] = [];
    const tabIndices = q && searchAllTabs ? save.bankTabs.map((_, i) => i) : [tab];
    for (const ti of tabIndices) {
      const items = save.bankTabs[ti] ?? [];
      items.forEach((st, si) => {
        const def = ITEMS[st.itemId];
        if (!def) return;
        if (!matchesCategoryFilter(def.category, catFilter)) return;
        if (q && !def.name.toLowerCase().includes(q) && !CATEGORY_LABEL[def.category].toLowerCase().includes(q)) {
          return;
        }
        list.push({ tabIdx: ti, stackIdx: si, itemId: st.itemId, qty: st.qty });
      });
    }
    return list;
  }, [save.bankTabs, tab, search, searchAllTabs, catFilter]);

  const sortedPreviewItems = useMemo(() => {
    if (!search.trim() && catFilter === 'all') return displayedItems;
    return [...displayedItems].sort((a, b) => compareItemStacks(a, b, sortMode, save.recentItemIds));
  }, [displayedItems, search, catFilter, sortMode, save.recentItemIds]);

  const compact = Boolean(save.settings.compactInventory);
  const bankHistory = save.bankHistory ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-3 sm:p-4"
      onClick={() => {
        onTooltip(null);
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Bank Vault"
    >
      <div
        className="rpg-panel rounded-lg w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[#c4a058]/24 bg-[#1f1710]">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#f7ebd2] leading-tight">Royal Vault</h2>
            <p className="text-[11px] text-[#a89b87] font-mono tabular-nums">
              {totalUniqueStored} stacks · Est. {formatNumber(totalBankValue)} gp · Pack {28 - engine.freeSlots()}/28
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setShowPresets((v) => !v);
                setShowHistory(false);
              }}
              className={`rpg-btn px-2.5 py-1.5 rounded text-[11px] flex items-center gap-1 ${showPresets ? 'border-[#e5bd67] text-[#fff2cc]' : ''}`}
            >
              <Sparkles size={12} /> Presets
            </button>
            <button
              type="button"
              onClick={() => {
                setShowHistory((v) => !v);
                setShowPresets(false);
              }}
              className={`rpg-btn px-2.5 py-1.5 rounded text-[11px] flex items-center gap-1 ${showHistory ? 'border-[#e5bd67] text-[#fff2cc]' : ''}`}
            >
              <Clock size={12} /> History
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-[#9e927f] hover:text-[#f7ebd2] p-1.5 rounded"
              aria-label="Close bank"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Optional Presets Drawer */}
        {showPresets && (
          <div className="px-5 py-3 border-b border-[#c4a058]/20 bg-[#140f0b] space-y-2.5">
            <div>
              <div className="text-[10.5px] font-semibold text-[#f5d26a] mb-1.5">Activity Kits (Auto-Equips Best Owned Gear)</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {ACTIVITY_BANK_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => engine.loadActivityPreset(p.id)}
                    className="text-left rounded px-2.5 py-1.5 bg-[#1d1610] border border-[#c4a058]/22 hover:border-[#e5bd67] hover:bg-[#332616] transition-colors"
                  >
                    <div className="text-[11px] font-semibold text-[#f5ead4]">{p.name}</div>
                    <div className="text-[9.5px] text-[#9e927f] truncate">{p.description}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10.5px] font-semibold text-[#f5d26a] mb-1.5">Saved Player Loadouts</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-1.5">
                {[0, 1, 2, 3, 4, 5].map((idx) => {
                  const preset = save.bankPresets?.[idx];
                  return (
                    <div key={idx} className="rpg-panel-inset rounded p-1.5 space-y-1">
                      <div className="text-[10.5px] font-medium text-[#ede2c9] truncate">
                        {preset ? preset.name : `Slot ${idx + 1}`}
                      </div>
                      <div className="flex gap-1">
                        {preset && (
                          <button
                            type="button"
                            onClick={() => engine.loadBankPreset(idx)}
                            className="flex-1 rpg-btn-primary py-0.5 rounded text-[9.5px]"
                          >
                            Load
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => engine.saveBankPreset(idx, preset?.name || `Loadout ${idx + 1}`)}
                          className="flex-1 rpg-btn py-0.5 rounded text-[9.5px]"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Optional Transaction History Drawer */}
        {showHistory && (
          <div className="px-5 py-2.5 border-b border-[#c4a058]/20 bg-[#140f0b] max-h-36 overflow-y-auto rpg-scroll">
            <div className="text-[10.5px] font-semibold text-[#f5d26a] mb-1.5">Recent Vault Activity</div>
            {bankHistory.length === 0 ? (
              <div className="text-[11px] text-[#9e927f]">No recent deposits or withdrawals yet.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {bankHistory.slice(0, 16).map((h) => {
                  const def = ITEMS[h.itemId];
                  return (
                    <div key={h.id} className="flex items-center justify-between text-[10.5px] px-2 py-1 rounded bg-[#1b150f] border border-[#c4a058]/14">
                      <span className="text-[#e8dcc4] truncate">
                        <span className={h.action === 'withdrawn' ? 'text-[#7fd4f0]' : 'text-[#80e0a7]'}>
                          {h.action === 'withdrawn' ? 'Out' : 'In'}
                        </span>{' '}
                        {h.qty.toLocaleString()}× {def?.name ?? h.itemId}
                      </span>
                      <span className="font-mono text-[9.5px] text-[#948875] ml-2">{h.time}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Main Content: Bank (left) + Pack (right) */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* LEFT: Vault Tabs + Grid */}
          <div className="flex-1 min-w-0 flex flex-col border-b lg:border-b-0 lg:border-r border-[#c4a058]/20 p-3.5 gap-2.5 overflow-hidden">
            {/* Tabs Row (Supports Rename, Reorder, Drag Item onto Tab) */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {save.bankTabs.map((items, idx) => {
                const active = tab === idx;
                const isEditing = editingTab === idx;
                return (
                  <div
                    key={idx}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragItem) {
                        engine.bankMoveItemToTab(dragItem.fromTab, dragItem.stackIdx, idx);
                        setDragItem(null);
                      }
                    }}
                    className={`group flex items-center shrink-0 rounded border transition-colors ${
                      active
                        ? 'bg-[#6b4f1f]/65 border-[#e5bd67] text-[#fff6e0]'
                        : 'bg-[#17120d] border-[#c4a058]/22 text-[#a89b87] hover:border-[#c4a058]/60 hover:text-[#f3ead8]'
                    }`}
                  >
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          engine.bankRenameTab(idx, tabNameDraft);
                          setEditingTab(null);
                        }}
                        className="p-0.5"
                      >
                        <input
                          autoFocus
                          value={tabNameDraft}
                          onChange={(e) => setTabNameDraft(e.target.value)}
                          onBlur={() => {
                            engine.bankRenameTab(idx, tabNameDraft);
                            setEditingTab(null);
                          }}
                          maxLength={14}
                          className="w-20 px-1.5 py-0.5 text-[10.5px] bg-[#0e0a07] text-[#fff6e0] rounded border border-[#e5bd67]"
                        />
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setTab(idx);
                          engine.setTransferPrefs({ lastBankTab: idx });
                        }}
                        className="px-2.5 py-1 text-[11px] font-medium flex items-center gap-1 whitespace-nowrap"
                      >
                        <span>{save.bankTabNames[idx] ?? `Tab ${idx + 1}`}</span>
                        <span className="font-mono text-[9.5px] opacity-70 tabular-nums">{items.length}</span>
                      </button>
                    )}
                    {active && !isEditing && (
                      <div className="flex items-center pr-1 gap-0.5 opacity-80">
                        <button
                          type="button"
                          title="Rename tab"
                          onClick={() => {
                            setTabNameDraft(save.bankTabNames[idx] ?? `Tab ${idx + 1}`);
                            setEditingTab(idx);
                          }}
                          className="p-0.5 hover:text-[#ffd86b]"
                        >
                          <Pencil size={10} />
                        </button>
                        {idx > 0 && (
                          <button
                            type="button"
                            title="Move tab left"
                            onClick={() => {
                              engine.bankMoveTab(idx, idx - 1);
                              setTab(idx - 1);
                            }}
                            className="p-0.5 hover:text-[#ffd86b]"
                          >
                            <ArrowLeft size={10} />
                          </button>
                        )}
                        {idx < save.bankTabs.length - 1 && (
                          <button
                            type="button"
                            title="Move tab right"
                            onClick={() => {
                              engine.bankMoveTab(idx, idx + 1);
                              setTab(idx + 1);
                            }}
                            className="p-0.5 hover:text-[#ffd86b]"
                          >
                            <ArrowRight size={10} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Search + Category + Sort Row */}
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="relative flex-1 min-w-[160px]">
                <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-[#948875]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search vault items..."
                  className="w-full pl-7 pr-2 py-1 text-[11px] rounded bg-[#110d09] border border-[#c4a058]/28 text-[#f3ead8] placeholder:text-[#7e7262] focus:border-[#e5bd67] outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setSearchAllTabs((v) => !v)}
                className={`px-2 py-1 rounded text-[10.5px] border transition-colors whitespace-nowrap ${
                  searchAllTabs
                    ? 'bg-[#4f3a18]/65 border-[#d6b261] text-[#ffe9b5]'
                    : 'bg-[#17120d] border-[#c4a058]/22 text-[#a89b87]'
                }`}
              >
                {searchAllTabs ? 'All Tabs' : 'This Tab'}
              </button>
              <div className="flex items-center gap-1">
                <ArrowUpDown size={11} className="text-[#9e927f]" />
                <select
                  value={sortMode}
                  onChange={(e) => {
                    const m = e.target.value as ItemSortMode;
                    setSortMode(m);
                    engine.bankSortTab(tab, m);
                  }}
                  aria-label="Sort bank tab"
                  className="bg-[#110d09] border border-[#c4a058]/28 rounded px-2 py-1 text-[10.5px] text-[#f3ead8]"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      Sort: {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setLockMode((v) => !v)}
                className={`px-2 py-1 rounded text-[10.5px] border flex items-center gap-1 transition-colors whitespace-nowrap ${
                  lockMode
                    ? 'bg-[#6e4c14]/70 border-[#f5ca56] text-[#fff6d6]'
                    : 'bg-[#17120d] border-[#c4a058]/22 text-[#a89b87] hover:text-[#f3ead8]'
                }`}
              >
                {lockMode ? <Lock size={11} /> : <Unlock size={11} />}
                {lockMode ? 'Locking' : 'Lock'}
              </button>
            </div>

            {/* Category Filter Links */}
            <div className="flex items-center gap-1 flex-wrap">
              {CATEGORY_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCatFilter(f.id)}
                  className={`px-2 py-0.5 rounded text-[10px] border transition-colors ${
                    catFilter === f.id
                      ? 'bg-[#5c431b]/70 border-[#d9b462] text-[#fff2cc]'
                      : 'border-transparent text-[#9e927f] hover:text-[#f3ead8] hover:bg-[#221a12]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Vault Item Grid */}
            <div className="flex-1 min-h-[210px] overflow-y-auto rpg-scroll rpg-panel-inset rounded p-2">
              {sortedPreviewItems.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-[#8f826f] py-10">
                  {search || catFilter !== 'all' ? 'No vault items match your filter.' : 'This tab is empty. Drag items here or deposit from your pack.'}
                </div>
              ) : (
                <div className={`grid ${compact ? 'grid-cols-6 sm:grid-cols-8 md:grid-cols-9 gap-1' : 'grid-cols-5 sm:grid-cols-7 md:grid-cols-8 gap-1.5'}`}>
                  {sortedPreviewItems.map((entry) => {
                    const def = ITEMS[entry.itemId];
                    if (!def) return null;
                    const rHex = RARITY_HEX[def.rarity];
                    const isLocked = lockedBank.has(entry.itemId);
                    const invCount = countInInventory(save, entry.itemId, true);
                    return (
                      <button
                        key={`${entry.tabIdx}_${entry.stackIdx}_${entry.itemId}`}
                        type="button"
                        draggable
                        onDragStart={() => setDragItem({ fromTab: entry.tabIdx, stackIdx: entry.stackIdx })}
                        onClick={() => {
                          if (lockMode) {
                            engine.toggleLockBankItem(entry.itemId);
                          } else {
                            engine.bankWithdraw(entry.tabIdx, entry.stackIdx, qtyMode, asNote);
                          }
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          onTooltip(null);
                          const canNote = engine.canItemBeNoted(def.id);
                          onContextMenu({
                            x: e.clientX,
                            y: e.clientY,
                            title: def.name,
                            qtyConfig: {
                              title: def.name,
                              subtitle: `${CATEGORY_LABEL[def.category]} · ${isLocked ? 'Locked in vault' : 'In vault'}`,
                              ownedCount: entry.qty,
                              verb: 'Withdraw',
                              onExecuteQty: (q) => engine.bankWithdraw(entry.tabIdx, entry.stackIdx, q, asNote),
                            },
                            actions: [
                              ...(canNote
                                ? [
                                    {
                                      label: `Withdraw as Note (${qtyMode === 'all' ? 'All' : `×${qtyMode}`})`,
                                      onSelect: () => engine.bankWithdraw(entry.tabIdx, entry.stackIdx, qtyMode, true),
                                    },
                                  ]
                                : []),
                              {
                                label: isLocked ? 'Unlock in Vault' : 'Lock in Vault',
                                onSelect: () => engine.toggleLockBankItem(def.id),
                              },
                              {
                                label: 'Inspect 3D',
                                onSelect: () => onInspect3D(def.id),
                              },
                              {
                                label: 'Examine',
                                onSelect: () => engine.addLog('game', `${def.name}: ${def.description}`),
                              },
                            ],
                          });
                        }}
                        onMouseEnter={(e) =>
                          onTooltip({
                            itemId: def.id,
                            qty: entry.qty,
                            locked: isLocked,
                            x: e.clientX,
                            y: e.clientY,
                            contextHint: lockMode
                              ? 'Click to toggle vault lock'
                              : `Click: Withdraw ${qtyMode === 'all' ? 'All' : `×${qtyMode}`}${asNote ? ' (Noted)' : ''} · Right-click: More`,
                          })
                        }
                        onMouseMove={(e) =>
                          onTooltip({
                            itemId: def.id,
                            qty: entry.qty,
                            locked: isLocked,
                            x: e.clientX,
                            y: e.clientY,
                            contextHint: lockMode
                              ? 'Click to toggle vault lock'
                              : `Click: Withdraw ${qtyMode === 'all' ? 'All' : `×${qtyMode}`}${asNote ? ' (Noted)' : ''} · Right-click: More`,
                          })
                        }
                        onMouseLeave={() => onTooltip(null)}
                        className={`relative rounded flex flex-col items-center justify-center transition-all hover:brightness-115 active:scale-95 ${
                          compact ? 'h-12 p-1' : 'h-14 p-1'
                        }`}
                        style={{
                          background: 'linear-gradient(180deg, #271f17 0%, #15100b 100%)',
                          border: `1px solid ${isLocked ? '#f5ca56' : `${rHex}66`}`,
                          boxShadow: `inset 0 1px 0 rgba(255,245,215,0.08)`,
                        }}
                      >
                        {isLocked && <Lock size={9} className="absolute top-0.5 right-0.5 text-[#f5ca56]" />}
                        {invCount > 0 && !isLocked && (
                          <span className="absolute top-0.5 right-1 text-[8px] font-mono text-[#7ce0a5] tabular-nums">
                            {invCount > 99 ? '99+' : invCount}
                          </span>
                        )}
                        <span className="absolute top-0.5 left-1 text-[8.5px] font-mono font-bold text-[#ffd86b] tabular-nums">
                          {formatNumber(entry.qty)}
                        </span>
                        <ItemIcon
                          icon={def.icon}
                          color={def.color}
                          secondaryColor={def.secondaryColor}
                          rarity={def.rarity}
                          itemId={def.id}
                          size={compact ? 22 : 26}
                        />
                        {search && searchAllTabs && (
                          <span className="text-[7.5px] text-[#a89b87] truncate w-full text-center mt-0.5">
                            {save.bankTabNames[entry.tabIdx]}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom Controls: Qty Bar + Note Toggle + Bulk Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <QuantityBar
                  value={qtyMode}
                  onChange={handleQtyChange}
                  customAmount={customQty}
                  onCustomChange={handleCustomQtyChange}
                  label="Qty"
                  compact
                />
                <button
                  type="button"
                  onClick={() => setAsNote((v) => !v)}
                  className={`px-2 py-0.5 rounded text-[10.5px] border flex items-center gap-1 transition-colors whitespace-nowrap ${
                    asNote
                      ? 'bg-[#6b4f1f]/75 border-[#e5bd67] text-[#fff6d6]'
                      : 'bg-[#17120d] border-[#c4a058]/24 text-[#b8aa93] hover:text-[#f3ead8]'
                  }`}
                >
                  <ScrollText size={11} />
                  {asNote ? 'Note: On' : 'Note: Off'}
                </button>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    onConfirm({
                      title: 'Withdraw Entire Tab?',
                      message: `Withdraw as many unlocked items as fit from "${save.bankTabNames[tab]}"${asNote ? ' as bank notes' : ''}?`,
                      confirmLabel: 'Withdraw All',
                      onConfirm: () => engine.bankWithdrawAllFromTab(tab, asNote),
                    });
                  }}
                  className="rpg-btn px-2.5 py-1 rounded text-[10.5px]"
                >
                  Withdraw Tab
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Backpack Mirror for Instant Depositing */}
          <div className="w-full lg:w-[276px] shrink-0 flex flex-col p-3.5 gap-2.5 bg-[#16110c]/70">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-bold text-[#f5e1af]">Your Pack</span>
              <span className="font-mono text-[10.5px] text-[#a89b87] tabular-nums">{28 - engine.freeSlots()}/28</span>
            </div>

            <div className="grid grid-cols-7 lg:grid-cols-4 gap-1 overflow-y-auto rpg-scroll">
              {save.inventory.map((slot, idx) => {
                const isLocked = lockedPack.has(idx);
                const isFav = favPack.has(idx);
                if (!slot) {
                  return (
                    <div
                      key={idx}
                      className="h-12 rounded border border-[#c4a058]/10 bg-[#100c08]/70"
                    />
                  );
                }
                const def = ITEMS[slot.itemId];
                if (!def) return null;
                const rHex = RARITY_HEX[def.rarity];
                const bankQty = countInBank(save, def.id);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => engine.bankDeposit(idx, tab, qtyMode)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      onTooltip(null);
                      const totalAvail = countInInventory(save, def.id, true);
                      onContextMenu({
                        x: e.clientX,
                        y: e.clientY,
                        title: def.name,
                        qtyConfig: {
                          title: def.name,
                          subtitle: `${CATEGORY_LABEL[def.category]} · ${bankQty.toLocaleString()} in vault`,
                          ownedCount: totalAvail,
                          verb: 'Deposit',
                          onExecuteQty: (q) => engine.bankDeposit(idx, tab, q),
                        },
                        actions: [
                          {
                            label: isFav ? 'Remove Favorite' : 'Mark Favorite',
                            onSelect: () => engine.toggleFavoriteSlot(idx),
                          },
                          {
                            label: isLocked ? 'Unlock Slot' : 'Lock Slot',
                            onSelect: () => engine.toggleLockSlot(idx),
                          },
                          {
                            label: 'Inspect 3D',
                            onSelect: () => onInspect3D(def.id),
                          },
                        ],
                      });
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
                        contextHint: `Click: Deposit ${qtyMode === 'all' ? 'All' : `×${qtyMode}`} · In vault: ${formatNumber(bankQty)}`,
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
                        contextHint: `Click: Deposit ${qtyMode === 'all' ? 'All' : `×${qtyMode}`} · In vault: ${formatNumber(bankQty)}`,
                      })
                    }
                    onMouseLeave={() => onTooltip(null)}
                    className="relative h-12 rounded flex items-center justify-center transition-all hover:brightness-115 active:scale-95"
                    style={{
                      background: 'linear-gradient(180deg, #251d15 0%, #140f0b 100%)',
                      border: `1px solid ${isLocked ? '#f5ca56' : isFav ? '#e5c158aa' : `${rHex}55`}`,
                    }}
                  >
                    {slot.qty > 1 && (
                      <span className="absolute top-0.5 left-1 text-[8.5px] font-mono font-bold text-[#ffd86b] tabular-nums">
                        {formatNumber(slot.qty)}
                      </span>
                    )}
                    {isLocked && <Lock size={8} className="absolute top-0.5 right-0.5 text-[#f5ca56]" />}
                    {!isLocked && isFav && <BookmarkCheck size={8} className="absolute top-0.5 right-0.5 text-[#ffd86b]" />}
                    <ItemIcon
                      icon={def.icon}
                      color={def.color}
                      secondaryColor={def.secondaryColor}
                      rarity={def.rarity}
                      itemId={def.id}
                      noted={slot.noted}
                      size={24}
                    />
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5 pt-1 border-t border-[#c4a058]/16 mt-auto">
              <button
                type="button"
                onClick={() => engine.bankDepositAllInventory(true)}
                className="w-full rpg-btn-primary py-1.5 rounded text-[11px] flex items-center justify-center gap-1"
              >
                <ShieldCheck size={12} /> Deposit Except Fav/Lock
              </button>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => engine.bankDepositAllInventory(false)}
                  className="rpg-btn py-1.5 rounded text-[10.5px] flex items-center justify-center gap-1"
                >
                  <Trash2 size={11} /> Deposit Pack
                </button>
                <button
                  type="button"
                  onClick={() => engine.bankDepositWornGear()}
                  className="rpg-btn py-1.5 rounded text-[10.5px]"
                >
                  Deposit Worn
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
