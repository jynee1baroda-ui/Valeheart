import React, { useEffect, useRef } from 'react';
import { CloudFog, CloudRain, Flame, Footprints, Heart, Map as MapIcon, Moon, Snowflake, Sparkles, Sun, Sunrise, Sunset, Zap } from 'lucide-react';
import { EngineSnapshot } from '../game/types';
import { BUILDINGS, REGIONS, RIVERS, ROADS, WORLD_OBJECTS } from '../game/data/worldData';
import { NPCS } from '../game/data/npcsAndEnemies';
import { GameEngine } from '../game/gameEngine';

interface MinimapProps {
  engine: GameEngine;
  snapshot: EngineSnapshot;
  onOpenMap: () => void;
}

interface GaugeOrbProps {
  value: number;
  ratio: number;
  color: string;
  trackColor?: string;
  icon: React.ReactNode;
  title: string;
  active?: boolean;
  onClick?: () => void;
}

const GaugeOrb: React.FC<GaugeOrbProps> = ({
  value,
  ratio,
  color,
  trackColor = 'rgba(255,255,255,0.1)',
  icon,
  title,
  active,
  onClick,
}) => {
  const r = 17;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, ratio));
  const offset = circ * (1 - clamped);
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      onClick={onClick}
      title={title}
      className={`relative w-[42px] h-[42px] rounded-full bg-[#17120d]/95 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.65)] transition-colors ${
        active ? 'ring-1 ring-[#f0c76e]/80' : 'border border-[#c4a058]/32'
      } ${onClick ? 'hover:border-[#f0c76e] cursor-pointer' : ''}`}
    >
      <svg width={42} height={42} className="absolute inset-0 -rotate-90">
        <circle cx={21} cy={21} r={r} fill="none" stroke={trackColor} strokeWidth={3} />
        <circle
          cx={21}
          cy={21}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="relative flex flex-col items-center leading-none gap-0.5">
        {icon}
        <span className="font-mono text-[9px] font-semibold tabular-nums text-[#f7ebd2]">{value}</span>
      </div>
    </Tag>
  );
};

export const Minimap: React.FC<MinimapProps> = ({ engine, snapshot, onOpenMap }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { save, maxHp, maxPrayer } = snapshot;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const size = canvas.width;
    const r = size / 2;
    const scale = 1.6;

    ctx.save();
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(r, r, r - 2, 0, Math.PI * 2);
    ctx.clip();

    const reg = REGIONS[save.region];
    ctx.fillStyle = reg.groundColor;
    ctx.fillRect(0, 0, size, size);

    const toMini = (wx: number, wz: number) => ({
      x: r + (wx - save.x) * scale,
      y: r + (wz - save.z) * scale,
    });

    // Rivers
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const rv of RIVERS) {
      ctx.strokeStyle = rv.color;
      ctx.lineWidth = rv.width * scale;
      ctx.beginPath();
      rv.points.forEach(([x, z], i) => {
        const p = toMini(x, z);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }

    // Roads (now crisp outlined path ribbons!)
    for (const rd of ROADS) {
      ctx.strokeStyle = 'rgba(40,32,22,0.55)';
      ctx.lineWidth = rd.width * scale + 2.2;
      ctx.beginPath();
      rd.points.forEach(([x, z], i) => {
        const p = toMini(x, z);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();

      ctx.strokeStyle = rd.color;
      ctx.lineWidth = rd.width * scale;
      ctx.beginPath();
      rd.points.forEach(([x, z], i) => {
        const p = toMini(x, z);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }

    // Buildings
    ctx.fillStyle = '#473c32';
    ctx.strokeStyle = 'rgba(20,14,10,0.6)';
    ctx.lineWidth = 0.8;
    for (const b of BUILDINGS) {
      const bReg = REGIONS[b.region];
      if (Boolean(bReg?.isDungeon) !== Boolean(reg.isDungeon)) continue;
      if (reg.isDungeon && b.region !== save.region) continue;
      if (b.id === 'b_oak_estate' && !save.estate.built) continue;
      const p = toMini(b.x, b.z);
      if (Math.hypot(p.x - r, p.y - r) > r + 14) continue;
      ctx.fillRect(p.x - (b.w * scale) / 2, p.y - (b.d * scale) / 2, b.w * scale, b.d * scale);
      ctx.strokeRect(p.x - (b.w * scale) / 2, p.y - (b.d * scale) / 2, b.w * scale, b.d * scale);
    }

    // Resource nodes & portals
    for (const o of WORLD_OBJECTS) {
      const p = toMini(o.x, o.z);
      if (Math.hypot(p.x - r, p.y - r) > r) continue;
      if (o.kind === 'tree') ctx.fillStyle = '#2d6328';
      else if (o.kind === 'ore') ctx.fillStyle = '#a3b4c4';
      else if (o.kind === 'fishing_spot') ctx.fillStyle = '#5bc9eb';
      else if (o.kind === 'hunting_spot') ctx.fillStyle = '#d98a4a';
      else if (o.kind === 'prayer_altar' || o.kind === 'runecraft_altar') ctx.fillStyle = '#7fe0f5';
      else if (o.kind === 'portal' || o.kind === 'waystone') ctx.fillStyle = '#a97ef7';
      else if (o.kind === 'bank_chest') ctx.fillStyle = '#f5ca56';
      else if (o.kind === 'archaeology_site') ctx.fillStyle = '#e8b44c';
      else continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, o.kind === 'portal' || o.kind === 'archaeology_site' ? 3.2 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground Loot (warm gold diamond glint)
    ctx.fillStyle = '#ffd76a';
    for (const gi of snapshot.groundItems) {
      if (gi.region !== save.region) continue;
      const p = toMini(gi.x, gi.z);
      if (Math.hypot(p.x - r, p.y - r) > r) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // NPCs (warm gold dots)
    ctx.fillStyle = '#f7d65e';
    for (const n of Object.values(NPCS)) {
      const p = toMini(n.x, n.z);
      if (Math.hypot(p.x - r, p.y - r) > r) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Enemies (red dots, gold ring for Slayer target)
    const slayerId = save.slayerTask?.enemyDefId;
    for (const e of snapshot.enemies) {
      if (!e.alive || e.region !== save.region) continue;
      const p = toMini(e.x, e.z);
      if (Math.hypot(p.x - r, p.y - r) > r) continue;
      ctx.fillStyle = '#e04f43';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
      if (slayerId && e.defId === slayerId) {
        ctx.strokeStyle = '#ffd559';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Player marker
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#120f0b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(r, r, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Live World Event Beacon
    const ev = snapshot.worldEvent;
    if (ev && ev.claimsLeft > 0 && ev.region === save.region) {
      const p = toMini(ev.x, ev.z);
      const dist = Math.hypot(p.x - r, p.y - r);
      const ex = dist > r - 8 ? r + ((p.x - r) / dist) * (r - 8) : p.x;
      const ey = dist > r - 8 ? r + ((p.y - r) / dist) * (r - 8) : p.y;
      ctx.fillStyle = ev.color;
      ctx.strokeStyle = '#120d08';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ex, ey, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Tracked Objective / Clue / Event Compass Chevron
    const trk = save.trackedTarget;
    if (trk && trk.region === save.region) {
      const p = toMini(trk.x, trk.z);
      const dx = p.x - r;
      const dy = p.y - r;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      if (dist > r - 9) {
        const cx = r + Math.cos(ang) * (r - 8);
        const cy = r + Math.sin(ang) * (r - 8);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.fillStyle = trk.kind === 'event' ? '#7cd8ff' : '#ffd15c';
        ctx.strokeStyle = '#120d08';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(5, 0);
        ctx.lineTo(-4, -4);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-4, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = '#ffd15c';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Subtle radial vignette inside minimap rim
    const vig = ctx.createRadialGradient(r, r, r - 18, r, r, r);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, size, size);

    ctx.restore();
  }, [save.x, save.z, save.region, save.estate.built, save.slayerTask?.enemyDefId, save.trackedTarget, snapshot.worldEvent, snapshot.enemies, snapshot.groundItems]);

  const hpRatio = save.hp / Math.max(1, maxHp);
  const prRatio = save.prayerPoints / Math.max(1, maxPrayer);
  const runRatio = save.runEnergy / 100;
  const specRatio = save.specEnergy / 100;

  return (
    <div className="pointer-events-auto flex items-start gap-2.5">
      {/* Circular SVG Status Gauge Orbs */}
      <div className="grid grid-cols-2 gap-1.5 pt-0.5">
        <GaugeOrb
          value={Math.ceil(save.hp)}
          ratio={hpRatio}
          color={hpRatio < 0.3 ? '#ff574a' : '#d9483b'}
          icon={<Heart size={10} className="text-[#ef6c62]" />}
          title={`Hitpoints: ${Math.ceil(save.hp)} / ${maxHp}`}
        />
        <GaugeOrb
          value={Math.ceil(save.prayerPoints)}
          ratio={prRatio}
          color="#5ec8eb"
          icon={<Sparkles size={10} className="text-[#78d9f5]" />}
          title={`Prayer: ${Math.ceil(save.prayerPoints)} / ${maxPrayer}`}
        />
        <GaugeOrb
          value={Math.round(save.runEnergy)}
          ratio={runRatio}
          color={save.running ? '#f0c756' : '#857866'}
          icon={<Footprints size={10} className={save.running ? 'text-[#f5d26a]' : 'text-[#9e927f]'} />}
          title={`Run Energy: ${Math.round(save.runEnergy)}% (R to toggle)`}
          active={save.running}
          onClick={() => engine.toggleRun()}
        />
        <GaugeOrb
          value={Math.round(save.specEnergy)}
          ratio={specRatio}
          color="#f09a3e"
          icon={<Zap size={10} className="text-[#f7b157]" />}
          title={`Special Attack: ${Math.round(save.specEnergy)}% (Space in combat)`}
          onClick={() => engine.triggerSpecialAttack()}
        />
        {save.poisonTicks > 0 && (
          <div className="col-span-2 rpg-panel rounded px-2 py-0.5 flex items-center justify-center gap-1 border-[#4ed96c]/70">
            <Flame size={11} className="text-[#5ee07b]" />
            <span className="text-[10px] font-semibold text-[#7cf095]">Poisoned</span>
          </div>
        )}
      </div>

      {/* Brass-Rimmed Circular Minimap */}
      <button
        onClick={onOpenMap}
        className="relative rounded-full p-[3px] rpg-panel hover:border-[#f0c76e] transition-colors shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
        title="Open World Map (M)"
      >
        <div className="rounded-full p-[2px] border border-[#c4a058]/50 bg-[#120d08]">
          <canvas ref={canvasRef} width={132} height={132} className="block rounded-full" />
        </div>
        <div className="absolute -bottom-1 right-1 bg-[#1e1811] border border-[#d4a84f]/75 rounded-full p-1 text-[#f2cf72] shadow-md">
          <MapIcon size={12} />
        </div>
        <div className="absolute top-[5px] left-1/2 -translate-x-1/2 font-display text-[10px] font-bold text-[#ffebb8] drop-shadow-[0_1px_2px_rgba(0,0,0,1)]">
          N
        </div>
        <div
          className="absolute -bottom-1 left-1 bg-[#1e1811] border border-[#c4a058]/60 rounded px-1.5 py-0.5 flex items-center gap-1 text-[9px] font-mono text-[#e5d2a4] shadow-md"
          title={
            snapshot.dayPhase === 'morning' || snapshot.dayPhase === 'afternoon'
              ? 'Daytime: +15% Woodcutting & Archaeology speed'
              : snapshot.dayPhase === 'night' || snapshot.dayPhase === 'late_night' || snapshot.dayPhase === 'dusk'
                ? 'Dusk/Night: +12% Magic XP & +8% Spell damage'
                : 'Twilight: Shifting skies'
          }
        >
          {snapshot.dayPhase === 'morning' || snapshot.dayPhase === 'afternoon' ? (
            <Sun size={10} className="text-[#ffd25c]" />
          ) : snapshot.dayPhase === 'dawn' ? (
            <Sunrise size={10} className="text-[#f5a462]" />
          ) : snapshot.dayPhase === 'sunset' || snapshot.dayPhase === 'dusk' ? (
            <Sunset size={10} className="text-[#e87f5a]" />
          ) : (
            <Moon size={10} className="text-[#9cb8ff]" />
          )}
          <span className="capitalize">{snapshot.dayPhase.replace('_', ' ')}</span>
          {snapshot.weather === 'rain' && snapshot.weatherIntensity > 0.25 && (
            <CloudRain size={10} className="text-[#7ebdf5] ml-0.5" />
          )}
          {snapshot.weather === 'snow' && snapshot.weatherIntensity > 0.25 && (
            <Snowflake size={10} className="text-[#cfe8ff] ml-0.5" />
          )}
          {snapshot.weather === 'fog' && snapshot.weatherIntensity > 0.25 && (
            <CloudFog size={10} className="text-[#b8c4c2] ml-0.5" />
          )}
          {snapshot.activeLightRadius > 0 && (
            <Flame size={9} className="text-[#ffbb52] ml-0.5" />
          )}
        </div>
      </button>
    </div>
  );
};
