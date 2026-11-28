// Извлича 11-символното YouTube ID от най-често срещаните видове линкове:
//   https://www.youtube.com/watch?v=dQw4w9WgXcQ
//   https://youtu.be/dQw4w9WgXcQ
//   https://www.youtube.com/embed/dQw4w9WgXcQ
//   https://www.youtube.com/shorts/dQw4w9WgXcQ
//   https://music.youtube.com/watch?v=dQw4w9WgXcQ
//   dQw4w9WgXcQ   (само ID)
const ID_RE = /^[a-zA-Z0-9_-]{11}$/;

export function extractYouTubeId(input) {
  if (!input || typeof input !== 'string') return null;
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
    // не е валиден URL
  }
  return null;
}

/**
 * От заглавие като "Rick Astley - Never Gonna Give You Up (Official Video)"
 * прави предложение { artist: 'Rick Astley', title: 'Never Gonna Give You Up' }.
 */
export function suggestTitleArtist(rawTitle = '', channel = '') {
  const cleaned = rawTitle
    .replace(/\s*[([][^)\]]*(official|video|audio|lyric|lyrics|hd|4k|remaster|visualizer|mv)[^)\]]*[)\]]/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const parts = cleaned.split(/\s+[-–—|]\s+/);
  if (parts.length >= 2) {
    return { artist: parts[0].trim(), title: parts.slice(1).join(' - ').trim() };
  }
  const artist = channel.replace(/VEVO$/i, '').replace(/\s*-\s*Topic$/i, '').trim();
  return { artist, title: cleaned };
}

/** YouTube Data API връща заглавията с HTML entities (&amp; &#39; ...). */
export function decodeHtmlEntities(text = '') {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}
