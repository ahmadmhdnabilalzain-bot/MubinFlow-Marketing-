// Client memory for the social order seams (owner rules 4vc, 4vy): the
// history the agents read, the repeat checks on text and pictures, and
// the filing of delivered pieces and results. `on` false: every door is
// shut and the order runs as it did.
import { dubaiDay } from './social-order-text.mjs';
import {
  clientDirIn, fileDelivered, fileResults, hashesOf, socialPrint,
} from './client-memory-hooks.mjs';
import { historyOf } from './client-history.mjs';
import { noveltyProblems } from './client-novelty.mjs';
import { readRecord } from './client-record.mjs';
import { gateCopy } from './social-order-text.mjs';
import { languagesOf } from './social-languages.mjs';

const day = () => dubaiDay();

/** `dir(c, o)`: the order's folder of pieces; `written(c, o, id)`: the
 * writer's piece as kept. */
export function socialMemory({ on, base, dir, written }) {
  const memDir = (c) => clientDirIn(base, c);
  const self = {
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
      // a story copy is its piece shared again (4ul): no file of its
      // own, and not a second idea
      const own = pieces.filter((p) => !p.id.endsWith('-story'));
      const prints = await Promise.all(own.map(async (p) => ({
        ...socialPrint(o, { ...written(c, o, p.id), caption: p.caption,
          day: p.day, platform: p.platform, kind: p.kind }, p.id),
        pictures: await hashesOf(dir(c, o), [`${p.id}.png`]) })));
      fileDelivered(memDir(c), prints);
    },
  };
  return { ...self, guards: (d) => guardsOf(self, d) };
}

/** The two refusals of a repeat (rules 4vc, 4vy). A post that repeats
 * the client's earlier idea, hook or copy goes back to the writer with
 * the earlier piece named, twice at most; a picture within the named
 * distance of an earlier one refuses the set. */
function guardsOf(mem, { agents, door, briefOf, catalogue }) {
  return {
    async fresh(c, o, w0, id) {
      let cur = w0;
      for (let tries = 0; ; tries++) {
        const why = mem.textProblems(c, o, cur, id);
        if (!why.length) return cur;
        if (tries === 2) return { ...cur, unfit: [`the post ${id} repeats `
          + `the client's earlier work: ${why.join('; ')}`] };
        const b = await briefOf(c, o);
        cur = gateCopy(await door('social-repair', 'copywriter', c, o,
          async () => agents.repair(b, cur,
            why.map((x) => `client memory: ${x}`), catalogue)),
        languagesOf(b));
      }
    },
    async samePicture(c, o, id) {
      const why = await mem.pictureProblems(c, o, id);
      if (why.length) throw new Error(why.join('; '));
    },
  };
}
