import React, { useLayoutEffect, useRef, useState } from 'react';
import { Crown, Flame, Heart, Lock, Shield, Sparkles, Star, Sword, Target, Wand2 } from 'lucide-react';
import { ITEMS } from '../game/data/items';
import {
  countInBank,
  countInInventory,
  getUnifiedItemMeta,
  isNeededForActiveQuest,
  RARITY_HEX,
  RARITY_LABEL,
  RARITY_TEXT_CLASS,
} from '../game/data/itemDatabase';
import { SKILLS } from '../game/data/skills';
import { EngineSnapshot, SkillId } from '../game/types';
import { formatDuration, formatNumber } from '../game/xp';
import { ItemIcon } from './IconGlyph';

export interface ItemTooltipRequest {
  itemId: string;
  qty?: number;
  noted?: boolean;
  locked?: boolean;
  favorited?: boolean;
  x: number;
  y: number;
  contextHint?: string;
}

const STAT_META: Record<string, { label: string; icon: React.ReactNode }> = {
  attack: { label: 'Attack', icon: <Sword size={10} className="text-[#e87c6e]" /> },
  strength: { label: 'Strength', icon: <Flame size={10} className="text-[#f5b342]" /> },
  defence: { label: 'Defence', icon: <Shield size={10} className="text-[#79b8e8]" /> },
  rangedAttack: { label: 'Ranged Atk', icon: <Target size={10} className="text-[#7ee09b]" /> },
  rangedStrength: { label: 'Ranged Str', icon: <Target size={10} className="text-[#5ed07c]" /> },
  magicAttack: { label: 'Magic Atk', icon: <Wand2 size={10} className="text-[#be8aff]" /> },
  magicDamage: { label: 'Magic Dmg', icon: <Sparkles size={10} className="text-[#d3a8ff]" /> },
  prayer: { label: 'Prayer', icon: <Crown size={10} className="text-[#7ae4f5]" /> },
};

export const ItemTooltipCard: React.FC<{
  request: ItemTooltipRequest;
  snapshot: EngineSnapshot;
}> = ({ request, snapshot }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number }>({ left: request.x + 16, top: request.y + 16 });
  const meta = getUnifiedItemMeta(request.itemId);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth || 300;
    const h = el.offsetHeight || 260;
    const margin = 12;
    let left = request.x + 18;
    let top = request.y - 12;

    if (left + w + margin > window.innerWidth) {
      left = request.x - w - 18;
    }
    if (left < margin) left = Math.max(margin, window.innerWidth - w - margin);
    if (top + h + margin > window.innerHeight) {
      top = window.innerHeight - h - margin;
    }
    if (top < margin) top = margin;

    setPos({ left, top });
  }, [request.x, request.y, request.itemId, request.qty, request.noted]);

  if (!meta) return null;
  const { def } = meta;
  const { save, levels } = snapshot;
  const rHex = RARITY_HEX[def.rarity];
  const equippedId = def.slot ? save.equipment[def.slot] : undefined;
  const equippedDef = equippedId ? ITEMS[equippedId] : null;
  const invTotal = countInInventory(save, def.id, true);
  const bankTotal = countInBank(save, def.id);
  const activeQuest = isNeededForActiveQuest(def.id, save);
  const stackQty = request.qty ?? 1;
  const totalValue = def.value * stackQty;

  const statEntries = def.stats
    ? Object.entries(def.stats).filter(
        ([k, v]) => typeof v === 'number' && k !== 'attackSpeed' && k !== 'range' && k !== 'twoHanded'
      )
    : [];

  return (
    <div
      ref={ref}
      className="fixed z-[70] pointer-events-none w-[304px] rounded-md overflow-hidden animate-tooltip-in"
      style={{
        left: pos.left,
        top: pos.top,
        background: 'linear-gradient(180deg, rgba(28,21,15,0.98) 0%, rgba(14,10,7,0.99) 100%)',
        border: `1px solid ${rHex}aa`,
        boxShadow: `0 18px 42px rgba(0,0,0,0.82), 0 0 0 1px rgba(10,7,4,0.85), inset 0 1px 0 rgba(255,244,210,0.16), 0 0 22px ${rHex}22`,
      }}
    >
      {/* Top rarity sheen header */}
      <div
        className="relative px-3.5 py-2.5 border-b"
        style={{
          borderColor: `${rHex}40`,
          background: `linear-gradient(135deg, ${rHex}24 0%, rgba(22,16,11,0.2) 68%)`,
        }}
      >
        {/* Corner brass rivets */}
        <span className="absolute top-1 left-1 w-1 h-1 rounded-full opacity-70" style={{ backgroundColor: rHex }} />
        <span className="absolute top-1 right-1 w-1 h-1 rounded-full opacity-70" style={{ backgroundColor: rHex }} />

        <div className="flex items-start gap-2.5">
          <div
            className="shrink-0 w-11 h-11 rounded flex items-center justify-center border"
            style={{
              borderColor: `${rHex}77`,
              background: 'radial-gradient(circle at 50% 35%, rgba(62,48,32,0.95) 0%, rgba(18,13,9,0.98) 100%)',
              boxShadow: `inset 0 0 12px ${rHex}22`,
            }}
          >
            <ItemIcon
              icon={def.icon}
              color={def.color}
              secondaryColor={def.secondaryColor}
              rarity={def.rarity}
              itemId={def.id}
              noted={request.noted}
              size={30}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className={`font-display font-bold text-[13.5px] leading-tight truncate ${RARITY_TEXT_CLASS[def.rarity]}`}>
                {def.name}
              </span>
              {request.favorited && <Star size={11} className="shrink-0 text-[#ffd86b] fill-[#ffd86b]" />}
              {request.locked && <Lock size={10} className="shrink-0 text-[#f5ca56]" />}
            </div>
            <div className="flex items-center gap-1.5 text-[10.5px] text-[#b8a991] mt-0.5 flex-wrap">
              <span style={{ color: rHex }}>{RARITY_LABEL[def.rarity]}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{request.noted ? 'Bank Note' : meta.classification}</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono tabular-nums text-[#9e927f] mt-0.5">
              <span>iLv {meta.itemLevel}</span>
              {stackQty > 1 && <span className="text-[#ffd86b]">Qty {formatNumber(stackQty)}</span>}
              {def.stats?.twoHanded && <span className="text-[#e8b878]">2H</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Body content */}
      <div className="px-3.5 py-2.5 space-y-2 text-[11px]">
        {/* Active quest relevance notice */}
        {activeQuest && (
          <div className="text-[10.5px] text-[#ffd86b] bg-[#4a3712]/55 border border-[#e5bd67]/45 rounded px-2 py-1">
            Needed for quest: {activeQuest.questName} (×{activeQuest.count})
          </div>
        )}

        {/* Description / Lore */}
        <p className="text-[#dfd4be] leading-snug italic text-[11px]">{def.description}</p>

        {/* Equipment Stats + Live Delta Comparison */}
        {statEntries.length > 0 && (
          <div className="pt-1.5 border-t border-[#c4a058]/20 space-y-1">
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[10.5px] tabular-nums">
              {statEntries.map(([stat, val]) => {
                const info = STAT_META[stat] ?? { label: stat, icon: null };
                const prev = (equippedDef?.stats as Record<string, number> | undefined)?.[stat] ?? 0;
                const diff = (val as number) - prev;
                const showDiff = Boolean(equippedDef && equippedDef.id !== def.id && diff !== 0);
                return (
                  <div key={stat} className="flex items-center justify-between gap-1">
                    <span className="flex items-center gap-1 text-[#b5a68e] truncate">
                      {info.icon}
                      {info.label}
                    </span>
                    <span className="text-[#f7ebd2] whitespace-nowrap">
                      +{val}
                      {showDiff && (
                        <span className={diff > 0 ? 'text-[#6be89c] ml-1' : 'text-[#ef7a70] ml-1'}>
                          {diff > 0 ? `↑${diff}` : `↓${Math.abs(diff)}`}
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
            {(def.stats?.attackSpeed || def.stats?.range) && (
              <div className="flex items-center gap-3 text-[10px] font-mono text-[#a89b87] tabular-nums pt-0.5">
                {def.stats.attackSpeed && <span>Speed {def.stats.attackSpeed.toFixed(2)}s</span>}
                {def.stats.range && <span>Range {def.stats.range}m</span>}
                {equippedDef && equippedDef.id !== def.id && (
                  <span className="text-[#91836f] truncate ml-auto">vs {equippedDef.name}</span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Special Attack & Set Bonus */}
        {def.specialAttack && (
          <div className="pt-1.5 border-t border-[#c4a058]/20 space-y-0.5">
            <div className="text-[10.5px] font-semibold text-[#f5ca56] flex items-center justify-between">
              <span>Special: {def.specialAttack.name}</span>
              <span className="font-mono text-[10px] text-[#e5d2a4]">{def.specialAttack.cost}% Spec</span>
            </div>
            <div className="text-[10px] text-[#cfc2aa] leading-snug">{def.specialAttack.description}</div>
          </div>
        )}
        {meta.sets.length > 0 && (
          <div className="pt-1.5 border-t border-[#c4a058]/20 space-y-0.5 text-[10px]">
            {meta.sets.map((s) => (
              <div key={s.id} className="text-[#9ed4ff]">
                Set ({s.requiredCount}pc) {s.name}: <span className="text-[#d7e9fa]">{s.bonusText}</span>
              </div>
            ))}
          </div>
        )}

        {/* Requirements */}
        {def.requirements && (
          <div className="pt-1.5 border-t border-[#c4a058]/20 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] font-mono">
            {Object.entries(def.requirements).map(([sk, req]) => {
              const ok = (levels[sk as SkillId] ?? 1) >= (req ?? 1);
              return (
                <span key={sk} className={ok ? 'text-[#7ce0a5]' : 'text-[#ef7a70]'}>
                  {ok ? '✓' : '✕'} {SKILLS[sk as SkillId]?.name ?? sk} Lv {req}
                </span>
              );
            })}
          </div>
        )}

        {/* Consumables & Buffs */}
        {(def.healAmount || def.prayerRestore || def.energyRestore || def.buff || def.potionEffect || def.prayerXp || def.burnXp) && (
          <div className="pt-1.5 border-t border-[#c4a058]/20 space-y-0.5 text-[10.5px] font-mono tabular-nums">
            {def.healAmount && (
              <div className="flex items-center gap-1 text-[#7ce0a5]">
                <Heart size={10} /> Heals +{def.healAmount} Hitpoints
              </div>
            )}
            {def.prayerRestore && <div className="text-[#7fd4f0]">Restores +{def.prayerRestore} Prayer</div>}
            {def.energyRestore && <div className="text-[#f5ca56]">Restores +{def.energyRestore}% Run Energy</div>}
            {def.potionEffect?.skill && def.potionEffect?.boost && (
              <div className="text-[#ffd875]">
                +{def.potionEffect.boost} {SKILLS[def.potionEffect.skill]?.name ?? def.potionEffect.skill}
                {def.potionEffect.duration ? ` for ${formatDuration(def.potionEffect.duration)}` : ''}
              </div>
            )}
            {def.potionEffect?.curePoison && <div className="text-[#6be89c]">Cures poison</div>}
            {def.buff && (
              <div style={{ color: def.buff.color }}>
                Buff: {def.buff.label} · {formatDuration(def.buff.durationSec)}
              </div>
            )}
            {def.prayerXp && <div className="text-[#9ee0f5]">Bury for +{def.prayerXp} Prayer XP</div>}
            {def.burnXp && (
              <div className="text-[#ffa766]">
                Firemaking Lv {def.burnLevel ?? 1} · +{def.burnXp} XP
              </div>
            )}
          </div>
        )}

        {/* Resource Gathering & Known Recipes */}
        {(meta.gatherSources.length > 0 || meta.usedInRecipes.length > 0) && (
          <div className="pt-1.5 border-t border-[#c4a058]/20 space-y-1 text-[10px]">
            {meta.gatherSources.length > 0 && (
              <div className="text-[#b8cfad]">
                Gathered: {SKILLS[meta.gatherSources[0].skill]?.name} Lv {meta.gatherSources[0].levelReq} · +{meta.gatherSources[0].xp} XP
              </div>
            )}
            {meta.usedInRecipes.length > 0 && (
              <div className="text-[#c9b99c]">
                Used in:{' '}
                <span className="text-[#ece0c6]">
                  {meta.usedInRecipes.slice(0, 3).map((r) => r.name).join(', ')}
                  {meta.usedInRecipes.length > 3 ? ` +${meta.usedInRecipes.length - 3} more` : ''}
                </span>
              </div>
            )}
            {meta.stations.length > 0 && (
              <div className="text-[#9e927f]">Station: {meta.stations.join(' · ')}</div>
            )}
          </div>
        )}

        {/* Quest Item Association & Restrictions */}
        {(def.category === 'quest' || meta.questLinks.length > 0) && (
          <div className="pt-1.5 border-t border-[#c4a058]/20 space-y-0.5 text-[10px]">
            {meta.questLinks.slice(0, 2).map((ql, i) => (
              <div key={`${ql.questId}_${i}`} className="text-[#f5ca56]">
                Quest ({ql.role}): {ql.questName}
              </div>
            ))}
            {def.category === 'quest' && (
              <div className="text-[#a89b87]">
                {meta.isTradeable ? 'Tradeable' : 'Untradeable'} · {meta.isDepositable ? 'Bankable' : 'Soulbound'} · {meta.isDiscardable ? 'Discardable' : 'Protected'}
              </div>
            )}
          </div>
        )}

        {/* Owned Counts & Gold Value Footer */}
        <div className="pt-1.5 border-t border-[#c4a058]/20 space-y-0.5">
          <div className="flex items-center justify-between text-[10.5px] font-mono tabular-nums">
            <span className="text-[#f5d26a]">
              {def.value.toLocaleString()} gp
              {stackQty > 1 ? ` (${totalValue.toLocaleString()} stack)` : ''}
            </span>
            <span className="text-[#a89b87]">
              Pack {formatNumber(invTotal)} · Bank {formatNumber(bankTotal)}
            </span>
          </div>
          {request.contextHint && (
            <div className="text-[9.5px] text-[#9e927f]">{request.contextHint}</div>
          )}
        </div>
      </div>
    </div>
  );
};
