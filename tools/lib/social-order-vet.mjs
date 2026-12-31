// A written video and the standing wishes, checked before and after the
// render; what is refused goes back to the writer in words.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { makeFilm, motionReasons } from './social-film.mjs';
import { lostSends } from './social-held.mjs';
import { makeGenFilm } from './social-genfilm.mjs';
import { titleRuleFaults } from './social-genfilm-title.mjs';
import {
  requiredScriptReasons
} from '../../packages/engine/src/marketing/ad-script.ts';
import { sameScript } from './social-order-script.mjs';
import { keptBytes } from './needed-file.mjs';
import { filmLanguageFaults, strayArabic } from './social-languages.mjs';
import { assertMayMake, signedBody } from './social-video-brief.mjs';
import { assertWritten } from './social-writer-seat.mjs';
import { heldFile } from './talk-say.mjs';
import { settleWishes } from './wish-checks.mjs';

export function vettingDoors(k) {
  const {
    jobsRoot, catalogue, motion, genPorts, wishFaults, wishSay,
    agents, jobOf,
    clientFiles, catFor, door, dir, mem, briefOf, langsOf, gated, keep
  } = k;
  // a motion the studio would refuse goes back to the writer with the
  // reasons (twice at most), before any picture or render is made
  const vetted = async (c, o, w) => {
    let cur = w;
    for (let tries = 0; ; tries++) {
      // a reel or story that carries `adScript` is checked on the script
      // rules (W-AD-SCRIPTS) with the motion's; one that names a `shape`
      // MUST carry it; both go back together
      const why = [...(await motionReasons(cur, motion,
        await clientFiles(c, o))).map((x) => `motion: ${x}`),
        ...(cur.film ? titleRuleFaults(cur.film, await briefOf(c, o)) : [])
          .map((x) => `motion: ${x}`),
        ...filmLanguageFaults(cur, await langsOf(c, o))
          .map((x) => `motion: ${x}`),
        ...strayArabic(cur, await langsOf(c, o)),
        ...requiredScriptReasons(cur.shape, cur.adScript).map((x) =>
          `script: ${x}`)];
      if (!why.length) return cur;
      if (tries === 2) throw new Error(`the ${cur.kind} for ${cur.day} `
        + `cannot be made as a video: ${why.join('; ')}`);
      cur = await gated(c, o, await door('social-repair', 'copywriter',
        c, o, async () => agents.repair(await briefOf(c, o), cur, why,
          await catFor(c, o))));
    }
  };
  // a film's still: the kept or late-arrived take first, else one buy
  const stillOf = async (c, o, id, w) => {
    const r = await k.pictured(c, o, id, w);
    await samePicture(c, o, id);
    return r;
  };
  // the still on disk is used again; one lost on the way is got as a new
  // video's is
  const plateOf = async (c, o, id, w) => {
    const file = path.join(dir(c, o), `${id}.png`);
    // unreadable is thrown, never absent: it would be bought again
    return keptBytes(file, 'still of the film')
      ?? (await stillOf(c, o, id, w)).bytes;
  };
  // a `film` ask is made by the generated film (soc-film): its doors
  // are the real ones unless `genPorts(c, o, dir)` gives a test's own
  // `filmOf` has already asserted the script's approval
  const gen = (c, o) => async (a) => makeGenFilm({ ...a, approved: true,
    d: genPorts
    ? await genPorts(c, o, a.dir) : await realPorts(c, o, a.dir, a.id) });
  const realPorts = async (c, o, d, id) => (await import(
    './social-genfilm-ports.mjs')).genFilmPorts({ job: jobOf(o), jobsRoot,
    dir: d, via: 'loop',
    brief: { ...await briefOf(c, o), order: o,
      videoBrief: signedBody(dir(c, o), id) } });
  // the one door to a video's voice and film
  const filmOf = async (c, o, id, w, plate) => {
    assertWritten(id, w);
    assertMayMake(dir(c, o), id, w);
    return makeFilm({ w, id, mp: motion, plate: plate
      ?? await plateOf(c, o, id, w), dir: dir(c, o), gen: gen(c, o),
    files: await clientFiles(c, o) });
  };
  // a render the studio refuses (a contrast the page cannot show) goes
  // back to the writer with the refusal in words, twice at most, like a
  // motion refused before the render: the writer changes the colours
  const mend = async (c, o, w, film) => vetted(c, o, await gated(c, o,
    await door('social-repair', 'copywriter', c, o, async () =>
      agents.repair(await briefOf(c, o), w,
        [`motion: the studio refused the render: ${film.error}`],
        await catFor(c, o)))));
  // an approved script is never changed to get a render (4xa): such a
  // repair is not kept or rendered, and the caller is told (`changed`)
  const madeFilm = async (c, o, id, w0, plate) => {
    let w = w0;
    for (let tries = 0; ; tries++) {
      const film = await filmOf(c, o, id, w, plate);
      // an unprepared film is not the writer's render fault: no repair,
      // and nothing is mended over a send that has no answer
      if (!film?.error || film.unprepared || tries === 2
        || lostSends(dir(c, o), jobOf(o)).length) return { w, film };
      const next = await mend(c, o, w, film);
      if (!sameScript(w0, next)) return { w, changed: true,
        film: { error: 'the render needs a change to the approved script: '
          + film.error } };
      w = next;
      await keep(c, o, id, w);
    }
  };
  const { fresh, samePicture } = mem.guards({ agents, door, briefOf,
    catalogue });
  // a written piece that breaks a standing wish goes back to the writer
  // until the judge reads it and finds no breach, else the order stops:
  // the client never sees it (4zh)
  const wished = async (c, o, w0, id) => {
    if (!wishFaults) return w0;
    const key = createHash('sha256').update(JSON.stringify(w0))
      .digest('hex').slice(0, 16);
    const held = heldFile(path.join(dir(c, o), 'talks', `wish-${key}.json`),
      jobOf(o));
    try {
      return await settleWishes(w0, { id: `${o}/wish-${key}`, held,
        say: wishSay?.(c, o), check: (w) => wishFaults(c, o, w, id),
        mend: async (w, why) => gated(c, o, await door('social-repair',
          'copywriter', c, o, async () => agents.repair(await briefOf(c, o),
            w, why, await catFor(c, o)))) });
    } catch (e) {
      // no answer on this piece: the others go on; nothing is paid for
      // this one until the judge has spoken (the senior step makes it)
      if (e.unread !== 'wish-judge') throw e;
      return { ...held.piece ?? w0, unmade: true };
    }
  };
  return {
    vetted, stillOf, gen, realPorts, filmOf, madeFilm, fresh, samePicture,
    wished
  };
}
