import React, { useId } from 'react';
import { SkillId } from '../game/types';

function adjustHex(hex: string, delta: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return hex;
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (num & 255) + delta));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export interface ItemIconProps {
  icon: string;
  color: string;
  size?: number;
  itemId?: string;
  secondaryColor?: string;
  rarity?: string;
  noted?: boolean;
}

export const ItemIcon: React.FC<ItemIconProps> = ({
  icon,
  color,
  size = 20,
  itemId,
  secondaryColor,
  rarity,
  noted,
}) => {
  const uid = useId().replace(/:/g, '');
  const s = size;
  const stroke = '#120d08';
  const base = color || '#b88f54';
  const hi = adjustHex(base, 58);
  const lo = adjustHex(base, -54);
  const mid2 = secondaryColor || hi;
  const id = (itemId ?? '').toLowerCase();

  const renderGlyph = () => {
    const gId = `ig_${uid}`;
    const rId = `ir_${uid}`;
    const lId = `il_${uid}`;
    const isRare = rarity === 'rare' || rarity === 'epic' || rarity === 'relic';

    switch (icon) {
      case 'sword': {
        const isScimitar = id.includes('scimitar') || id.includes('dawnbreaker');
        const isGreatsword = id.includes('cinderblade') || id.includes('greatsword');
        const isHalberd = id.includes('halberd');
        const isBriar = id.includes('briar') || id.includes('elderwood');
        if (isHalberd) {
          return (
            <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
              <defs>
                <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={hi} />
                  <stop offset="48%" stopColor={base} />
                  <stop offset="100%" stopColor={lo} />
                </linearGradient>
              </defs>
              <path d="M5.5 23.5L19.5 6.5" stroke="#5a3c22" strokeWidth={3.1} strokeLinecap="round" />
              <path d="M5.5 23.5L19.5 6.5" stroke="#8e653a" strokeWidth={1.4} strokeLinecap="round" />
              <path d="M17.5 4.2L22.5 2.5L21 8.5L16.5 7.2L17.5 4.2Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
              <path d="M14.5 7.2C18.5 5.2 22.8 7.5 23.4 11.8C20.5 11.8 18.2 13 16.5 14.5L13.5 10.5L14.5 7.2Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
              <path d="M16.2 7.8C18.8 7 21.2 8.2 22 10.4" stroke="#fff" strokeOpacity={0.55} strokeWidth={1} strokeLinecap="round" />
              <circle cx="15" cy="11.8" r="1.4" fill={mid2} stroke={stroke} strokeWidth={0.8} />
            </svg>
          );
        }
        if (isScimitar) {
          return (
            <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
              <defs>
                <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={hi} />
                  <stop offset="46%" stopColor={base} />
                  <stop offset="100%" stopColor={lo} />
                </linearGradient>
              </defs>
              <path d="M22.2 4.2C23.5 9.8 20.5 15.8 13.8 18.5L10.8 16.2C15.5 13.5 18 9.2 18.6 5.2C19.8 4.4 21 3.9 22.2 4.2Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.35} strokeLinejoin="round" />
              <path d="M21 5.6C21.8 10 19.2 14.6 13.8 17" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.1} strokeLinecap="round" />
              <path d="M9.2 14.5L14.8 19.5L13.3 21.2L7.7 16.2L9.2 14.5Z" fill="#d9ad55" stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
              <path d="M9.8 18.2L6.2 22.2" stroke="#5a381d" strokeWidth={3.2} strokeLinecap="round" />
              <circle cx="5.2" cy="23" r="1.9" fill="#e5be62" stroke={stroke} strokeWidth={1.1} />
            </svg>
          );
        }
        if (isGreatsword) {
          return (
            <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
              <defs>
                <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={mid2} />
                  <stop offset="45%" stopColor={base} />
                  <stop offset="100%" stopColor={lo} />
                </linearGradient>
                <radialGradient id={rId} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={mid2} stopOpacity="0.48" />
                  <stop offset="100%" stopColor={base} stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="16.5" cy="11.5" r="10" fill={`url(#${rId})`} />
              <path d="M23.5 3.2L24.5 7.5L14.5 18.2L10.2 14L20.8 4L23.5 3.2Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.35} strokeLinejoin="round" />
              <path d="M22.2 5.4L12.6 15.2" stroke="#fff6d6" strokeOpacity={0.75} strokeWidth={1.4} strokeLinecap="round" />
              <path d="M7.8 12.2L16.2 20.6L14.2 22.6L5.8 14.2L7.8 12.2Z" fill="#e0b24c" stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
              <path d="M9.8 18.8L5.2 23.4" stroke="#47281a" strokeWidth={3.6} strokeLinecap="round" />
              <circle cx="4.8" cy="23.8" r="2.1" fill={mid2} stroke={stroke} strokeWidth={1.1} />
            </svg>
          );
        }
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="48%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            {isBriar && <circle cx="16.5" cy="11.5" r="9.2" fill={base} fillOpacity={0.18} />}
            <path d="M22.6 3.6L12 14.2L14 16.2L24.6 5.6L25 2.8L22.6 3.6Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.35} strokeLinejoin="round" />
            <path d="M23 4.4L13.5 14" stroke="#ffffff" strokeOpacity={0.62} strokeWidth={1.1} strokeLinecap="round" />
            {isBriar && (
              <path d="M19.5 6.8L22 7.5M17 9.5L16.2 7.2M15.2 11.4L17.8 12.2" stroke={mid2} strokeWidth={1.1} strokeLinecap="round" />
            )}
            <path d="M9.2 12L16.2 19L14.6 20.6L12.8 18.8L8.4 23.2C7.8 23.8 6.8 23.8 6.2 23.2L5 22C4.4 21.4 4.4 20.4 5 19.8L9.4 15.4L7.6 13.6L9.2 12Z" fill="#7c542b" stroke={stroke} strokeWidth={1.25} strokeLinejoin="round" />
            <path d="M9 12.4L15.8 19.2" stroke="#e5bd62" strokeWidth={2.3} strokeLinecap="round" />
            <circle cx="5.4" cy="22.8" r="1.8" fill="#e5bd62" stroke={stroke} strokeWidth={1.1} />
          </svg>
        );
      }

      case 'axe': {
        const isGreataxe = id.includes('ironfang') || id.includes('greataxe');
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="50%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M6.8 23.5L19.2 7.2" stroke="#5e3b1e" strokeWidth={3.8} strokeLinecap="round" />
            <path d="M6.8 23.5L19.2 7.2" stroke="#966838" strokeWidth={1.7} strokeLinecap="round" />
            {isGreataxe ? (
              <path d="M13 6.2C10 4.5 7 6.5 6.8 10.5C9.5 10.8 11.8 12.2 13 13.6L16.5 10.2L19.2 13.8C21.2 12.5 23.2 10.6 24.4 7.8C23.8 4.4 20.5 3.4 16.8 5.2L13 6.2Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.3} strokeLinejoin="round" />
            ) : (
              <path d="M14.5 5.4C18.8 3.2 22.8 5 23.8 9C22 10.5 20.2 12.2 18.8 14L13.6 9.8C13.2 8.2 13.6 6.6 14.5 5.4Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.35} strokeLinejoin="round" />
            )}
            <path d="M16.4 5.5C19 4.8 21.4 5.8 22.4 8.2" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.15} strokeLinecap="round" />
            <circle cx="16.2" cy="9.6" r="1.4" fill="#d9b25a" stroke={stroke} strokeWidth={0.9} />
          </svg>
        );
      }

      case 'pickaxe':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="52%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M6.8 23.5L19.6 8.2" stroke="#5b3a1d" strokeWidth={3.5} strokeLinecap="round" />
            <path d="M6.8 23.5L19.6 8.2" stroke="#996d3c" strokeWidth={1.5} strokeLinecap="round" />
            <path d="M9.4 5.8C14.2 3 20.2 4.4 23.6 8.8L21.4 10.8C19.2 8.8 16.4 8.2 13.2 9.2L10.4 7.8L9.4 5.8Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.35} strokeLinejoin="round" />
            <path d="M12.2 6.2C15.8 5.2 19 6 21.5 8" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.1} strokeLinecap="round" />
            <rect x="16.8" y="6.8" width="3.2" height="3.2" rx="0.8" transform="rotate(42 18.4 8.4)" fill="#7b6852" stroke={stroke} strokeWidth={0.9} />
          </svg>
        );

      case 'bow':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="55%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M7.5 4.8C16.2 7 21 12.8 20.8 19.6C20.7 21.4 20.2 22.8 19.6 23.8" stroke={lo} strokeWidth={4.4} strokeLinecap="round" />
            <path d="M7.5 4.8C16.2 7 21 12.8 20.8 19.6C20.7 21.4 20.2 22.8 19.6 23.8" stroke={`url(#${gId})`} strokeWidth={2.7} strokeLinecap="round" />
            <path d="M7.5 4.8L19.6 23.6" stroke="#f0e4cc" strokeWidth={1.25} />
            <path d="M4.8 22L16.2 10.6" stroke="#b6874e" strokeWidth={2} strokeLinecap="round" />
            <path d="M17.8 9L13.5 9.8L17 13.3L17.8 9Z" fill="#dce5ec" stroke={stroke} strokeWidth={1} strokeLinejoin="round" />
            <circle cx="17.5" cy="12" r={1.6} fill={mid2} opacity={isRare ? 0.7 : 0} />
          </svg>
        );

      case 'arrow':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M5.5 22.5L20.5 7.5" stroke="#5d3c1e" strokeWidth={3.1} strokeLinecap="round" />
            <path d="M5.5 22.5L20.5 7.5" stroke="#c09257" strokeWidth={1.5} strokeLinecap="round" />
            <path d="M23.5 4.5L17.2 6.2L21.8 10.8L23.5 4.5Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
            <path d="M6.4 18.8L9.6 19.2L9.2 22.4M5 22.8L3.4 19.6L6.6 19.4" stroke="#f5eee0" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'staff':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <radialGradient id={rId} cx="42%" cy="38%" r="58%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor={mid2} />
                <stop offset="100%" stopColor={lo} />
              </radialGradient>
            </defs>
            <circle cx="19.2" cy="8.2" r="7.5" fill={mid2} fillOpacity={0.22} />
            <path d="M5.8 23.6L17.4 11.4" stroke="#4f3319" strokeWidth={3.8} strokeLinecap="round" />
            <path d="M5.8 23.6L17.4 11.4" stroke="#966c3c" strokeWidth={1.8} strokeLinecap="round" />
            <path d="M14.4 11.8C15 10.2 17.5 11.2 17.6 13.8" stroke="#e5bd62" strokeWidth={2.2} strokeLinecap="round" />
            <circle cx="19.6" cy="8.2" r="4.6" fill={`url(#${rId})`} stroke={stroke} strokeWidth={1.3} />
            <circle cx="18.1" cy="6.6" r="1.4" fill="#fff" fillOpacity={0.85} />
          </svg>
        );

      case 'shield': {
        const isRound = id.includes('wooden');
        if (isRound) {
          return (
            <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
              <defs>
                <radialGradient id={rId} cx="38%" cy="34%" r="68%">
                  <stop offset="0%" stopColor={hi} />
                  <stop offset="65%" stopColor={base} />
                  <stop offset="100%" stopColor={lo} />
                </radialGradient>
              </defs>
              <circle cx="14" cy="14" r="9.6" fill={`url(#${rId})`} stroke={stroke} strokeWidth={1.6} />
              <circle cx="14" cy="14" r="8.2" stroke="#b5a38a" strokeWidth={1.8} />
              <path d="M9.5 6.8V21.2M18.5 6.8V21.2" stroke={lo} strokeWidth={1} strokeOpacity={0.5} />
              <circle cx="14" cy="14" r="3" fill="#c7cdd4" stroke={stroke} strokeWidth={1.1} />
              <circle cx="13.2" cy="13.2" r="1" fill="#fff" fillOpacity={0.7} />
            </svg>
          );
        }
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="48%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M14 3.2L23 6.8V13.8C23 19.2 19.2 23 14 25C8.8 23 5 19.2 5 13.8V6.8L14 3.2Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.5} strokeLinejoin="round" />
            <path d="M14 5.2L20.8 7.9V13.6C20.8 18 17.8 21.1 14 22.8V5.2Z" fill="#000" fillOpacity={0.22} />
            <path d="M14 3.8L22.2 7.1V13.8C22.2 18.8 18.8 22.3 14 24.1" stroke="#f0dca8" strokeOpacity={0.35} strokeWidth={1} fill="none" />
            <path d="M14 8V18M10.2 12.2H17.8" stroke="#f7e3a8" strokeWidth={2} strokeLinecap="round" />
          </svg>
        );
      }

      case 'helm': {
        const isCrown = id.includes('crown');
        const isHat = id.includes('wizard_hat') || id.includes('cowl');
        if (isCrown) {
          return (
            <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
              <defs>
                <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fff3b5" />
                  <stop offset="50%" stopColor={base} />
                  <stop offset="100%" stopColor={lo} />
                </linearGradient>
              </defs>
              <path d="M4.5 20.5L3 9.2L9.2 13.8L14 5.2L18.8 13.8L25 9.2L23.5 20.5H4.5Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
              <circle cx="14" cy="16.2" r="2.2" fill={mid2} stroke={stroke} strokeWidth={1} />
              <circle cx="8.8" cy="17.2" r="1.2" fill="#e8584c" />
              <circle cx="19.2" cy="17.2" r="1.2" fill="#e8584c" />
              <path d="M5.2 20.2H22.8" stroke="#fff6d6" strokeWidth={1.3} strokeLinecap="round" />
            </svg>
          );
        }
        if (isHat) {
          return (
            <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
              <defs>
                <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={hi} />
                  <stop offset="60%" stopColor={base} />
                  <stop offset="100%" stopColor={lo} />
                </linearGradient>
              </defs>
              <path d="M14 4L21.5 18.5L24.2 20.6C18.5 22.8 9.5 22.8 3.8 20.6L6.5 18.5L14 4Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
              <path d="M8.5 17.5C12 18.6 16 18.6 19.5 17.5" stroke="#ecc66e" strokeWidth={2} strokeLinecap="round" />
              <path d="M12.5 8L10.5 14" stroke="#fff" strokeOpacity={0.38} strokeWidth={1.2} strokeLinecap="round" />
            </svg>
          );
        }
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0.1" y1="0" x2="0.9" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="48%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M6 15.5V12.5A8 8 0 0 1 22 12.5V15.5L20 22.5H16.2V16.8H11.8V22.5H8L6 15.5Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.45} strokeLinejoin="round" />
            <path d="M14 4.8V10.5M8.8 14H19.2" stroke="#18120c" strokeWidth={1.8} strokeLinecap="round" />
            <path d="M9.6 8.6C11.2 7.4 13 7 14.5 7.4" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.4} strokeLinecap="round" />
            {isRare && <path d="M14 4.8L16 2.8L18 4.8" stroke={mid2} strokeWidth={1.6} strokeLinecap="round" />}
          </svg>
        );
      }

      case 'body':
      case 'armour': {
        const isRobe = id.includes('robe');
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="48%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path
              d={
                isRobe
                  ? 'M9.5 4.2L14 6.6L18.5 4.2L23.5 8.5L21 13L18.6 11.8L20 23.8H8L9.4 11.8L7 13L4.5 8.5L9.5 4.2Z'
                  : 'M9.2 4.5L14 7L18.8 4.5L24 8.2L21.5 13L19 11.6V23.2H9V11.6L6.5 13L4 8.2L9.2 4.5Z'
              }
              fill={`url(#${gId})`}
              stroke={stroke}
              strokeWidth={1.45}
              strokeLinejoin="round"
            />
            <path d="M14 7V23.2" stroke="#000" strokeOpacity={0.28} strokeWidth={1.4} />
            <path d="M10.4 11H17.6" stroke="#fff" strokeOpacity={0.42} strokeWidth={1.3} strokeLinecap="round" />
            <path d="M9.6 15.8H18.4" stroke={isRobe ? '#ecc66e' : '#000'} strokeOpacity={isRobe ? 0.9 : 0.3} strokeWidth={1.5} />
            {secondaryColor && (
              <circle cx="14" cy="11.2" r="1.6" fill={secondaryColor} stroke={stroke} strokeWidth={0.8} />
            )}
          </svg>
        );
      }

      case 'legs':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="0.8">
                <stop offset="0%" stopColor={hi} />
                <stop offset="50%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M7.2 4.5H20.8L19.8 23.5H15L14 13.2L13 23.5H8.2L7.2 4.5Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.45} strokeLinejoin="round" />
            <path d="M7.5 8.2H20.5" stroke="#18120c" strokeWidth={1.6} />
            <path d="M10.2 10.6L10.8 20.5" stroke="#fff" strokeOpacity={0.42} strokeWidth={1.3} strokeLinecap="round" />
          </svg>
        );

      case 'cape':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0.2" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="55%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M8.8 4.4H19.2L23 23.2L14 20L5 23.2L8.8 4.4Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.45} strokeLinejoin="round" />
            <path d="M9.6 4.8C11 6.8 12.6 7.8 14 7.8C15.4 7.8 17 6.8 18.4 4.8" stroke="#ecc66e" strokeWidth={1.8} />
            <path d="M11.6 10.2L10.5 18.6" stroke="#fff" strokeOpacity={0.32} strokeWidth={1.3} strokeLinecap="round" />
          </svg>
        );

      case 'boots':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="55%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M9.2 5.2H15.8V16.2L21.8 18.8C22.5 19.1 23 19.8 23 20.6V22.8H7.5V5.2H9.2Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.45} strokeLinejoin="round" />
            <path d="M7.8 20H22.6" stroke="#18120c" strokeWidth={1.5} />
            <path d="M9.6 8.6H14.2" stroke="#fff" strokeOpacity={0.4} strokeWidth={1.3} strokeLinecap="round" />
          </svg>
        );

      case 'gloves':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M9.2 22.8V17.8L6.6 14.5A1.9 1.9 0 0 1 9.5 12.2L10.4 13.4V7.4A1.6 1.6 0 1 1 13.6 7.4V12.5V6.2A1.6 1.6 0 1 1 16.8 6.2V12.5V7.8A1.6 1.6 0 1 1 20 7.8V16.5A6.3 6.3 0 0 1 13.7 22.8H9.2Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.35} strokeLinejoin="round" />
            <path d="M9.4 19.2H18.4" stroke="#18120c" strokeWidth={1.4} />
          </svg>
        );

      case 'coins':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff0a8" />
                <stop offset="55%" stopColor="#e5b84b" />
                <stop offset="100%" stopColor="#8d6418" />
              </linearGradient>
            </defs>
            <ellipse cx="11.5" cy="18.8" rx="6.4" ry="3.7" fill="#9a6f1d" stroke={stroke} strokeWidth={1.3} />
            <ellipse cx="11.5" cy="15.8" rx="6.4" ry="3.7" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.3} />
            <ellipse cx="16.5" cy="12.2" rx="5.8" ry="3.4" fill="#a87920" stroke={stroke} strokeWidth={1.3} />
            <ellipse cx="16.5" cy="9.4" rx="5.8" ry="3.4" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.3} />
            <ellipse cx="15.2" cy="8.5" rx="2.4" ry="1.1" fill="#fff" fillOpacity={0.65} />
          </svg>
        );

      case 'fish':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="52%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M3.8 14C7.6 7.5 16.5 7.5 20.4 14C16.5 20.5 7.6 20.5 3.8 14Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
            <path d="M20.2 14L25 9V19L20.2 14Z" fill={lo} stroke={stroke} strokeWidth={1.35} strokeLinejoin="round" />
            <path d="M7.6 11.8C10.5 9.6 14.5 9.6 17.4 11.8" stroke="#fff" strokeOpacity={0.48} strokeWidth={1.2} strokeLinecap="round" />
            <circle cx="9.2" cy="13.2" r="1.4" fill={stroke} />
            <circle cx="8.8" cy="12.8" r="0.45" fill="#fff" />
            <path d="M13.5 11.6A3.6 3.6 0 0 0 13.5 16.4" stroke={stroke} strokeOpacity={0.45} strokeWidth={1.1} />
          </svg>
        );

      case 'ore':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#7a746b" />
                <stop offset="55%" stopColor="#524d47" />
                <stop offset="100%" stopColor="#312d28" />
              </linearGradient>
              <linearGradient id={lId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M5.2 19.6L7.8 9.2L14.5 5.2L22.2 10.2L20.8 20L12.8 23.2L5.2 19.6Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.45} strokeLinejoin="round" />
            <path d="M7.8 9.2L14.5 5.2L15.6 12.6L9.4 14.2L7.8 9.2Z" fill="#fff" fillOpacity={0.14} />
            <path d="M11 11.6L14.8 8.6L17.8 11.2L15.6 15.2L11 11.6Z" fill={`url(#${lId})`} stroke={stroke} strokeWidth={1} strokeLinejoin="round" />
            <path d="M15.8 16.4L19.4 14.8L18.8 18.4L15.8 18.8L15.8 16.4Z" fill={`url(#${lId})`} stroke={stroke} strokeWidth={0.95} />
            <circle cx="10.2" cy="17.2" r="1.8" fill={hi} stroke={stroke} strokeWidth={0.85} />
          </svg>
        );

      case 'bar':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="48%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M4.2 17L9 8.8H19.4L23.8 17L19.4 21H8.6L4.2 17Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.45} strokeLinejoin="round" />
            <path d="M9.4 10.6H18.4L20.4 14.8H7.2L9.4 10.6Z" fill="#fff" fillOpacity={0.38} />
            <path d="M7.2 16.8H20.8" stroke="#000" strokeOpacity={0.28} strokeWidth={1.3} />
          </svg>
        );

      case 'logs':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="60%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M5.2 11.2L18.8 7L23 11.2V17.6L9.4 21.8L5.2 17.6V11.2Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
            <ellipse cx="7.4" cy="14.4" rx="2.8" ry="3.8" fill="#d4b07f" stroke={stroke} strokeWidth={1.2} />
            <ellipse cx="7.4" cy="14.4" rx="1.4" ry="2" fill="none" stroke="#8d6238" strokeWidth={0.9} />
            <path d="M12 12.6L19.8 10.2M12.4 16.4L19.6 14.2" stroke="#1d140c" strokeOpacity={0.45} strokeWidth={1.15} strokeLinecap="round" />
          </svg>
        );

      case 'plank':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <rect x="4" y="9" width="20" height="10" rx="1.8" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.45} />
            <path d="M6.8 12.4H21M6.8 15.6H16.2" stroke="#24160a" strokeOpacity={0.4} strokeWidth={1.2} strokeLinecap="round" />
            <path d="M5.8 10.6H22" stroke="#fff" strokeOpacity={0.38} strokeWidth={1} strokeLinecap="round" />
          </svg>
        );

      case 'potion': {
        const isVial = id === 'vial';
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="55%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <rect x="11" y="4.2" width="6" height="2.8" rx="0.8" fill="#a87c4b" stroke={stroke} strokeWidth={1.2} />
            <path d="M11.6 7H16.4V11.2L21.5 18.8A3.8 3.8 0 0 1 18.3 24.4H9.7A3.8 3.8 0 0 1 6.5 18.8L11.6 11.2V7Z" fill="#2a282c" fillOpacity={0.78} stroke={stroke} strokeWidth={1.45} strokeLinejoin="round" />
            {!isVial && (
              <>
                <path d="M8.8 16.5H19.2L20.8 19.1A2.2 2.2 0 0 1 18.9 22.6H9.1A2.2 2.2 0 0 1 7.2 19.1L8.8 16.5Z" fill={`url(#${gId})`} />
                <ellipse cx="14" cy="16.5" rx="5.1" ry="1.2" fill={hi} fillOpacity={0.85} />
                <circle cx="11.5" cy="19.6" r="1" fill="#fff" fillOpacity={0.55} />
              </>
            )}
            <path d="M10 17.5L12.6 11.8" stroke="#fff" strokeOpacity={0.52} strokeWidth={1.3} strokeLinecap="round" />
          </svg>
        );
      }

      case 'gem':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity={0.95} />
                <stop offset="28%" stopColor={hi} />
                <stop offset="68%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M8.8 5H19.2L24 11.6L14 23.6L4 11.6L8.8 5Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.45} strokeLinejoin="round" />
            <path d="M8.8 5L14 11.6L19.2 5M4 11.6H24M14 11.6V23.6" stroke="#fff" strokeOpacity={0.48} strokeWidth={1.05} />
          </svg>
        );

      case 'ring':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fff0a6" />
                <stop offset="50%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <circle cx="14" cy="15.8" r="7" stroke={stroke} strokeWidth={5.2} />
            <circle cx="14" cy="15.8" r="7" stroke={`url(#${gId})`} strokeWidth={3.2} />
            <path d="M11 6H17L18.6 9.2L14 12.6L9.4 9.2L11 6Z" fill={mid2} stroke={stroke} strokeWidth={1.25} strokeLinejoin="round" />
            <path d="M12.2 7.2H14.5L13.5 9.8" stroke="#fff" strokeOpacity={0.65} strokeWidth={0.9} />
          </svg>
        );

      case 'amulet':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <radialGradient id={rId} cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#fff" />
                <stop offset="40%" stopColor={mid2} />
                <stop offset="100%" stopColor={lo} />
              </radialGradient>
            </defs>
            <path d="M8 4.8C8 9.6 10.6 13.2 14 13.2C17.4 13.2 20 9.6 20 4.8" stroke="#e5bd62" strokeWidth={2.2} strokeLinecap="round" />
            <path d="M14 13L19.4 18.2L14 23.6L8.6 18.2L14 13Z" fill={`url(#${rId})`} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
            <path d="M14 15L16.8 18.2L14 21.4L11.2 18.2L14 15Z" fill="#fff" fillOpacity={0.35} />
          </svg>
        );

      case 'relic':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <radialGradient id={rId} cx="50%" cy="45%" r="50%">
                <stop offset="0%" stopColor={mid2} stopOpacity={0.5} />
                <stop offset="100%" stopColor={base} stopOpacity={0} />
              </radialGradient>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={mid2} />
                <stop offset="50%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <circle cx="14" cy="14" r="11" fill={`url(#${rId})`} />
            <path d="M14 3.4L17 9.8L24 10.8L18.9 15.6L20.1 22.6L14 19.2L7.9 22.6L9.1 15.6L4 10.8L11 9.8L14 3.4Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.35} strokeLinejoin="round" />
            <circle cx="14" cy="13.8" r="2.7" fill="#fff7d6" fillOpacity={0.8} stroke={stroke} strokeWidth={0.8} />
          </svg>
        );

      case 'rune':
      case 'crystal':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#857e74" />
                <stop offset="55%" stopColor="#5c564f" />
                <stop offset="100%" stopColor="#3b3631" />
              </linearGradient>
            </defs>
            <path d="M6.4 13.4L10.4 6.2H17.6L21.6 13.4L19.4 21.4L14 23.6L8.6 21.4L6.4 13.4Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.45} strokeLinejoin="round" />
            <circle cx="14" cy="14" r="4.8" fill={base} stroke={stroke} strokeWidth={1} />
            <circle cx="12.6" cy="12.4" r="1.5" fill="#fff" fillOpacity={0.78} />
          </svg>
        );

      case 'herb':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M6.8 23C9.6 16 14 11 21 7" stroke="#3f6e2d" strokeWidth={2.2} strokeLinecap="round" />
            <path d="M11.2 13.6C7 12 5.6 8.2 7.8 6.4C10.2 5.6 13 8 13.5 11.4L11.2 13.6Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.25} />
            <path d="M15.2 15.2C17 18.8 21 19.6 22.8 17.4C23.2 14.8 20.6 12.2 17.4 12.2L15.2 15.2Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.25} />
            <path d="M16.8 10C16.8 6.4 19.8 4.4 22 5.2C22.8 7.6 21 10.6 18 11.4L16.8 10Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.25} />
          </svg>
        );

      case 'seed':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <radialGradient id={rId} cx="38%" cy="35%" r="65%">
                <stop offset="0%" stopColor={hi} />
                <stop offset="65%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </radialGradient>
            </defs>
            <path d="M14 5.2C18.8 8.8 20.6 13.2 20.6 16.8A6.6 6.6 0 0 1 7.4 16.8C7.4 13.2 9.2 8.8 14 5.2Z" fill={`url(#${rId})`} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
            <path d="M14 9.5V19.6" stroke="#fff" strokeOpacity={0.42} strokeWidth={1.3} strokeLinecap="round" />
          </svg>
        );

      case 'fire':
      case 'torch':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff4a8" />
                <stop offset="48%" stopColor={base || '#ff882e'} />
                <stop offset="100%" stopColor="#a82c12" />
              </linearGradient>
            </defs>
            {icon === 'torch' && (
              <path d="M12.2 13.5H15.8L14.8 24H13.2L12.2 13.5Z" fill="#7d5430" stroke={stroke} strokeWidth={1.3} />
            )}
            <path d="M14.2 3.8C16 7.8 21.2 10.6 21.2 16.4A7.2 7.2 0 0 1 6.8 16.4C6.8 12.8 9.2 10 11 8.2C10.8 10 11.6 11.5 12.8 12C12 9 13 6.2 14.2 3.8Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.35} strokeLinejoin="round" />
            <path d="M14 13C15.8 15 17 16.8 17 18.8A3 3 0 0 1 11 18.8C11 16.8 12.2 15 14 13Z" fill="#fff4b0" />
          </svg>
        );

      case 'bread':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="65%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M4.6 17C4.6 11 8.8 7.5 14 7.5C19.2 7.5 23.4 11 23.4 17C23.4 19.4 21.6 20.8 19.4 20.8H8.6C6.4 20.8 4.6 19.4 4.6 17Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.45} strokeLinejoin="round" />
            <path d="M9.8 11.2L12 15M14.2 10.6L16.4 14.6M18.6 11.4L20 14.4" stroke="#6b4218" strokeWidth={1.6} strokeLinecap="round" />
          </svg>
        );

      case 'scroll':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f5e9ce" />
                <stop offset="65%" stopColor={base || '#d4be8a'} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M7.6 5.8H20.4A2.2 2.2 0 0 1 22.6 8V22.2H9.8A2.2 2.2 0 0 1 7.6 20V5.8Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
            <path d="M5.6 7.8A2 2 0 0 1 9.6 7.8V20" stroke="#9e8048" strokeWidth={1.8} />
            <path d="M11.6 10.8H18.6M11.6 14.4H18.6M11.6 18H16" stroke="#5e4624" strokeWidth={1.4} strokeLinecap="round" />
            {secondaryColor && <circle cx="19.6" cy="20.4" r="2.2" fill={secondaryColor} stroke={stroke} strokeWidth={0.9} />}
          </svg>
        );

      case 'bones':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <path d="M8.8 19.2L19.2 8.8" stroke={stroke} strokeWidth={6} strokeLinecap="round" />
            <path d="M8.8 19.2L19.2 8.8" stroke={base || '#ebe2cf'} strokeWidth={3.8} strokeLinecap="round" />
            <circle cx="7" cy="17.8" r="2.4" fill={base || '#ebe2cf'} stroke={stroke} strokeWidth={1.2} />
            <circle cx="10.2" cy="21" r="2.4" fill={base || '#ebe2cf'} stroke={stroke} strokeWidth={1.2} />
            <circle cx="17.8" cy="7" r="2.4" fill={base || '#ebe2cf'} stroke={stroke} strokeWidth={1.2} />
            <circle cx="21" cy="10.2" r="2.4" fill={base || '#ebe2cf'} stroke={stroke} strokeWidth={1.2} />
          </svg>
        );

      case 'rod':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <path d="M5.4 22.8C11 16.5 15.8 9.2 21 5.4" stroke="#59381c" strokeWidth={3.6} strokeLinecap="round" />
            <path d="M5.4 22.8C11 16.5 15.8 9.2 21 5.4" stroke="#9e703e" strokeWidth={1.6} strokeLinecap="round" />
            <path d="M21 5.4V19" stroke="#e4f2f8" strokeWidth={1.2} />
            <circle cx="21" cy="20.2" r="2.4" fill={base || '#5bc9eb'} stroke={stroke} strokeWidth={1.1} />
          </svg>
        );

      case 'chest':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="55%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <rect x="4.5" y="10" width="19" height="12.5" rx="2.2" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.45} />
            <path d="M4.5 11.8C4.5 8.2 7.2 6.5 10 6.5H18C20.8 6.5 23.5 8.2 23.5 11.8" fill={hi} stroke={stroke} strokeWidth={1.4} />
            <path d="M4.5 13.8H23.5" stroke="#f0c85e" strokeWidth={2} />
            <rect x="12" y="12" width="4" height="4.4" rx="0.8" fill="#ffd970" stroke={stroke} strokeWidth={1.1} />
          </svg>
        );

      case 'lantern':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <radialGradient id={rId} cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="#fff9d6" />
                <stop offset="65%" stopColor={base || '#ffd270'} />
                <stop offset="100%" stopColor={lo} />
              </radialGradient>
            </defs>
            <circle cx="14" cy="14" r="9.5" fill={base} fillOpacity={0.22} />
            <path d="M11 5.2A3 3 0 0 1 17 5.2V7H11V5.2Z" stroke="#d9ad55" strokeWidth={1.6} />
            <path d="M8.8 7.5H19.2L20.6 19.8H7.4L8.8 7.5Z" fill="#2a2219" stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
            <path d="M10.4 9.6H17.6L18.5 18H9.5L10.4 9.6Z" fill={`url(#${rId})`} />
            <path d="M7.6 19.8H20.4V22.4H7.6Z" fill="#9c7838" stroke={stroke} strokeWidth={1.2} />
          </svg>
        );

      case 'feather':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <path d="M22.8 4.8C16.6 4.6 10.6 8.8 7.8 15.2L7 18.6L10.4 17.8C16.8 15 21 9 22.8 4.8Z" fill={base || '#f0ece1'} stroke={stroke} strokeWidth={1.35} strokeLinejoin="round" />
            <path d="M5.6 22.4L19.8 8.2" stroke="#8f7854" strokeWidth={1.6} strokeLinecap="round" />
          </svg>
        );

      case 'food':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="60%" stopColor={base} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M6.2 15.8C6.2 10.2 9.8 6.8 14 6.8C18.2 6.8 21.8 10.2 21.8 15.8C21.8 19 19.4 21.2 14 21.2C8.6 21.2 6.2 19 6.2 15.8Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
            <ellipse cx="14" cy="12.8" rx="4.8" ry="2.4" fill="#fff0d4" fillOpacity={0.5} />
            <path d="M4.6 16.8H23.4" stroke="#f0d5a4" strokeWidth={1.8} strokeLinecap="round" />
          </svg>
        );

      case 'hide':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <defs>
              <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={hi} />
                <stop offset="100%" stopColor={lo} />
              </linearGradient>
            </defs>
            <path d="M8.8 5.2L14 7.2L19.2 5.2L22.6 8.8L20.2 12.8L22.4 19L18.4 22.8L14 20.6L9.6 22.8L5.6 19L7.8 12.8L5.4 8.8L8.8 5.2Z" fill={`url(#${gId})`} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
            <path d="M11 11C12.8 12.2 15.2 12.2 17 11M10.4 16.2C12.8 17.6 15.2 17.6 17.6 16.2" stroke="#3b2210" strokeOpacity={0.45} strokeWidth={1.3} strokeLinecap="round" />
          </svg>
        );

      case 'snare':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="8" stroke={stroke} strokeWidth={4.2} />
            <circle cx="14" cy="14" r="8" stroke={base || '#c7a468'} strokeWidth={2.4} />
            <path d="M14 22V24.6M11 7.8L14 4.2L17 7.8" stroke="#967442" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'crown':
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <path d="M5 20.5L3.4 8.8L9.6 13.8L14 5.8L18.4 13.8L24.6 8.8L23 20.5H5Z" fill={base || '#f5c64f'} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" />
            <circle cx="14" cy="16.2" r="1.9" fill="#d9453c" />
          </svg>
        );

      default:
        return (
          <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
            <path d="M7.6 9.8H20.4L21.8 21.8A2 2 0 0 1 19.8 23.8H8.2A2 2 0 0 1 6.2 21.8L7.6 9.8Z" fill={base} stroke={stroke} strokeWidth={1.45} strokeLinejoin="round" />
            <path d="M10.6 9.8V7.6A3.4 3.4 0 0 1 17.4 7.6V9.8" stroke="#d9ad55" strokeWidth={1.8} />
            <rect x="11.8" y="14" width="4.4" height="3.2" rx="0.8" fill="#ecc66e" stroke={stroke} strokeWidth={1} />
          </svg>
        );
    }
  };

  if (!noted) return renderGlyph();

  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: s, height: s }}>
      <span
        className="absolute inset-0 rounded-[3px] border border-[#8e7448] bg-gradient-to-br from-[#f2e5c4] via-[#e4d2a5] to-[#cbb27e] shadow-[0_1px_3px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      />
      <span className="relative scale-[0.76]">{renderGlyph()}</span>
    </span>
  );
};

export const SkillIcon: React.FC<{ skill: SkillId; color: string; size?: number }> = ({
  skill,
  color,
  size = 16,
}) => {
  const s = size;
  const stroke = '#120e09';

  switch (skill) {
    case 'attack':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M18.5 3.5L9 13l2 2 9.5-9.5.6-2.6-2.6.6z" fill={color} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M7.5 11.5l5 5-1.3 1.3-1.4-1.4-3.3 3.3-1.7-1.7 3.3-3.3-1.4-1.4 1.8-1.8z" fill="#b88d50" stroke={stroke} strokeWidth={1.1} />
        </svg>
      );
    case 'strength':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M6 12.5V8.8a1.5 1.5 0 0 1 3 0V11V7.6a1.5 1.5 0 0 1 3 0V11V8.2a1.5 1.5 0 0 1 3 0V11V9.5a1.5 1.5 0 0 1 3 0v5.5a5 5 0 0 1-5 5H9.5A3.5 3.5 0 0 1 6 16.5v-4z" fill={color} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M7.8 14.2h8.4" stroke="#120e09" strokeOpacity={0.5} strokeWidth={1.3} strokeLinecap="round" />
        </svg>
      );
    case 'defence':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M12 3l7.5 3v6c0 4.6-3.1 7.9-7.5 9.5C7.6 19.9 4.5 16.6 4.5 12V6L12 3z" fill={color} stroke={stroke} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M12 6.8v9.4M8.5 10.6h7" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.5} strokeLinecap="round" />
        </svg>
      );
    case 'ranged':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M7 4c7 2 10.5 6.8 10.5 12.5L16.5 20" stroke={color} strokeWidth={2.3} strokeLinecap="round" />
          <path d="M7 4l9.5 16" stroke="#f0e4ca" strokeWidth={1.1} />
          <path d="M4.5 16l9-9" stroke="#d9b272" strokeWidth={1.6} strokeLinecap="round" />
          <path d="M15 5.5l-3.4.7 2.7 2.7.7-3.4z" fill="#e8f1f5" stroke={stroke} strokeWidth={0.8} />
        </svg>
      );
    case 'magic':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M5 19L15 9" stroke="#a67c47" strokeWidth={2.3} strokeLinecap="round" />
          <path d="M17.2 3.2l1.2 2.9 2.9 1.2-2.9 1.2-1.2 2.9-1.2-2.9-2.9-1.2 2.9-1.2 1.2-2.9z" fill={color} stroke={stroke} strokeWidth={1} />
          <circle cx="8" cy="7" r="1.3" fill={color} />
        </svg>
      );
    case 'prayer':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z" fill={color} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
          <circle cx="12" cy="11" r="2" fill="#ffffff" fillOpacity={0.75} />
        </svg>
      );
    case 'hitpoints':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M12 20s-7.5-4.8-7.5-10.2a4.3 4.3 0 0 1 7.5-2.8 4.3 4.3 0 0 1 7.5 2.8C19.5 15.2 12 20 12 20z" fill={color} stroke={stroke} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M8.5 8.5a2 2 0 0 1 2.2-.8" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.2} strokeLinecap="round" />
        </svg>
      );
    case 'mining':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M6 19.5L16 7.5" stroke="#996d3c" strokeWidth={2.4} strokeLinecap="round" />
          <path d="M8.4 5c4-2.1 8.8-1.1 11.4 2.4l-2 1.7c-1.8-1.5-4-2-6.3-1.2L8.4 5z" fill={color} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
        </svg>
      );
    case 'woodcutting':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="10.2" y="13.5" width="3.6" height="7" rx="0.8" fill="#82562d" stroke={stroke} strokeWidth={1.1} />
          <path d="M12 3.2L5.5 12h3.2L5 16h14l-3.7-4h3.2L12 3.2z" fill={color} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
        </svg>
      );
    case 'fishing':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M3.5 12c3.2-5 10.2-5 13.4 0-3.2 5-10.2 5-13.4 0z" fill={color} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M16.8 12l3.7-3.8v7.6L16.8 12z" fill={color} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
          <circle cx="8" cy="11.2" r="1.1" fill={stroke} />
        </svg>
      );
    case 'farming':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M12 20V5" stroke={color} strokeWidth={2} strokeLinecap="round" />
          <path d="M12 15c-3 0-5.2-1.8-5.2-4.2 2.8 0 5.2 1.6 5.2 4.2z" fill={color} stroke={stroke} strokeWidth={1.1} />
          <path d="M12 12c3 0 5.2-1.8 5.2-4.2-2.8 0-5.2 1.6-5.2 4.2z" fill={color} stroke={stroke} strokeWidth={1.1} />
          <path d="M12 9c-2.5 0-4.2-1.5-4.2-3.4 2.2 0 4.2 1.3 4.2 3.4z" fill={color} stroke={stroke} strokeWidth={1.1} />
        </svg>
      );
    case 'hunter':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M12 12.2c3.2 0 5.2 2.4 5.2 4.8 0 1.8-1.4 3-3 3-.9 0-1.5-.4-2.2-.4s-1.3.4-2.2.4c-1.6 0-3-1.2-3-3 0-2.4 2-4.8 5.2-4.8z" fill={color} stroke={stroke} strokeWidth={1.2} />
          <ellipse cx="7" cy="9.6" rx="1.7" ry="2.2" fill={color} stroke={stroke} strokeWidth={1.1} />
          <ellipse cx="10.2" cy="6.8" rx="1.6" ry="2.1" fill={color} stroke={stroke} strokeWidth={1.1} />
          <ellipse cx="13.8" cy="6.8" rx="1.6" ry="2.1" fill={color} stroke={stroke} strokeWidth={1.1} />
          <ellipse cx="17" cy="9.6" rx="1.7" ry="2.2" fill={color} stroke={stroke} strokeWidth={1.1} />
        </svg>
      );
    case 'smithing':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M3.5 9.2h12.2l5 1.8c-2 1.8-3.8 2.4-5.5 2.4v2.6l2.8 3H5.5l2.5-3v-2.6c-2-.4-3.6-1.8-4.5-4.2z" fill={color} stroke={stroke} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M6 10.6h9" stroke="#fff" strokeOpacity={0.35} strokeWidth={1} strokeLinecap="round" />
        </svg>
      );
    case 'crafting':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M7.5 4.8h9L20.2 10 12 19.6 3.8 10l3.7-5.2z" fill={color} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M3.8 10h16.4M12 10v9.6" stroke="#fff" strokeOpacity={0.42} strokeWidth={1} />
        </svg>
      );
    case 'cooking':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M5 10.8h14l-1.2 6.8A3 3 0 0 1 14.8 20H9.2a3 3 0 0 1-3-2.4L5 10.8z" fill={color} stroke={stroke} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M3.8 10.8h16.4" stroke="#d9c6a0" strokeWidth={2} strokeLinecap="round" />
          <path d="M9.2 7.5c0-1.4 1.2-1.8 1.2-3M14 7.5c0-1.4 1.2-1.8 1.2-3" stroke="#f0d9b2" strokeWidth={1.3} strokeLinecap="round" />
        </svg>
      );
    case 'firemaking':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M12.2 3.2c1.4 3.5 5.6 5.6 5.6 10.2a5.8 5.8 0 0 1-11.6 0c0-2.9 1.8-5.1 3.2-6.6-.1 1.5.6 2.6 1.6 3-.6-2.2.1-4.5 1.2-6.6z" fill={color} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M12 11.4c1.5 1.6 2.4 2.9 2.4 4.5a2.4 2.4 0 0 1-4.8 0c0-1.5.9-2.8 2.4-4.5z" fill="#ffe078" />
          <path d="M5.5 20l13-2.5M5.5 17.5L18.5 20" stroke="#7d522c" strokeWidth={1.8} strokeLinecap="round" />
        </svg>
      );
    case 'fletching':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M4.8 19.2L17.4 6.6" stroke="#b88d50" strokeWidth={2.2} strokeLinecap="round" />
          <path d="M19.8 4.2l-5.6 1.4 4.2 4.2 1.4-5.6z" fill={color} stroke={stroke} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M6.8 17.2l-2.6-1.2 1.6-2.6M6.8 17.2l1.2 2.6 2.6-1.6" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'herblore':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M9.6 4.2h4.8v2.2H9.6z" fill="#9c7848" stroke={stroke} strokeWidth={1.1} />
          <path d="M10 6.4h4v3.4l4.4 6.6A3 3 0 0 1 15.8 21H8.2a3 3 0 0 1-2.6-4.6L10 9.8V6.4z" fill="#292420" stroke={stroke} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M7.6 14.5h8.8l1.2 2a1.7 1.7 0 0 1-1.5 2.6H7.9a1.7 1.7 0 0 1-1.5-2.6l1.2-2z" fill={color} />
        </svg>
      );
    case 'construction':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M3.5 11.2L12 4l8.5 7.2H18v8.6H6v-8.6H3.5z" fill={color} stroke={stroke} strokeWidth={1.3} strokeLinejoin="round" />
          <rect x="10" y="13.5" width="4" height="6.3" fill="#4f3720" stroke={stroke} strokeWidth={1} />
        </svg>
      );
    case 'runecrafting':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M6 11.5L9.2 4.8h5.6L18 11.5 15.8 19 12 20.5 8.2 19 6 11.5z" fill="#4f4a43" stroke={stroke} strokeWidth={1.3} strokeLinejoin="round" />
          <path d="M12 7.2L15.2 12 12 16.8 8.8 12 12 7.2z" fill={color} />
        </svg>
      );
    case 'agility':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M9.5 6.5h4.5v7l5 2.2a1.4 1.4 0 0 1 .9 1.3v2H7.8v-12.5h1.7z" fill={color} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M3.5 9.8h4.5M2.5 12.8h5.5M4 15.8h3.5" stroke={color} strokeWidth={1.7} strokeLinecap="round" />
        </svg>
      );
    case 'thieving':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M9 5.5l1.5 2.2h3L15 5.5l-1.2-1.8h-3.6L9 5.5z" fill="#b89050" stroke={stroke} strokeWidth={1.1} />
          <path d="M8.5 8h7c2.2 2.2 3.5 5.1 3.5 7.5A4.5 4.5 0 0 1 14.5 20h-5A4.5 4.5 0 0 1 5 15.5c0-2.4 1.3-5.3 3.5-7.5z" fill={color} stroke={stroke} strokeWidth={1.3} strokeLinejoin="round" />
          <circle cx="12" cy="14" r="2.1" fill="#ffd86b" stroke={stroke} strokeWidth={0.9} />
        </svg>
      );
    case 'slayer':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M6.2 12a5.8 5.8 0 1 1 11.6 0c0 2-1 3.7-2.4 4.7V19h-6.8v-2.3C7.2 15.7 6.2 14 6.2 12z" fill={color} stroke={stroke} strokeWidth={1.3} strokeLinejoin="round" />
          <circle cx="9.8" cy="12" r="1.4" fill={stroke} />
          <circle cx="14.2" cy="12" r="1.4" fill={stroke} />
          <path d="M10.8 19v-2M13.2 19v-2" stroke={stroke} strokeWidth={1.1} />
        </svg>
      );
  }
};
