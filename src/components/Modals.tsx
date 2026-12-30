import React, { useState } from 'react';
import { Compass, Download, MapPin, Search, Upload, X } from 'lucide-react';
import { ESTATE_UPGRADES, GameEngine } from '../game/gameEngine';
import {
  EngineSnapshot,
  ItemCategory,
  ModalState,
  ProductionCategory,
  RegionId,
  TransferQtyMode,
} from '../game/types';
import { ENEMIES, getDynamicNpcPrefix, NPCS, SHOPS } from '../game/data/npcsAndEnemies';
import { ITEMS } from '../game/data/items';
import { RARITY_HEX } from '../game/data/itemDatabase';
import { RECIPES } from '../game/data/recipes';
import { DIARIES } from '../game/data/diaries';
import { CLUE_BY_ID } from '../game/data/clues';
import { COLLECTION_LOG_ITEMS, getRepTier, PET_ORDER, PETS, TOWN_ORDER, TOWNS } from '../game/data/collections';
import { DUNGEON_REGIONS, OVERWORLD_REGIONS, REGIONS, ROADS, WORLD_OBJECTS } from '../game/data/worldData';
import { SKILLS } from '../game/data/skills';
import { exportSaveJson, importSaveJson, listSaveSlots, loadGame } from '../game/saveSystem';
import { formatDuration, progressToNextLevel } from '../game/xp';
import { ItemIcon } from './IconGlyph';
import { SettingsModal } from './SettingsModal';
import { BankModal } from './BankModal';
import { ItemTooltipRequest } from './ItemTooltip';
import { QuantityBar } from './QuantityControls';
import { ItemContextMenu, RichContextMenuState } from './ItemContextMenu';

interface ModalsProps {
  engine: GameEngine;
  snapshot: EngineSnapshot;
  modal: ModalState;
  closeModal: () => void;
  openModal: (m: ModalState) => void;
  onReturnToTitle: () => void;
  onTooltip: (req: ItemTooltipRequest | null) => void;
  onContextMenu: (menu: RichContextMenuState) => void;
  onInspect3D: (itemId: string) => void;
  onConfirm: (opts: { title: string; message: string; confirmLabel?: string; danger?: boolean; onConfirm: () => void }) => void;
}

const ModalFrame: React.FC<{ title: string; subtitle?: string; onClose: () => void; wide?: boolean; children: React.ReactNode }> = ({
  title,
  subtitle,
  onClose,
  wide,
  children,
}) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4" onClick={onClose}>
    <div
      onClick={(e) => e.stopPropagation()}
      className={`rpg-panel rounded-lg w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[84vh] flex flex-col overflow-hidden`}
    >
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#c4a058]/25 bg-[#1a1510]">
        <div>
          <h2 className="font-display text-lg text-[#f7ebd2]">{title}</h2>
          {subtitle && <p className="text-xs text-[#a89b87]">{subtitle}</p>}
        </div>
        <button onClick={onClose} className="text-[#a89b87] hover:text-[#f7ebd2] p-1 rounded">
          <X size={18} />
        </button>
      </div>
      <div className="p-5 overflow-y-auto rpg-scroll">{children}</div>
    </div>
  </div>
);

export const Modals: React.FC<ModalsProps> = ({
  engine,
  snapshot,
  modal,
  closeModal,
  openModal,
  onReturnToTitle,
  onTooltip,
  onContextMenu,
  onInspect3D,
  onConfirm,
}) => {
  const [codexTab, setCodexTab] = useState<'diaries' | 'collection' | 'bestiary' | 'reputation'>(modal.codexTab ?? 'diaries');
  const [prodCat, setProdCat] = useState<ProductionCategory>(modal.productionCategory ?? 'smithing');
  const [prodSearch, setProdSearch] = useState('');
  const [craftableOnly, setCraftableOnly] = useState(false);
  const [prodQty, setProdQty] = useState<TransferQtyMode>(1);
  const [shopTab, setShopTab] = useState<'buy' | 'sell'>('buy');
  const [shopSearch, setShopSearch] = useState('');
  const [shopFilter, setShopFilter] = useState<'all' | 'gear' | 'food' | 'potions' | 'craft'>('all');
  const [shopQty, setShopQty] = useState<TransferQtyMode>(() =>
    snapshot.save.settings.rememberLastQty !== false && snapshot.save.lastTransferQty !== undefined
      ? snapshot.save.lastTransferQty
      : snapshot.save.settings.defaultTransferQty ?? 1
  );
  const [customQty, setCustomQty] = useState<number>(snapshot.save.customQtyAmount ?? 20);
  const [importError, setImportError] = useState<string | null>(null);
  const { save, levels } = snapshot;

  const updateSharedQty = (q: TransferQtyMode) => {
    setShopQty(q);
    engine.setTransferPrefs({ lastTransferQty: q });
  };
  const updateSharedCustom = (n: number) => {
    setCustomQty(n);
    engine.setTransferPrefs({ customQtyAmount: n });
  };

  const matchShopCat = (cat: ItemCategory, filter: typeof shopFilter): boolean => {
    if (filter === 'all') return true;
    if (filter === 'gear') return cat === 'weapon' || cat === 'armour' || cat === 'tool' || cat === 'ammo' || cat === 'jewellery';
    if (filter === 'food') return cat === 'food';
    if (filter === 'potions') return cat === 'potion';
    if (filter === 'craft') return cat === 'resource' || cat === 'rune' || cat === 'seed' || cat === 'gem';
    return true;
  };

  // Keep local production/codex tab synced when modal changes
  React.useEffect(() => {
    if (modal.type === 'production' && modal.productionCategory) {
      setProdCat(modal.productionCategory);
    }
    if (modal.type === 'codex' && modal.codexTab) {
      setCodexTab(modal.codexTab);
    }
  }, [modal.type, modal.productionCategory, modal.codexTab]);

  if (modal.type === 'none') return null;

  // === DIALOGUE ===
  if (modal.type === 'dialogue' && modal.npcId) {
    const npc = NPCS[modal.npcId];
    if (!npc) return null;
    const node = npc.dialogue[modal.dialogueNodeId ?? npc.dialogueRoot] ?? npc.dialogue[npc.dialogueRoot];
    const options = node.options.filter((opt) => {
      if (!opt.requireQuestStage) return true;
      const rq = opt.requireQuestStage;
      const st = save.quests[rq.questId];
      if (rq.stage === 0) return !st?.started && !st?.completed;
      if (rq.stage === 1) return Boolean(st?.started && !st.completed);
      return true;
    });

    return (
      <div className="fixed inset-x-0 bottom-24 z-40 flex justify-center px-4 pointer-events-none">
        <div className="pointer-events-auto rpg-panel rounded-lg w-full max-w-2xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-4 border-b border-[#c4a058]/20 pb-2.5">
            <div>
              <h3 className="font-display text-lg text-[#f7d86e]">{node.speaker}</h3>
              <span className="text-xs text-[#9e927f]">{npc.title}</span>
            </div>
            <button onClick={closeModal} className="text-[#9e927f] hover:text-[#f3ead8]"><X size={16} /></button>
          </div>
          <p className="text-sm leading-relaxed text-[#ece1cb]">
            {!modal.dialogueNodeId && (() => {
              const townKey = REGIONS[save.region]?.id === 'whispering_woods' ? 'oakhaven' : REGIONS[save.region]?.id;
              const repPts = (save.reputation as Record<string, number> | undefined)?.[townKey] ?? 0;
              const prefix = getDynamicNpcPrefix(
                npc.id,
                save.playerName,
                save.questPoints,
                snapshot.totalLevel,
                repPts,
                save.estate.built,
                snapshot.dayPhase
              );
              return prefix ? <span className="text-[#f5d26a] font-medium mr-1">{prefix}</span> : null;
            })()}
            {node.text}
          </p>
          <div className="flex flex-wrap gap-2">
            {options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (opt.nextId) {
                    openModal({ ...modal, dialogueNodeId: opt.nextId });
                    return;
                  }
                  const a = opt.action;
                  if (!a || a.type === 'close') {
                    closeModal();
                  } else if (a.type === 'open_shop') {
                    openModal({ type: 'shop', shopId: a.shopId });
                  } else if (a.type === 'open_bank') {
                    openModal({ type: 'bank' });
                  } else if (a.type === 'open_production') {
                    openModal({ type: 'production', productionCategory: a.category });
                  } else if (a.type === 'open_slayer') {
                    openModal({ type: 'slayer' });
                  } else if (a.type === 'heal_full') {
                    engine.save.hp = snapshot.maxHp;
                    engine.save.prayerPoints = snapshot.maxPrayer;
                    engine.addLog('game', `${npc.name} restores your vitality and Prayer.`);
                    engine.emit(true);
                    closeModal();
                  } else if (a.type === 'quest_accept') {
                    engine.acceptQuest(a.questId);
                    closeModal();
                  } else if (a.type === 'quest_turnin') {
                    engine.turnInQuest(a.questId);
                    closeModal();
                  } else if (a.type === 'teleport') {
                    engine.teleportTo(a.region, a.x, a.z);
                    closeModal();
                  }
                }}
                className="rpg-btn px-3.5 py-2 rounded text-xs font-medium"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // === BANK ===
  if (modal.type === 'bank') {
    return (
      <BankModal
        engine={engine}
        snapshot={snapshot}
        onClose={closeModal}
        onTooltip={onTooltip}
        onContextMenu={onContextMenu}
        onInspect3D={onInspect3D}
        onConfirm={onConfirm}
      />
    );
  }

  // === SHOP ===
  if (modal.type === 'shop' && modal.shopId) {
    const shop = SHOPS[modal.shopId];
    if (!shop) return null;
    const coins = engine.countItem('coins');
    const discPct = engine.getShopDiscountPct(shop.id);
    const qLower = shopSearch.trim().toLowerCase();
    const confirmLarge = save.settings.confirmLargeTransactions !== false;

    const triggerBuy = (itemId: string, price: number, mode: TransferQtyMode) => {
      const def = ITEMS[itemId];
      if (!def) return;
      const estQty = mode === 'all' ? Math.max(1, Math.floor(coins / price)) : mode;
      const estTotal = estQty * price;
      if (confirmLarge && estTotal >= 2000 && coins >= price) {
        onConfirm({
          title: 'Confirm Large Purchase',
          message: `Buy ${mode === 'all' ? `up to ${estQty.toLocaleString()}` : estQty.toLocaleString()}× ${def.name} for approx. ${estTotal.toLocaleString()} gp?`,
          confirmLabel: 'Buy Now',
          onConfirm: () => engine.shopBuy(shop.id, itemId, mode),
        });
        return;
      }
      engine.shopBuy(shop.id, itemId, mode);
    };

    const triggerSell = (invIdx: number, mode: TransferQtyMode) => {
      const slot = save.inventory[invIdx];
      if (!slot) return;
      const def = ITEMS[slot.itemId];
      if (!def) return;
      const earnEach = Math.max(1, Math.floor(def.value * (shop.buyMultiplier + discPct * 0.004)));
      const estQty = mode === 'all' ? slot.qty : Math.min(slot.qty, mode);
      const isRare = def.rarity === 'rare' || def.rarity === 'epic' || def.rarity === 'relic';
      if (confirmLarge && (earnEach * estQty >= 2000 || isRare)) {
        onConfirm({
          title: isRare ? 'Sell Rare Item?' : 'Confirm Large Sale',
          message: `Sell ${estQty.toLocaleString()}× ${def.name} for approx. ${(earnEach * estQty).toLocaleString()} gp?`,
          confirmLabel: 'Sell Now',
          danger: isRare,
          onConfirm: () => engine.shopSell(shop.id, invIdx, mode),
        });
        return;
      }
      engine.shopSell(shop.id, invIdx, mode);
    };

    const buyStock = shop.stock.filter((entry) => {
      const def = ITEMS[entry.itemId];
      if (!def) return false;
      if (!matchShopCat(def.category, shopFilter)) return false;
      if (qLower && !def.name.toLowerCase().includes(qLower)) return false;
      return true;
    });

    const sellList = save.inventory
      .map((st, idx) => ({ st, idx }))
      .filter(({ st }) => {
        if (!st || st.itemId === 'coins') return false;
        const def = ITEMS[st.itemId];
        if (!def) return false;
        if (!matchShopCat(def.category, shopFilter)) return false;
        if (qLower && !def.name.toLowerCase().includes(qLower)) return false;
        return true;
      });

    return (
      <ModalFrame
        title={shop.name}
        subtitle={`${shop.ownerName} · Coins: ${coins.toLocaleString()} gp${discPct > 0 ? ` · ${discPct}% Standing Discount` : ''}`}
        wide
        onClose={() => {
          onTooltip(null);
          closeModal();
        }}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setShopTab('buy')}
                className={`px-3.5 py-1.5 text-xs rounded border ${shopTab === 'buy' ? 'bg-[#8f6a28]/55 border-[#e5bd67] text-[#fff6e0]' : 'rpg-panel-inset text-[#b8aa93]'}`}
              >
                Buy Stock
              </button>
              <button
                type="button"
                onClick={() => setShopTab('sell')}
                className={`px-3.5 py-1.5 text-xs rounded border ${shopTab === 'sell' ? 'bg-[#8f6a28]/55 border-[#e5bd67] text-[#fff6e0]' : 'rpg-panel-inset text-[#b8aa93]'}`}
              >
                Sell Pack ({Math.round((shop.buyMultiplier + discPct * 0.004) * 100)}%)
              </button>
            </div>
            <QuantityBar
              value={shopQty}
              onChange={updateSharedQty}
              customAmount={customQty}
              onCustomChange={updateSharedCustom}
              label="Qty"
              compact
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[160px]">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#948875]" />
              <input
                type="text"
                value={shopSearch}
                onChange={(e) => setShopSearch(e.target.value)}
                placeholder="Search items..."
                className="w-full pl-7 pr-2 py-1 text-xs rounded bg-[#110d09] border border-[#c4a058]/28 text-[#f3ead8] focus:outline-none focus:border-[#e5bd67]"
              />
            </div>
            <div className="flex gap-1">
              {(['all', 'gear', 'food', 'potions', 'craft'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setShopFilter(f)}
                  className={`px-2 py-1 text-[10.5px] capitalize rounded border ${
                    shopFilter === f ? 'bg-[#6b4f1f]/65 border-[#e5bd67] text-[#fff6e0]' : 'bg-[#15110c] border-[#c4a058]/20 text-[#9e927f]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {shopTab === 'buy' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {buyStock.length === 0 ? (
                <div className="col-span-full text-center text-xs text-[#8f826f] py-8">No matching stock available.</div>
              ) : (
                buyStock.map((entry) => {
                  const def = ITEMS[entry.itemId]!;
                  const price = Math.max(1, Math.round(def.value * (entry.priceMult ?? 1) * (1 - discPct / 100)));
                  const rHex = RARITY_HEX[def.rarity];
                  return (
                    <div
                      key={entry.itemId}
                      onMouseEnter={(e) =>
                        onTooltip({
                          itemId: def.id,
                          x: e.clientX,
                          y: e.clientY,
                          contextHint: `Price: ${price.toLocaleString()} gp each · Right-click for options`,
                        })
                      }
                      onMouseMove={(e) =>
                        onTooltip({
                          itemId: def.id,
                          x: e.clientX,
                          y: e.clientY,
                          contextHint: `Price: ${price.toLocaleString()} gp each · Right-click for options`,
                        })
                      }
                      onMouseLeave={() => onTooltip(null)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        onTooltip(null);
                        onContextMenu({
                          x: e.clientX,
                          y: e.clientY,
                          title: def.name,
                          qtyConfig: {
                            title: def.name,
                            subtitle: `${price.toLocaleString()} gp each`,
                            ownedCount: Math.max(1, Math.floor(coins / price)),
                            verb: 'Buy',
                            onExecuteQty: (q) => triggerBuy(def.id, price, q),
                          },
                          actions: [
                            { label: 'Inspect 3D', onSelect: () => onInspect3D(def.id) },
                            { label: 'Examine', onSelect: () => engine.addLog('game', `${def.name}: ${def.description}`) },
                          ],
                        });
                      }}
                      className="rpg-panel-inset rounded p-2.5 flex items-center justify-between gap-2 transition-colors hover:border-[#e5bd67]/55"
                      style={{ borderColor: `${rHex}44` }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ItemIcon icon={def.icon} color={def.color} secondaryColor={def.secondaryColor} rarity={def.rarity} itemId={def.id} size={26} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#f3ead8] truncate">{def.name}</div>
                          <div className="text-[10px] font-mono text-[#f2c866] tabular-nums">{price.toLocaleString()} gp</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => triggerBuy(def.id, price, shopQty)}
                        className="rpg-btn-primary px-2.5 py-1 rounded text-[11px] shrink-0 font-mono tabular-nums"
                      >
                        Buy {shopQty === 'all' ? 'Max' : `×${shopQty}`}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {sellList.length === 0 ? (
                <div className="col-span-full text-center text-xs text-[#8f826f] py-8">No matching items to sell in your pack.</div>
              ) : (
                sellList.map(({ st, idx }) => {
                  if (!st) return null;
                  const def = ITEMS[st.itemId]!;
                  const earn = Math.max(1, Math.floor(def.value * (shop.buyMultiplier + discPct * 0.004)));
                  const isLocked = (save.lockedSlots ?? []).includes(idx);
                  const rHex = RARITY_HEX[def.rarity];
                  return (
                    <div
                      key={idx}
                      onMouseEnter={(e) =>
                        onTooltip({
                          itemId: def.id,
                          qty: st.qty,
                          noted: st.noted,
                          locked: isLocked,
                          x: e.clientX,
                          y: e.clientY,
                          contextHint: isLocked ? 'Locked — unlock to sell' : `Sells for ${earn.toLocaleString()} gp each`,
                        })
                      }
                      onMouseMove={(e) =>
                        onTooltip({
                          itemId: def.id,
                          qty: st.qty,
                          noted: st.noted,
                          locked: isLocked,
                          x: e.clientX,
                          y: e.clientY,
                          contextHint: isLocked ? 'Locked — unlock to sell' : `Sells for ${earn.toLocaleString()} gp each`,
                        })
                      }
                      onMouseLeave={() => onTooltip(null)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        onTooltip(null);
                        onContextMenu({
                          x: e.clientX,
                          y: e.clientY,
                          title: def.name,
                          qtyConfig: isLocked ? undefined : {
                            title: def.name,
                            subtitle: `+${earn.toLocaleString()} gp each`,
                            ownedCount: st.qty,
                            verb: 'Sell',
                            onExecuteQty: (q) => triggerSell(idx, q),
                          },
                          actions: [
                            { label: 'Inspect 3D', onSelect: () => onInspect3D(def.id) },
                            { label: isLocked ? 'Unlock Slot' : 'Lock Slot', onSelect: () => engine.toggleLockSlot(idx) },
                          ],
                        });
                      }}
                      className="rpg-panel-inset rounded p-2.5 flex items-center justify-between gap-2"
                      style={{ borderColor: isLocked ? '#f5ca56' : `${rHex}44` }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ItemIcon icon={def.icon} color={def.color} secondaryColor={def.secondaryColor} rarity={def.rarity} itemId={def.id} noted={st.noted} size={24} />
                        <div className="min-w-0">
                          <div className="text-xs text-[#f3ead8] truncate">
                            {def.name} <span className="font-mono text-[#ffd86b]">×{st.qty}</span>
                          </div>
                          <div className="text-[10px] font-mono text-[#7ce0a5] tabular-nums">+{earn.toLocaleString()} gp each</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => triggerSell(idx, shopQty)}
                        className="rpg-btn px-2.5 py-1 rounded text-[11px] shrink-0 font-mono tabular-nums disabled:opacity-45"
                      >
                        {isLocked ? 'Locked' : `Sell ${shopQty === 'all' ? 'All' : `×${Math.min(st.qty, shopQty)}`}`}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </ModalFrame>
    );
  }

  // === PRODUCTION / CRAFTING ===
  if (modal.type === 'production') {
    const categories: ProductionCategory[] = ['smelting', 'smithing', 'cooking', 'fletching', 'crafting', 'herblore', 'runecrafting', 'construction'];
    const pQuery = prodSearch.trim().toLowerCase();
    const filtered = RECIPES.filter((r) => {
      if (r.category !== prodCat) return false;
      if (pQuery && !r.name.toLowerCase().includes(pQuery) && !(ITEMS[r.output.itemId]?.name.toLowerCase().includes(pQuery))) {
        return false;
      }
      if (craftableOnly) {
        const lvlOk = levels[r.skill] >= r.level;
        const matsOk = r.inputs.every((inp) => engine.countItem(inp.itemId) >= inp.qty);
        if (!lvlOk || !matsOk) return false;
      }
      return true;
    });

    return (
      <ModalFrame
        title="Artisan Workshop"
        subtitle="Combine gathered materials into weapons, food, potions, runes, and planks"
        wide
        onClose={() => {
          onTooltip(null);
          closeModal();
        }}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setProdCat(c)}
                className={`px-3 py-1 text-xs capitalize rounded border ${prodCat === c ? 'bg-[#8f6a28]/55 border-[#e5bd67] text-[#fff6e0]' : 'rpg-panel-inset text-[#b8aa93]'}`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <div className="relative flex-1">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#948875]" />
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Search recipes..."
                  className="w-full pl-7 pr-2 py-1 text-xs rounded bg-[#110d09] border border-[#c4a058]/28 text-[#f3ead8] focus:outline-none focus:border-[#e5bd67]"
                />
              </div>
              <label className="flex items-center gap-1.5 text-[11px] text-[#d9cbb0] cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={craftableOnly}
                  onChange={(e) => setCraftableOnly(e.target.checked)}
                  className="accent-[#d4a84f]"
                />
                Craftable Only
              </label>
            </div>
            <QuantityBar
              value={prodQty}
              onChange={setProdQty}
              customAmount={customQty}
              onCustomChange={updateSharedCustom}
              label="Batch"
              compact
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {filtered.length === 0 ? (
              <div className="col-span-full text-center text-xs text-[#8f826f] py-8">No matching recipes found.</div>
            ) : (
              filtered.map((r) => {
                const lvlOk = levels[r.skill] >= r.level;
                const maxCraftable = r.inputs.reduce(
                  (m, inp) => Math.min(m, Math.floor(engine.countItem(inp.itemId) / Math.max(1, inp.qty))),
                  999
                );
                const matsOk = maxCraftable >= 1;
                const outDef = ITEMS[r.output.itemId];
                const altarBonus = r.category === 'runecrafting' && engine.isNearMatchingAltar(r.altarElement);
                const batchCount = prodQty === 'all' ? Math.max(1, maxCraftable) : Math.max(1, Math.min(999, Math.floor(prodQty)));
                const xpBatch = (altarBonus ? Math.round(r.xp * 1.25) : r.xp) * Math.min(batchCount, Math.max(1, maxCraftable));
                return (
                  <div key={r.id} className="rpg-panel-inset rounded p-3 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="flex items-center gap-2.5 min-w-0 cursor-pointer"
                        onMouseEnter={(e) =>
                          outDef &&
                          onTooltip({
                            itemId: outDef.id,
                            qty: r.output.qty * (altarBonus ? 2 : 1),
                            x: e.clientX,
                            y: e.clientY,
                            contextHint: `Yields +${altarBonus ? Math.round(r.xp * 1.25) : r.xp} ${SKILLS[r.skill].name} XP each`,
                          })
                        }
                        onMouseMove={(e) =>
                          outDef &&
                          onTooltip({
                            itemId: outDef.id,
                            qty: r.output.qty * (altarBonus ? 2 : 1),
                            x: e.clientX,
                            y: e.clientY,
                            contextHint: `Yields +${altarBonus ? Math.round(r.xp * 1.25) : r.xp} ${SKILLS[r.skill].name} XP each`,
                          })
                        }
                        onMouseLeave={() => onTooltip(null)}
                        onClick={() => outDef && onInspect3D(outDef.id)}
                      >
                        {outDef && (
                          <ItemIcon
                            icon={outDef.icon}
                            color={outDef.color}
                            secondaryColor={outDef.secondaryColor}
                            rarity={outDef.rarity}
                            itemId={outDef.id}
                            size={26}
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-semibold text-[#f3ead8] truncate">{r.name}</span>
                            {altarBonus && (
                              <span className="text-[9px] font-mono text-[#8fe4ff]">×2 Altar</span>
                            )}
                          </div>
                          <div className={`text-[10px] ${lvlOk ? 'text-[#a89b87]' : 'text-[#ef7a70]'}`}>
                            Lv {r.level} {SKILLS[r.skill].name} · +{r.xp} XP
                          </div>
                        </div>
                      </div>
                      {matsOk && (
                        <span className="text-[9.5px] font-mono text-[#7ce0a5] shrink-0 tabular-nums">Max {maxCraftable}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] font-mono tabular-nums">
                      {r.inputs.map((inp) => {
                        const have = engine.countItem(inp.itemId);
                        const ok = have >= inp.qty;
                        const iDef = ITEMS[inp.itemId];
                        return (
                          <span
                            key={inp.itemId}
                            onMouseEnter={(e) =>
                              iDef &&
                              onTooltip({
                                itemId: iDef.id,
                                qty: inp.qty,
                                x: e.clientX,
                                y: e.clientY,
                                contextHint: `Ingredient: have ${have} / need ${inp.qty}`,
                              })
                            }
                            onMouseLeave={() => onTooltip(null)}
                            className={`cursor-help ${ok ? 'text-[#7ce0a5]' : 'text-[#ef7a70]'}`}
                          >
                            {iDef?.name ?? inp.itemId}: {have}/{inp.qty}
                          </span>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-[9.5px] font-mono text-[#9e927f] tabular-nums">
                        {matsOk ? `+${xpBatch.toLocaleString()} XP` : 'Missing mats'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={!lvlOk || !matsOk}
                          onClick={() => engine.craftRecipeBatch(r.id, prodQty === 'all' ? 999 : batchCount)}
                          className="rpg-btn-primary px-2.5 py-1 rounded text-[11px] font-mono tabular-nums"
                        >
                          Craft {prodQty === 'all' ? 'All' : `×${batchCount}`}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </ModalFrame>
    );
  }

  // === ESTATE / CONSTRUCTION ===
  if (modal.type === 'estate') {
    const planks = engine.countItem('plank');
    const coins = engine.countItem('coins');
    return (
      <ModalFrame title="Oakhaven Estate" subtitle={`Construction Lv ${levels.construction} · ${planks} Planks · ${coins.toLocaleString()} gp`} onClose={closeModal}>
        <div className="space-y-2.5">
          {ESTATE_UPGRADES.map((up) => {
            const built = save.estate[up.key];
            const canBuild = !built && levels.construction >= up.level && planks >= up.planks && coins >= up.coins;
            return (
              <div key={up.key} className="rpg-panel-inset rounded p-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#f7ebd2]">{up.name}</div>
                  <div className="text-[11px] text-[#a89b87]">{up.desc}</div>
                  <div className="text-[10px] font-mono text-[#c9b48a] mt-0.5">
                    Lv {up.level} · {up.planks} Planks · {up.coins} gp · +{up.xp} XP
                  </div>
                </div>
                {built ? (
                  <span className="text-xs font-semibold text-[#66e0a3] shrink-0">Built</span>
                ) : (
                  <button disabled={!canBuild} onClick={() => engine.buildEstateUpgrade(up.key)} className="rpg-btn-primary px-3 py-1.5 rounded text-xs shrink-0">
                    Build
                  </button>
                )}
              </div>
            );
          })}
          <div className="pt-2 border-t border-[#c4a058]/20 flex flex-wrap gap-2">
            <button onClick={() => openModal({ type: 'production', productionCategory: 'construction' })} className="rpg-btn px-3 py-1.5 rounded text-xs">Saw Oak Planks</button>
            {save.estate.storage && (
              <button onClick={() => openModal({ type: 'bank' })} className="rpg-btn px-3 py-1.5 rounded text-xs">Open Vault Chest</button>
            )}
            {save.estate.furnace && (
              <button onClick={() => openModal({ type: 'production', productionCategory: 'smelting' })} className="rpg-btn px-3 py-1.5 rounded text-xs">Use Estate Furnace</button>
            )}
            {save.estate.anvil && (
              <button onClick={() => openModal({ type: 'production', productionCategory: 'smithing' })} className="rpg-btn px-3 py-1.5 rounded text-xs">Use Estate Anvil</button>
            )}
          </div>
        </div>
      </ModalFrame>
    );
  }

  // === SLAYER MASTER ===
  if (modal.type === 'slayer') {
    return (
      <ModalFrame title="Monster Hunter Guild" subtitle={`Slayer Lv ${levels.slayer} · ${save.slayerPoints} Points · Streak ${save.slayerStreak}`} onClose={closeModal}>
        <div className="space-y-4">
          <div className="rpg-panel-inset rounded p-4 space-y-2">
            {save.slayerTask ? (
              <>
                <div className="text-sm font-display text-[#f7d86e]">Active Contract</div>
                <div className="text-xs text-[#ece1cb]">
                  Slay <strong className="font-mono">{save.slayerTask.remaining}</strong> more <strong>{save.slayerTask.enemyName}</strong> in {REGIONS[save.slayerTask.region].name}.
                </div>
                <div className="text-[11px] text-[#9e927f]">Reward: {save.slayerTask.rewardPoints} Slayer points · {save.slayerTask.rewardCoins} gp</div>
                <div className="flex gap-2 pt-2">
                  <button onClick={() => { engine.teleportTo(save.slayerTask!.region, REGIONS[save.slayerTask!.region].center.x, REGIONS[save.slayerTask!.region].center.z); closeModal(); }} className="rpg-btn-primary px-3 py-1.5 rounded text-xs">Travel to Region</button>
                  <button onClick={() => engine.cancelSlayerTask()} className="rpg-btn px-3 py-1.5 rounded text-xs">Cancel Task (5 pts)</button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs text-[#c7bca7]">No active contract. Take a regional hunting assignment from Slayer Master Kira.</p>
                <button onClick={() => engine.assignSlayerTask()} className="rpg-btn-primary px-4 py-2 rounded text-xs">Assign New Contract</button>
              </>
            )}
          </div>
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#e0d2b8]">Guild Rewards</div>
            <div className="grid grid-cols-1 gap-2">
              <button onClick={() => engine.buySlayerReward('shark_pack')} className="rpg-btn p-2.5 rounded text-left text-xs flex justify-between">
                <span>Boss Provision Pack (6 Sharks + 2 Prayer Draughts)</span>
                <span className="font-mono text-[#f5ca56]">10 pts</span>
              </button>
              <button onClick={() => engine.buySlayerReward('rune_bundle')} className="rpg-btn p-2.5 rounded text-left text-xs flex justify-between">
                <span>Arcane Satchel (20 Chaos, 12 Blood, 15 Nature)</span>
                <span className="font-mono text-[#f5ca56]">12 pts</span>
              </button>
              <button onClick={() => engine.buySlayerReward('xp_tome')} className="rpg-btn p-2.5 rounded text-left text-xs flex justify-between">
                <span>Hunter’s Manual (+650 Slayer & +350 Attack XP)</span>
                <span className="font-mono text-[#f5ca56]">15 pts</span>
              </button>
            </div>
          </div>
        </div>
      </ModalFrame>
    );
  }

  // === WORLD MAP & WAYSTONE FAST TRAVEL ===
  if (modal.type === 'world_map') {
    const regions = [...OVERWORLD_REGIONS, ...DUNGEON_REGIONS] as RegionId[];
    const mapX = (wx: number) => ((wx + 142) / 292) * 560;
    const mapY = (wz: number) => ((wz + 156) / 264) * 260;
    const playerInDungeon = Boolean(REGIONS[save.region]?.isDungeon);
    return (
      <ModalFrame
        title="Atlas of Valeheart"
        subtitle={`Completion: ${snapshot.atlasCompletionPct}% · 10 Overworld Regions & 4 Dungeons · Click any region to travel`}
        wide
        onClose={closeModal}
      >
        <div className="space-y-4">
          {/* Interactive SVG Overworld Map */}
          <div className="rpg-panel-inset rounded p-2 overflow-hidden">
            <svg viewBox="0 0 560 260" className="w-full h-44 bg-[#1c2420] rounded block">
              {OVERWORLD_REGIONS.map((rid) => {
                const reg = REGIONS[rid];
                const x1 = mapX(reg.bounds.minX);
                const y1 = mapY(reg.bounds.minZ);
                const w = Math.max(8, mapX(reg.bounds.maxX) - x1);
                const h = Math.max(8, mapY(reg.bounds.maxZ) - y1);
                const cx = x1 + w / 2;
                const cy = y1 + h / 2;
                return (
                  <g
                    key={rid}
                    onClick={() => {
                      engine.teleportTo(rid, reg.center.x, reg.center.z);
                      closeModal();
                    }}
                    className="cursor-pointer hover:opacity-90"
                  >
                    <rect
                      x={x1}
                      y={y1}
                      width={w}
                      height={h}
                      rx={6}
                      fill={reg.groundColor}
                      fillOpacity={0.78}
                      stroke={save.region === rid ? '#f5ca56' : 'rgba(255,255,255,0.22)'}
                      strokeWidth={save.region === rid ? 2.4 : 1}
                    />
                    <text x={cx} y={cy - 2} textAnchor="middle" fill="#fff7e2" fontSize="9.5" fontWeight="600" style={{ textShadow: '0 1px 2px #000' }}>
                      {reg.name}
                    </text>
                    <text x={cx} y={cy + 9} textAnchor="middle" fill="#dfd2b8" fontSize="8">
                      Lv {reg.minLevel}–{reg.maxLevel}
                    </text>
                  </g>
                );
              })}
              {ROADS.map((rd, idx) => (
                <polyline
                  key={idx}
                  points={rd.points.map(([x, z]) => `${mapX(x)},${mapY(z)}`).join(' ')}
                  fill="none"
                  stroke="#d9c396"
                  strokeOpacity={0.55}
                  strokeWidth={1.8}
                  strokeDasharray="3 2"
                />
              ))}
              {snapshot.worldEvent && snapshot.worldEvent.claimsLeft > 0 && (
                <g transform={`translate(${mapX(snapshot.worldEvent.x)}, ${mapY(snapshot.worldEvent.z)})`}>
                  <circle r="7" fill="none" stroke={snapshot.worldEvent.color} strokeWidth="2" />
                  <circle r="3.5" fill={snapshot.worldEvent.color} />
                </g>
              )}
              {save.trackedTarget && !REGIONS[save.trackedTarget.region]?.isDungeon && (
                <g transform={`translate(${mapX(save.trackedTarget.x)}, ${mapY(save.trackedTarget.z)})`}>
                  <polygon points="0,-7 6,4 -6,4" fill="#ffd15c" stroke="#14100b" strokeWidth="1.2" />
                </g>
              )}
              {!playerInDungeon && (
                <g transform={`translate(${mapX(save.x)}, ${mapY(save.z)})`}>
                  <circle r="5" fill="#ffffff" stroke="#14100b" strokeWidth="2" />
                </g>
              )}
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {regions.map((rid) => {
              const reg = REGIONS[rid];
              const isDungeon = Boolean(reg.isDungeon);
              const isHere = save.region === rid;
              const ws = WORLD_OBJECTS.find((o) => o.kind === 'waystone' && o.region === rid);
              const discovered = save.discoveredRegions.includes(rid) || isDungeon;
              return (
                <div
                  key={rid}
                  className={`rpg-panel-inset rounded p-3 flex flex-col justify-between gap-2 ${isHere ? 'border-[#f5ca56]' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-display text-sm text-[#f7ebd2] flex items-center gap-1.5">
                        <MapPin size={13} style={{ color: reg.groundColor }} />
                        {reg.name}
                      </div>
                      <div className="text-[11px] text-[#a89b87] tabular-nums">{reg.subtitle} · Lv {reg.minLevel}–{reg.maxLevel}</div>
                    </div>
                    {isHere && <span className="text-[10px] font-mono text-[#f5ca56]">Here</span>}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-[#8f8373]">
                      {isDungeon ? 'Dungeon Instance' : ws && save.unlockedWaystones.includes(ws.id) ? 'Waystone Attuned' : discovered ? 'Discovered' : 'Unexplored'}
                    </span>
                    <button
                      onClick={() => {
                        engine.teleportTo(rid, reg.center.x, reg.center.z);
                        closeModal();
                      }}
                      className="rpg-btn px-3 py-1 rounded text-[11px]"
                    >
                      Travel
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ModalFrame>
    );
  }

  // === SKILL GUIDE ===
  if (modal.type === 'skill_guide' && modal.skillId) {
    const def = SKILLS[modal.skillId];
    const xp = save.skillXp[modal.skillId] ?? 0;
    const prog = progressToNextLevel(xp);
    return (
      <ModalFrame title={`${def.name} Guide`} subtitle={`Level ${prog.level} · ${xp.toLocaleString()} XP`} onClose={closeModal}>
        <div className="space-y-4">
          <p className="text-xs text-[#dfd4be] leading-relaxed">{def.description}</p>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#c7bca7]">
              <span>Progress to Lv {Math.min(99, prog.level + 1)}</span>
              <span>{Math.round(prog.ratio * 100)}%</span>
            </div>
            <div className="w-full h-2.5 bg-black/70 rounded overflow-hidden">
              <div className="h-full" style={{ width: `${prog.ratio * 100}%`, backgroundColor: def.accent }} />
            </div>
            <div className="text-[10px] font-mono text-[#9e927f] tabular-nums">
              {prog.current.toLocaleString()} / {prog.needed.toLocaleString()} XP in current level
            </div>
          </div>
          <div className="space-y-1.5 pt-2 border-t border-[#c4a058]/20">
            <div className="text-xs font-semibold text-[#f3ead8]">Key Unlocks</div>
            {def.unlocks.map((u) => (
              <div key={u.level} className={`flex items-center justify-between text-xs py-1 border-b border-[#c4a058]/10 ${prog.level >= u.level ? 'text-[#f3ead8]' : 'text-[#8f8373]'}`}>
                <span>{u.label}</span>
                <span className="font-mono text-[11px]">Lv {u.level}</span>
              </div>
            ))}
          </div>
        </div>
      </ModalFrame>
    );
  }

  // === SAVE SLOTS MANAGER ===
  if (modal.type === 'saves') {
    const slots = listSaveSlots();
    return (
      <ModalFrame title="Saves & Characters" subtitle={`Active: ${save.playerName} (Slot ${save.slotId}) · Playtime ${formatDuration(save.playTimeSec)}`} onClose={closeModal}>
        <div className="space-y-3">
          {slots.map((sl) => (
            <div key={sl.slotId} className="rpg-panel-inset rounded p-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#f7ebd2]">
                  Slot {sl.slotId}: {sl.exists && !sl.corrupted ? sl.playerName : 'Empty'}
                </div>
                {sl.exists && !sl.corrupted && (
                  <div className="text-[10px] text-[#a89b87] tabular-nums">
                    Combat Lv {sl.combatLevel} · Total {sl.totalLevel} · {sl.questPoints} QP
                  </div>
                )}
              </div>
              {sl.exists && !sl.corrupted && sl.slotId !== save.slotId && (
                <button
                  onClick={() => {
                    const loaded = loadGame(sl.slotId);
                    if (loaded) engine.loadSave(loaded);
                    closeModal();
                  }}
                  className="rpg-btn px-3 py-1 rounded text-xs"
                >
                  Load
                </button>
              )}
              {sl.slotId === save.slotId && (
                <button onClick={() => engine.manualSave()} className="rpg-btn-primary px-3 py-1 rounded text-xs">
                  Save
                </button>
              )}
            </div>
          ))}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#c4a058]/20">
            <button
              onClick={() => {
                const json = exportSaveJson(save);
                const blob = new Blob([json], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `valeheart-slot-${save.slotId}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="rpg-btn px-3 py-1.5 rounded text-xs flex items-center gap-1.5"
            >
              <Download size={13} /> Export JSON
            </button>
            <label className="rpg-btn px-3 py-1.5 rounded text-xs flex items-center gap-1.5 cursor-pointer">
              <Upload size={13} /> Import JSON
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const imported = importSaveJson(String(reader.result), save.slotId);
                    if (imported) {
                      setImportError(null);
                      engine.loadSave(imported);
                      closeModal();
                    } else {
                      setImportError('Invalid or corrupted save JSON file.');
                    }
                  };
                  reader.readAsText(file);
                }}
              />
            </label>
            <button onClick={() => { engine.manualSave(true); onReturnToTitle(); }} className="rpg-btn px-3 py-1.5 rounded text-xs ml-auto">
              Title Screen
            </button>
          </div>
          {importError && (
            <div className="text-[11px] text-[#f09286] bg-[#3b1915]/70 border border-[#d45d4f]/45 rounded px-3 py-1.5">
              {importError}
            </div>
          )}
        </div>
      </ModalFrame>
    );
  }

  // === SETTINGS & OPTIONS (Audio, Graphics, Accessibility, Input) ===
  if (modal.type === 'settings') {
    return (
      <SettingsModal
        engine={engine}
        settings={save.settings}
        onClose={closeModal}
      />
    );
  }

  // === TRADE RESERVED ===
  if (modal.type === 'trade_reserved') {
    return (
      <ModalFrame title="Exchange & Player Trading" subtitle="Architecture reserved for future online expansion" onClose={closeModal}>
        <p className="text-xs leading-relaxed text-[#dfd4be]">
          Valeheart is currently a 100% offline single-player experience. Item valuation, bank vault schemas, and shop transactions are structured so player-to-player trading and grand exchanges can be introduced cleanly in a future online edition without rewriting core data models.
        </p>
      </ModalFrame>
    );
  }

  // === DEATH ===
  if (modal.type === 'death') {
    return (
      <ModalFrame title="You Have Fallen" subtitle="Your equipped gear and bank remain untouched" onClose={() => { engine.respawnAtOakhaven(); closeModal(); }}>
        <div className="space-y-4">
          <p className="text-xs text-[#dfd4be]">
            Rest your wounds back in Oakhaven square, stock up on cooked fish or prayer draughts, and return stronger.
          </p>
          <button
            onClick={() => {
              engine.respawnAtOakhaven();
              closeModal();
            }}
            className="rpg-btn-primary w-full py-2.5 rounded text-sm"
          >
            Awaken in Oakhaven
          </button>
        </div>
      </ModalFrame>
    );
  }

  // === CODEX: DIARIES, COLLECTION & PETS, BESTIARY, REPUTATION ===
  if (modal.type === 'codex') {
    const claimed = save.claimedDiaries ?? [];
    const collected = save.collectionItems ?? [];
    const unlockedPets = save.unlockedPets ?? [];
    const bestiary = save.bestiaryKills ?? {};
    return (
      <ModalFrame
        title="Adventurer’s Codex"
        subtitle={`Atlas ${snapshot.atlasCompletionPct}% · Diaries ${claimed.length}/${DIARIES.length} · Log ${snapshot.collectionCount}/${snapshot.collectionTotal} · Clues ${save.cluesCompleted ?? 0}`}
        wide
        onClose={closeModal}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'diaries', label: 'Achievement Diaries' },
              { id: 'collection', label: 'Collection & Pets' },
              { id: 'bestiary', label: 'Bestiary & Weaknesses' },
              { id: 'reputation', label: 'Town Reputation' },
            ] as const).map((t) => (
              <button
                key={t.id}
                onClick={() => setCodexTab(t.id)}
                className={`px-3 py-1.5 text-xs rounded border ${
                  codexTab === t.id ? 'bg-[#8f6a28]/50 border-[#e5bd67] text-[#fff6e0]' : 'rpg-panel-inset text-[#b8aa93]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {codexTab === 'diaries' && (
            <div className="space-y-2.5">
              {DIARIES.map((d) => {
                const isClaimed = claimed.includes(d.id);
                const ready = !isClaimed && engine.isDiaryComplete(d.id);
                return (
                  <div key={d.id} className="rpg-panel-inset rounded p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-display font-semibold" style={{ color: d.sealColor }}>
                          {d.title} · {d.tier}
                        </div>
                        <div className="text-[11px] text-[#c7bca7]">{d.perkDescription}</div>
                      </div>
                      {isClaimed ? (
                        <span className="text-[11px] font-semibold text-[#66e0a3] shrink-0">Seal Active</span>
                      ) : (
                        <button disabled={!ready} onClick={() => engine.claimDiary(d.id)} className="rpg-btn-primary px-3 py-1 rounded text-[11px] shrink-0">
                          Claim {d.sealName}
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10.5px]">
                      {d.tasks.map((task) => {
                        const done = engine.isDiaryTaskDone(task);
                        return (
                          <div key={task.id} className={done ? 'text-[#7ce0a5]' : 'text-[#9e927f]'}>
                            {done ? '✓' : '·'} {task.label}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {codexTab === 'collection' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#f3ead8]">Companion Pets ({unlockedPets.length}/{PET_ORDER.length})</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PET_ORDER.map((pid) => {
                    const pet = PETS[pid];
                    const owned = unlockedPets.includes(pid);
                    const active = save.activePetId === pid;
                    return (
                      <div key={pid} className="rpg-panel-inset rounded p-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate" style={{ color: owned ? pet.accentColor : '#8f8373' }}>
                            {pet.name}
                          </div>
                          <div className="text-[10px] text-[#a89b87] truncate">{owned ? pet.perkText : pet.sourceLabel}</div>
                        </div>
                        {owned ? (
                          <button
                            onClick={() => engine.summonPet(active ? null : pid)}
                            className={`px-2.5 py-1 rounded text-[10.5px] border shrink-0 ${
                              active ? 'bg-[#66d98a]/25 border-[#66d98a] text-[#a3f5be]' : 'rpg-btn'
                            }`}
                          >
                            {active ? 'Dismiss' : 'Summon'}
                          </button>
                        ) : (
                          <span className="text-[10px] text-[#6e6456] shrink-0">Locked</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              {COLLECTION_LOG_ITEMS.map((cat) => (
                <div key={cat.category} className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#f3ead8]">{cat.category}</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {cat.items.map((iid) => {
                      const def = ITEMS[iid];
                      const got = collected.includes(iid);
                      if (!def) return null;
                      return (
                        <div
                          key={iid}
                          onMouseEnter={(e) => onTooltip({ itemId: def.id, x: e.clientX, y: e.clientY, contextHint: got ? 'Collected · Click to inspect 3D' : 'Not yet discovered · Click to preview 3D' })}
                          onMouseLeave={() => onTooltip(null)}
                          onClick={() => onInspect3D(def.id)}
                          className={`rpg-panel-inset rounded p-2 flex items-center gap-2 cursor-pointer transition-all hover:border-[#e5bd67]/75 ${got ? 'opacity-100 border-[#e5bd67]/45' : 'opacity-50'}`}
                        >
                          <ItemIcon icon={def.icon} color={got ? def.color : '#6e6456'} secondaryColor={def.secondaryColor} rarity={got ? def.rarity : 'common'} itemId={def.id} size={20} />
                          <span className="text-[10px] text-[#ece1cb] truncate">{def.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {codexTab === 'bestiary' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.values(ENEMIES).map((e) => {
                const kills = bestiary[e.id] ?? 0;
                return (
                  <div key={e.id} className="rpg-panel-inset rounded p-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#f3ead8] truncate">
                        {e.name} <span className="text-[10px] text-[#9e927f] font-mono">Lv {e.combatLevel}</span>
                      </span>
                      <span className="text-[10.5px] font-mono text-[#f5d26a] tabular-nums">{kills} slain</span>
                    </div>
                    <div className="text-[10px] text-[#a89b87]">
                      Weak to:{' '}
                      <span className="text-[#7fd4f0] capitalize">
                        {e.weaknesses && e.weaknesses.length > 0 ? e.weaknesses.join(', ') : 'Balanced'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {codexTab === 'reputation' && (
            <div className="space-y-2.5">
              {TOWN_ORDER.map((tid) => {
                const town = TOWNS[tid];
                const pts = save.reputation?.[tid] ?? 0;
                const tier = getRepTier(pts);
                const pct = tier.nextAt ? Math.min(100, Math.round((pts / tier.nextAt) * 100)) : 100;
                return (
                  <div key={tid} className="rpg-panel-inset rounded p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-display font-semibold" style={{ color: town.crestColor }}>{town.name}</span>
                      <span className="text-[11px] font-mono" style={{ color: tier.color }}>
                        {tier.title} ({pts} pts)
                      </span>
                    </div>
                    <div className="text-[10.5px] text-[#a89b87]">{town.description}</div>
                    <div className="w-full h-1.5 bg-black/70 rounded-full overflow-hidden">
                      <div className="h-full" style={{ width: `${pct}%`, backgroundColor: town.crestColor }} />
                    </div>
                    <div className="text-[10px] text-[#7ce0a5]">
                      Shop Discount: {tier.discountPct}%{tier.nextAt ? ` · Next rank at ${tier.nextAt} pts` : ' · Maximum Standing'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ModalFrame>
    );
  }

  // === TREASURE TRAIL CLUE ===
  if (modal.type === 'clue') {
    const clue = save.activeClue;
    const step = clue ? CLUE_BY_ID[clue.stepIds[clue.stepIndex]] : null;
    return (
      <ModalFrame
        title="Treasure Trail Clue"
        subtitle={clue ? `${clue.tier.toUpperCase()} Trail · Step ${clue.stepIndex + 1} of ${clue.stepIds.length}` : 'No active clue scroll'}
        onClose={closeModal}
      >
        {clue && step ? (
          <div className="space-y-4">
            <div className="rpg-panel-inset rounded p-4 space-y-2 border-[#e5bd67]/40">
              <div className="font-display text-sm text-[#f7d86e]">{step.title}</div>
              <p className="text-xs leading-relaxed text-[#ece1cb] italic">“{step.riddle}”</p>
              <div className="text-[10.5px] text-[#a89b87] pt-1 border-t border-[#c4a058]/15">
                Region: <span className="text-[#f3ead8]">{REGIONS[step.region].name}</span> · {step.hint}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  engine.setTrackedTarget({ label: `Clue: ${step.title}`, region: step.region, x: step.x, z: step.z, kind: 'clue' });
                  closeModal();
                }}
                className="rpg-btn px-3.5 py-2 rounded text-xs flex items-center gap-1.5"
              >
                <Compass size={13} /> Track on Compass
              </button>
              <button
                onClick={() => {
                  engine.teleportTo(step.region, REGIONS[step.region].center.x, REGIONS[step.region].center.z);
                  closeModal();
                }}
                className="rpg-btn px-3.5 py-2 rounded text-xs"
              >
                Travel to Region
              </button>
              <button
                onClick={() => {
                  engine.digForClue();
                }}
                className="rpg-btn-primary px-4 py-2 rounded text-xs ml-auto"
              >
                Dig Here
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#c7bca7]">
            Defeat enemies, excavate archaeology sites, or claim world events to discover Clue Scrolls leading to rare Treasure Caskets!
          </p>
        )}
      </ModalFrame>
    );
  }

  return null;
};

export const ContextMenu: React.FC<{ menu: RichContextMenuState; onClose: () => void }> = ({ menu, onClose }) => (
  <ItemContextMenu menu={menu} onClose={onClose} />
);
