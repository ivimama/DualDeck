const ID_RE = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Извлича YouTube ID от линк (watch?v=, youtu.be/, embed/, shorts/) или връща самото ID.
 * Същата логика има и на бекенда (server/src/utils/youtube.js).
 */
export function extractYouTubeId(input: string): string | null {
  const value = input.trim();
  if (ID_RE.test(value)) return value;
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\.|^m\.|^music\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1, 12);
      return ID_RE.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const v = url.searchParams.get('v');
      if (v && ID_RE.test(v)) return v;
      const match = url.pathname.match(/^\/(embed|shorts|live|v)\/([a-zA-Z0-9_-]{11})/);
      if (match) return match[2];
    }
  } catch {
    /* не е URL */
  }
  return null;
}

/** Миниатюра на видеото – YouTube я дава без API ключ. */
export const thumbnailUrl = (youtubeId: string, quality: 'mq' | 'hq' = 'mq') =>
  `https://i.ytimg.com/vi/${youtubeId}/${quality}default.jpg`;

/** Значенията на кодовете от onError на YouTube плейъра */
export function describeYouTubeError(code: number): string {
  switch (code) {
    case 2:
      return 'Невалидно ID на видеото.';
    case 5:
      return 'Браузърът не може да пусне това видео.';
    case 100:
      return 'Видеото е изтрито или е частно.';
    case 101:
    case 150:
      return 'Собственикът е забранил пускането на видеото в други сайтове. Избери друго.';
    default:
      return `YouTube плейърът върна грешка (код ${code}).`;
  }
}
