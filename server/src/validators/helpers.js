// Малки помощни функции за валидация – без външни библиотеки,
// за да се вижда ясно какво се проверява.

export function isNonEmptyString(value, max) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;
}

export function toInt(value) {
  if (value === '' || value === null || value === undefined) return NaN;
  const n = Number(value);
  return Number.isInteger(n) ? n : NaN;
}

export function inRange(n, min, max) {
  return Number.isInteger(n) && n >= min && n <= max;
}

/** Парсва :id от URL-а или хвърля 400. */
export function parseId(raw) {
  const id = toInt(raw);
  return id > 0 ? id : null;
}
