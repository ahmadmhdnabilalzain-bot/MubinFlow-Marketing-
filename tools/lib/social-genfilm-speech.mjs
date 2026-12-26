// The spoken line of a film, straight from ElevenLabs with the cast
// voice. The writer's seat may only add delivery tags: the words are the
// client's approved ones, checked before anything is paid.
import { answeredMedia, hasSound } from './paid-answers.mjs';
import { approvalOf, fileRecord, speechRecord }
  from './prompt-record.mjs';

const here = new URL('../../', import.meta.url);
const mod = (rel) => import(new URL(rel, here).href);
const MODEL = 'eleven_v4';

const words = (t) => t.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ')
  .trim();

const task = (line) => 'Direct the delivery of this spoken line. Keep '
  + 'every word and mark exactly; you may only add delivery tags in '
  + `square brackets.\n\n${line}`;

/** `p`: the ports' own { o, ctx, metered, loop }. */
export async function speakFilm({ text, voice, language }, p) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error('no ElevenLabs key on this host');
  const { elevenVoice } = await mod('packages/media-gen/src/eleven-voice.ts');
  let spent = 0;
  const made = async (prompt) => {
    if (words(prompt) !== words(text)) throw new Error('the voice writer '
      + 'changed the approved words: only tags in square brackets may be '
      + 'added, so nothing was sent');
    // speech needs no prompt: the client's approved script is its record
    fileRecord(speechRecord({ script: text,
      approval: approvalOf(p.o.dir, text) }));
    const req = { piece: p.o.job, step: 'generate', stepId: 'film-voice',
      component: 'film', kind: 'voice', provider: 'elevenlabs',
      model: MODEL, requestSheet: '', asked: { format: 'mp3' } };
    const sheet = { sheet: 1, kind: 'voice', prompt,
      voice: { id: voice, language, form: 'standard' } };
    const got = await p.metered('social-film-voice', () => answeredMedia(
      { req, sheet }, () => elevenVoice
        .generate({ ...p.ctx(), key }, req, sheet), hasSound));
    if (got.ok === false) throw new Error(got.message);
    spent += got.made.cost / 1e6;
    const bytes = Buffer.from(got.made.bytes);
    return { content: bytes, bytes, files: [], note: 'the spoken line' };
  };
  const out = p.o.via === 'loop'
    ? await p.loop('voice', task(text), made,
      { model: MODEL, actions: ['voice-over'] })
    : await made(text);
  return { bytes: out.bytes, costUsd: spent };
}
