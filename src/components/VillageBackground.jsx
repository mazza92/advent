import { memo } from 'react';

// Village enneigé dessiné en SVG (aucune image à charger, net sur tous les écrans).

const HOUSES = [
  { x: 40, w: 120, h: 110, roof: 70, color: '#1F3157' },
  { x: 190, w: 90, h: 140, roof: 60, color: '#263B66', tall: true },
  { x: 420, w: 150, h: 100, roof: 80, color: '#1C2C4F' },
  { x: 600, w: 100, h: 150, roof: 70, color: '#243A63', tall: true },
  { x: 860, w: 130, h: 115, roof: 75, color: '#1F3157' },
  { x: 1020, w: 95, h: 145, roof: 62, color: '#263B66', tall: true },
  { x: 1220, w: 150, h: 105, roof: 80, color: '#1C2C4F' },
];

const TREES = [
  { x: 330, s: 1.1 }, { x: 375, s: 0.8 }, { x: 760, s: 1.25 }, { x: 805, s: 0.85 },
  { x: 1160, s: 1 }, { x: 1405, s: 1.15 }, { x: 10, s: 0.7 },
];

const LANTERNS = [300, 730, 1150, 1390];
const GROUND = 430;

function House({ x, w, h, roof, color, tall }, idx) {
  const top = GROUND - h;
  const cols = tall ? 1 : 2;
  const rows = tall ? 2 : 1;
  const winW = tall ? 26 : 24;
  const winH = tall ? 30 : 32;
  const windows = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = cols === 1 ? x + w / 2 - winW / 2 : x + (c === 0 ? w * 0.18 : w * 0.82 - winW);
      const wy = top + 24 + r * (winH + 22);
      windows.push({ wx, wy, key: `${r}${c}` });
    }
  }
  return (
    <g key={idx}>
      {/* cheminée */}
      <rect x={x + w * 0.68} y={top - roof * 0.75} width="16" height={roof * 0.6} fill="#18284A" />
      <rect x={x + w * 0.68 - 3} y={top - roof * 0.75 - 6} width="22" height="8" rx="4" fill="#F8F7F2" />
      {/* corps */}
      <rect x={x} y={top} width={w} height={h} fill={color} />
      {/* toit + neige */}
      <path d={`M${x - 12} ${top + 4} L${x + w / 2} ${top - roof} L${x + w + 12} ${top + 4} Z`} fill="#16264A" />
      <path
        d={`M${x - 14} ${top + 6} L${x + w / 2} ${top - roof - 4} L${x + w + 14} ${top + 6}
            q-6 8 -14 2 q-8 9 -18 1 L${x + w / 2} ${top - roof + 14} L${x + 18} ${top + 8} q-10 8 -18 0 q-8 6 -14 -2 Z`}
        fill="#F8F7F2"
      />
      {/* fenêtres illuminées */}
      {windows.map(({ wx, wy, key }, i) => (
        <g key={key} className="village__window" style={{ animationDelay: `${(idx * 1.7 + i) % 6}s` }}>
          <rect x={wx - 6} y={wy - 6} width={winW + 12} height={winH + 12} rx="6" fill="url(#winGlow)" />
          <rect x={wx} y={wy} width={winW} height={winH} rx="3" fill="#F3D9A0" />
          <path d={`M${wx + winW / 2} ${wy} V${wy + winH} M${wx} ${wy + winH / 2} H${wx + winW}`} stroke="#B98F4E" strokeWidth="2" />
          <rect x={wx - 3} y={wy + winH} width={winW + 6} height="5" rx="2.5" fill="#F8F7F2" />
        </g>
      ))}
      {/* porte */}
      {!tall && (
        <g>
          <path
            d={`M${x + w / 2 - 12} ${GROUND} V${GROUND - 30} a12 12 0 0 1 24 0 V${GROUND} Z`}
            fill="#3A2A22"
          />
          <circle cx={x + w / 2 + 6} cy={GROUND - 14} r="1.8" fill="#D9B778" />
          {/* couronne */}
          <circle cx={x + w / 2} cy={GROUND - 32} r="6" fill="none" stroke="#2E5A3E" strokeWidth="3" />
          <circle cx={x + w / 2} cy={GROUND - 26} r="1.8" fill="#B4433F" />
        </g>
      )}
      {/* guirlande */}
      {Array.from({ length: Math.floor(w / 14) }, (_, i) => (
        <circle
          key={i}
          className="village__bulb"
          cx={x + 7 + i * 14}
          cy={top + 10 + Math.sin(i) * 2}
          r="2.2"
          fill={i % 2 ? '#E8D0A5' : '#D9B778'}
          style={{ animationDelay: `${(i % 4) * 0.5}s` }}
        />
      ))}
    </g>
  );
}

function Tree({ x, s }, i) {
  const base = GROUND + 6;
  const t = (dy, half, h) => `M${x - half * s} ${base - dy * s} L${x} ${base - (dy + h) * s} L${x + half * s} ${base - dy * s} Z`;
  return (
    <g key={i}>
      <rect x={x - 5 * s} y={base - 16 * s} width={10 * s} height={16 * s} fill="#2A1E1A" />
      <path d={t(12, 36, 60)} fill="#16334A" />
      <path d={t(48, 28, 56)} fill="#1A3B55" />
      <path d={t(84, 20, 50)} fill="#1E4360" />
      <path d={`M${x - 20 * s} ${base - 86 * s} L${x} ${base - 134 * s} L${x + 20 * s} ${base - 86 * s} q-8 -6 -14 0 q-6 -7 -12 0 Z`} fill="#F8F7F2" opacity="0.92" />
      <path d={`M${x - 28 * s} ${base - 50 * s} L${x - 12 * s} ${base - 76 * s} q8 6 16 0 L${x + 28 * s} ${base - 50 * s} q-8 -7 -16 0 q-8 -6 -14 0 Z`} fill="#F8F7F2" opacity="0.75" />
      <text x={x} y={base - 134 * s} textAnchor="middle" fontSize={14 * s} fill="#D9B778" className="village__treestar">★</text>
    </g>
  );
}

function Lantern(x, i) {
  return (
    <g key={i}>
      <circle cx={x} cy={GROUND - 78} r="34" fill="url(#lanternGlow)" className="village__lantern" />
      <rect x={x - 2} y={GROUND - 64} width="4" height="70" fill="#0D1830" />
      <path d={`M${x - 9} ${GROUND - 70} h18 l-3 -18 h-12 Z`} fill="#F3D9A0" />
      <path d={`M${x - 11} ${GROUND - 88} h22 l-11 -9 Z`} fill="#0D1830" />
      <path d={`M${x - 12} ${GROUND - 89} h24 q-4 -6 -12 -10 q-8 4 -12 10 Z`} fill="#F8F7F2" />
    </g>
  );
}

function VillageBackground() {
  return (
    <div className="village" aria-hidden="true">
      <div className="village__sky" />
      <div className="village__moon" />
      <svg className="village__svg" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="winGlow">
            <stop offset="0%" stopColor="#F3D9A0" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#F3D9A0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lanternGlow">
            <stop offset="0%" stopColor="#F3D9A0" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#D9B778" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="snowGround" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8F7F2" />
            <stop offset="100%" stopColor="#A9C9E8" />
          </linearGradient>
          <linearGradient id="farHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2B4672" />
            <stop offset="100%" stopColor="#142342" />
          </linearGradient>
        </defs>

        {/* collines lointaines */}
        <path d="M0 300 Q180 220 360 270 T720 250 T1080 240 T1440 260 V520 H0 Z" fill="url(#farHill)" opacity="0.8" />
        <path d="M0 330 Q240 270 480 320 T960 300 T1440 310 V520 H0 Z" fill="#A9C9E8" opacity="0.22" />
        {/* petits sapins lointains */}
        {Array.from({ length: 26 }, (_, i) => {
          const x = i * 57 + 12;
          const y = 318 + Math.sin(i * 1.3) * 10;
          return <path key={i} d={`M${x - 9} ${y} L${x} ${y - 30} L${x + 9} ${y} Z`} fill="#1A2E52" opacity="0.9" />;
        })}

        {HOUSES.map(House)}
        {TREES.map(Tree)}
        {LANTERNS.map(Lantern)}

        {/* sol enneigé */}
        <path d="M0 428 Q200 416 420 430 T860 426 T1440 428 V520 H0 Z" fill="url(#snowGround)" />
        <path d="M0 470 Q360 452 720 472 T1440 464 V520 H0 Z" fill="#F8F7F2" opacity="0.6" />
      </svg>
    </div>
  );
}

export default memo(VillageBackground);
