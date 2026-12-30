import React, { useEffect, useState } from 'react';
import { Eye, Keyboard, Monitor, RotateCcw, Volume2, X } from 'lucide-react';
import { GameEngine } from '../game/gameEngine';
import {
  ChatFontSize,
  ColorblindMode,
  GameSettings,
  GraphicsPreset,
  Keybinds,
  MovementMode,
  ShadowQuality,
} from '../game/types';
import { DEFAULT_KEYBINDS, DEFAULT_SETTINGS, GRAPHICS_PRESETS } from '../game/saveSystem';

export type SettingsTab = 'audio' | 'graphics' | 'accessibility' | 'input';

interface SettingsModalProps {
  engine: GameEngine;
  settings: GameSettings;
  initialTab?: SettingsTab;
  onClose: () => void;
}

const KEYBIND_LABELS: { key: keyof Keybinds; label: string; hint: string }[] = [
  { key: 'eat', label: 'Eat Best Food', hint: 'Instant heal from pack' },
  { key: 'run', label: 'Toggle Run', hint: 'Switch walk / sprint' },
  { key: 'strike', label: 'Attack / Special', hint: 'Engage nearest enemy' },
  { key: 'loot', label: 'Loot Nearest', hint: 'Pick up closest drop' },
  { key: 'map', label: 'World Map', hint: 'Open map & waystones' },
  { key: 'pack', label: 'Inventory Tab', hint: 'Open pack dock' },
  { key: 'skills', label: 'Skills Tab', hint: 'Open skills overview' },
  { key: 'gear', label: 'Equipment Tab', hint: 'Open worn gear' },
  { key: 'settings', label: 'Options Menu', hint: 'Toggle this window' },
];

export function formatKeyCode(code: string): string {
  if (!code) return 'Unbound';
  if (code === 'Space') return 'Space';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Arrow')) return code.slice(5);
  return code;
}

const ToggleRow: React.FC<{
  label: string;
  desc?: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ label, desc, checked, onChange }) => (
  <label className="flex items-center justify-between gap-4 rpg-panel-inset rounded px-3 py-2.5 cursor-pointer hover:border-[#c4a058]/45 transition-colors">
    <div className="min-w-0">
      <div className="text-xs font-medium text-[#f3ead8]">{label}</div>
      {desc && <div className="text-[10.5px] text-[#9e927f]">{desc}</div>}
    </div>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="w-4 h-4 accent-[#d4a84f] shrink-0 cursor-pointer"
    />
  </label>
);

const SliderRow: React.FC<{
  label: string;
  desc?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (val: number) => void;
}> = ({ label, desc, value, min, max, step, display, onChange }) => (
  <div className="rpg-panel-inset rounded px-3 py-2.5 space-y-1.5">
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-xs font-medium text-[#f3ead8]">{label}</div>
        {desc && <div className="text-[10.5px] text-[#9e927f]">{desc}</div>}
      </div>
      <span className="font-mono text-[11px] text-[#f5d26a] tabular-nums shrink-0">{display}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[#d4a84f] cursor-pointer"
      aria-label={label}
    />
  </div>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  engine,
  settings,
  initialTab = 'audio',
  onClose,
}) => {
  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [capturing, setCapturing] = useState<keyof Keybinds | null>(null);
  const [bindNotice, setBindNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const kb = settings.keybinds ?? DEFAULT_KEYBINDS;

  useEffect(() => {
    if (!capturing) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setCapturing(null);
        setBindNotice(null);
        return;
      }
      if (['ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight'].includes(e.code)) {
        return;
      }
      const conflict = (Object.keys(kb) as (keyof Keybinds)[]).find((k) => k !== capturing && kb[k] === e.code);
      if (conflict) {
        const label = KEYBIND_LABELS.find((x) => x.key === conflict)?.label ?? conflict;
        setBindNotice(`Already bound to "${label}". Rebind that action first or choose another key.`);
        setCapturing(null);
        return;
      }
      engine.updateSettings({ keybinds: { ...kb, [capturing]: e.code } });
      setBindNotice(`Bound to ${formatKeyCode(e.code)}.`);
      setCapturing(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [capturing, kb, engine]);

  const applyPreset = (preset: GraphicsPreset) => {
    engine.updateSettings(GRAPHICS_PRESETS[preset]);
  };

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'audio', label: 'Audio', icon: <Volume2 size={14} /> },
    { id: 'graphics', label: 'Graphics', icon: <Monitor size={14} /> },
    { id: 'accessibility', label: 'Accessibility', icon: <Eye size={14} /> },
    { id: 'input', label: 'Input', icon: <Keyboard size={14} /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/68 p-4"
      onClick={() => {
        if (capturing) {
          setCapturing(null);
          return;
        }
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Settings and Options"
    >
      <div
        className="rpg-panel rounded-lg w-full max-w-2xl max-h-[86vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-3.5 border-b border-[#c4a058]/22 bg-[#1e1710]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#f7ebd2]">Settings &amp; Options</h2>
            <p className="text-[11px] text-[#a89b87]">Changes apply immediately and save automatically to this device.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#9e927f] hover:text-[#f7ebd2] p-1 rounded"
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-4 border-b border-[#c4a058]/20 bg-[#15100b]">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setCapturing(null);
                  setBindNotice(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#ecc66e] bg-[#4a3616]/45 text-[#ffefc4]'
                    : 'border-transparent text-[#9e927f] hover:text-[#f3ead8] hover:bg-[#221a12]'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto rpg-scroll space-y-3 text-xs">
          {tab === 'audio' && (
            <>
              <ToggleRow
                label="Procedural Music"
                desc="Ambient region-aware soundtrack synthesized locally"
                checked={settings.musicEnabled}
                onChange={(v) => engine.updateSettings({ musicEnabled: v })}
              />
              <SliderRow
                label="Music Volume"
                value={settings.musicVolume}
                min={0}
                max={1}
                step={0.05}
                display={`${Math.round(settings.musicVolume * 100)}%`}
                onChange={(v) => engine.updateSettings({ musicVolume: v })}
              />
              <ToggleRow
                label="Sound Effects"
                desc="Combat impacts, gathering chimes, loot drops, and UI clicks"
                checked={settings.sfxEnabled}
                onChange={(v) => engine.updateSettings({ sfxEnabled: v })}
              />
              <SliderRow
                label="SFX Volume"
                value={settings.sfxVolume}
                min={0}
                max={1}
                step={0.05}
                display={`${Math.round(settings.sfxVolume * 100)}%`}
                onChange={(v) => engine.updateSettings({ sfxVolume: v })}
              />
              <div className="pt-2 border-t border-[#c4a058]/15 space-y-2.5">
                <ToggleRow
                  label="Auto-Retaliate"
                  desc="Automatically strike back when attacked while idle"
                  checked={settings.autoRetaliate}
                  onChange={(v) => engine.updateSettings({ autoRetaliate: v })}
                />
                <ToggleRow
                  label="Automatic Local Saving"
                  desc="Saves progress to browser storage every 20 seconds"
                  checked={settings.autosaveEnabled !== false}
                  onChange={(v) => engine.updateSettings({ autosaveEnabled: v })}
                />
              </div>
            </>
          )}

          {tab === 'graphics' && (
            <>
              <div className="rpg-panel-inset rounded p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#f3ead8]">Graphics Preset</span>
                  <span className="text-[10.5px] font-mono text-[#a89b87] uppercase">{settings.graphicsPreset}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['low', 'medium', 'high', 'ultra'] as GraphicsPreset[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className={`py-1.5 rounded text-xs font-semibold capitalize border transition-colors ${
                        settings.graphicsPreset === p
                          ? 'bg-[#8f6a28]/60 border-[#ecc66e] text-[#fff6e0]'
                          : 'bg-[#1a140e] border-[#c4a058]/22 text-[#b8aa93] hover:border-[#c4a058]/60'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rpg-panel-inset rounded px-3 py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#f3ead8]">Shadow Quality</span>
                  <select
                    value={settings.shadowQuality}
                    onChange={(e) => engine.updateSettings({ shadowQuality: e.target.value as ShadowQuality })}
                    className="bg-[#120f0b] border border-[#c4a058]/35 rounded px-2 py-1 text-[11px] text-[#f3ead8]"
                  >
                    <option value="off">Off</option>
                    <option value="low">Low (512)</option>
                    <option value="medium">Medium (1024)</option>
                    <option value="high">High (2048)</option>
                  </select>
                </div>

                <div className="rpg-panel-inset rounded px-3 py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#f3ead8]">Render Scale</span>
                  <select
                    value={String(settings.resolutionScale)}
                    onChange={(e) => engine.updateSettings({ resolutionScale: Number(e.target.value) })}
                    className="bg-[#120f0b] border border-[#c4a058]/35 rounded px-2 py-1 text-[11px] text-[#f3ead8]"
                  >
                    <option value="0.7">70% (Performance)</option>
                    <option value="0.85">85%</option>
                    <option value="1">100% (Balanced)</option>
                    <option value="1.5">150% (Crisp)</option>
                  </select>
                </div>
              </div>

              <SliderRow
                label="Draw Distance"
                desc="How far distant mountains and regions remain rendered"
                value={settings.drawDistance}
                min={180}
                max={600}
                step={20}
                display={`${settings.drawDistance}m`}
                onChange={(v) => engine.updateSettings({ drawDistance: v })}
              />
              <SliderRow
                label="Atmospheric Fog Density"
                desc="Lower for clearer vistas, higher for thicker biome haze"
                value={settings.fogScale}
                min={0.5}
                max={1.7}
                step={0.05}
                display={`${Math.round(settings.fogScale * 100)}%`}
                onChange={(v) => engine.updateSettings({ fogScale: v })}
              />
              <SliderRow
                label="Scene Brightness (Exposure)"
                value={settings.exposure}
                min={0.8}
                max={1.45}
                step={0.05}
                display={settings.exposure.toFixed(2)}
                onChange={(v) => engine.updateSettings({ exposure: v })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <ToggleRow
                  label="Weather Particles"
                  desc="Snow, embers, mist, fireflies & pollen"
                  checked={settings.weatherEffects !== false}
                  onChange={(v) => engine.updateSettings({ weatherEffects: v })}
                />
                <ToggleRow
                  label="Clouds & Wildlife"
                  desc="Gliding birds, sheep, rabbits & clouds"
                  checked={settings.ambientLife !== false}
                  onChange={(v) => engine.updateSettings({ ambientLife: v })}
                />
                <ToggleRow
                  label="NPC Nameplates"
                  checked={settings.showNpcNames !== false}
                  onChange={(v) => engine.updateSettings({ showNpcNames: v })}
                />
                <ToggleRow
                  label="Enemy Health Bars"
                  checked={settings.showEnemyBars !== false}
                  onChange={(v) => engine.updateSettings({ showEnemyBars: v })}
                />
              </div>
              <ToggleRow
                label="Ground Loot Labels"
                desc="Show clickable rarity nameplates above dropped items"
                checked={settings.showGroundLabels !== false}
                onChange={(v) => engine.updateSettings({ showGroundLabels: v })}
              />
            </>
          )}

          {tab === 'accessibility' && (
            <>
              <ToggleRow
                label="Reduced Motion"
                desc="Pauses weather particles, fountain ripples, sigil spin, birds, critters, and UI drop animations"
                checked={Boolean(settings.reducedMotion)}
                onChange={(v) => engine.updateSettings({ reducedMotion: v })}
              />
              <ToggleRow
                label="Combat Screen Shake"
                desc="Subtle camera impact kick on heavy crits and boss slams"
                checked={settings.screenShake !== false}
                onChange={(v) => engine.updateSettings({ screenShake: v })}
              />
              <ToggleRow
                label="High Contrast Interface"
                desc="Darker solid panels, bolder borders, and brighter readable text"
                checked={Boolean(settings.highContrast)}
                onChange={(v) => engine.updateSettings({ highContrast: v })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rpg-panel-inset rounded px-3 py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#f3ead8]">Color Vision Filter</span>
                  <select
                    value={settings.colorblindMode ?? 'none'}
                    onChange={(e) => engine.updateSettings({ colorblindMode: e.target.value as ColorblindMode })}
                    className="bg-[#120f0b] border border-[#c4a058]/35 rounded px-2 py-1 text-[11px] text-[#f3ead8]"
                  >
                    <option value="none">Standard</option>
                    <option value="deuteranopia">Deuteranopia</option>
                    <option value="protanopia">Protanopia</option>
                    <option value="tritanopia">Tritanopia</option>
                  </select>
                </div>

                <div className="rpg-panel-inset rounded px-3 py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#f3ead8]">Chat Log Size</span>
                  <select
                    value={settings.chatFontSize ?? 'normal'}
                    onChange={(e) => engine.updateSettings({ chatFontSize: e.target.value as ChatFontSize })}
                    className="bg-[#120f0b] border border-[#c4a058]/35 rounded px-2 py-1 text-[11px] text-[#f3ead8]"
                  >
                    <option value="compact">Compact</option>
                    <option value="normal">Normal</option>
                    <option value="large">Large</option>
                  </select>
                </div>
              </div>

              <SliderRow
                label="HUD Scale"
                desc="Adjust interface sizing for readability"
                value={settings.uiScale ?? 1.0}
                min={0.85}
                max={1.18}
                step={0.03}
                display={`${Math.round((settings.uiScale ?? 1.0) * 100)}%`}
                onChange={(v) => engine.updateSettings({ uiScale: v })}
              />
              <SliderRow
                label="Night & Cave Brightness"
                desc="Lift outdoor night and underground dungeon visibility"
                value={settings.nightBrightness ?? 0.55}
                min={0.2}
                max={1.0}
                step={0.05}
                display={`${Math.round((settings.nightBrightness ?? 0.55) * 100)}%`}
                onChange={(v) => engine.updateSettings({ nightBrightness: v })}
              />
              <ToggleRow
                label="Floating XP Drops"
                desc="Display rising skill XP counters near the minimap"
                checked={settings.showFloatingXp !== false}
                onChange={(v) => engine.updateSettings({ showFloatingXp: v })}
              />
            </>
          )}

          {tab === 'input' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rpg-panel-inset rounded px-3 py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#f3ead8]">Movement Mode</span>
                  <select
                    value={settings.movementMode ?? 'both'}
                    onChange={(e) => engine.updateSettings({ movementMode: e.target.value as MovementMode })}
                    className="bg-[#120f0b] border border-[#c4a058]/35 rounded px-2 py-1 text-[11px] text-[#f3ead8]"
                  >
                    <option value="both">WASD + Click</option>
                    <option value="wasd">WASD Only</option>
                    <option value="click">Click-to-Move Only</option>
                  </select>
                </div>
                <ToggleRow
                  label="Shift+Click Drops Items"
                  desc="Disable to require right-click or Drop toggle"
                  checked={settings.shiftToDrop !== false}
                  onChange={(v) => engine.updateSettings({ shiftToDrop: v })}
                />
              </div>

              <div className="pt-2 border-t border-[#c4a058]/18 space-y-2">
                <div className="text-xs font-semibold text-[#f5e1af]">Item &amp; Transfer Preferences</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="rpg-panel-inset rounded px-3 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#f3ead8]">Default Transfer Qty</span>
                    <select
                      value={String(settings.defaultTransferQty ?? 1)}
                      onChange={(e) => {
                        const raw = e.target.value;
                        engine.updateSettings({ defaultTransferQty: raw === 'all' ? 'all' : Number(raw) });
                      }}
                      className="bg-[#120f0b] border border-[#c4a058]/35 rounded px-2 py-1 text-[11px] text-[#f3ead8]"
                    >
                      <option value="1">1</option>
                      <option value="5">5</option>
                      <option value="10">10</option>
                      <option value="15">15</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                      <option value="all">All</option>
                    </select>
                  </div>
                  <ToggleRow
                    label="Remember Last Quantity"
                    desc="Keep your most recent bank/shop amount"
                    checked={settings.rememberLastQty !== false}
                    onChange={(v) => engine.updateSettings({ rememberLastQty: v })}
                  />
                  <ToggleRow
                    label="Confirm Large Transactions"
                    desc="Warn before valuable drops or trades (≥ 2,000 gp)"
                    checked={settings.confirmLargeTransactions !== false}
                    onChange={(v) => engine.updateSettings({ confirmLargeTransactions: v })}
                  />
                  <ToggleRow
                    label="Compact Inventory UI"
                    desc="Tighter slot sizing in backpack & vault"
                    checked={Boolean(settings.compactInventory)}
                    onChange={(v) => engine.updateSettings({ compactInventory: v })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <SliderRow
                  label="Camera Zoom"
                  value={settings.cameraZoom}
                  min={9}
                  max={34}
                  step={0.5}
                  display={settings.cameraZoom.toFixed(1)}
                  onChange={(v) => engine.updateSettings({ cameraZoom: v })}
                />
                <SliderRow
                  label="Field of View"
                  value={settings.cameraFov ?? 48}
                  min={38}
                  max={64}
                  step={1}
                  display={`${settings.cameraFov ?? 48}°`}
                  onChange={(v) => engine.updateSettings({ cameraFov: v })}
                />
                <SliderRow
                  label="Orbit Sensitivity"
                  value={settings.cameraSensitivity ?? 1.0}
                  min={0.4}
                  max={2.0}
                  step={0.1}
                  display={`${(settings.cameraSensitivity ?? 1.0).toFixed(1)}×`}
                  onChange={(v) => engine.updateSettings({ cameraSensitivity: v })}
                />
                <SliderRow
                  label="Scroll Zoom Speed"
                  value={settings.zoomSensitivity ?? 1.0}
                  min={0.4}
                  max={2.0}
                  step={0.1}
                  display={`${(settings.zoomSensitivity ?? 1.0).toFixed(1)}×`}
                  onChange={(v) => engine.updateSettings({ zoomSensitivity: v })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <ToggleRow
                  label="Invert Horizontal Orbit"
                  checked={Boolean(settings.invertOrbitX)}
                  onChange={(v) => engine.updateSettings({ invertOrbitX: v })}
                />
                <ToggleRow
                  label="Invert Vertical Orbit"
                  checked={Boolean(settings.invertOrbitY)}
                  onChange={(v) => engine.updateSettings({ invertOrbitY: v })}
                />
                <ToggleRow
                  label="Invert Zoom Wheel"
                  checked={Boolean(settings.invertZoom)}
                  onChange={(v) => engine.updateSettings({ invertZoom: v })}
                />
              </div>

              {/* Keybind Remapping */}
              <div className="pt-2 border-t border-[#c4a058]/20 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-[#f5e1af]">Keybindings</div>
                    <div className="text-[10.5px] text-[#9e927f]">Click any key button, then press your preferred key (Esc cancels).</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      engine.updateSettings({ keybinds: { ...DEFAULT_KEYBINDS } });
                      setCapturing(null);
                      setBindNotice('Keybindings restored to default.');
                    }}
                    className="rpg-btn px-2.5 py-1 rounded text-[11px] flex items-center gap-1 whitespace-nowrap"
                  >
                    <RotateCcw size={11} /> Reset Keys
                  </button>
                </div>

                {bindNotice && (
                  <div className="text-[11px] text-[#f5d26a] bg-[#362812]/65 border border-[#c4a058]/35 rounded px-2.5 py-1.5">
                    {bindNotice}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {KEYBIND_LABELS.map((item) => {
                    const isListening = capturing === item.key;
                    return (
                      <div
                        key={item.key}
                        className="rpg-panel-inset rounded px-2.5 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-[11.5px] font-medium text-[#f3ead8] truncate">{item.label}</div>
                          <div className="text-[9.5px] text-[#948875] truncate">{item.hint}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setBindNotice(null);
                            setCapturing(isListening ? null : item.key);
                          }}
                          className={`font-mono text-[11px] px-2.5 py-1 rounded border min-w-[68px] text-center whitespace-nowrap transition-colors ${
                            isListening
                              ? 'bg-[#8f6a28] border-[#ffe078] text-[#1a130b] font-bold'
                              : 'bg-[#1a140e] border-[#c4a058]/35 text-[#f5d26a] hover:border-[#ecc66e]'
                          }`}
                        >
                          {isListening ? 'Press...' : formatKeyCode(kb[item.key])}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-5 py-3 border-t border-[#c4a058]/20 bg-[#15100b] text-xs">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="rpg-btn px-3 py-1.5 rounded text-[11px] flex items-center gap-1.5 text-[#d9b89c]"
            >
              <RotateCcw size={12} /> Reset All Defaults
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#f09286]">Restore every option?</span>
              <button
                type="button"
                onClick={() => {
                  engine.updateSettings({ ...DEFAULT_SETTINGS, keybinds: { ...DEFAULT_KEYBINDS } });
                  setConfirmReset(false);
                }}
                className="rpg-btn-primary px-2.5 py-1 rounded text-[11px]"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rpg-btn px-2.5 py-1 rounded text-[11px]"
              >
                Cancel
              </button>
            </div>
          )}

          <button type="button" onClick={onClose} className="rpg-btn-primary px-5 py-1.5 rounded text-xs">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
