import { useEffect, useState } from 'react';

/**
 * Връща стойността със закъснение. Ползваме го за търсачката:
 * заявката тръгва чак когато потребителят спре да пише за 350 ms,
 * а не при всяка натисната буква.
 */
export function useDebounce<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
