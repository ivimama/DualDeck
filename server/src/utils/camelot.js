// ════════════════════════════════════════════════════════════════
//  Хармонично миксиране по колелото на Camelot
// ────────────────────────────────────────────────────────────────
//  DJ-ите означават тоналностите с число (1–12) и буква:
//    A = минор, B = мажор.  Пример: 8A = A минор, 8B = C мажор.
//  Две песни звучат добре заедно, когато ключовете им са:
//    • еднакви                    8A → 8A   (перфектно)
//    • съседи на колелото         8A → 7A / 9A
//    • паралелни мажор/минор      8A → 8B
//    • +2 стъпки ("energy boost") 8A → 10A  (по-рисково, но драматично)
//  Освен ключа гледаме и темпото (BPM) и енергията.
// ════════════════════════════════════════════════════════════════

const KEY_RE = /^(1[0-2]|[1-9])([AB])$/;

export const CAMELOT_KEYS = Array.from({ length: 12 }, (_, i) => [`${i + 1}A`, `${i + 1}B`]).flat();

export function isValidCamelotKey(key) {
  return KEY_RE.test(String(key));
}

function parseKey(key) {
  const [, num, letter] = KEY_RE.exec(key);
  return { num: Number(num), letter };
}

/** Разстояние между две позиции на колелото (12 позиции, в кръг). */
function wheelDistance(a, b) {
  const d = Math.abs(a - b) % 12;
  return Math.min(d, 12 - d);
}

/** Колко добре си пасват два ключа (0–100) и какъв е типът връзка. */
export function keyCompatibility(keyA, keyB) {
  const a = parseKey(keyA);
  const b = parseKey(keyB);
  const dist = wheelDistance(a.num, b.num);

  if (a.letter === b.letter) {
    if (dist === 0) return { score: 100, relation: 'same' };
    if (dist === 1) return { score: 90, relation: 'adjacent' };
    if (dist === 2) return { score: 65, relation: 'energy-boost' }; // ±2 позиции
    return { score: Math.max(0, 50 - dist * 8), relation: 'clash' };
  }
  if (dist === 0) return { score: 85, relation: 'relative' };
  if (dist === 1) return { score: 55, relation: 'diagonal' };
  return { score: Math.max(0, 40 - dist * 8), relation: 'clash' };
}

/**
 * Колко близки са темпата. Отчитаме и half/double time –
 * 85 BPM и 170 BPM всъщност се „чуват“ като едно и също темпо.
 */
export function bpmCompatibility(bpmA, bpmB) {
  const candidates = [bpmB, bpmB * 2, bpmB / 2];
  const diffPct = Math.min(...candidates.map((c) => (Math.abs(bpmA - c) / bpmA) * 100));
  return {
    score: Math.max(0, Math.round(100 - diffPct * 6)), // 0% → 100 т., ~17% разлика → 0 т.
    diffPct: Math.round(diffPct * 10) / 10,
  };
}

export function energyCompatibility(energyA, energyB) {
  return { score: Math.max(0, 100 - Math.abs(energyA - energyB) * 12) };
}

/**
 * Общ резултат за двойка песни.
 * Тегла: ключ 50%, темпо 35%, енергия 15%.
 */
export function compareTracks(trackA, trackB) {
  const key = keyCompatibility(trackA.camelotKey, trackB.camelotKey);
  const bpm = bpmCompatibility(trackA.bpm, trackB.bpm);
  const energy = energyCompatibility(trackA.energy, trackB.energy);
  const total = Math.round(key.score * 0.5 + bpm.score * 0.35 + energy.score * 0.15);

  return {
    total,
    relation: key.relation,
    breakdown: {
      key: key.score,
      bpm: bpm.score,
      energy: energy.score,
      bpmDiffPct: bpm.diffPct,
    },
  };
}
