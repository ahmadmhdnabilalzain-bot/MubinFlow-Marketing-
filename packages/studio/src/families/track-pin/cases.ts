// Rendered cases of track-pin: a label that rides a stored track in
// English and in Arabic. The track is made here from a formula (a slow
// curve across the frame), the same shape py/track.py stores.
import type { Case } from '../../family';

function curve(n: number): string {
  const points = Array.from({ length: n }, (_, i) => [
    Math.round((300 + 6 * i) * 10) / 10,
    Math.round((900 + 60 * Math.sin(i / 14)) * 10) / 10]);
  return JSON.stringify({ width: 1080, height: 1920, fps: 30, points });
}

export const TRACK = curve(60);

export const CASES: Case[] = [
  { name: 'pin en', component: 'track-pin', rest: 59, length: 60,
    start: true,
    props: { text: { text: 'Palm Jumeirah', lang: 'en' }, track: TRACK } },
  { name: 'pin ar', component: 'track-pin', rest: 59, length: 60,
    start: true,
    props: { text: { text: 'نخلة جميرا', lang: 'ar' }, track: TRACK } },
];
