import React, { useState } from 'react';
import { Trash2, Play, Plus, Settings } from 'lucide-react';
import { AppearanceConfig, SaveSlotSummary } from '../game/types';
import { DEFAULT_APPEARANCE } from '../game/saveSystem';
import { REGIONS } from '../game/data/worldData';
import { formatDuration } from '../game/xp';

interface TitleScreenProps {
  slots: SaveSlotSummary[];
  onLoadSlot: (slotId: number) => void;
  onCreateSlot: (slotId: number, name: string, appearance: AppearanceConfig) => void;
  onDeleteSlot: (slotId: number) => void;
  onOpenSettings: () => void;
}

const TUNIC_SWATCHES = ['#365a44', '#2e4c70', '#7a3b32', '#6b5134', '#4d3c66', '#3d454c'];
const CAPE_SWATCHES = ['#3e6e48', '#8c2d26', '#2e4c70', '#9c782c', '#5e3c7a', '#4a433d'];
const HAIR_SWATCHES = ['#4f3726', '#1f1b18', '#b88e44', '#8c4429', '#c9c4b8'];

export const TitleScreen: React.FC<TitleScreenProps> = ({ slots, onLoadSlot, onCreateSlot, onDeleteSlot, onOpenSettings }) => {
  const [creatingSlot, setCreatingSlot] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [appearance, setAppearance] = useState<AppearanceConfig>({ ...DEFAULT_APPEARANCE });

  const mostRecent = slots
    .filter((s) => s.exists && !s.corrupted)
    .sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0))[0];

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (creatingSlot === null) return;
    onCreateSlot(creatingSlot, name.trim() || 'Adventurer', appearance);
  };

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-black/50 via-black/30 to-black/75">
      <button
        type="button"
        onClick={onOpenSettings}
        className="fixed top-4 right-4 z-40 rpg-btn px-3 py-1.5 rounded text-xs flex items-center gap-1.5 whitespace-nowrap"
        aria-label="Open Settings and Options"
      >
        <Settings size={14} /> Options
      </button>
      <div className="w-full max-w-3xl flex flex-col items-center gap-6">
        <div className="text-center space-y-1.5">
          <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-wide text-[#f7ebd2] drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]">
            Valeheart
          </h1>
          <p className="text-sm text-[#e0d2b8] tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            Single-Player Fantasy RPG · 23 Skills · Offline Multi-Slot Saves
          </p>
        </div>

        {creatingSlot === null ? (
          <div className="w-full rpg-panel rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c4a058]/20 pb-4">
              <div>
                <h2 className="font-display text-lg text-[#f3ead8]">Choose Your Character</h2>
                <p className="text-xs text-[#b8aa93]">Progress saves automatically to local browser storage.</p>
              </div>
              {mostRecent && (
                <button
                  onClick={() => onLoadSlot(mostRecent.slotId)}
                  className="rpg-btn-primary px-5 py-2.5 rounded text-sm flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Play size={15} />
                  Continue {mostRecent.playerName}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {slots.map((slot) => (
                <div key={slot.slotId} className="rpg-panel-inset rounded-md p-4 flex flex-col justify-between gap-4 min-h-[168px]">
                  {slot.exists && !slot.corrupted ? (
                    <>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-[#c9b48a]">Slot {slot.slotId}</span>
                          {confirmDelete === slot.slotId ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteSlot(slot.slotId);
                                  setConfirmDelete(null);
                                }}
                                className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#8a2e24] text-[#fff6e0] border border-[#e06c60]"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDelete(null)}
                                className="text-[10px] px-1.5 py-0.5 rounded bg-[#2a2219] text-[#d9cbb0]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(slot.slotId)}
                              className="text-[#8f7e68] hover:text-[#e06c60] p-1 rounded transition-colors"
                              title="Delete character"
                              aria-label={`Delete ${slot.playerName}`}
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                        <div className="font-display text-lg text-[#f7ebd2] truncate">{slot.playerName}</div>
                        <div className="text-xs text-[#c7bca7] tabular-nums space-y-0.5">
                          <div>Combat Lv {slot.combatLevel} · Total {slot.totalLevel}</div>
                          <div>{slot.region ? REGIONS[slot.region].name : 'Oakhaven'}</div>
                          <div className="text-[#9e927f]">
                            {slot.questPoints ?? 0} QP · {formatDuration(slot.playTimeSec ?? 0)}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => onLoadSlot(slot.slotId)}
                        className="rpg-btn w-full py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Play size={13} />
                        Load Game
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="space-y-1">
                        <div className="text-[11px] font-mono text-[#8f7e68]">Slot {slot.slotId}</div>
                        <div className="font-display text-base text-[#b8aa93]">
                          {slot.corrupted ? 'Corrupted Save' : 'Empty Slot'}
                        </div>
                        <p className="text-xs text-[#857968]">Begin a fresh adventure in Oakhaven.</p>
                      </div>
                      <button
                        onClick={() => {
                          setName('');
                          setCreatingSlot(slot.slotId);
                        }}
                        className="rpg-btn w-full py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Plus size={14} />
                        New Character
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleStart} className="w-full max-w-md rpg-panel rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#c4a058]/20 pb-3">
              <h2 className="font-display text-lg text-[#f3ead8]">New Character · Slot {creatingSlot}</h2>
              <button type="button" onClick={() => setCreatingSlot(null)} className="text-xs text-[#b8aa93] hover:text-[#f3ead8]">
                Back
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="char-name" className="text-xs text-[#c7bca7]">Character Name</label>
              <input
                id="char-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={18}
                placeholder="Rowan, Lyra, Aldric..."
                className="w-full bg-[#120f0b] border border-[#c4a058]/40 rounded px-3 py-2 text-sm text-[#f3ead8] placeholder-[#6e6456]"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs text-[#c7bca7]">Tunic Colour</div>
              <div className="flex gap-2">
                {TUNIC_SWATCHES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setAppearance((a) => ({ ...a, tunicColor: c }))}
                    className={`w-7 h-7 rounded border-2 ${appearance.tunicColor === c ? 'border-[#f5ca56]' : 'border-black/60'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-[#c7bca7]">Cloak Colour</div>
              <div className="flex gap-2">
                {CAPE_SWATCHES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setAppearance((a) => ({ ...a, capeColor: c }))}
                    className={`w-7 h-7 rounded border-2 ${appearance.capeColor === c ? 'border-[#f5ca56]' : 'border-black/60'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-[#c7bca7]">Hair Colour</div>
              <div className="flex gap-2">
                {HAIR_SWATCHES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setAppearance((a) => ({ ...a, hairColor: c }))}
                    className={`w-7 h-7 rounded border-2 ${appearance.hairColor === c ? 'border-[#f5ca56]' : 'border-black/60'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <button type="submit" className="rpg-btn-primary w-full py-2.5 rounded text-sm mt-2">
              Enter Oakhaven
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
