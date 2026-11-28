export interface Group<T, K extends string> {
  key: K;
  items: T[];
}

/**
 * Групира масив по ключ, като запазва реда на първата поява.
 * groupBy(tracks, t => t.genre) → [{ key: 'pop', items: [...] }, { key: 'rock', items: [...] }]
 */
export function groupBy<T, K extends string>(items: T[], getKey: (item: T) => K): Group<T, K>[] {
  const map = new Map<K, T[]>();
  for (const item of items) {
    const key = getKey(item);
    const bucket = map.get(key);
    if (bucket) bucket.push(item);
    else map.set(key, [item]);
  }
  return Array.from(map, ([key, groupItems]) => ({ key, items: groupItems }));
}

export const average = (values: number[]) =>
  values.length === 0 ? 0 : Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);
