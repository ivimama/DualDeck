// Помощни функции за колелото на Camelot във фронтенда
// (само за визуализация – реалният резултат се смята на бекенда).
import type { KeyRelation } from '../types/match';

const KEY_RE = /^(1[0-2]|[1-9])([AB])$/;

/** Всички 24 ключа: 1A, 1B, 2A ... 12B */
export const CAMELOT_KEYS: string[] = Array.from({ length: 12 }, (_, i) => [`${i + 1}A`, `${i + 1}B`]).flat();

/** Музикалното име на всеки ключ (A = минор, B = мажор) */
const MUSICAL_NAMES: Record<string, string> = {
  '1A': 'A♭ минор', '1B': 'B мажор',
  '2A': 'E♭ минор', '2B': 'F♯ мажор',
  '3A': 'B♭ минор', '3B': 'D♭ мажор',
  '4A': 'F минор', '4B': 'A♭ мажор',
  '5A': 'C минор', '5B': 'E♭ мажор',
  '6A': 'G минор', '6B': 'B♭ мажор',
  '7A': 'D минор', '7B': 'F мажор',
  '8A': 'A минор', '8B': 'C мажор',
  '9A': 'E минор', '9B': 'G мажор',
  '10A': 'B минор', '10B': 'D мажор',
  '11A': 'F♯ минор', '11B': 'A мажор',
  '12A': 'D♭ минор', '12B': 'E мажор',
};

export const musicalName = (key: string) => MUSICAL_NAMES[key] ?? key;

export function parseKey(key: string): { num: number; letter: 'A' | 'B' } | null {
  const m = KEY_RE.exec(key);
  return m ? { num: Number(m[1]), letter: m[2] as 'A' | 'B' } : null;
}

/** Цвят за ключа – всяко число от колелото има свой нюанс (като на истинското колело). */
export function keyColor(key: string, lightness = 62): string {
  const parsed = parseKey(key);
  if (!parsed) return '#94a3b8';
  return `hsl(${(parsed.num - 1) * 30} 85% ${lightness}%)`;
}

const wrap = (n: number) => ((n - 1 + 12) % 12) + 1;

/** Ключовете, с които даден ключ се миксира хармонично. */
export function compatibleKeys(key: string): string[] {
  const p = parseKey(key);
  if (!p) return [];
  const other = p.letter === 'A' ? 'B' : 'A';
  return [
    `${p.num}${p.letter}`, // същият
    `${wrap(p.num - 1)}${p.letter}`, // съсед
    `${wrap(p.num + 1)}${p.letter}`, // съсед
    `${p.num}${other}`, // паралелен мажор/минор
    `${wrap(p.num + 2)}${p.letter}`, // energy boost (+2)
    `${wrap(p.num - 2)}${p.letter}`, // -2
  ];
}

export const RELATION_INFO: Record<KeyRelation, { label: string; description: string }> = {
  same: { label: 'Същият ключ', description: 'Двете песни са в една тоналност – най-безопасният микс.' },
  adjacent: { label: 'Съседи на колелото', description: '±1 позиция на колелото – плавен и естествен преход.' },
  relative: {
    label: 'Паралелен мажор/минор',
    description: 'Същото число, различна буква – сменя настроението, без да дразни ухото.',
  },
  'energy-boost': {
    label: 'Скок с 2 позиции',
    description: 'Две позиции по колелото – драматична смяна на енергията (+2 е класическият „energy boost“).',
  },
  diagonal: { label: 'Диагонален преход', description: 'Съсед + смяна на буквата. Рисково, но понякога работи.' },
  clash: { label: 'Сблъсък', description: 'Ключовете не са съвместими – ще се чуе дисонанс. За смелите!' },
};

/** Етикет и цвят според общия резултат. */
export function scoreVerdict(total: number): { label: string; color: string } {
  if (total >= 85) return { label: 'Огнен мач 🔥', color: '#4ade80' };
  if (total >= 70) return { label: 'Добър мач', color: '#a3e635' };
  if (total >= 50) return { label: 'Рисково, но интересно', color: '#fbbf24' };
  return { label: 'Хаос (за смелите)', color: '#f87171' };
}
