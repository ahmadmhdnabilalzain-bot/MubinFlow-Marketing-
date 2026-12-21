// Client memory for the social order seams (owner rules 4vc, 4vy): the
// history the agents read, the repeat checks on text and pictures, and
// the filing of delivered pieces and results. `on` false: every door is
// shut and the order runs as it did.
import {
  clientDirIn, fileDelivered, fileResults, hashesOf, socialPrint,
} from './client-memory-hooks.mjs';
import { historyOf } from './client-history.mjs';
import { noveltyProblems } from './client-novelty.mjs';
import { readRecord } from './client-record.mjs';

const day = () => new Date().toISOString().slice(0, 10);

/** `dir(c, o)`: the order's folder of pieces; `written(c, o, id)`: the
 * writer's piece as kept. */
export function socialMemory({ on, base, dir, written }) {
  const memDir = (c) => clientDirIn(base, c);
  return {
    /** The brief the agents read, with the history; the signed brief
     * (written to disk) stays the plain one. */
    briefWith: (plain) => (!on ? plain : async (c, o) => ({
      ...await plain(c, o),
      clientHistory: historyOf(readRecord(memDir(c)), day()) })),
    textProblems: (c, o, w, id) => (!on ? [] : noveltyProblems([
      socialPrint(o, w, id)], readRecord(memDir(c)), day())),
    async pictureProblems(c, o, id) {
      if (!on) return [];
      const pictures = await hashesOf(dir(c, o), [`${id}.png`]);
      return noveltyProblems([{ id: `${o}/${id}`, pictures }],
        readRecord(memDir(c)), day());
    },
    results(c, rows, month) {
      if (on) fileResults(memDir(c), rows, month);
    },
    async delivered(c, o, pieces) {
      if (!on) return;
      const prints = await Promise.all(pieces.map(async (p) => ({
        ...socialPrint(o, { ...written(c, o, p.id), caption: p.caption,
          day: p.day, platform: p.platform, kind: p.kind }, p.id),
        pictures: await hashesOf(dir(c, o), [`${p.id}.png`]) })));
      fileDelivered(memDir(c), prints);
    },
  };
}
