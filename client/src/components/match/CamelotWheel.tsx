// ════════════════════════════════════════════════════════════════
//  Колелото на Camelot като SVG.
//  Вътрешен пръстен = A (минор), външен = B (мажор), 12 позиции като часовник.
//  Осветява ключа на дек A (розово), на дек B (циан) и съвместимите с A ключове.
// ════════════════════════════════════════════════════════════════
import { compatibleKeys, keyColor } from '../../utils/camelot';
import { DECK_COLORS } from '../../utils/constants';

const C = 200; // център
const RINGS = {
  A: { inner: 72, outer: 132 },
  B: { inner: 136, outer: 194 },
};

function point(angleDeg: number, r: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: C + r * Math.sin(rad), y: C - r * Math.cos(rad) };
}

function sectorPath(num: number, inner: number, outer: number) {
  const center = (num % 12) * 30; // 12 е горе, 1 е на „един часа“
  const start = center - 15 + 0.8;
  const end = center + 15 - 0.8;
  const o1 = point(start, outer);
  const o2 = point(end, outer);
  const i2 = point(end, inner);
  const i1 = point(start, inner);
  return `M ${o1.x} ${o1.y} A ${outer} ${outer} 0 0 1 ${o2.x} ${o2.y} L ${i2.x} ${i2.y} A ${inner} ${inner} 0 0 0 ${i1.x} ${i1.y} Z`;
}

interface CamelotWheelProps {
  keyA?: string;
  keyB?: string;
  rotation?: number;
  centerText?: string;
  centerSubtext?: string;
}

export function CamelotWheel({ keyA, keyB, rotation = 0, centerText = '?', centerSubtext }: CamelotWheelProps) {
  const compatible = keyA ? compatibleKeys(keyA) : [];

  return (
    <svg viewBox="0 0 400 400" className="h-auto w-full max-w-[420px]" role="img" aria-label="Колелото на Camelot">
      <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: '200px 200px', transition: 'transform 1.4s cubic-bezier(.2,.8,.2,1)' }}>
        {(['A', 'B'] as const).map((letter) =>
          Array.from({ length: 12 }, (_, i) => {
            const num = i + 1;
            const key = `${num}${letter}`;
            const ring = RINGS[letter];
            const isA = key === keyA;
            const isB = key === keyB;
            const highlighted = isA || isB;
            const opacity = highlighted ? 1 : compatible.includes(key) ? 0.55 : keyA ? 0.12 : 0.35;
            const label = point((num % 12) * 30, (ring.inner + ring.outer) / 2);

            return (
              <g key={key}>
                <path
                  d={sectorPath(num, ring.inner, ring.outer)}
                  fill={keyColor(key)}
                  fillOpacity={opacity}
                  stroke={isA ? DECK_COLORS.a : isB ? DECK_COLORS.b : 'transparent'}
                  strokeWidth={highlighted ? 4 : 0}
                />
                <text
                  x={label.x}
                  y={label.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize={13}
                  fontWeight={highlighted ? 700 : 500}
                  fill={highlighted ? '#0b0b10' : 'rgba(255,255,255,0.85)'}
                >
                  {key}
                </text>
              </g>
            );
          }),
        )}
      </g>

      <circle cx={C} cy={C} r={66} fill="#0b0b10" stroke="rgba(255,255,255,0.1)" />
      <text x={C} y={centerSubtext ? C - 8 : C} textAnchor="middle" dominantBaseline="central" fontFamily="Unbounded, sans-serif" fontSize={34} fontWeight={700} fill="#fff">
        {centerText}
      </text>
      {centerSubtext && (
        <text x={C} y={C + 24} textAnchor="middle" dominantBaseline="central" fontSize={11} fill="rgba(255,255,255,0.55)">
          {centerSubtext}
        </text>
      )}
    </svg>
  );
}
