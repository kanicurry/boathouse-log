import type { ReactNode } from 'react';
import type { SkyPreference } from '../../storage/preferences';
import type { BoathouseGrade, EquippedSlots, WaterType } from '../../types/domain';

type TimeOfDay = 'morning' | 'day' | 'evening' | 'night';

interface SkyTheme {
  label: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  mountainFar: string;
  mountainNear: string;
  horizonBank: string;
  treeColor: string;
  waterTop: string;
  waterBottom: string;
  ripple: string;
  sunOrMoonColor: string;
  sunOrMoonOpacity: number;
  lightGlow: boolean;
  isNight: boolean;
}

const SKY_THEMES: Record<TimeOfDay, SkyTheme> = {
  morning: {
    label: '朝',
    skyTop: '#CBDAE7',
    skyMid: '#E2E9EE',
    skyBottom: '#F5EFE3',
    mountainFar: '#B2C2CE',
    mountainNear: '#97A8B6',
    horizonBank: '#8092A2',
    treeColor: '#657889',
    waterTop: '#B2C3D1',
    waterBottom: '#869FB3',
    ripple: '#F6F3EC',
    sunOrMoonColor: '#F7E7C5',
    sunOrMoonOpacity: 0.88,
    lightGlow: true,
    isNight: false,
  },
  day: {
    label: '昼',
    skyTop: '#C5D6E5',
    skyMid: '#E0E8EF',
    skyBottom: '#F4F1EA',
    mountainFar: '#AEBEC9',
    mountainNear: '#8FA1B0',
    horizonBank: '#7C8E9E',
    treeColor: '#607383',
    waterTop: '#98B0C3',
    waterBottom: '#657F96',
    ripple: '#ECEAE2',
    sunOrMoonColor: '#FCFBF8',
    sunOrMoonOpacity: 0.74,
    lightGlow: false,
    isNight: false,
  },
  evening: {
    label: '夕',
    skyTop: '#67788B',
    skyMid: '#B1A29F',
    skyBottom: '#EAD0BC',
    mountainFar: '#7C8089',
    mountainNear: '#626B76',
    horizonBank: '#515D6A',
    treeColor: '#434E5B',
    waterTop: '#7D8D9D',
    waterBottom: '#435769',
    ripple: '#F0DEC9',
    sunOrMoonColor: '#EFC299',
    sunOrMoonOpacity: 0.84,
    lightGlow: true,
    isNight: false,
  },
  night: {
    label: '夜',
    skyTop: '#132030',
    skyMid: '#1D2F44',
    skyBottom: '#2F445C',
    mountainFar: '#223449',
    mountainNear: '#1A293B',
    horizonBank: '#172536',
    treeColor: '#121E2D',
    waterTop: '#1B2D42',
    waterBottom: '#0E1926',
    ripple: '#627B93',
    sunOrMoonColor: '#ECE6D7',
    sunOrMoonOpacity: 0.74,
    lightGlow: true,
    isNight: true,
  },
};

export function resolveTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 10) return 'morning';
  if (hour >= 10 && hour < 16) return 'day';
  if (hour >= 16 && hour < 19) return 'evening';
  return 'night';
}

function resolveWaterColors(
  timeOfDay: TimeOfDay,
  waterType: WaterType,
  fallbackTop: string,
  fallbackBottom: string,
): { top: string; bottom: string } {
  if (waterType === 'mountain') {
    const map: Record<TimeOfDay, { top: string; bottom: string }> = {
      morning: { top: '#95AAB3', bottom: '#68808C' },
      day: { top: '#7F99A8', bottom: '#4F6A7B' },
      evening: { top: '#687986', bottom: '#364857' },
      night: { top: '#142333', bottom: '#0B1520' },
    };
    return map[timeOfDay];
  }
  if (waterType === 'sea') {
    const map: Record<TimeOfDay, { top: string; bottom: string }> = {
      morning: { top: '#A0BED4', bottom: '#6F98B6' },
      day: { top: '#83A9C7', bottom: '#4E799B' },
      evening: { top: '#728BA2', bottom: '#3B556D' },
      night: { top: '#162C44', bottom: '#0D1B2C' },
    };
    return map[timeOfDay];
  }
  return { top: fallbackTop, bottom: fallbackBottom };
}

export interface BoathouseSceneProps {
  grade: BoathouseGrade;
  equippedSlots?: EquippedSlots;
  /** Current pilgrimage stop water environment (river, lake, mountain, sea). */
  waterType?: WaterType;
  /** Current pilgrimage location name shown in footer caption. */
  locationName?: string;
  /** Optional user-selected sky override ('auto' follows device clock). */
  skyPreference?: SkyPreference;
  /** Optional hour (0-23) override for deterministic preview/testing. Defaults to device clock. */
  hour?: number;
  /** Extension slot so SVG can be swapped for illustrated artwork in future versions. */
  artworkOverride?: ReactNode;
}

/**
 * 7-stage riverside boathouse SVG with rounded line quality, natural atmosphere,
 * location-aware waterType scenery, and prominent 3-slot display accents.
 */
export function BoathouseScene({
  grade,
  equippedSlots,
  waterType = 'river',
  locationName = '戸田',
  skyPreference = 'auto',
  hour,
  artworkOverride,
}: BoathouseSceneProps) {
  const resolvedHour = hour ?? new Date().getHours();
  const timeOfDay: TimeOfDay =
    skyPreference !== 'auto' ? skyPreference : resolveTimeOfDay(resolvedHour);
  const theme = SKY_THEMES[timeOfDay];
  const waterColors = resolveWaterColors(timeOfDay, waterType, theme.waterTop, theme.waterBottom);

  if (artworkOverride) {
    return (
      <div className="relative w-full overflow-hidden rounded-2xl border border-rule bg-paper-surface">
        {artworkOverride}
      </div>
    );
  }

  const woodMain = theme.isNight ? '#875F41' : '#8C5E3C';
  const woodDark = theme.isNight ? '#5C3F2A' : '#654229';
  const woodLight = theme.isNight ? '#B58966' : '#C29670';
  const steelMain = theme.isNight ? '#0F1A27' : '#1B2D42';
  const steelSoft = theme.isNight ? '#2B4058' : '#3E5369';
  const plaster = theme.isNight ? '#D4DAE0' : '#F6F2E9';
  const accentCream = '#FCFBF8';
  const accentCedar = theme.isNight ? '#C99568' : '#9C663F';
  const accentNavy = theme.isNight ? '#101C2B' : '#1B2D42';
  const groundColor = theme.isNight ? '#2C3742' : '#CCC5B7';
  const groundSlope = theme.isNight ? '#212A34' : '#B5AD9E';
  const warmLamp = '#FDE5A6';

  const boatDecor = equippedSlots?.boat ?? null;
  const oarDecor = equippedSlots?.oar ?? null;
  const fixtureDecor = equippedSlots?.fixture ?? null;
  const gradientIdSuffix = `${timeOfDay}-${waterType}`;

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-rule bg-paper-surface">
      <svg
        viewBox="0 0 360 202"
        className="block h-auto w-full"
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label={`艇庫ステージ Lv.${grade.level} ${grade.name}（${locationName}・${theme.label}の水面）`}
      >
        <defs>
          <linearGradient id={`sky-${gradientIdSuffix}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.skyTop} />
            <stop offset="55%" stopColor={theme.skyMid} />
            <stop offset="100%" stopColor={theme.skyBottom} />
          </linearGradient>
          <linearGradient id={`water-${gradientIdSuffix}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={waterColors.top} />
            <stop offset="100%" stopColor={waterColors.bottom} />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect x="0" y="0" width="360" height="142" fill={`url(#sky-${gradientIdSuffix})`} />

        {/* Subtle celestial disc */}
        <circle
          cx={timeOfDay === 'evening' ? 62 : 296}
          cy={timeOfDay === 'night' ? 32 : 40}
          r={timeOfDay === 'night' ? 8.5 : 12.5}
          fill={theme.sunOrMoonColor}
          opacity={theme.sunOrMoonOpacity}
        />

        {/* ===== DISTANT SCENERY VARIATIONS BY WATER TYPE ===== */}
        {waterType === 'river' && (
          <g>
            {/* Gentle embankment & calm riverside trees */}
            <path
              d="M0 130 Q78 126 164 129 T360 128 L360 140 L0 140 Z"
              fill={theme.horizonBank}
              opacity={0.52}
            />
            <g fill={theme.treeColor} opacity={0.46}>
              <ellipse cx="22" cy="126" rx="7" ry="4.4" />
              <ellipse cx="34" cy="127" rx="5.5" ry="3.6" />
              <ellipse cx="64" cy="128" rx="6" ry="3.4" />
              <ellipse cx="82" cy="127" rx="4.5" ry="3.1" />
              <ellipse cx="332" cy="127" rx="6.5" ry="3.9" />
              <ellipse cx="346" cy="126" rx="7.5" ry="4.5" />
            </g>
          </g>
        )}

        {waterType === 'lake' && (
          <g>
            {/* Soft rolling mountain ranges across wide calm lake */}
            <path
              d="M0 118 Q44 96 96 109 T190 99 T288 109 T360 103 L360 138 L0 138 Z"
              fill={theme.mountainFar}
              opacity={0.52}
            />
            <path
              d="M0 124 Q58 111 124 120 T238 115 T360 121 L360 138 L0 138 Z"
              fill={theme.mountainNear}
              opacity={0.48}
            />
            <path
              d="M0 133 Q92 131 196 133 T360 132 L360 140 L0 140 Z"
              fill={theme.horizonBank}
              opacity={0.45}
            />
          </g>
        )}

        {waterType === 'mountain' && (
          <g>
            {/* Higher valley slopes framing both sides of the dam lake */}
            <path
              d="M0 78 Q42 86 88 108 Q134 124 182 118 Q242 106 300 84 Q332 74 360 76 L360 139 L0 139 Z"
              fill={theme.mountainFar}
              opacity={0.62}
            />
            <path
              d="M0 94 Q50 104 102 122 Q160 132 224 124 Q288 106 360 92 L360 139 L0 139 Z"
              fill={theme.mountainNear}
              opacity={0.66}
            />
            <path
              d="M0 124 Q64 126 128 134 L360 134 L360 140 L0 140 Z"
              fill={theme.treeColor}
              opacity={0.5}
            />
          </g>
        )}

        {waterType === 'sea' && (
          <g>
            {/* Wide open horizon with faint coastal haze band */}
            <rect x="0" y="131" width="360" height="7" fill={theme.skyBottom} opacity={0.35} />
            <line
              x1="0"
              y1="138"
              x2="360"
              y2="138"
              stroke={theme.horizonBank}
              strokeWidth="1"
              opacity={0.55}
            />
          </g>
        )}

        {/* Water surface */}
        <rect x="0" y="138" width="360" height="64" fill={`url(#water-${gradientIdSuffix})`} />

        {/* Subtle mountain shadow reflection on calm dam lake */}
        {waterType === 'mountain' && (
          <path
            d="M0 138 L360 138 L360 162 Q280 156 184 148 Q84 156 0 164 Z"
            fill={theme.treeColor}
            opacity={theme.isNight ? 0.22 : 0.14}
          />
        )}

        {/* Subtle sunlight/moonlight shimmer band on water */}
        <g stroke={theme.sunOrMoonColor} strokeWidth="0.9" opacity={theme.isNight ? 0.24 : 0.32}>
          <line
            x1={timeOfDay === 'evening' ? 42 : 272}
            y1="146"
            x2={timeOfDay === 'evening' ? 84 : 318}
            y2="146"
          />
          <line
            x1={timeOfDay === 'evening' ? 48 : 280}
            y1="154"
            x2={timeOfDay === 'evening' ? 76 : 310}
            y2="154"
          />
          <line
            x1={timeOfDay === 'evening' ? 54 : 286}
            y1="162"
            x2={timeOfDay === 'evening' ? 70 : 302}
            y2="162"
          />
        </g>

        {/* Water ripples or gentle coastal swells */}
        {waterType === 'sea' ? (
          <g
            fill="none"
            stroke={theme.ripple}
            strokeWidth="1.05"
            opacity={theme.isNight ? 0.3 : 0.5}
          >
            <path d="M8 149 Q28 146 48 149 T88 149" />
            <path d="M126 155 Q150 152 174 155 T222 155" />
            <path d="M250 150 Q274 147 298 150 T346 150" />
            <path d="M22 167 Q48 163.5 74 167 T126 167" />
            <path d="M168 173 Q196 169.5 224 173 T280 173" />
            <path d="M44 185 Q74 181.5 104 185 T164 185" />
            <path d="M214 191 Q244 187.5 274 191 T334 191" />
          </g>
        ) : (
          <g stroke={theme.ripple} strokeWidth="0.95" opacity={theme.isNight ? 0.26 : 0.45}>
            <line x1="12" y1="149" x2="78" y2="149" />
            <line x1="128" y1="154" x2="196" y2="154" />
            <line x1="238" y1="150" x2="326" y2="150" />
            <line x1="28" y1="164" x2="108" y2="164" />
            <line x1="168" y1="169" x2="262" y2="169" />
            <line x1="56" y1="179" x2="146" y2="179" />
            <line x1="210" y1="185" x2="318" y2="185" />
            <line x1="24" y1="192" x2="96" y2="192" />
          </g>
        )}

        {/* Near riverbank & embankment (anchor line y=138) */}
        <path d="M84 138 L360 138 L360 146 L72 146 Z" fill={groundColor} />
        <path d="M72 146 L360 146 L360 151 L62 151 Z" fill={groundSlope} />
        <line x1="72" y1="146" x2="360" y2="146" stroke={steelMain} strokeWidth="0.8" opacity="0.25" />

        {/* Subtle reflection on water for Lv5-7 */}
        {grade.level >= 5 && (
          <g opacity={theme.isNight ? 0.28 : 0.14}>
            <rect
              x="116"
              y="151"
              width={grade.level === 7 ? 208 : 184}
              height={grade.level === 7 ? 24 : 16}
              fill={steelMain}
            />
            <line
              x1="120"
              y1="159"
              x2="312"
              y2="159"
              stroke={theme.ripple}
              strokeWidth="0.8"
              opacity="0.7"
            />
          </g>
        )}

        {/* Pier on the left bank */}
        {grade.level <= 2 && (
          <g>
            <line x1="34" y1="145" x2="88" y2="145" stroke={woodDark} strokeWidth="3.2" />
            <line x1="46" y1="145" x2="46" y2="156" stroke={woodDark} strokeWidth="1.8" />
            <line x1="70" y1="145" x2="70" y2="156" stroke={woodDark} strokeWidth="1.8" />
          </g>
        )}
        {grade.level >= 3 && grade.level <= 5 && (
          <g>
            <rect x="20" y="142" width="72" height="4" rx="1" fill={woodMain} />
            <line x1="20" y1="142" x2="92" y2="142" stroke={woodLight} strokeWidth="0.9" />
            <line x1="30" y1="146" x2="30" y2="157" stroke={steelMain} strokeWidth="2" />
            <line x1="54" y1="146" x2="54" y2="157" stroke={steelMain} strokeWidth="2" />
            <line x1="78" y1="146" x2="78" y2="157" stroke={steelMain} strokeWidth="2" />
          </g>
        )}
        {grade.level >= 6 && (
          <g>
            <rect x="14" y="141" width="86" height="4.5" rx="1" fill={woodMain} />
            <rect x="14" y="145" width="86" height="1.8" fill={woodDark} />
            <line x1="14" y1="141" x2="100" y2="141" stroke={woodLight} strokeWidth="1" />
            <line x1="22" y1="146" x2="22" y2="159" stroke={steelMain} strokeWidth="2.1" />
            <line x1="46" y1="146" x2="46" y2="159" stroke={steelMain} strokeWidth="2.1" />
            <line x1="70" y1="146" x2="70" y2="159" stroke={steelMain} strokeWidth="2.1" />
            <line x1="92" y1="146" x2="92" y2="159" stroke={steelMain} strokeWidth="2.1" />
          </g>
        )}

        {/* ===== STAGE 1: 野ざらしの岸辺 ===== */}
        {grade.level === 1 && (
          <g>
            <path d="M150 138 L156 124 L162 138" stroke={woodDark} strokeWidth="2.2" fill="none" />
            <path d="M232 138 L238 124 L244 138" stroke={woodDark} strokeWidth="2.2" fill="none" />
            <line x1="153" y1="132" x2="159" y2="132" stroke={woodDark} strokeWidth="1.4" />
            <line x1="235" y1="132" x2="241" y2="132" stroke={woodDark} strokeWidth="1.4" />
            <path
              d="M126 125 Q196 118 270 125 L266 127.8 L130 127.8 Z"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1.4"
            />
            <path d="M144 138 L156 131 L248 131 L258 138 Z" fill={steelSoft} opacity="0.78" />
            <ellipse cx="148" cy="138" rx="4.5" ry="2.4" fill={steelMain} />
            <ellipse cx="253" cy="138" rx="5" ry="2.4" fill={steelMain} />
            <ellipse cx="201" cy="138" rx="3.8" ry="2" fill={steelMain} />
          </g>
        )}

        {/* ===== STAGE 2: 単管とブルーシート ===== */}
        {grade.level === 2 && (
          <g>
            <g stroke={steelSoft} strokeWidth="2.4">
              <line x1="138" y1="138" x2="138" y2="88" />
              <line x1="202" y1="138" x2="202" y2="90" />
              <line x1="266" y1="138" x2="266" y2="94" />
              <line x1="134" y1="90" x2="270" y2="95" />
              <line x1="138" y1="112" x2="266" y2="114" strokeWidth="1.5" opacity="0.7" />
              <line x1="138" y1="92" x2="152" y2="112" strokeWidth="1.3" opacity="0.6" />
              <line x1="266" y1="95" x2="252" y2="114" strokeWidth="1.3" opacity="0.6" />
            </g>
            <path
              d="M132 88 Q200 94 272 93 L276 104 Q202 106 130 101 Z"
              fill="#3A536B"
              stroke={steelMain}
              strokeWidth="1.2"
            />
            <path d="M266 95 L273 128 L264 129 L264 95 Z" fill="#2E445A" opacity="0.88" />
            <path d="M158 138 L163 126 L168 138" stroke={woodDark} strokeWidth="2" fill="none" />
            <path d="M234 138 L239 126 L244 138" stroke={woodDark} strokeWidth="2" fill="none" />
            <line x1="142" y1="126" x2="258" y2="126" stroke={plaster} strokeWidth="3" />
          </g>
        )}

        {/* ===== STAGE 3: トタンの小屋 ===== */}
        {grade.level === 3 && (
          <g>
            <rect
              x="134"
              y="84"
              width="144"
              height="54"
              fill="#6E7B85"
              stroke={steelMain}
              strokeWidth="1.4"
            />
            <g stroke="#56636D" strokeWidth="1.1" opacity="0.6">
              {[144, 154, 164, 174, 184, 194, 204, 214, 224, 234, 244, 254, 264, 272].map((x) => (
                <line key={x} x1={x} y1="86" x2={x} y2="138" />
              ))}
            </g>
            <polygon
              points="124,84 286,74 286,81 124,90"
              fill={steelMain}
              stroke={steelMain}
              strokeWidth="1"
            />
            <rect x="148" y="96" width="44" height="42" fill={steelMain} opacity="0.9" />
            <line x1="138" y1="122" x2="188" y2="122" stroke={plaster} strokeWidth="2.8" />
            <line x1="134" y1="87" x2="134" y2="138" stroke={woodDark} strokeWidth="2.8" />
            <line x1="208" y1="82" x2="208" y2="138" stroke={woodDark} strokeWidth="1.8" opacity="0.75" />
            <line x1="278" y1="79" x2="278" y2="138" stroke={woodDark} strokeWidth="2.8" />
            <g fill={steelMain} opacity="0.48">
              <circle cx="122" cy="141" r="1.4" />
              <circle cx="130" cy="142" r="1.2" />
              <circle cx="195" cy="141" r="1.3" />
              <circle cx="242" cy="142" r="1.4" />
              <circle cx="290" cy="141" r="1.2" />
            </g>
          </g>
        )}

        {/* ===== STAGE 4: 中古のプレハブ ===== */}
        {grade.level === 4 && (
          <g>
            <rect
              x="128"
              y="80"
              width="164"
              height="58"
              rx="1.5"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1.6"
            />
            <g stroke={steelSoft} strokeWidth="0.7" opacity="0.28">
              {[156, 184, 212, 240, 268].map((x) => (
                <line key={x} x1={x} y1="82" x2={x} y2="135" />
              ))}
            </g>
            <rect x="124" y="75" width="172" height="7.5" rx="1" fill={steelMain} />
            <rect x="142" y="92" width="46" height="46" fill={steelSoft} stroke={steelMain} strokeWidth="1.2" />
            <line x1="165" y1="92" x2="165" y2="138" stroke={plaster} strokeWidth="1.2" />
            <rect x="147" y="98" width="13" height="16" fill={theme.lightGlow ? '#E8D5B3' : '#9EB0BF'} />
            <rect x="170" y="98" width="13" height="16" fill={theme.lightGlow ? '#E8D5B3' : '#9EB0BF'} />
            <rect x="206" y="94" width="32" height="18" fill={theme.lightGlow ? '#EAD5AE' : '#8FA4B5'} stroke={steelMain} strokeWidth="1.3" />
            <line x1="222" y1="94" x2="222" y2="112" stroke={steelMain} strokeWidth="1.1" />
            <rect x="248" y="94" width="32" height="18" fill={theme.lightGlow ? '#EAD5AE' : '#8FA4B5'} stroke={steelMain} strokeWidth="1.3" />
            <line x1="264" y1="94" x2="264" y2="112" stroke={steelMain} strokeWidth="1.1" />
            <rect x="193" y="102" width="8" height="11" fill="#FCFBF8" stroke={steelSoft} strokeWidth="1" />
            <rect x="128" y="135" width="164" height="3" fill={steelSoft} opacity="0.6" />
          </g>
        )}

        {/* ===== STAGE 5: 鉄骨の艇庫 ===== */}
        {grade.level === 5 && (
          <g>
            <rect x="116" y="132" width="192" height="6" fill="#959DA4" />
            <polygon
              points="120,76 212,56 304,76 304,132 120,132"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1.6"
            />
            <polyline
              points="112,78 212,54 312,78"
              fill="none"
              stroke={steelMain}
              strokeWidth="4.8"
            />
            <line x1="120" y1="78" x2="304" y2="78" stroke={steelMain} strokeWidth="1.5" />
            <g stroke={steelMain} strokeWidth="2.5">
              <line x1="120" y1="76" x2="120" y2="132" />
              <line x1="178" y1="64" x2="178" y2="132" />
              <line x1="246" y1="64" x2="246" y2="132" />
              <line x1="304" y1="76" x2="304" y2="132" />
            </g>
            <rect x="128" y="88" width="110" height="44" fill={steelMain} />
            <g stroke={steelSoft} strokeWidth="1.6">
              <line x1="134" y1="100" x2="232" y2="100" />
              <line x1="134" y1="112" x2="232" y2="112" />
              <line x1="134" y1="124" x2="232" y2="124" />
            </g>
            <rect x="256" y="86" width="38" height="14" fill={theme.lightGlow ? '#F2D9AA' : '#8FA4B5'} stroke={steelMain} strokeWidth="1.3" />
            <line x1="275" y1="86" x2="275" y2="100" stroke={steelMain} strokeWidth="1.1" />
            <circle cx="183" cy="83" r="2.5" fill={theme.lightGlow ? warmLamp : '#CBD3DA'} />
            {theme.lightGlow && (
              <polygon points="183,85 162,132 204,132" fill={warmLamp} opacity="0.16" />
            )}
          </g>
        )}

        {/* ===== STAGE 6: 木造トラスの艇庫 ===== */}
        {grade.level === 6 && (
          <g>
            <rect x="108" y="131" width="210" height="7" rx="1" fill={woodDark} />
            <rect x="108" y="131" width="210" height="2.2" fill={woodLight} />
            <polygon
              points="116,74 214,46 312,74 312,131 116,131"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1.5"
            />
            <polygon points="102,77 214,42 326,77 322,82 214,48 106,82" fill={steelMain} />
            <polygon points="106,80 214,47 322,80 320,83 214,51 108,83" fill={woodMain} />
            <polygon points="142,74 214,53 286,74" fill={theme.lightGlow ? '#DFC79F' : '#CBD8E2'} opacity="0.65" />
            <g stroke={woodDark} strokeWidth="2.3">
              <line x1="142" y1="74" x2="286" y2="74" />
              <line x1="214" y1="53" x2="214" y2="74" />
              <line x1="180" y1="63" x2="214" y2="74" strokeWidth="1.6" />
              <line x1="248" y1="63" x2="214" y2="74" strokeWidth="1.6" />
            </g>
            <rect x="128" y="84" width="108" height="47" fill={steelMain} />
            <g stroke={woodLight} strokeWidth="1.7" opacity="0.88">
              <line x1="136" y1="98" x2="228" y2="98" />
              <line x1="136" y1="111" x2="228" y2="111" />
              <line x1="136" y1="123" x2="228" y2="123" />
            </g>
            <rect x="246" y="84" width="54" height="47" fill={theme.lightGlow ? '#EBD3A7' : '#9EB1C0'} opacity="0.68" />
            <g stroke={woodMain} strokeWidth="1.7">
              {[250, 256, 262, 268, 274, 280, 286, 292, 298].map((x) => (
                <line key={x} x1={x} y1="84" x2={x} y2="131" />
              ))}
            </g>
            <g stroke={woodDark} strokeWidth="3">
              <line x1="118" y1="76" x2="118" y2="131" />
              <line x1="240" y1="76" x2="240" y2="131" />
              <line x1="308" y1="76" x2="308" y2="131" />
            </g>
          </g>
        )}

        {/* ===== STAGE 7: 静謐な名門艇庫 ===== */}
        {grade.level === 7 && (
          <g>
            <rect x="102" y="130" width="228" height="8" rx="1" fill={steelMain} opacity="0.88" />
            <rect x="102" y="128" width="228" height="3.8" fill={woodMain} />
            <rect x="234" y="72" width="88" height="56" fill={plaster} stroke={steelMain} strokeWidth="1.4" />
            <polygon points="228,72 278,54 330,72 328,76 278,59 230,76" fill={steelMain} />
            <polygon
              points="110,70 180,38 250,70 250,128 110,128"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1.5"
            />
            <polygon points="94,74 180,33 266,74 262,79 180,40 98,79" fill={steelMain} />
            <polygon points="98,77 180,38 262,77 259,80 180,43 101,80" fill={woodMain} />
            <polygon points="130,70 180,47 230,70" fill={theme.lightGlow ? '#E8CFA2' : '#CED9E2'} opacity="0.68" />
            <g stroke={woodDark} strokeWidth="2.4">
              <line x1="130" y1="70" x2="230" y2="70" />
              <line x1="180" y1="47" x2="180" y2="70" />
              <line x1="154" y1="59" x2="180" y2="70" strokeWidth="1.6" />
              <line x1="206" y1="59" x2="180" y2="70" strokeWidth="1.6" />
            </g>
            <rect x="120" y="82" width="54" height="46" fill={steelMain} />
            <rect x="184" y="82" width="54" height="46" fill={steelMain} />
            <g stroke={woodLight} strokeWidth="1.6" opacity="0.85">
              <line x1="126" y1="95" x2="168" y2="95" />
              <line x1="126" y1="107" x2="168" y2="107" />
              <line x1="126" y1="119" x2="168" y2="119" />
              <line x1="190" y1="95" x2="232" y2="95" />
              <line x1="190" y1="107" x2="232" y2="107" />
              <line x1="190" y1="119" x2="232" y2="119" />
            </g>
            <rect
              x="248"
              y="84"
              width="62"
              height="32"
              fill={theme.lightGlow ? '#F2D9AA' : '#96ACBE'}
              opacity={theme.lightGlow ? 0.88 : 0.68}
              stroke={steelMain}
              strokeWidth="1.2"
            />
            <g stroke={woodDark} strokeWidth="1.6">
              {[256, 264, 272, 280, 288, 296, 304].map((x) => (
                <line key={x} x1={x} y1="84" x2={x} y2="116" />
              ))}
            </g>
            {theme.lightGlow && (
              <g>
                <circle cx="179" cy="78" r="2.5" fill={warmLamp} />
                <circle cx="279" cy="78" r="2.3" fill={warmLamp} />
                <polygon points="179,80 162,128 196,128" fill={warmLamp} opacity="0.14" />
              </g>
            )}
          </g>
        )}

        {/* ===== EQUIPPED SLOT 1: BOAT / PIER AREA (high-contrast strokes & accents) ===== */}
        {boatDecor === 'std-stainless-slings' && (
          <g aria-label="装飾：ステンレスのスリング">
            <path d="M40 144 L45 127 L50 144" stroke={accentNavy} strokeWidth="3.2" fill="none" />
            <path d="M40 144 L45 127 L50 144" stroke={accentCream} strokeWidth="1.8" fill="none" />
            <path d="M80 144 L85 127 L90 144" stroke={accentNavy} strokeWidth="3.2" fill="none" />
            <path d="M80 144 L85 127 L90 144" stroke={accentCream} strokeWidth="1.8" fill="none" />
            <path
              d="M24 127 Q65 121.5 106 127 L101 130.5 L29 130.5 Z"
              fill={accentCream}
              stroke={accentNavy}
              strokeWidth="1.5"
            />
            <line x1="36" y1="128.5" x2="94" y2="128.5" stroke={accentCedar} strokeWidth="1.3" />
          </g>
        )}
        {boatDecor === 'std-rigging-bench' && (
          <g aria-label="装飾：簡易リギング台">
            <rect
              x="54"
              y="128"
              width="34"
              height="4"
              rx="1"
              fill={accentCedar}
              stroke={accentNavy}
              strokeWidth="1.3"
            />
            <line x1="59" y1="132" x2="59" y2="143" stroke={accentNavy} strokeWidth="2.4" />
            <line x1="83" y1="132" x2="83" y2="143" stroke={accentNavy} strokeWidth="2.4" />
            <line x1="60" y1="137" x2="82" y2="137" stroke={accentNavy} strokeWidth="1.5" />
            <rect x="63" y="124.5" width="14" height="3.2" rx="1" fill={accentCream} stroke={accentNavy} strokeWidth="1" />
          </g>
        )}
        {boatDecor === 'std-nonslip-mat' && (
          <g aria-label="装飾：桟橋の滑り止めマット">
            <rect
              x="20"
              y="139.2"
              width="68"
              height="3.4"
              rx="1"
              fill={accentNavy}
              stroke={accentCream}
              strokeWidth="0.9"
            />
            <g stroke={accentCream} strokeWidth="0.9" opacity="0.72">
              {[28, 37, 46, 55, 64, 73, 81].map((x) => (
                <line key={x} x1={x} y1="139.8" x2={x + 2.5} y2="142" />
              ))}
            </g>
          </g>
        )}
        {boatDecor === 'uniq-kasumigaura-rope' && (
          <g aria-label="装飾：霞ヶ浦仕様の係留ロープ">
            <rect
              x="16"
              y="134"
              width="6"
              height="8.5"
              rx="1.5"
              fill={accentNavy}
              stroke={accentCream}
              strokeWidth="1.1"
            />
            <path
              d="M19 138 Q30 153 43 145 Q52 151 60 144"
              fill="none"
              stroke={accentNavy}
              strokeWidth="3.2"
            />
            <path
              d="M19 138 Q30 153 43 145 Q52 151 60 144"
              fill="none"
              stroke={accentCedar}
              strokeWidth="2"
            />
          </g>
        )}

        {/* ===== EQUIPPED SLOT 2: OAR / RACK AREA (clearly separated from main roofline) ===== */}
        {oarDecor === 'std-wooden-oar-rack' && (
          <g aria-label="装飾：木製オールラック">
            <rect
              x="86"
              y="108"
              width="24"
              height="30"
              rx="2"
              fill="none"
              stroke={accentNavy}
              strokeWidth="3"
              opacity="0.22"
            />
            <line x1="90" y1="138" x2="90" y2="108" stroke={accentCedar} strokeWidth="2.8" />
            <line x1="106" y1="138" x2="106" y2="108" stroke={accentCedar} strokeWidth="2.8" />
            <line x1="87" y1="115" x2="109" y2="115" stroke={accentNavy} strokeWidth="2.2" />
            <line x1="87" y1="128" x2="109" y2="128" stroke={accentNavy} strokeWidth="2.2" />
            {/* Two standing sculling oars with visible blades */}
            <line x1="93" y1="138" x2="99" y2="95" stroke={accentCream} strokeWidth="2.2" />
            <line x1="99" y1="138" x2="105" y2="95" stroke={accentCream} strokeWidth="2.2" />
            <ellipse
              cx="99.5"
              cy="93"
              rx="3.4"
              ry="6"
              fill={accentCedar}
              stroke={accentCream}
              strokeWidth="1.2"
            />
            <ellipse
              cx="106"
              cy="93"
              rx="3.4"
              ry="6"
              fill={accentNavy}
              stroke={accentCream}
              strokeWidth="1.2"
            />
          </g>
        )}
        {oarDecor === 'uniq-nakagawa-oars' && (
          <g aria-label="装飾：中川の古木ブレード掛け">
            <rect
              x="84"
              y="108"
              width="28"
              height="30"
              rx="2.5"
              fill={accentCream}
              fillOpacity="0.16"
              stroke={accentCedar}
              strokeWidth="2.2"
            />
            <line x1="80" y1="117" x2="116" y2="117" stroke={accentCream} strokeWidth="2.4" />
            <line x1="80" y1="128" x2="116" y2="128" stroke={accentCream} strokeWidth="2.4" />
            <rect x="78" y="114.5" width="9" height="5" rx="1.5" fill={accentNavy} stroke={accentCream} strokeWidth="1" />
            <rect x="109" y="125.5" width="9" height="5" rx="1.5" fill={accentCedar} stroke={accentCream} strokeWidth="1" />
          </g>
        )}
        {oarDecor === 'std-wrench-rack' && (
          <g aria-label="装飾：10mmレンチ掛け">
            <rect
              x="88"
              y="112"
              width="18"
              height="22"
              rx="2.5"
              fill={accentCedar}
              stroke={accentCream}
              strokeWidth="1.4"
            />
            <g stroke={accentCream} strokeWidth="1.8">
              <line x1="93" y1="117" x2="93" y2="129" />
              <line x1="97" y1="117" x2="97" y2="128" />
              <line x1="101" y1="117" x2="101" y2="126" />
            </g>
          </g>
        )}

        {/* ===== EQUIPPED SLOT 3: FIXTURE / ARCHITECTURE ACCENT ===== */}
        {fixtureDecor === 'std-weather-vane' && (
          <g aria-label="装飾：鉄製の風見鶏">
            <line x1="214" y1="56" x2="214" y2="24" stroke={accentCream} strokeWidth="3.2" opacity="0.45" />
            <line x1="214" y1="56" x2="214" y2="24" stroke={accentNavy} strokeWidth="2" />
            <line x1="199" y1="31" x2="229" y2="31" stroke={accentNavy} strokeWidth="2.2" />
            <polygon
              points="231,31 223,27.5 223,34.5"
              fill={accentCedar}
              stroke={accentCream}
              strokeWidth="0.9"
            />
            <circle cx="214" cy="31" r="2.2" fill={accentCream} stroke={accentNavy} strokeWidth="1" />
            <line x1="206" y1="39" x2="222" y2="39" stroke={accentNavy} strokeWidth="1.4" />
          </g>
        )}
        {(fixtureDecor === 'std-warm-worklight' || fixtureDecor === 'uniq-shinjiko-lantern') && (
          <g aria-label="装飾：軒下照明">
            <line x1="326" y1="84" x2="326" y2="138" stroke={accentNavy} strokeWidth="2.4" />
            <line x1="326" y1="88" x2="315" y2="88" stroke={accentNavy} strokeWidth="2" />
            <circle cx="314" cy="92" r="4.2" fill={warmLamp} stroke={accentCedar} strokeWidth="1.5" />
            <polygon
              points="314,96 296,138 332,138"
              fill={warmLamp}
              opacity={theme.isNight ? 0.34 : 0.2}
            />
          </g>
        )}
        {fixtureDecor === 'std-cedar-bench' && (
          <g aria-label="装飾：無垢杉の縁側ベンチ">
            <rect
              x="306"
              y="128"
              width="40"
              height="4.6"
              rx="1.2"
              fill={accentCedar}
              stroke={accentCream}
              strokeWidth="1.2"
            />
            <line x1="312" y1="132.6" x2="312" y2="140" stroke={accentNavy} strokeWidth="2.5" />
            <line x1="340" y1="132.6" x2="340" y2="140" stroke={accentNavy} strokeWidth="2.5" />
          </g>
        )}
        {fixtureDecor === 'std-chalkboard-log' && (
          <g aria-label="装飾：黒板の出艇簿">
            <rect
              x="312"
              y="108"
              width="30"
              height="21"
              rx="2"
              fill={accentNavy}
              stroke={accentCedar}
              strokeWidth="2.4"
            />
            <line x1="317" y1="129" x2="315" y2="139" stroke={accentCedar} strokeWidth="2" />
            <line x1="337" y1="129" x2="339" y2="139" stroke={accentCedar} strokeWidth="2" />
            <line x1="318" y1="115" x2="336" y2="115" stroke={accentCream} strokeWidth="1.4" />
            <line x1="318" y1="121" x2="331" y2="121" stroke={accentCream} strokeWidth="1.2" opacity="0.8" />
          </g>
        )}
        {fixtureDecor === 'std-brass-clock' && (
          <g aria-label="装飾：静かな壁掛け時計">
            <circle
              cx="326"
              cy="104"
              r="9.5"
              fill={accentCream}
              stroke={accentCedar}
              strokeWidth="2.2"
            />
            <line x1="326" y1="104" x2="326" y2="98.5" stroke={accentNavy} strokeWidth="1.7" />
            <line x1="326" y1="104" x2="330.8" y2="104" stroke={accentNavy} strokeWidth="1.5" />
            <circle cx="326" cy="104" r="1.2" fill={accentCedar} />
          </g>
        )}
        {fixtureDecor === 'std-deck-repair' && (
          <g aria-label="装飾：木製デッキの補修と塗装">
            <rect
              x="96"
              y="134.5"
              width="246"
              height="4.8"
              rx="1.2"
              fill={accentCedar}
              stroke={accentNavy}
              strokeWidth="1"
            />
            <line x1="98" y1="135.2" x2="340" y2="135.2" stroke={accentCream} strokeWidth="1.1" opacity="0.7" />
          </g>
        )}
        {(fixtureDecor === 'uniq-shinanogawa-thermometer' ||
          fixtureDecor === 'uniq-arakawa-tide-board') && (
          <g aria-label="装飾：壁掛け計器・潮汐板">
            <rect
              x="320"
              y="102"
              width="14"
              height="31"
              rx="2.5"
              fill={fixtureDecor === 'uniq-arakawa-tide-board' ? accentCedar : accentCream}
              stroke={accentNavy}
              strokeWidth="1.8"
            />
            <line x1="327" y1="108" x2="327" y2="127" stroke={accentNavy} strokeWidth="1.6" />
            <line x1="323.5" y1="114" x2="330.5" y2="114" stroke={accentCream} strokeWidth="1.5" />
            <line x1="323.5" y1="121" x2="330.5" y2="121" stroke={accentNavy} strokeWidth="1.2" />
          </g>
        )}
      </svg>

      {/* Quiet caption footer */}
      <div className="flex items-center justify-between gap-2 border-t border-rule bg-paper-surface px-3.5 py-2 text-[11px] text-ink-tertiary">
        <span className="tabular-nums shrink-0 text-[10px] font-medium tracking-widest">
          STAGE 0{grade.level} / 07
        </span>
        <span className="truncate tracking-wider">
          {locationName} · {theme.label}の水面
        </span>
      </div>
    </div>
  );
}
