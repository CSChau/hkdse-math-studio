import React from 'react';
import type { StudioEquipState } from '../types';

interface StudioArtworkProps {
  equipped: StudioEquipState;
  compact?: boolean;
}

/**
 * Tasteful, teenager-appropriate inline SVG mathematical studio illustration.
 * Reflects the student's equipped desk, lamp, companion instrument/plant, and wall poster
 * with zero external image assets and calm editorial tones.
 */
export const StudioArtwork: React.FC<StudioArtworkProps> = ({
  equipped,
  compact = false,
}) => {
  const deskPalette =
    equipped.desk === 'desk_slate'
      ? { top: '#475569', edge: '#334155', mat: '#64748B', trim: null as string | null }
      : equipped.desk === 'desk_walnut'
        ? { top: '#6B4423', edge: '#4A2E16', mat: '#855832', trim: null as string | null }
        : equipped.desk === 'desk_harbour'
          ? { top: '#1E293B', edge: '#0F172A', mat: '#334155', trim: '#38BDF8' }
          : { top: '#D8BC98', edge: '#B8976E', mat: '#E7D4B8', trim: null as string | null };

  const lampColor =
    equipped.lamp === 'lamp_jade'
      ? { shade: '#0F766E', glow: '#99F6E4' }
      : equipped.lamp === 'lamp_cobalt'
        ? { shade: '#1D4ED8', glow: '#BFDBFE' }
        : equipped.lamp === 'lamp_sunset'
          ? { shade: '#EA580C', glow: '#FED7AA' }
          : { shade: '#D97706', glow: '#FDE68A' };

  return (
    <svg
      viewBox="0 0 360 190"
      className={compact ? 'h-auto w-full rounded-xl' : 'h-auto w-full max-w-[460px] rounded-2xl'}
      role="img"
      aria-label="Personalised mathematical studio workspace"
    >
      {/* Calm Studio Wall */}
      <rect x="0" y="0" width="360" height="190" rx="14" fill="#F4F2EC" />
      <rect x="0" y="132" width="360" height="58" fill="#EAE6DC" />

      {/* Subtle Lamp Light Cone */}
      <polygon
        points="74,82 32,140 128,140"
        fill={lampColor.glow}
        fillOpacity={equipped.lamp === 'lamp_sunset' ? '0.42' : '0.28'}
      />

      {/* Wall Poster Frame (Center-Right) */}
      <g transform="translate(154, 18)">
        <rect
          x="0"
          y="0"
          width="118"
          height="84"
          rx="6"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="2"
        />
        {equipped.poster === 'poster_parabola' ? (
          <>
            <rect x="7" y="7" width="104" height="70" rx="3" fill="#F0FDFA" />
            <line x1="16" y1="62" x2="102" y2="62" stroke="#64748B" strokeWidth="1" />
            <line x1="59" y1="16" x2="59" y2="70" stroke="#64748B" strokeWidth="1" />
            <path
              d="M 24 66 Q 59 12 94 66"
              fill="none"
              stroke="#0F766E"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="59" cy="39" r="3" fill="#D97706" />
          </>
        ) : equipped.poster === 'poster_golden' ? (
          <>
            <rect x="7" y="7" width="104" height="70" rx="3" fill="#F5F3FF" />
            <rect x="18" y="16" width="82" height="52" fill="none" stroke="#C4B5FD" strokeWidth="1" />
            <line x1="68" y1="16" x2="68" y2="68" stroke="#C4B5FD" strokeWidth="1" />
            <line x1="68" y1="47" x2="100" y2="47" stroke="#C4B5FD" strokeWidth="1" />
            <path
              d="M 18 68 A 50 50 0 0 1 68 18 A 30 30 0 0 1 98 48 A 18 18 0 0 1 80 66 A 10 10 0 0 1 70 56"
              fill="none"
              stroke="#7C3AED"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        ) : equipped.poster === 'poster_hk_skyline' ? (
          <>
            {/* Victoria Harbour Night Skyline Window */}
            <rect x="7" y="7" width="104" height="70" rx="3" fill="#0F172A" />
            <circle cx="92" cy="20" r="5" fill="#FDE68A" />
            <circle cx="26" cy="18" r="1.2" fill="#E2E8F0" />
            <circle cx="54" cy="15" r="1" fill="#E2E8F0" />
            {/* Iconic HK towers silhouette */}
            <rect x="14" y="42" width="11" height="23" fill="#1E293B" />
            <rect x="28" y="28" width="12" height="37" fill="#334155" />
            <polygon points="46,65 46,24 56,34 56,65" fill="#1E293B" stroke="#38BDF8" strokeWidth="0.9" />
            <rect x="61" y="34" width="14" height="31" fill="#334155" />
            <rect x="79" y="44" width="10" height="21" fill="#1E293B" />
            <rect x="92" y="38" width="13" height="27" fill="#334155" />
            {/* Harbour reflection lines */}
            <rect x="7" y="65" width="104" height="12" fill="#0C4A6E" />
            <line x1="20" y1="69" x2="42" y2="69" stroke="#38BDF8" strokeWidth="1" strokeOpacity="0.65" />
            <line x1="52" y1="72" x2="88" y2="72" stroke="#FDE68A" strokeWidth="1" strokeOpacity="0.6" />
          </>
        ) : equipped.poster === 'poster_5star' ? (
          <>
            {/* DSE 5** Target Pennant */}
            <rect x="7" y="7" width="104" height="70" rx="3" fill="#141E28" />
            <polygon points="18,16 100,16 100,56 59,69 18,56" fill="#0F766E" stroke="#FDE68A" strokeWidth="1.8" />
            <text
              x="59"
              y="34"
              textAnchor="middle"
              fill="#CCFBF1"
              fontSize="9"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              HKDSE MATHS
            </text>
            <text
              x="59"
              y="54"
              textAnchor="middle"
              fill="#FDE68A"
              fontSize="19"
              fontWeight="800"
              fontFamily="monospace"
            >
              5**
            </text>
          </>
        ) : (
          /* Default: Cartesian Blueprint */
          <>
            <rect x="7" y="7" width="104" height="70" rx="3" fill="#F8FAFC" />
            {[24, 41, 58, 75, 92].map((gx) => (
              <line key={gx} x1={gx} y1="12" x2={gx} y2="72" stroke="#E2E8F0" strokeWidth="0.8" />
            ))}
            {[24, 42, 60].map((gy) => (
              <line key={gy} x1="12" y1={gy} x2="106" y2={gy} stroke="#E2E8F0" strokeWidth="0.8" />
            ))}
            <line x1="16" y1="54" x2="102" y2="54" stroke="#475569" strokeWidth="1.2" />
            <line x1="41" y1="14" x2="41" y2="70" stroke="#475569" strokeWidth="1.2" />
            <line x1="20" y1="68" x2="98" y2="20" stroke="#0369A1" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="41" cy="54" r="2.2" fill="#16202A" />
          </>
        )}
      </g>

      {/* Desk Lamp (Left) */}
      <g>
        <rect x="42" y="132" width="38" height="7" rx="3" fill="#334155" />
        <line x1="58" y1="132" x2="46" y2="96" stroke="#475569" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="46" y1="96" x2="72" y2="74" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
        <circle cx="46" cy="96" r="3.5" fill="#1E293B" />
        {equipped.lamp === 'lamp_cobalt' ? (
          <path d="M 62 72 Q 80 62 96 76 L 86 84 Q 76 74 64 80 Z" fill={lampColor.shade} />
        ) : equipped.lamp === 'lamp_sunset' ? (
          <>
            <circle cx="78" cy="74" r="12" fill="none" stroke={lampColor.shade} strokeWidth="4" />
            <circle cx="78" cy="74" r="6" fill="#FDE68A" fillOpacity="0.8" />
          </>
        ) : (
          <path d="M 62 74 L 88 66 L 94 84 L 66 86 Z" fill={lampColor.shade} />
        )}
      </g>

      {/* Desk Surface */}
      <rect x="18" y="138" width="324" height="16" rx="4" fill={deskPalette.top} />
      {deskPalette.trim && (
        <rect x="18" y="138" width="324" height="2.2" rx="1" fill={deskPalette.trim} fillOpacity="0.7" />
      )}
      <rect x="18" y="152" width="324" height="8" rx="2" fill={deskPalette.edge} />
      {/* Desk Legs */}
      <rect x="34" y="160" width="10" height="30" fill="#334155" />
      <rect x="316" y="160" width="10" height="30" fill="#334155" />

      {/* Open Math Notebook & Scientific Calculator on Desk */}
      <g transform="translate(118, 126)">
        <rect x="0" y="2" width="104" height="12" rx="2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
        <line x1="52" y1="2" x2="52" y2="14" stroke="#CBD5E1" strokeWidth="1" />
        <line x1="12" y1="7" x2="42" y2="7" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="62" y1="7" x2="92" y2="7" stroke="#0F766E" strokeWidth="1.2" />
      </g>

      {/* Miniature fx-50FH II Silhouette */}
      <g transform="translate(232, 125)">
        <rect x="0" y="0" width="24" height="13" rx="2.5" fill="#1E293B" />
        <rect x="3" y="2.5" width="18" height="4" rx="1" fill="#A7F3D0" />
        <circle cx="6" cy="9.5" r="1.1" fill="#D97706" />
        <circle cx="12" cy="9.5" r="1.1" fill="#94A3B8" />
        <circle cx="18" cy="9.5" r="1.1" fill="#0F766E" />
      </g>

      {/* Desk Companion (Right) */}
      {equipped.companion === 'comp_compass' ? (
        <g transform="translate(278, 102)">
          <polygon points="4,36 42,36 4,6" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.6" />
          <polygon points="10,30 26,30 10,17" fill="#F4F2EC" stroke="#D97706" strokeWidth="1" />
          <line x1="36" y1="10" x2="28" y2="36" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
          <line x1="36" y1="10" x2="46" y2="36" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
          <circle cx="36" cy="10" r="3" fill="#D97706" />
        </g>
      ) : equipped.companion === 'comp_bonsai' ? (
        <g transform="translate(278, 96)">
          <rect x="8" y="32" width="32" height="10" rx="3" fill="#475569" />
          <path d="M 24 32 Q 20 20 26 14 Q 30 10 34 14" fill="none" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="18" cy="18" rx="11" ry="6" fill="#166534" />
          <ellipse cx="32" cy="12" rx="12" ry="6" fill="#15803D" />
          <ellipse cx="26" cy="6" rx="9" ry="5" fill="#0F766E" />
        </g>
      ) : equipped.companion === 'comp_milktea' ? (
        <g transform="translate(284, 96)">
          {/* HK Iced Milk Tea Cup (凍奶茶) */}
          <line x1="25" y1="2" x2="19" y2="20" stroke="#0F766E" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 8 14 L 32 14 L 28 42 L 12 42 Z" fill="#FFFBEB" stroke="#CBD5E1" strokeWidth="1.4" />
          <path d="M 10 20 L 30 20 L 27.5 41 L 12.5 41 Z" fill="#C2783B" />
          {/* Ice cubes */}
          <rect x="13" y="21" width="5" height="4.5" rx="1" fill="#FEF3C7" fillOpacity="0.85" />
          <rect x="21" y="22" width="5" height="4.5" rx="1" fill="#FEF3C7" fillOpacity="0.85" />
          {/* Cup dome lid */}
          <path d="M 7 14 Q 20 7 33 14 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
        </g>
      ) : equipped.companion === 'comp_cat' ? (
        <g transform="translate(278, 96)">
          {/* Calm Calico Study Cat */}
          <ellipse cx="23" cy="34" rx="14" ry="9" fill="#FFF7ED" stroke="#CBD5E1" strokeWidth="1.2" />
          <circle cx="22" cy="20" r="10.5" fill="#FFF7ED" stroke="#CBD5E1" strokeWidth="1.2" />
          {/* Ears */}
          <polygon points="13,14 15,6 20,12" fill="#F59E0B" />
          <polygon points="31,14 29,6 24,12" fill="#334155" />
          {/* Face */}
          <circle cx="18.5" cy="19.5" r="1.4" fill="#1E293B" />
          <circle cx="25.5" cy="19.5" r="1.4" fill="#1E293B" />
          <polygon points="21,22 23,22 22,23.5" fill="#F43F5E" />
          {/* Little red collar */}
          <rect x="15" y="29" width="14" height="2.4" rx="1" fill="#BE123C" />
          <circle cx="22" cy="31.5" r="2" fill="#F59E0B" />
        </g>
      ) : (
        /* Default: Potted Desk Fern */
        <g transform="translate(284, 98)">
          <path d="M 8 24 L 30 24 L 26 40 L 12 40 Z" fill="#C2855B" />
          <path d="M 19 24 Q 10 14 4 16" fill="none" stroke="#15803D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 19 24 Q 14 10 12 4" fill="none" stroke="#16A34A" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 19 24 Q 24 10 28 6" fill="none" stroke="#15803D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 19 24 Q 28 15 34 18" fill="none" stroke="#16A34A" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
