import React, { useState } from 'react';
import { TRANSFER_QTY_PRESETS } from '../game/data/itemDatabase';
import { TransferQtyMode } from '../game/types';

export const QuantityBar: React.FC<{
  value: TransferQtyMode;
  onChange: (qty: TransferQtyMode) => void;
  customAmount: number;
  onCustomChange: (n: number) => void;
  label?: string;
  compact?: boolean;
}> = ({ value, onChange, customAmount, onCustomChange, label, compact }) => {
  const [editingX, setEditingX] = useState(false);
  const [draft, setDraft] = useState(String(customAmount || 20));
  const isCustom = typeof value === 'number' && !TRANSFER_QTY_PRESETS.includes(value as 1 | 5 | 10 | 15 | 25 | 50);

  const commitCustom = () => {
    const parsed = Math.max(1, Math.min(99999, Math.floor(Number(draft) || 1)));
    onCustomChange(parsed);
    onChange(parsed);
    setEditingX(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-1">
      {label && <span className="text-[10.5px] text-[#a89b87] mr-1">{label}</span>}
      {TRANSFER_QTY_PRESETS.map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => onChange(q)}
          className={`${compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-[10.5px]'} font-mono tabular-nums rounded border transition-colors ${
            value === q
              ? 'bg-[#8f6a28]/60 border-[#e5bd67] text-[#fff6e0]'
              : 'bg-[#16110c] border-[#c4a058]/22 text-[#b8aa93] hover:text-[#f3ead8] hover:border-[#c4a058]/55'
          }`}
        >
          {q}
        </button>
      ))}
      {editingX ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            commitCustom();
          }}
          className="inline-flex items-center gap-1"
        >
          <input
            type="number"
            min={1}
            max={99999}
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitCustom}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setEditingX(false);
            }}
            className="w-14 px-1.5 py-0.5 text-[10.5px] font-mono rounded bg-[#0f0b08] border border-[#e5bd67] text-[#fff6e0]"
          />
        </form>
      ) : (
        <button
          type="button"
          onClick={() => {
            setDraft(String(isCustom ? value : customAmount || 20));
            setEditingX(true);
          }}
          title="Enter a custom quantity (X)"
          className={`${compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-[10.5px]'} font-mono tabular-nums rounded border transition-colors ${
            isCustom
              ? 'bg-[#8f6a28]/60 border-[#e5bd67] text-[#fff6e0]'
              : 'bg-[#16110c] border-[#c4a058]/22 text-[#b8aa93] hover:text-[#f3ead8] hover:border-[#c4a058]/55'
          }`}
        >
          {isCustom ? `X:${value}` : 'X'}
        </button>
      )}
      <button
        type="button"
        onClick={() => onChange('all')}
        className={`${compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[10.5px]'} font-mono rounded border transition-colors ${
          value === 'all'
            ? 'bg-[#8f6a28]/60 border-[#e5bd67] text-[#fff6e0]'
            : 'bg-[#16110c] border-[#c4a058]/22 text-[#b8aa93] hover:text-[#f3ead8] hover:border-[#c4a058]/55'
        }`}
      >
        All
      </button>
    </div>
  );
};

export interface SmartQtyMenuConfig {
  title: string;
  subtitle?: string;
  ownedCount: number;
  verb: string;
  onExecuteQty: (qty: number | 'all') => void;
}

export const ConfirmModal: React.FC<{
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ title, message, confirmLabel = 'Confirm', danger, onConfirm, onCancel }) => (
  <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/72 p-4" onClick={onCancel}>
    <div
      onClick={(e) => e.stopPropagation()}
      className="rpg-panel rounded-lg w-full max-w-sm p-5 space-y-4"
    >
      <div className="space-y-1">
        <h3 className="font-display text-base text-[#f7ebd2]">{title}</h3>
        <p className="text-xs text-[#cfc2aa] leading-relaxed">{message}</p>
      </div>
      <div className="flex items-center justify-end gap-2">
        <button type="button" onClick={onCancel} className="rpg-btn px-3.5 py-1.5 rounded text-xs">
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`px-3.5 py-1.5 rounded text-xs font-semibold border transition-colors ${
            danger
              ? 'bg-[#8a2d24] border-[#f07b6e] text-[#fff4f2] hover:brightness-110'
              : 'rpg-btn-primary'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);
