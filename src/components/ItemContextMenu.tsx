import React, { useLayoutEffect, useRef, useState } from 'react';
import { ContextMenuState } from '../game/types';
import { TRANSFER_QTY_PRESETS } from '../game/data/itemDatabase';
import { SmartQtyMenuConfig } from './QuantityControls';

export interface RichContextMenuAction {
  label: string;
  detail?: string;
  danger?: boolean;
  onSelect: () => void;
}

export interface RichContextMenuState extends Omit<ContextMenuState, 'actions'> {
  actions: RichContextMenuAction[];
  qtyConfig?: SmartQtyMenuConfig;
}

export const ItemContextMenu: React.FC<{
  menu: RichContextMenuState;
  onClose: () => void;
}> = ({ menu, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number }>({ left: menu.x, top: menu.y });
  const [customDraft, setCustomDraft] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth || 228;
    const h = el.offsetHeight || 220;
    const margin = 10;
    let left = menu.x;
    let top = menu.y;
    if (left + w + margin > window.innerWidth) left = Math.max(margin, window.innerWidth - w - margin);
    if (top + h + margin > window.innerHeight) top = Math.max(margin, window.innerHeight - h - margin);
    setPos({ left, top });
  }, [menu.x, menu.y, menu.actions.length, showCustom]);

  const qc = menu.qtyConfig;

  return (
    <div
      className="fixed inset-0 z-[75]"
      onClick={onClose}
      onContextMenu={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div
        ref={ref}
        className="fixed rpg-panel rounded-md min-w-[228px] max-w-[270px] overflow-hidden"
        style={{ left: pos.left, top: pos.top }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-3 py-2 border-b border-[#c4a058]/22 bg-[#211912]">
          <div className="font-display text-xs font-bold text-[#f7ebd2] truncate">
            {qc?.title ?? menu.title}
          </div>
          {qc?.subtitle && (
            <div className="text-[10px] text-[#a89b87] truncate mt-0.5">{qc.subtitle}</div>
          )}
        </div>

        {qc && qc.ownedCount > 0 && (
          <div className="px-3 py-2 border-b border-[#c4a058]/18 bg-[#16110c] space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-[#a89b87]">
              <span>{qc.verb} Quantity</span>
              <span className="font-mono text-[#ffd86b] tabular-nums">{qc.ownedCount.toLocaleString()} avail</span>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {TRANSFER_QTY_PRESETS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    qc.onExecuteQty(q);
                    onClose();
                  }}
                  className="py-1 text-[10px] font-mono tabular-nums rounded border border-[#c4a058]/28 bg-[#1e1710] text-[#ede2c9] hover:bg-[#8f6a28]/55 hover:border-[#e5bd67] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  qc.onExecuteQty('all');
                  onClose();
                }}
                className="flex-1 py-1 text-[10.5px] font-medium rounded border border-[#c4a058]/35 bg-[#332615] text-[#ffe9b5] hover:bg-[#8f6a28]/60 hover:border-[#e5bd67] transition-colors tabular-nums"
              >
                {qc.verb} All ({qc.ownedCount.toLocaleString()})
              </button>
              <button
                type="button"
                onClick={() => setShowCustom((v) => !v)}
                className="px-2 py-1 text-[10.5px] font-mono rounded border border-[#c4a058]/28 bg-[#1e1710] text-[#cfc2aa] hover:border-[#e5bd67]"
              >
                X
              </button>
            </div>
            {showCustom && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = Math.max(1, Math.min(99999, Math.floor(Number(customDraft) || 1)));
                  qc.onExecuteQty(amt);
                  onClose();
                }}
                className="flex items-center gap-1 pt-0.5"
              >
                <input
                  type="number"
                  min={1}
                  max={qc.ownedCount}
                  autoFocus
                  value={customDraft}
                  onChange={(e) => setCustomDraft(e.target.value)}
                  placeholder={`1–${qc.ownedCount}`}
                  className="flex-1 min-w-0 px-2 py-1 text-[11px] font-mono rounded bg-[#0e0a07] border border-[#e5bd67]/70 text-[#fff6e0]"
                />
                <button type="submit" className="rpg-btn-primary px-2.5 py-1 rounded text-[10.5px]">
                  Go
                </button>
              </form>
            )}
          </div>
        )}

        <div className="py-1">
          {menu.actions.map((a, i) => (
            <button
              key={`${a.label}_${i}`}
              type="button"
              onClick={() => {
                a.onSelect();
                onClose();
              }}
              className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between gap-2 transition-colors ${
                a.danger
                  ? 'text-[#f08e84] hover:bg-[#5c201a]/65'
                  : 'text-[#ece2cc] hover:bg-[#8f6a28]/35 hover:text-[#fff6e0]'
              }`}
            >
              <span>{a.label}</span>
              {a.detail && <span className="text-[10px] text-[#9e927f]">{a.detail}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
