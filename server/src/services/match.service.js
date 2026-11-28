// „Изненадата“ на проекта: хармонично съвпадение и Mashup рулетка.
import { HttpError } from '../utils/HttpError.js';
import { compareTracks } from '../utils/camelot.js';
import { getAllTracks, getTrackById } from './track.service.js';

/** Сравнява две конкретни песни. */
export async function compare(aId, bId) {
  const [trackA, trackB] = await Promise.all([getTrackById(aId), getTrackById(bId)]);
  return { trackA, trackB, compatibility: compareTracks(trackA, trackB) };
}

/**
 * Mashup рулетка: изчислява всички възможни двойки,
 * оставя тези над minScore и избира една на случаен принцип.
 */
export async function randomMatch({ genre, minScore }) {
  const tracks = await getAllTracks(genre);
  if (tracks.length < 2) {
    throw new HttpError(404, 'Трябват поне 2 песни (в избрания жанр), за да завъртим рулетката');
  }

  const pairs = [];
  for (let i = 0; i < tracks.length; i++) {
    for (let j = i + 1; j < tracks.length; j++) {
      const compatibility = compareTracks(tracks[i], tracks[j]);
      if (compatibility.total >= minScore) pairs.push({ a: tracks[i], b: tracks[j], compatibility });
    }
  }

  if (pairs.length === 0) {
    throw new HttpError(404, `Няма двойка с резултат ≥ ${minScore}. Намали минималния резултат или смени жанра.`);
  }

  const pick = pairs[Math.floor(Math.random() * pairs.length)];
  const swap = Math.random() < 0.5; // кой да е на дек A
  return {
    trackA: swap ? pick.b : pick.a,
    trackB: swap ? pick.a : pick.b,
    compatibility: pick.compatibility,
    candidates: pairs.length,
  };
}
