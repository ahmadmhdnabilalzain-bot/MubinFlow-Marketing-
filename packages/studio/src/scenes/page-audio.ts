// The sound some scenes write in the page: window.buildAudio(ctx)
// schedules music and effects on whatever (Offline)AudioContext it is
// given, as the public skills teach. The page renders it once into a
// 48 kHz stereo buffer; the route writes it as a WAV and mixes it as
// a bed with the other sound of the scene (sound.ts).
import fs from 'node:fs';
import { fault } from './fault';
import type { PageState } from './session';

/** Runs in the page: base64 of 16-bit stereo PCM, or null. */
const RENDER = async (sec: number): Promise<string | null> => {
  const w = window as unknown as { buildAudio?: (c: BaseAudioContext)
    => unknown };
  if (typeof w.buildAudio !== 'function') return null;
  const ctx = new OfflineAudioContext(2, Math.ceil(48000 * sec), 48000);
  await w.buildAudio(ctx);
  const buf = await ctx.startRendering();
  const pcm = new Int16Array(buf.length * 2);
  const ch = [buf.getChannelData(0), buf.getChannelData(1)];
  for (let i = 0; i < buf.length; i++) {
    for (let c = 0; c < 2; c++) {
      const v = Math.max(-1, Math.min(1, ch[c]?.[i] ?? 0));
      pcm[i * 2 + c] = Math.round(v * 32767);
    }
  }
  const bytes = new Uint8Array(pcm.buffer);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
};

function wavOf(pcm: Buffer): Buffer {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(2, 22);
  h.writeUInt32LE(48000, 24);
  h.writeUInt32LE(48000 * 4, 28);
  h.writeUInt16LE(4, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

/** Renders the page's own soundtrack to `file`; false when the page
 * defines no buildAudio. */
export async function pageAudio(
  p: PageState, seconds: number, file: string, limitMs: number,
): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined;
  const slow = new Promise<never>((_, rej) => {
    timer = setTimeout(() => rej(fault({ code: 'limit-seek', message:
      `buildAudio took longer than ${limitMs} ms` })), limitMs);
  });
  try {
    const b64 = await Promise.race([p.page.evaluate(RENDER, seconds), slow]);
    if (b64 === null) return false;
    fs.writeFileSync(file, wavOf(Buffer.from(b64, 'base64')));
    return true;
  } catch (e) {
    if (e instanceof Error && 'refusal' in e) throw e;
    const m = e instanceof Error ? e.message.split('\n')[0] : String(e);
    throw fault({ code: 'page-error', message: `buildAudio failed: ${m}` });
  } finally { clearTimeout(timer); }
}
