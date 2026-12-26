// What the video viewer sees of the people in a shot (LEDGER 4or, 4ox).
// The film goes to Gemini Flash as a film, never as frames; it writes
// down what is there and judges nothing. A Claude seat weighs the words.
import fs from 'node:fs';
import { answeredMedia } from './paid-answers.mjs';
import { geminiRefusal } from './gemini-role.mjs';
import { GEMINI_V1BETA, geminiFetch } from './gemini-door.mjs';
import { withUsage } from './usage.mjs';
import { bytesForGemini, MOTION_MODEL, MOTION_ROLE, MOTION_USE,
  relayProblem } from './motion-gemini.mjs';

export const PEOPLE_PROMPT = 'You watch a short film shot for a colleague '
  + 'who cannot watch it. Write down, in English only, what you see of '
  + 'every person in it. Judge nothing and give no opinion of quality. '
  + 'For each person say exactly how these look, moment by moment: skin '
  + '(pores, lines, tone, shine and shadow), eyes (catchlights, focus, '
  + 'blinking), mouth and lips against the sound, hair (strands, edges), '
  + 'hands (count the fingers, how things are held), weight and movement '
  + 'of the body, folds of cloth, the direction of the light; and anything '
  + 'that warps, melts, flickers, appears twice or reads as garbled words. '
  + 'Give "youngest": the youngest apparent age in whole years of anyone '
  + 'visible at all, or "nobody" when no human is visible; when unsure, the '
  + 'lower age. Answer with JSON only: {"youngest":0,"seen":["..."]}.';

async function askViewer(file, prompt) {
  const why = geminiRefusal({ role: MOTION_ROLE, use: MOTION_USE,
    provider: 'google',
    model: MOTION_MODEL, body: prompt });
  if (why) throw new Error(why);
  const res = await geminiFetch(
    `${GEMINI_V1BETA}/models/${MOTION_MODEL}:generateContent`,
    { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [
        { inline_data: { mime_type: 'video/mp4', data: Buffer.from(
          bytesForGemini(file)).toString('base64') },
        video_metadata: { fps: 10 } }, { text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json',
        maxOutputTokens: 8192 } }) });
  const raw = await res.text();
  if (!res.ok) throw new Error(relayProblem(res.status, raw));
  const text = JSON.parse(raw).candidates?.[0]?.content?.parts
    ?.map((p) => p.text).join('') ?? '';
  return JSON.parse(text);
}

/** What the people question is answered by: a person described, or
 * nobody. */
export const sawPeople = (got) => got?.youngest === 'nobody'
  || (typeof got?.youngest === 'number' && Array.isArray(got.seen)
    && got.seen.some((x) => String(x).trim()));

/** `{ youngest, seen }` of one shot file, under the order's usage,
 * which names the service the call is filed under (4tz). */
export async function watchPeople(file, usage, prompt = PEOPLE_PROMPT,
  reading = sawPeople) {
  if (!usage?.service) throw new Error('watchPeople needs the service '
    + 'its call is filed under');
  // the same film, asked the same, is read back (paid-answers.mjs)
  return withUsage(usage, () => answeredMedia({ model: MOTION_MODEL, prompt,
    film: fs.readFileSync(file) }, () => askViewer(file, prompt),
  reading));
}
