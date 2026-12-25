// The card records are built by code after the seats' runs: each record's
// author says what it took from what the record was built from, by the
// same say as every code-built document (4sm, site-used.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { docsDir, readOrder } from './card-record.mjs';
import { producerSays, shown } from './site-used.mjs';

const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** The signed brief as the order files it: what the client gave. */
export function briefSource(order) {
  const made = (order.records ?? []).findLast((r) =>
    r.artifact === 'client-brief' && r.files?.length);
  if (!made) throw new Error('hand-over: the order files no client-brief');
  return { at: 'client-brief@1', artifact: 'client-brief', version: 1,
    maker: made.role ?? 'client-onboarding',
    text: made.files.map((f) => shown(json(f))).join('\n') };
}

export const cardsSource = (file) => ({ at: 'concept-cards@1',
  artifact: 'concept-cards', version: 1, maker: 'creative-director',
  text: shown(json(path.join(docsDir(file), 'concept-cards.json'))) });

/** Why the record may not be signed, or undefined. */
export async function cardSay({ file, deps, jobNumber }, artifact, agent,
  body, source) {
  const order = readOrder(file);
  const ctx = { order, file, jobNumber, jobsRoot: deps.jobsRoot,
    seat: deps.seat, ask: deps.seatAsk,
    cacheDir: path.join(docsDir(file), 'used-cache'),
    save: () => writeAtomic(file, `${JSON.stringify(order, null, 2)}\n`) };
  const got = await producerSays(ctx, artifact, agent, { body }, [source]);
  return got.hold;
}
