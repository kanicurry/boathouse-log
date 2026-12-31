import type { ReactNode } from 'react';
import type { BoathouseGrade, EquippedSlots } from '../../types/domain';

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
    skyTop: '#CFDCE8',
    skyMid: '#E3E9EE',
    skyBottom: '#F5EFE3',
    mountainFar: '#B4C3CF',
    mountainNear: '#9BAAB7',
    horizonBank: '#8495A4',
    treeColor: '#6C7E8E',
    waterTop: '#B5C5D2',
    waterBottom: '#8BA2B5',
    ripple: '#F6F3EC',
    sunOrMoonColor: '#F7E7C5',
    sunOrMoonOpacity: 0.88,
    lightGlow: true,
    isNight: false,
  },
  day: {
    label: '昼',
    skyTop: '#C9D8E6',
    skyMid: '#E2E9EF',
    skyBottom: '#F4F1EA',
    mountainFar: '#B0BFC9',
    mountainNear: '#92A4B2',
    horizonBank: '#7F91A0',
    treeColor: '#647786',
    waterTop: '#9BB2C4',
    waterBottom: '#698399',
    ripple: '#ECEAE2',
    sunOrMoonColor: '#FCFBF8',
    sunOrMoonOpacity: 0.72,
    lightGlow: false,
    isNight: false,
  },
  evening: {
    label: '夕',
    skyTop: '#6A7B8E',
    skyMid: '#B3A4A1',
    skyBottom: '#EAD0BC',
    mountainFar: '#7E828B',
    mountainNear: '#656D78',
    horizonBank: '#545F6C',
    treeColor: '#46515E',
    waterTop: '#808F9E',
    waterBottom: '#46596B',
    ripple: '#F0DEC9',
    sunOrMoonColor: '#EFC299',
    sunOrMoonOpacity: 0.82,
    lightGlow: true,
    isNight: false,
  },
  night: {
    label: '夜',
    skyTop: '#132030',
    skyMid: '#1D2F44',
    skyBottom: '#2E435A',
    mountainFar: '#223348',
    mountainNear: '#1A293B',
    horizonBank: '#172536',
    treeColor: '#132030',
    waterTop: '#1B2D42',
    waterBottom: '#0E1926',
    ripple: '#5B738A',
    sunOrMoonColor: '#ECE6D7',
    sunOrMoonOpacity: 0.7,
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
  equippedSlots?: EquippedSlots;
  /** Optional hour (0-23) override for deterministic preview/testing. Defaults to device clock. */
  hour?: number;
  /** Extension slot so SVG can be swapped for illustrated artwork in future versions. */
  artworkOverride?: ReactNode;
}

/**
 * 7-stage architectural riverside elevation SVG with distant ridges, quiet ripples,
 * time-of-day atmosphere, and 3 optional display slots (boat, oar, fixture).
 */
export function BoathouseScene({
  grade,
  equippedSlots,
  hour,
  artworkOverride,
}: BoathouseSceneProps) {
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

  const woodMain = theme.isNight ? '#6F4E36' : '#8C5E3C';
  const woodDark = theme.isNight ? '#4B3322' : '#654229';
  const woodLight = theme.isNight ? '#8B684D' : '#B58B68';
  const steelMain = theme.isNight ? '#0F1A27' : '#1B2D42';
  const steelSoft = theme.isNight ? '#273A50' : '#3C5066';
  const plaster = theme.isNight ? '#C8CFD5' : '#F4F0E6';
  const groundColor = theme.isNight ? '#2A343E' : '#C9C2B5';
  const groundSlope = theme.isNight ? '#202933' : '#B3AB9D';
  const warmLamp = '#FBE3A4';

  const boatDecor = equippedSlots?.boat ?? null;
  const oarDecor = equippedSlots?.oar ?? null;
  const fixtureDecor = equippedSlots?.fixture ?? null;

  return (
    <div className="relative w-full overflow-hidden border border-rule bg-paper-surface">
      <svg
        viewBox="0 0 360 202"
        className="block h-auto w-full"
        role="img"
        aria-label={`艇庫ステージ Lv.${grade.level} ${grade.name}（${theme.label}の川面と岸辺）`}
      >
        <defs>
          <linearGradient id={`sky-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.skyTop} />
            <stop offset="55%" stopColor={theme.skyMid} />
            <stop offset="100%" stopColor={theme.skyBottom} />
          </linearGradient>
          <linearGradient id={`water-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.waterTop} />
            <stop offset="100%" stopColor={theme.waterBottom} />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect x="0" y="0" width="360" height="142" fill={`url(#sky-${timeOfDay})`} />

        {/* Subtle celestial disc */}
        <circle
          cx={timeOfDay === 'evening' ? 62 : 296}
          cy={timeOfDay === 'night' ? 32 : 40}
          r={timeOfDay === 'night' ? 8.5 : 12.5}
          fill={theme.sunOrMoonColor}
          opacity={theme.sunOrMoonOpacity}
        />

        {/* Distant layered mountain ridge */}
        <path
          d="M0 118 Q42 98 92 110 T184 102 T284 111 T360 105 L360 138 L0 138 Z"
          fill={theme.mountainFar}
          opacity={0.48}
        />
        <path
          d="M0 125 Q54 114 114 121 T228 117 T360 122 L360 138 L0 138 Z"
          fill={theme.mountainNear}
          opacity={0.45}
        />

        {/* Far riverbank & minimal riverside tree silhouettes */}
        <path
          d="M0 131 Q72 127 148 130 T300 129 L360 130 L360 140 L0 140 Z"
          fill={theme.horizonBank}
          opacity={0.55}
        />
        <g fill={theme.treeColor} opacity={0.48}>
          <ellipse cx="22" cy="126" rx="7" ry="4.5" />
          <ellipse cx="34" cy="127" rx="5.5" ry="3.8" />
          <ellipse cx="64" cy="128" rx="6" ry="3.5" />
          <ellipse cx="82" cy="127" rx="4.5" ry="3.2" />
          <ellipse cx="332" cy="127" rx="6.5" ry="4" />
          <ellipse cx="346" cy="126" rx="7.5" ry="4.6" />
        </g>

        {/* River surface */}
        <rect x="0" y="138" width="360" height="64" fill={`url(#water-${timeOfDay})`} />

        {/* Subtle sunlight/moonlight shimmer band on river */}
        <g stroke={theme.sunOrMoonColor} strokeWidth="0.7" opacity={theme.isNight ? 0.2 : 0.28}>
          <line
            x1={timeOfDay === 'evening' ? 42 : 272}
            y1="145"
            x2={timeOfDay === 'evening' ? 84 : 318}
            y2="145"
          />
          <line
            x1={timeOfDay === 'evening' ? 48 : 280}
            y1="152"
            x2={timeOfDay === 'evening' ? 76 : 310}
            y2="152"
          />
          <line
            x1={timeOfDay === 'evening' ? 54 : 286}
            y1="160"
            x2={timeOfDay === 'evening' ? 70 : 302}
            y2="160"
          />
        </g>

        {/* Fine horizontal water ripples */}
        <g stroke={theme.ripple} strokeWidth="0.65" opacity={theme.isNight ? 0.24 : 0.45}>
          <line x1="12" y1="148" x2="78" y2="148" />
          <line x1="128" y1="153" x2="196" y2="153" />
          <line x1="238" y1="149" x2="326" y2="149" />
          <line x1="28" y1="163" x2="108" y2="163" />
          <line x1="168" y1="168" x2="262" y2="168" />
          <line x1="56" y1="178" x2="146" y2="178" />
          <line x1="210" y1="184" x2="318" y2="184" />
          <line x1="24" y1="191" x2="96" y2="191" />
        </g>

        {/* Near riverbank & embankment (anchor line y=138) */}
        <path d="M84 138 L360 138 L360 146 L72 146 Z" fill={groundColor} />
        <path d="M72 146 L360 146 L360 151 L62 151 Z" fill={groundSlope} />
        <line x1="72" y1="146" x2="360" y2="146" stroke={steelMain} strokeWidth="0.5" opacity="0.25" />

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
              strokeWidth="0.6"
              opacity="0.7"
            />
          </g>
        )}

        {/* Pier on the left bank */}
        {grade.level <= 2 && (
          <g>
            <line x1="36" y1="145" x2="88" y2="145" stroke={woodDark} strokeWidth="2.6" />
            <line x1="46" y1="145" x2="46" y2="156" stroke={woodDark} strokeWidth="1.4" />
            <line x1="70" y1="145" x2="70" y2="156" stroke={woodDark} strokeWidth="1.4" />
          </g>
        )}
        {grade.level >= 3 && grade.level <= 5 && (
          <g>
            <rect x="22" y="142" width="70" height="3.5" fill={woodMain} />
            <line x1="22" y1="142" x2="92" y2="142" stroke={woodLight} strokeWidth="0.7" />
            <line x1="30" y1="145.5" x2="30" y2="157" stroke={steelMain} strokeWidth="1.6" />
            <line x1="54" y1="145.5" x2="54" y2="157" stroke={steelMain} strokeWidth="1.6" />
            <line x1="78" y1="145.5" x2="78" y2="157" stroke={steelMain} strokeWidth="1.6" />
          </g>
        )}
        {grade.level >= 6 && (
          <g>
            <rect x="14" y="141" width="86" height="4" fill={woodMain} />
            <rect x="14" y="145" width="86" height="1.5" fill={woodDark} />
            <line x1="14" y1="141" x2="100" y2="141" stroke={woodLight} strokeWidth="0.8" />
            <line x1="22" y1="146" x2="22" y2="159" stroke={steelMain} strokeWidth="1.8" />
            <line x1="46" y1="146" x2="46" y2="159" stroke={steelMain} strokeWidth="1.8" />
            <line x1="70" y1="146" x2="70" y2="159" stroke={steelMain} strokeWidth="1.8" />
            <line x1="92" y1="146" x2="92" y2="159" stroke={steelMain} strokeWidth="1.8" />
          </g>
        )}

        {/* ===== STAGE 1: 野ざらしの岸辺 ===== */}
        {grade.level === 1 && (
          <g>
            <path d="M150 138 L156 124 L162 138" stroke={woodDark} strokeWidth="1.8" fill="none" />
            <path d="M232 138 L238 124 L244 138" stroke={woodDark} strokeWidth="1.8" fill="none" />
            <line x1="153" y1="132" x2="159" y2="132" stroke={woodDark} strokeWidth="1" />
            <line x1="235" y1="132" x2="241" y2="132" stroke={woodDark} strokeWidth="1" />
            <path
              d="M126 125 Q196 118.5 270 125 L266 127.5 L130 127.5 Z"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1"
            />
            <path d="M144 138 L156 131 L248 131 L258 138 Z" fill={steelSoft} opacity="0.72" />
            <line x1="156" y1="131" x2="164" y2="138" stroke={steelMain} strokeWidth="0.6" opacity="0.4" />
            <ellipse cx="148" cy="138" rx="4.5" ry="2.2" fill={steelMain} />
            <ellipse cx="253" cy="138" rx="5" ry="2.2" fill={steelMain} />
            <ellipse cx="201" cy="138" rx="3.5" ry="1.8" fill={steelMain} />
          </g>
        )}

        {/* ===== STAGE 2: 単管とブルーシート ===== */}
        {grade.level === 2 && (
          <g>
            <g stroke={steelSoft} strokeWidth="2">
              <line x1="138" y1="138" x2="138" y2="88" />
              <line x1="202" y1="138" x2="202" y2="90" />
              <line x1="266" y1="138" x2="266" y2="94" />
              <line x1="134" y1="90" x2="270" y2="95" />
              <line x1="138" y1="112" x2="266" y2="114" strokeWidth="1.2" opacity="0.65" />
              <line x1="138" y1="92" x2="152" y2="112" strokeWidth="1" opacity="0.55" />
              <line x1="266" y1="95" x2="252" y2="114" strokeWidth="1" opacity="0.55" />
            </g>
            <path d="M132 88 Q200 94 272 93 L276 104 Q202 106 130 101 Z" fill="#3A536B" />
            <path d="M266 95 L273 128 L264 129 L264 95 Z" fill="#2E445A" opacity="0.85" />
            <path d="M158 138 L163 126 L168 138" stroke={woodDark} strokeWidth="1.6" fill="none" />
            <path d="M234 138 L239 126 L244 138" stroke={woodDark} strokeWidth="1.6" fill="none" />
            <line x1="142" y1="126" x2="258" y2="126" stroke={plaster} strokeWidth="2.6" />
          </g>
        )}

        {/* ===== STAGE 3: トタンの小屋 ===== */}
        {grade.level === 3 && (
          <g>
            <rect x="134" y="84" width="144" height="54" fill="#6E7B85" />
            <g stroke="#56636D" strokeWidth="0.9" opacity="0.6">
              {[144, 154, 164, 174, 184, 194, 204, 214, 224, 234, 244, 254, 264, 272].map((x) => (
                <line key={x} x1={x} y1="86" x2={x} y2="138" />
              ))}
            </g>
            <polygon points="124,84 286,74 286,81 124,90" fill={steelMain} />
            <line x1="124" y1="84" x2="286" y2="74" stroke={plaster} strokeWidth="0.6" opacity="0.5" />
            <rect x="148" y="96" width="44" height="42" fill={steelMain} opacity="0.88" />
            <line x1="138" y1="122" x2="188" y2="122" stroke={plaster} strokeWidth="2.4" />
            <line x1="134" y1="87" x2="134" y2="138" stroke={woodDark} strokeWidth="2.4" />
            <line x1="208" y1="82" x2="208" y2="138" stroke={woodDark} strokeWidth="1.4" opacity="0.7" />
            <line x1="278" y1="79" x2="278" y2="138" stroke={woodDark} strokeWidth="2.4" />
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
            <rect x="128" y="80" width="164" height="58" fill={plaster} stroke={steelMain} strokeWidth="1.2" />
            <g stroke={steelSoft} strokeWidth="0.5" opacity="0.25">
              {[156, 184, 212, 240, 268].map((x) => (
                <line key={x} x1={x} y1="82" x2={x} y2="135" />
              ))}
            </g>
            <rect x="124" y="75" width="172" height="7" fill={steelMain} />
            <rect x="142" y="92" width="46" height="46" fill={steelSoft} />
            <line x1="165" y1="92" x2="165" y2="138" stroke={plaster} strokeWidth="1" />
            <rect x="147" y="98" width="13" height="16" fill={theme.lightGlow ? '#E8D5B3' : '#9EB0BF'} />
            <rect x="170" y="98" width="13" height="16" fill={theme.lightGlow ? '#E8D5B3' : '#9EB0BF'} />
            <rect x="206" y="94" width="32" height="18" fill={theme.lightGlow ? '#EAD5AE' : '#8FA4B5'} stroke={steelMain} strokeWidth="1" />
            <line x1="222" y1="94" x2="222" y2="112" stroke={steelMain} strokeWidth="0.9" />
            <rect x="248" y="94" width="32" height="18" fill={theme.lightGlow ? '#EAD5AE' : '#8FA4B5'} stroke={steelMain} strokeWidth="1" />
            <line x1="264" y1="94" x2="264" y2="112" stroke={steelMain} strokeWidth="0.9" />
            <rect x="193" y="102" width="8" height="11" fill="#FCFBF8" stroke={steelSoft} strokeWidth="0.8" />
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
              strokeWidth="1.2"
            />
            <polyline
              points="112,78 212,54 312,78"
              fill="none"
              stroke={steelMain}
              strokeWidth="4.5"
              strokeLinejoin="miter"
            />
            {/* Horizontal steel purlin line */}
            <line x1="120" y1="78" x2="304" y2="78" stroke={steelMain} strokeWidth="1.2" />
            <g stroke={steelMain} strokeWidth="2.2">
              <line x1="120" y1="76" x2="120" y2="132" />
              <line x1="178" y1="64" x2="178" y2="132" />
              <line x1="246" y1="64" x2="246" y2="132" />
              <line x1="304" y1="76" x2="304" y2="132" />
            </g>
            <rect x="128" y="88" width="110" height="44" fill={steelMain} />
            <g stroke={steelSoft} strokeWidth="1.3">
              <line x1="134" y1="100" x2="232" y2="100" />
              <line x1="134" y1="112" x2="232" y2="112" />
              <line x1="134" y1="124" x2="232" y2="124" />
            </g>
            <rect x="256" y="86" width="38" height="14" fill={theme.lightGlow ? '#F2D9AA' : '#8FA4B5'} stroke={steelMain} strokeWidth="1" />
            <line x1="275" y1="86" x2="275" y2="100" stroke={steelMain} strokeWidth="0.9" />
            <circle cx="183" cy="83" r="2.2" fill={theme.lightGlow ? warmLamp : '#CBD3DA'} />
            {theme.lightGlow && (
              <polygon points="183,85 162,132 204,132" fill={warmLamp} opacity="0.14" />
            )}
          </g>
        )}

        {/* ===== STAGE 6: 木造トラスの艇庫 ===== */}
        {grade.level === 6 && (
          <g>
            <rect x="108" y="131" width="210" height="7" fill={woodDark} />
            <rect x="108" y="131" width="210" height="2" fill={woodLight} />
            <polygon
              points="116,74 214,46 312,74 312,131 116,131"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1.1"
            />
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
            {/* Vertical cedar louver screen */}
            <rect x="246" y="84" width="54" height="47" fill={theme.lightGlow ? '#EBD3A7' : '#9EB1C0'} opacity="0.65" />
            <g stroke={woodMain} strokeWidth="1.5">
              {[250, 256, 262, 268, 274, 280, 286, 292, 298].map((x) => (
                <line key={x} x1={x} y1="84" x2={x} y2="131" />
              ))}
            </g>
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
            <rect x="102" y="130" width="228" height="8" fill={steelMain} opacity="0.85" />
            <rect x="102" y="128" width="228" height="3.5" fill={woodMain} />
            <rect x="234" y="72" width="88" height="56" fill={plaster} stroke={steelMain} strokeWidth="1" />
            <polygon points="228,72 278,54 330,72 328,76 278,59 230,76" fill={steelMain} />
            <polygon
              points="110,70 180,38 250,70 250,128 110,128"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="1.1"
            />
            <polygon points="94,74 180,33 266,74 262,79 180,40 98,79" fill={steelMain} />
            <polygon points="98,77 180,38 262,77 259,80 180,43 101,80" fill={woodMain} />
            <polygon points="130,70 180,47 230,70" fill={theme.lightGlow ? '#E8CFA2' : '#CED9E2'} opacity="0.65" />
            <g stroke={woodDark} strokeWidth="2.1">
              <line x1="130" y1="70" x2="230" y2="70" />
              <line x1="180" y1="47" x2="180" y2="70" />
              <line x1="154" y1="59" x2="180" y2="70" strokeWidth="1.4" />
              <line x1="206" y1="59" x2="180" y2="70" strokeWidth="1.4" />
            </g>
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
            {theme.lightGlow && (
              <g>
                <circle cx="179" cy="78" r="2.2" fill={warmLamp} />
                <circle cx="279" cy="78" r="2" fill={warmLamp} />
                <polygon points="179,80 162,128 196,128" fill={warmLamp} opacity="0.12" />
              </g>
            )}
          </g>
        )}

        {/* ===== EQUIPPED SLOT 1: BOAT / PIER AREA (subtle architectural line accents) ===== */}
        {boatDecor === 'std-stainless-slings' && (
          <g aria-label="装飾：ステンレスのスリング">
            <path d="M52 142 L56 130 L60 142" stroke="#D5DCE2" strokeWidth="1.3" fill="none" />
            <path d="M84 142 L88 130 L92 142" stroke="#D5DCE2" strokeWidth="1.3" fill="none" />
            <path
              d="M38 130 Q72 126.5 104 130 L101 131.8 L41 131.8 Z"
              fill={plaster}
              stroke={steelMain}
              strokeWidth="0.8"
            />
          </g>
        )}
        {boatDecor === 'std-rigging-bench' && (
          <g aria-label="装飾：簡易リギング台">
            <rect x="64" y="131" width="26" height="2.4" fill={woodMain} />
            <line x1="67" y1="133.4" x2="67" y2="142" stroke={steelMain} strokeWidth="1.4" />
            <line x1="87" y1="133.4" x2="87" y2="142" stroke={steelMain} strokeWidth="1.4" />
            <line x1="70" y1="129.5" x2="82" y2="129.5" stroke={steelSoft} strokeWidth="1" />
          </g>
        )}
        {boatDecor === 'std-nonslip-mat' && (
          <g aria-label="装飾：桟橋の滑り止めマット">
            <rect x="26" y="140.4" width="60" height="2" fill={steelMain} opacity="0.85" />
            <g stroke={plaster} strokeWidth="0.5" opacity="0.35">
              {[32, 40, 48, 56, 64, 72, 80].map((x) => (
                <line key={x} x1={x} y1="140.6" x2={x + 2} y2="142.2" />
              ))}
            </g>
          </g>
        )}
        {boatDecor === 'uniq-kasumigaura-rope' && (
          <g aria-label="装飾：霞ヶ浦仕様の係留ロープ">
            <rect x="20" y="137" width="3.5" height="5" fill={steelMain} />
            <path
              d="M22 139 Q30 149 40 144 Q47 148 53 144"
              fill="none"
              stroke={woodLight}
              strokeWidth="1.3"
            />
          </g>
        )}

        {/* ===== EQUIPPED SLOT 2: OAR / RACK AREA ===== */}
        {oarDecor === 'std-wooden-oar-rack' && (
          <g aria-label="装飾：木製オールラック">
            <line x1="96" y1="138" x2="96" y2="112" stroke={woodDark} strokeWidth="1.8" />
            <line x1="108" y1="138" x2="108" y2="112" stroke={woodDark} strokeWidth="1.8" />
            <line x1="94" y1="118" x2="110" y2="118" stroke={woodMain} strokeWidth="1.4" />
            <line x1="94" y1="129" x2="110" y2="129" stroke={woodMain} strokeWidth="1.4" />
            {/* Leaning sculling oars */}
            <line x1="98" y1="138" x2="103" y2="100" stroke={plaster} strokeWidth="1.1" />
            <line x1="103" y1="138" x2="108" y2="100" stroke={plaster} strokeWidth="1.1" />
            <ellipse cx="103.5" cy="99" rx="2.4" ry="4.2" fill={woodMain} />
            <ellipse cx="108.5" cy="99" rx="2.4" ry="4.2" fill={steelMain} />
          </g>
        )}
        {oarDecor === 'uniq-nakagawa-oars' && (
          <g aria-label="装飾：中川の古木ブレード掛け">
            <rect x="92" y="114" width="22" height="24" fill="none" stroke={woodDark} strokeWidth="1.4" />
            <line x1="90" y1="121" x2="116" y2="121" stroke={woodMain} strokeWidth="1.6" />
            <line x1="90" y1="129" x2="116" y2="129" stroke={woodMain} strokeWidth="1.6" />
            <rect x="90" y="119.5" width="6" height="3" fill={steelMain} />
            <rect x="110" y="127.5" width="6" height="3" fill={woodLight} />
          </g>
        )}
        {oarDecor === 'std-wrench-rack' && (
          <g aria-label="装飾：10mmレンチ掛け">
            <rect x="98" y="116" width="12" height="16" fill={woodMain} stroke={woodDark} strokeWidth="0.9" />
            <g stroke={plaster} strokeWidth="1">
              <line x1="101" y1="120" x2="101" y2="129" />
              <line x1="104" y1="120" x2="104" y2="128" />
              <line x1="107" y1="120" x2="107" y2="127" />
            </g>
          </g>
        )}

        {/* ===== EQUIPPED SLOT 3: FIXTURE / ARCHITECTURE ACCENT ===== */}
        {fixtureDecor === 'std-weather-vane' && (
          <g aria-label="装飾：鉄製の風見鶏">
            <line x1="214" y1="54" x2="214" y2="32" stroke={steelMain} strokeWidth="1.3" />
            <line x1="204" y1="37" x2="224" y2="37" stroke={steelMain} strokeWidth="1.3" />
            <polygon points="224,37 220,35 220,39" fill={cedarAccent(theme.isNight)} />
            <line x1="209" y1="42" x2="219" y2="42" stroke={steelSoft} strokeWidth="0.9" />
          </g>
        )}
        {(fixtureDecor === 'std-warm-worklight' || fixtureDecor === 'uniq-shinjiko-lantern') && (
          <g aria-label="装飾：軒下照明">
            <line x1="316" y1="88" x2="316" y2="138" stroke={steelMain} strokeWidth="1.5" />
            <line x1="316" y1="92" x2="309" y2="92" stroke={steelMain} strokeWidth="1.3" />
            <circle cx="308" cy="95" r="2.6" fill={warmLamp} stroke={steelMain} strokeWidth="0.8" />
            <polygon points="308,97 294,138 322,138" fill={warmLamp} opacity={theme.isNight ? 0.24 : 0.14} />
          </g>
        )}
        {fixtureDecor === 'std-cedar-bench' && (
          <g aria-label="装飾：無垢杉の縁側ベンチ">
            <rect x="308" y="131" width="32" height="2.6" fill={woodMain} />
            <line x1="312" y1="133.6" x2="312" y2="138.5" stroke={woodDark} strokeWidth="1.8" />
            <line x1="336" y1="133.6" x2="336" y2="138.5" stroke={woodDark} strokeWidth="1.8" />
          </g>
        )}
        {fixtureDecor === 'std-chalkboard-log' && (
          <g aria-label="装飾：黒板の出艇簿">
            <rect x="314" y="114" width="22" height="16" fill={steelMain} stroke={woodMain} strokeWidth="1.6" />
            <line x1="318" y1="130" x2="316" y2="138" stroke={woodDark} strokeWidth="1.3" />
            <line x1="332" y1="130" x2="334" y2="138" stroke={woodDark} strokeWidth="1.3" />
            <line x1="318" y1="120" x2="331" y2="120" stroke={plaster} strokeWidth="0.8" opacity="0.8" />
            <line x1="318" y1="124" x2="328" y2="124" stroke={plaster} strokeWidth="0.8" opacity="0.6" />
          </g>
        )}
        {fixtureDecor === 'std-brass-clock' && (
          <g aria-label="装飾：静かな壁掛け時計">
            <circle cx="322" cy="108" r="6.5" fill={plaster} stroke={woodDark} strokeWidth="1.4" />
            <line x1="322" y1="108" x2="322" y2="104.5" stroke={steelMain} strokeWidth="1.1" />
            <line x1="322" y1="108" x2="325.2" y2="108" stroke={steelMain} strokeWidth="1" />
          </g>
        )}
        {fixtureDecor === 'std-deck-repair' && (
          <g aria-label="装飾：木製デッキの補修と塗装">
            <rect x="98" y="135.5" width="238" height="3.2" fill={woodMain} />
            <line x1="98" y1="135.5" x2="336" y2="135.5" stroke={woodLight} strokeWidth="0.9" />
          </g>
        )}
        {(fixtureDecor === 'uniq-shinanogawa-thermometer' ||
          fixtureDecor === 'uniq-arakawa-tide-board') && (
          <g aria-label="装飾：壁掛け計器・潮汐板">
            <rect
              x="318"
              y="108"
              width="9"
              height="24"
              fill={fixtureDecor === 'uniq-arakawa-tide-board' ? woodMain : plaster}
              stroke={steelMain}
              strokeWidth="1.1"
            />
            <line x1="322.5" y1="112" x2="322.5" y2="128" stroke={steelMain} strokeWidth="1" />
            <line x1="320" y1="116" x2="325" y2="116" stroke={cedarAccent(theme.isNight)} strokeWidth="1" />
            <line x1="320" y1="122" x2="325" y2="122" stroke={steelSoft} strokeWidth="0.8" />
          </g>
        )}
      </svg>

      {/* Quiet architectural caption bar */}
      <div className="flex items-center justify-between border-t border-rule bg-paper-surface px-3 py-1.5 text-[11px] tracking-wider text-ink-tertiary">
        <span className="tabular-nums">STAGE 0{grade.level} / 07</span>
        <span>{theme.label}の川面</span>
      </div>
    </div>
  );
}

function cedarAccent(isNight: boolean): string {
  return isNight ? '#B58B68' : '#8C5E3C';
}
