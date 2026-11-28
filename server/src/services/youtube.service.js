// Връзка с YouTube от страна на сървъра.
//  • oEmbed – публичен, БЕЗ ключ. Дава заглавие и канал по линк.
//  • Data API v3 search – търсене; иска YOUTUBE_API_KEY в .env.
// Ключът стои само на сървъра, затова браузърът никога не го вижда.
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';
import { decodeHtmlEntities, extractYouTubeId, suggestTitleArtist } from '../utils/youtube.js';

const TIMEOUT_MS = 8000;

export async function getOEmbed(input) {
  const youtubeId = extractYouTubeId(input);
  if (!youtubeId) throw new HttpError(400, 'Невалиден YouTube линк или ID');

  const watchUrl = `https://www.youtube.com/watch?v=${youtubeId}`;
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl)}`;

  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new HttpError(502, 'YouTube не отговаря. Опитай отново след малко.');
  }

  if (res.status === 401 || res.status === 403) {
    throw new HttpError(422, 'Собственикът на това видео е забранил вграждането му в други сайтове.');
  }
  if (!res.ok) throw new HttpError(404, 'Видеото не е намерено или е частно.');

  const data = await res.json();
  return {
    youtubeId,
    rawTitle: data.title,
    channel: data.author_name,
    thumbnailUrl: data.thumbnail_url,
    suggested: suggestTitleArtist(data.title, data.author_name),
  };
}

export async function searchVideos(q) {
  if (!env.youtubeApiKey) {
    throw new HttpError(
      503,
      'Търсенето в YouTube не е включено: добави YOUTUBE_API_KEY в server/.env и рестартирай сървъра.',
    );
  }

  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    videoEmbeddable: 'true', // само видеа, които могат да се пускат вградени
    maxResults: '8',
    q,
    key: env.youtubeApiKey,
  });

  let res;
  try {
    res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new HttpError(502, 'YouTube Data API не отговаря.');
  }

  const data = await res.json();
  if (!res.ok) {
    const reason = data?.error?.errors?.[0]?.reason;
    if (reason === 'quotaExceeded') throw new HttpError(429, 'Дневната квота на YouTube API е изчерпана.');
    throw new HttpError(502, `YouTube API грешка: ${data?.error?.message ?? res.status}`);
  }

  return data.items.map((item) => {
    const title = decodeHtmlEntities(item.snippet.title);
    const channel = decodeHtmlEntities(item.snippet.channelTitle);
    return {
      youtubeId: item.id.videoId,
      title,
      channel,
      thumbnailUrl: item.snippet.thumbnails?.medium?.url ?? item.snippet.thumbnails?.default?.url,
      suggested: suggestTitleArtist(title, channel),
    };
  });
}
