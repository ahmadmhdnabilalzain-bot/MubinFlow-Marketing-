// The port of the worker's weekly `voice-watch` job: the voices one
// client's orders hold that are gone or about to go (free list reads).
// Off, in words, until the host has the key.
import { heldVoices } from '../check-order-voices.mjs';
import { goingVoices } from './voice-cast.mjs';

/** `o`: { root (the jobs folder), env, look (stand-in in tests) } */
export function voiceWatch({ root, env = process.env, look }) {
  return async (client) => {
    if (!env.ELEVENLABS_API_KEY) return { ok: false, code: 'not-connected',
      message: 'the voice check is off: this host has no ElevenLabs key' };
    const held = heldVoices(root).filter((h) => h.order.startsWith(
      `${client}-`));
    const going = await goingVoices(held, look ? { look } : {});
    if (!going.length) return { ok: true,
      note: `${held.length} voice(s) held, none going` };
    return { ok: false, code: 'failed', message: going.map((g) =>
      `${g.order} ${g.name} (${g.voiceId}): ${g.why}`).join('; ') };
  };
}
