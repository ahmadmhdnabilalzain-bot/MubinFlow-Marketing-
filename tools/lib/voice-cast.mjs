// A film's voice, cast for each film from the live Voice Library (free
// metadata reads only). Code refuses; the voice seat picks and says why.
// Default ("premade") voices are being withdrawn, so none is ever cast.
const YEAR = 365 * 86_400_000;
const BASE = 'https://api.elevenlabs.io/v1';
// only a library voice carries the Voice Library's terms of use; a
// commercial licence also needs a paid plan (skills/elevenlabs terms)
const LIBRARY = ['professional', 'high_quality'];
const SHOWN = 20;
const WITHDRAWN = 'a premade voice is being withdrawn';
const TRAITS = ['age', 'gender', 'accent'];

const goesAt = (v) => v.disable_at_unix ?? v.sharing?.disable_at_unix;
const day = (unix) => new Date(unix * 1000).toISOString().slice(0, 10);

/** Why this voice may not be cast, or null. */
export function voiceFault(v, now = Date.now()) {
  if (v.category === 'premade') return WITHDRAWN;
  if (!LIBRARY.includes(v.category)) return `no licence for commercial use `
    + `is known for a ${v.category} voice`;
  const at = goesAt(v);
  if (at && at * 1000 < now + YEAR) return `the voice expires ${day(at)}`;
  if (/emirati/i.test(`${v.name} ${v.accent}`)) return 'no generated voice '
    + 'speaks as an Emirati in an advert';
  return null;
}

/** The speaker's voice as the prepared list and the film describe it. */
export function wantOf(film, list) {
  const cast = list?.cast ?? [];
  const who = cast.find((c) => c.lead) ?? cast[0];
  const gaps = TRAITS.filter((k) => !who?.[k]);
  if (gaps.length) throw new Error('the prepared list gives the speaker no '
    + `${gaps.join(', ')}: the voice cannot be cast`);
  return { language: film.speaker.voice.language, age: who.age,
    gender: who.gender, accent: who.accent };
}

async function read(path) {
  const { gatedFetch } = await import('./usage.mjs');
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error('no ElevenLabs key on this host');
  const res = await gatedFetch(`${BASE}/${path}`,
    { headers: { 'xi-api-key': key } });
  if (res.status === 400 || res.status === 404) return null;
  if (!res.ok) throw new Error(`the voice list answered ${res.status}`);
  return res.json();
}

const CANNOT = 'our ElevenLabs plan cannot be read (the key needs the '
  + 'user_read permission), so no paid take is made';

/** What the account's plan allows, read before anything is paid. */
export async function voicePlan({ read: get = read } = {}) {
  let sub;
  try { sub = await get('user/subscription'); } catch (e) {
    throw new Error(`${CANNOT}: ${e.message}`);
  }
  if (!sub?.tier) throw new Error(CANNOT);
  if (sub.tier === 'free') throw new Error('our ElevenLabs plan is Free: '
    + 'library voices are not usable through the API and client work is '
    + 'not allowed, so no paid take is made');
  return sub.tier;
}

/** The live library voices for this character (a free read). */
export const liveList = (want) => read(`shared-voices?${new URLSearchParams(
  { page_size: '100', language: want.language, age: want.age,
    gender: want.gender, accent: want.accent })}`);

const fits = (v, want) => Object.entries(want)
  .every(([k, x]) => String(v[k] ?? '').toLowerCase() === x.toLowerCase());

/** `pick(rows, want)` is the voice seat: { voice_id, reason }. */
export async function castVoice({ want, pick, list = liveList,
  now = Date.now() }) {
  const rows = ((await list(want))?.voices ?? [])
    .filter((v) => fits(v, want) && !voiceFault(v, now)).slice(0, SHOWN);
  if (!rows.length) throw new Error('no voice in the live list may be cast '
    + `for ${Object.values(want).join(', ')}`);
  const got = await pick(rows, want);
  const hit = rows.find((v) => v.voice_id === got?.voice_id);
  if (!hit) throw new Error('the voice picked is not on the list');
  if (!String(got.reason ?? '').trim()) throw new Error('the voice is '
    + 'picked with no reason');
  return { voiceId: hit.voice_id, name: hit.name, reason: got.reason,
    want };
}

/** The voice as it is now: in the account, else in the library. */
export async function lookVoice({ voiceId, name }) {
  const mine = await read(`voices/${voiceId}`);
  if (mine) return mine;
  const found = await read(`shared-voices?${new URLSearchParams(
    { search: name, page_size: '100' })}`);
  return found?.voices.find((v) => v.voice_id === voiceId) ?? null;
}

/** Of the voices orders hold, those gone or going within a year. */
export async function goingVoices(held, { look = lookVoice,
  now = Date.now() } = {}) {
  const out = [];
  for (const h of held) {
    const v = await look(h);
    const at = v && goesAt(v);
    if (!v) out.push({ ...h, why: 'gone from the account and the library' });
    else if (v.category === 'premade') out.push({ ...h, why: WITHDRAWN });
    else if (at && at * 1000 < now + YEAR) out.push({ ...h,
      why: `expires ${day(at)}` });
  }
  return out;
}
