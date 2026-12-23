// `keep` and `kept`: the store machine is rented when first needed, one
// for each lane, and ends by itself; the volume keeps the files.
import { randomBytes } from 'node:crypto';
import { dropState, health, loadState, outDir, saveState } from
  './client.mjs';
import { rentKeeper } from './store.mjs';
import { terminate } from './rent.mjs';
import { fetchKept, listKept, upload } from './kept.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slot = (lane) => `${lane}.store`;

/** The lane's store machine, rented if there is none that answers. */
export async function store(lane, d = { rentKeeper, health, sleep,
  terminate, clock: Date.now }) {
  try {
    const have = loadState(slot(lane));
    if ((await d.health(have)).ready) return have;
  } catch { /* none yet */ }
  const token = randomBytes(32).toString('hex');
  const got = { ...await d.rentKeeper({ lane, token }), token };
  saveState(slot(lane), got);
  for (const end = d.clock() + 8 * 60_000; d.clock() < end;) {
    if ((await d.health(got)).ready) return got;
    await d.sleep(5000);
  }
  await d.terminate(got.id);
  dropState(slot(lane));
  throw new Error('the store machine was not ready in 8 minutes');
}

/** Uploads, checks each, then reads the smallest one back. */
export async function keep(s, site, files, lane,
  d = { upload, fetchKept }) {
  const kept = [];
  for (const f of files) kept.push(await d.upload(s, site, f));
  const small = [...kept].sort((a, b) => a.bytes - b.bytes)[0];
  await d.fetchKept(s, `${site}/${small.name}`, outDir(`${lane}-check`));
  return { kept, readBack: `${site}/${small.name}` };
}

export async function keepCommand(cmd, rest, lane, args) {
  if (cmd === 'kept' && rest[0] === 'stop') {
    const s = loadState(slot(lane));
    await terminate(s.id);
    dropState(slot(lane));
    return { ended: s.card, volume: 'stays' };
  }
  if (cmd === 'keep' && rest.length < 2) throw new Error('keep <site> <files>');
  const s = await store(lane);
  if (cmd === 'keep') return keep(s, rest[0], rest.slice(1), lane);
  if (rest[0] === 'fetch') {
    return { file: await fetchKept(s, rest[1], outDir(lane, args.out)) };
  }
  return listKept(s, rest[0]);
}
