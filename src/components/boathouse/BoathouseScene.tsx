import type { ReactNode } from 'react';
import type { BoathouseGrade } from '../../types/domain';

type TimeOfDay = 'morning' | 'day' | 'evening' | 'night';

interface SkyTheme {
  label: string;
  skyTop: string;
  skyBottom: string;
  horizonBank: string;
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
    skyTop: '#DCE4EC',
    skyBottom: '#F5EFE4',
    horizonBank: '#8FA0AE',
    waterTop: '#B5C5D2',
    waterBottom: '#8EA5B8',
    ripple: '#F6F3EC',
    sunOrMoonColor: '#F6E7C8',
    sunOrMoonOpacity: 0.85,
    lightGlow: true,
    isNight: false,
  },
  day: {
    label: '昼',
    skyTop: '#D3DEE8',
    skyBottom: '#F2EFE8',
    horizonBank: '#8798A6',
    waterTop: '#9EB4C6',
    waterBottom: '#6D879D',
    ripple: '#ECEAE2',
    sunOrMoonColor: '#FCFBF8',
    sunOrMoonOpacity: 0.7,
    lightGlow: false,
    isNight: false,
  },
  evening: {
    label: '夕',
    skyTop: '#7D8B9B',
    skyBottom: '#E7CFC0',
    horizonBank: '#5A6674',
    waterTop: '#7E8F9F',
    waterBottom: '#4A5D70',
    ripple: '#EEDCC9',
    sunOrMoonColor: '#EBC3A0',
    sunOrMoonOpacity: 0.78,
    lightGlow: true,
    isNight: false,
  },
  night: {
    label: '夜',
    skyTop: '#162436',
    skyBottom: '#2B3F56',
    horizonBank: '#1E2E42',
    waterTop: '#1B2D42',
    waterBottom: '#101B28',
    ripple: '#5C748C',
    sunOrMoonColor: '#EAE4D5',
    sunOrMoonOpacity: 0.65,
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

export interface BoathouseSceneProps {
  grade: BoathouseGrade;
  /** Optional hour (0-23) override for deterministic preview/testing. Defaults to device clock. */
  hour?: number;
  /** Extension slot so SVG placeholder can be swapped for raster/illustrated artwork in future versions. */
  artworkOverride?: ReactNode;
}

/**
 * 7-stage architectural elevation silhouette sharing an identical riverside composition.
 * Designed as a clean, swappable presentation component without characters or mascots.
 */
export function BoathouseScene({ grade, hour, artworkOverride }: BoathouseSceneProps) {
  const resolvedHour = hour ?? new Date().getHours();
  const timeOfDay = resolveTimeOfDay(resolvedHour);
  const theme = SKY_THEMES[timeOfDay];

  if (artworkOverride) {
    return (
      <div className="relative w-full overflow-hidden border border-rule bg-paper-surface">
        {artworkOverride}
      </div>
    );
  }

  const woodMain = theme.isNight ? '#6E4C34' : '#8C5E3C';
  const woodDark = theme.isNight ? '#4B3323' : '#654229';
  const woodLight = theme.isNight ? '#876348' : '#B58B68';
  const steelMain = theme.isNight ? '#0F1A27' : '#1B2D42';
  const steelSoft = theme.isNight ? '#24374D' : '#3C5066';
  const plaster = theme.isNight ? '#CBD1D6' : '#F4F0E6';
  const groundColor = theme.isNight ? '#2A343E' : '#C9C2B5';
  const groundSlope = theme.isNight ? '#202933' : '#B4AC9E';

  return (
    <div className="relative w-full overflow-hidden border border-rule bg-paper-surface">
      <svg
        viewBox="0 0 360 196"
        className="block h-auto w-full"
        role="img"
        aria-label={`艇庫ステージ Lv.${grade.level} ${grade.name}（${theme.label}の川面と岸辺）`}
      >
        <defs>
          <linearGradient id={`sky-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.skyTop} />
            <stop offset="100%" stopColor={theme.skyBottom} />
          </linearGradient>
          <linearGradient id={`water-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.waterTop} />
            <stop offset="100%" stopColor={theme.waterBottom} />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect x="0" y="0" width="360" height="142" fill={`url(#sky-${timeOfDay})`} />

        {/* Subtle celestial disc (morning sun / evening sun / moon) */}
        <circle
          cx={timeOfDay === 'evening' ? 68 : 292}
          cy={timeOfDay === 'night' ? 34 : 42}
          r={timeOfDay === 'night' ? 9 : 13}
          fill={theme.sunOrMoonColor}
          opacity={theme.sunOrMoonOpacity}
        />

        {/* Far riverbank horizon (shared composition) */}
        <path
          d="M0 128 Q56 123 118 126 T244 125 T360 127 L360 140 L0 140 Z"
          fill={theme.horizonBank}
          opacity={0.45}
        />

        {/* River surface */}
        <rect x="0" y="138" width="360" height="58" fill={`url(#water-${timeOfDay})`} />

        {/* Gentle horizontal water lines */}
        <g stroke={theme.ripple} strokeWidth="0.7" opacity={theme.isNight ? 0.25 : 0.45}>
          <line x1="16" y1="150" x2="92" y2="150" />
          <line x1="138" y1="156" x2="210" y2="156" />
          <line x1="254" y1="151" x2="338" y2="151" />
          <line x1="38" y1="168" x2="128" y2="168" />
          <line x1="186" y1="175" x2="296" y2="175" />
          <line x1="70" y1="184" x2="170" y2="184" />
        </g>

        {/* Near riverbank & embankment (shared anchor line at y=138) */}
        <path
          d="M84 138 L360 138 L360 146 L72 146 Z"
          fill={groundColor}
        />
        <path
          d="M72 146 L360 146 L360 151 L62 151 Z"
          fill={groundSlope}
        />

        {/* Subtle reflection under boathouse for Lv5-7 */}
        {grade.level >= 5 && (
          <rect
            x="118"
            y="151"
            width={grade.level === 7 ? 202 : 178}
            height={grade.level === 7 ? 24 : 16}
            fill={steelMain}
            opacity={theme.isNight ? 0.3 : 0.14}
          />
        )}

        {/* Pier on the left bank (refines subtly across grades) */}
        {grade.level <= 2 && (
          <g>
            <line x1="38" y1="145" x2="88" y2="145" stroke={woodDark} strokeWidth="2.5" />
            <line x1="48" y1="145" x2="48" y2="154" stroke={woodDark} strokeWidth="1.4" />
            <line x1="72" y1="145" x2="72" y2="154" stroke={woodDark} strokeWidth="1.4" />
          </g>
        )}
        {grade.level >= 3 && grade.level <= 5 && (
          <g>
            <rect x="24" y="142" width="68" height="3.5" fill={woodMain} />
            <line x1="32" y1="145.5" x2="32" y2="156" stroke={steelMain} strokeWidth="1.6" />
            <line x1="56" y1="145.5" x2="56" y2="156" stroke={steelMain} strokeWidth="1.6" />
            <line x1="80" y1="145.5" x2="80" y2="156" stroke={steelMain} strokeWidth="1.6" />
          </g>
        )}
        {grade.level >= 6 && (
          <g>
            <rect x="16" y="141" width="84" height="4" fill={woodMain} />
            <rect x="16" y="145" width="84" height="1.5" fill={woodDark} />
            <line x1="24" y1="145" x2="24" y2="158" stroke={steelMain} strokeWidth="1.8" />
            <line x1="48" y1="145" x2="48" y2="158" stroke={steelMain} strokeWidth="1.8" />
            <line x1="72" y1="145" x2="72" y2="158" stroke={steelMain} strokeWidth="1.8" />
            <line x1="92" y1="145" x2="92" y2="158" stroke={steelMain} strokeWidth="1.8" />
          </g>
        )}

        {/* ===== STAGE 1: 野ざらしの岸辺 ===== */}
        {grade.level === 1 && (
          <g>
            {/* Simple timber trestles */}
            <path d="M150 138 L156 124 L162 138" stroke={woodDark} strokeWidth="1.8" fill="none" />
            <path d="M232 138 L238 124 L244 138" stroke={woodDark} strokeWidth="1.8" fill="none" />
            {/* Inverted single scull silhouette */}
            <path
              d="M126 125 Q196 119 270 125 L266 127.5 L130 127.5 Z"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1"
            />
            {/* Ground tarp weighted by stones */}
            <path
              d="M144 138 L156 131 L248 131 L258 138 Z"
              fill={steelSoft}
              opacity="0.72"
            />
            <ellipse cx="148" cy="138" rx="4.5" ry="2.2" fill={steelMain} />
            <ellipse cx="253" cy="138" rx="5" ry="2.2" fill={steelMain} />
            <ellipse cx="201" cy="138" rx="3.5" ry="1.8" fill={steelMain} />
          </g>
        )}

        {/* ===== STAGE 2: 単管とブルーシート ===== */}
        {grade.level === 2 && (
          <g>
            {/* Scaffold pipes */}
            <g stroke={steelSoft} strokeWidth="2">
              <line x1="138" y1="138" x2="138" y2="88" />
              <line x1="202" y1="138" x2="202" y2="90" />
              <line x1="266" y1="138" x2="266" y2="94" />
              <line x1="134" y1="90" x2="270" y2="95" />
              <line x1="138" y1="112" x2="266" y2="114" strokeWidth="1.2" opacity="0.65" />
            </g>
            {/* Slightly sagging tarp roof & side flap */}
            <path
              d="M132 88 Q200 94 272 93 L276 104 Q202 106 130 101 Z"
              fill="#3A536B"
            />
            <path d="M266 95 L273 128 L264 129 L264 95 Z" fill="#2E445A" opacity="0.85" />
            {/* Trestle & hull underneath */}
            <path d="M158 138 L163 126 L168 138" stroke={woodDark} strokeWidth="1.6" fill="none" />
            <path d="M234 138 L239 126 L244 138" stroke={woodDark} strokeWidth="1.6" fill="none" />
            <line x1="142" y1="126" x2="258" y2="126" stroke={plaster} strokeWidth="2.6" />
          </g>
        )}

        {/* ===== STAGE 3: トタンの小屋 ===== */}
        {grade.level === 3 && (
          <g>
            {/* Corrugated shed volume */}
            <rect x="134" y="84" width="144" height="54" fill="#6E7B85" />
            {/* Subtle vertical corrugation ribs */}
            <g stroke="#56636D" strokeWidth="0.9" opacity="0.6">
              {[144, 154, 164, 174, 184, 194, 204, 214, 224, 234, 244, 254, 264, 272].map(
                (x) => (
                  <line key={x} x1={x} y1="86" x2={x} y2="138" />
                ),
              )}
            </g>
            {/* Slanted tin roof */}
            <polygon points="124,84 286,74 286,81 124,90" fill={steelMain} />
            {/* Open timber bay & shell tip */}
            <rect x="148" y="96" width="44" height="42" fill={steelMain} opacity="0.86" />
            <line x1="138" y1="122" x2="188" y2="122" stroke={plaster} strokeWidth="2.4" />
            {/* Timber posts */}
            <line x1="134" y1="87" x2="134" y2="138" stroke={woodDark} strokeWidth="2.4" />
            <line x1="278" y1="79" x2="278" y2="138" stroke={woodDark} strokeWidth="2.4" />
            {/* Gravel dots along ground */}
            <g fill={steelMain} opacity="0.45">
              <circle cx="122" cy="141" r="1.2" />
              <circle cx="130" cy="142" r="1" />
              <circle cx="195" cy="141" r="1.1" />
              <circle cx="242" cy="142" r="1.2" />
              <circle cx="290" cy="141" r="1" />
            </g>
          </g>
        )}

        {/* ===== STAGE 4: 中古のプレハブ ===== */}
        {grade.level === 4 && (
          <g>
            {/* Prefab rectangular module */}
            <rect x="128" y="80" width="164" height="58" fill={plaster} stroke={steelMain} strokeWidth="1.2" />
            {/* Flat parapet fascia */}
            <rect x="124" y="75" width="172" height="7" fill={steelMain} />
            {/* Sliding door */}
            <rect x="142" y="92" width="46" height="46" fill={steelSoft} />
            <line x1="165" y1="92" x2="165" y2="138" stroke={plaster} strokeWidth="1" />
            <rect x="147" y="98" width="13" height="16" fill={theme.lightGlow ? '#E8D5B3' : '#9EB0BF'} />
            <rect x="170" y="98" width="13" height="16" fill={theme.lightGlow ? '#E8D5B3' : '#9EB0BF'} />
            {/* Two horizontal windows */}
            <rect x="206" y="94" width="32" height="18" fill={theme.lightGlow ? '#EAD5AE' : '#8FA4B5'} stroke={steelMain} strokeWidth="1" />
            <line x1="222" y1="94" x2="222" y2="112" stroke={steelMain} strokeWidth="0.9" />
            <rect x="248" y="94" width="32" height="18" fill={theme.lightGlow ? '#EAD5AE' : '#8FA4B5'} stroke={steelMain} strokeWidth="1" />
            <line x1="264" y1="94" x2="264" y2="112" stroke={steelMain} strokeWidth="0.9" />
            {/* Small whiteboard beside entrance */}
            <rect x="193" y="102" width="8" height="11" fill="#FCFBF8" stroke={steelSoft} strokeWidth="0.8" />
            {/* Concrete blocks at base */}
            <rect x="128" y="135" width="164" height="3" fill={steelSoft} opacity="0.6" />
          </g>
        )}

        {/* ===== STAGE 5: 鉄骨の艇庫 ===== */}
        {grade.level === 5 && (
          <g>
            {/* Concrete foundation */}
            <rect x="116" y="132" width="192" height="6" fill="#959DA4" />
            {/* Main steel warehouse structure */}
            <polygon
              points="120,76 212,56 304,76 304,132 120,132"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1.2"
            />
            {/* Low-pitch steel roof */}
            <polyline
              points="112,78 212,54 312,78"
              fill="none"
              stroke={steelMain}
              strokeWidth="4.5"
              strokeLinejoin="miter"
            />
            {/* Steel H-beam columns */}
            <g stroke={steelMain} strokeWidth="2.2">
              <line x1="120" y1="76" x2="120" y2="132" />
              <line x1="178" y1="64" x2="178" y2="132" />
              <line x1="246" y1="64" x2="246" y2="132" />
              <line x1="304" y1="76" x2="304" y2="132" />
            </g>
            {/* Wide open boat bay with horizontal steel racks */}
            <rect x="128" y="88" width="110" height="44" fill={steelMain} />
            <g stroke={steelSoft} strokeWidth="1.3">
              <line x1="134" y1="100" x2="232" y2="100" />
              <line x1="134" y1="112" x2="232" y2="112" />
              <line x1="134" y1="124" x2="232" y2="124" />
            </g>
            {/* Clerestory windows on right bay */}
            <rect x="256" y="86" width="38" height="14" fill={theme.lightGlow ? '#F2D9AA' : '#8FA4B5'} stroke={steelMain} strokeWidth="1" />
            {/* Early morning work light */}
            <circle cx="183" cy="83" r="2.2" fill={theme.lightGlow ? '#F8DF9C' : '#CBD3DA'} />
            {theme.lightGlow && (
              <polygon points="183,85 162,132 204,132" fill="#F8DF9C" opacity="0.14" />
            )}
          </g>
        )}

        {/* ===== STAGE 6: 木造トラスの艇庫 ===== */}
        {grade.level === 6 && (
          <g>
            {/* Raised timber deck */}
            <rect x="108" y="131" width="210" height="7" fill={woodDark} />
            <rect x="108" y="131" width="210" height="2" fill={woodLight} />

            {/* White plaster & cedar body */}
            <polygon
              points="116,74 214,46 312,74 312,131 116,131"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1.1"
            />

            {/* Deep projecting timber eaves */}
            <polygon points="102,77 214,42 326,77 322,82 214,48 106,82" fill={steelMain} />
            <polygon points="106,80 214,47 322,80 320,83 214,51 108,83" fill={woodMain} />

            {/* Exposed cedar truss beam inside glazed gable */}
            <polygon points="142,74 214,53 286,74" fill={theme.lightGlow ? '#DFC79F' : '#CBD8E2'} opacity="0.6" />
            <g stroke={woodDark} strokeWidth="2">
              <line x1="142" y1="74" x2="286" y2="74" />
              <line x1="214" y1="53" x2="214" y2="74" />
              <line x1="180" y1="63" x2="214" y2="74" strokeWidth="1.4" />
              <line x1="248" y1="63" x2="214" y2="74" strokeWidth="1.4" />
            </g>

            {/* Open cedar-framed boat bay */}
            <rect x="128" y="84" width="108" height="47" fill={steelMain} />
            <g stroke={woodLight} strokeWidth="1.5" opacity="0.85">
              <line x1="136" y1="98" x2="228" y2="98" />
              <line x1="136" y1="111" x2="228" y2="111" />
              <line x1="136" y1="123" x2="228" y2="123" />
            </g>

            {/* Vertical cedar louver screen on right */}
            <rect x="246" y="84" width="54" height="47" fill={theme.lightGlow ? '#EBD3A7' : '#9EB1C0'} opacity="0.65" />
            <g stroke={woodMain} strokeWidth="1.5">
              {[250, 256, 262, 268, 274, 280, 286, 292, 298].map((x) => (
                <line key={x} x1={x} y1="84" x2={x} y2="131" />
              ))}
            </g>

            {/* Structural timber columns */}
            <g stroke={woodDark} strokeWidth="2.8">
              <line x1="118" y1="76" x2="118" y2="131" />
              <line x1="240" y1="76" x2="240" y2="131" />
              <line x1="308" y1="76" x2="308" y2="131" />
            </g>
          </g>
        )}

        {/* ===== STAGE 7: 静謐な名門艇庫 ===== */}
        {grade.level === 7 && (
          <g>
            {/* Full-width stone plinth & cedar veranda */}
            <rect x="102" y="130" width="228" height="8" fill={steelMain} opacity="0.85" />
            <rect x="102" y="128" width="228" height="3.5" fill={woodMain} />

            {/* Secondary west wing (quiet clubroom / oar house) */}
            <rect x="234" y="72" width="88" height="56" fill={plaster} stroke={steelMain} strokeWidth="1" />
            <polygon points="228,72 278,54 330,72 328,76 278,59 230,76" fill={steelMain} />

            {/* Main boathouse pavilion with deep horizontal eaves */}
            <polygon
              points="110,70 180,38 250,70 250,128 110,128"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1.1"
            />
            <polygon points="94,74 180,33 266,74 262,79 180,40 98,79" fill={steelMain} />
            <polygon points="98,77 180,38 262,77 259,80 180,43 101,80" fill={woodMain} />

            {/* Exposed monumental king-post truss */}
            <polygon points="130,70 180,47 230,70" fill={theme.lightGlow ? '#E8CFA2' : '#CED9E2'} opacity="0.65" />
            <g stroke={woodDark} strokeWidth="2.1">
              <line x1="130" y1="70" x2="230" y2="70" />
              <line x1="180" y1="47" x2="180" y2="70" />
              <line x1="154" y1="59" x2="180" y2="70" strokeWidth="1.4" />
              <line x1="206" y1="59" x2="180" y2="70" strokeWidth="1.4" />
            </g>

            {/* Twin serene boat bays */}
            <rect x="120" y="82" width="54" height="46" fill={steelMain} />
            <rect x="184" y="82" width="54" height="46" fill={steelMain} />
            <g stroke={woodLight} strokeWidth="1.3" opacity="0.8">
              <line x1="126" y1="95" x2="168" y2="95" />
              <line x1="126" y1="107" x2="168" y2="107" />
              <line x1="126" y1="119" x2="168" y2="119" />
              <line x1="190" y1="95" x2="232" y2="95" />
              <line x1="190" y1="107" x2="232" y2="107" />
              <line x1="190" y1="119" x2="232" y2="119" />
            </g>

            {/* Ordered oar rack & warm glazed gallery in east wing */}
            <rect
              x="248"
              y="84"
              width="62"
              height="32"
              fill={theme.lightGlow ? '#F2D9AA' : '#96ACBE'}
              opacity={theme.lightGlow ? 0.85 : 0.65}
              stroke={steelMain}
              strokeWidth="0.9"
            />
            <g stroke={woodDark} strokeWidth="1.3">
              {[256, 264, 272, 280, 288, 296, 304].map((x) => (
                <line key={x} x1={x} y1="84" x2={x} y2="116" />
              ))}
            </g>

            {/* Subtle weathervane on ridge */}
            <line x1="180" y1="33" x2="180" y2="23" stroke={steelMain} strokeWidth="1.2" />
            <line x1="174" y1="26" x2="186" y2="26" stroke={steelMain} strokeWidth="1.1" />

            {/* Warm eaves lantern glow at morning / evening / night */}
            {theme.lightGlow && (
              <g>
                <circle cx="179" cy="78" r="2.2" fill="#FBE5B0" />
                <circle cx="279" cy="78" r="2" fill="#FBE5B0" />
                <polygon points="179,80 162,128 196,128" fill="#FBE5B0" opacity="0.12" />
              </g>
            )}
          </g>
        )}
      </svg>

      {/* Subtle architectural elevation caption */}
      <div className="flex items-center justify-between border-t border-rule bg-paper-surface px-3 py-1.5 text-[11px] tracking-wider text-ink-tertiary">
        <span className="tabular-nums">STAGE 0{grade.level} / 07</span>
        <span>{theme.label}の川面</span>
      </div>
    </div>
  );
}
