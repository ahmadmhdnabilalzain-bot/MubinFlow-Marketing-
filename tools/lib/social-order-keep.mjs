// What is kept of a piece and of its order: the last check before a
// client, the files, what was refused and the idea chosen.
import { commentSorter, resumer } from './social-order-sorted.mjs';
import { safe } from './social-safe.mjs';
import { HeldPiece } from './social-held.mjs';
import { refusedIdeaLines, refusedWords, stillWanted }
  from './social-refused-sets.mjs';
import fs from 'node:fs';
import { filesOf } from './social-film.mjs';
import { arabicPass } from './social-arabic.mjs';
import { strayArabic } from './social-languages.mjs';
import { liveArabicGate } from './social-arabic-live.mjs';
import { formOfWritten } from './social-order-form.mjs';
import { refusedOf } from './social-order-kept.mjs';
import { kindsOf, withPiece } from './action-steps.mjs';

export function keepingDoors(k) {
  const {
    jobsRoot, arabicGate, ideas, sorter, jobOf, door, dir, sidecar, filed,
    written, briefOf, langsOf, gated, designOf, agents, catalogue, base
  } = k;
  const arabic = arabicPass(arabicGate
    ?? liveArabicGate({ jobsRoot, jobOf }));
  // whatever rewrote it, no piece is kept with a claim nothing proves or a
  // thing the client refused (4zd)
  const look = async (c, o, w) => {
    const got = safe(w, await briefOf(c, o), { things: things(c, o),
      passed: refusedIdeas(c, o), langs: await langsOf(c, o) });
    const used = refusedWords(base, c, w);
    return used.length ? { way: 'held', w, faults: [...got.faults,
      ...used.map((x) => `"${x}" is from a set you refused: write it anew`)] }
      : got;
  };
  // nothing to take out would leave the writer's own piece
  const stuck = (w, got) => got.way === 'held' || w.seat === 'code'
    || got.way === 'plain from filed facts';
  // one more round with its writer, for faults it has not been told of
  const again = async (c, o, w, faults) => {
    if (faults.every((f) => w.left?.includes(f))) return null;
    const b = await briefOf(c, o);
    const got = await gated(c, o, await door('social-repair', 'copywriter',
      c, o, () => agents.repair(b, w, faults.map((f) => `claim: ${f}`),
        catalogue)));
    return (await look(c, o, got)).way === 'as written' ? got : null;
  };
  const take = (w, next) => {
    for (const k of Object.keys(w)) delete w[k];
    Object.assign(w, next);
  };
  const held = async (c, o, id, w) => {
    const got = await look(c, o, w);
    if (got.way === 'as written' && w.seat !== 'code') return;
    filed(c, o, { piece: id, way: got.way, faults: got.faults });
    if (!stuck(w, got)) {
      return take(w, { ...got.w, left: [...w.left ?? [], ...got.faults,
        `gone on: ${got.way}`] });
    }
    const mended = await again(c, o, w, got.faults);
    if (mended) return take(w, mended);
    const words = w.unproven ?? w;
    throw new HeldPiece(id, { ...words, left: [...w.left ?? [],
      ...got.faults] }, got.faults.length ? got.faults
      : (w.left ?? []).filter((x) => !x.startsWith('gone on:')));
  };
  const keep = async (c, o, id, w) => {
    if (w.buyerHeld) throw new HeldPiece(id, w, w.buyerHeld.map((x) =>
      `the buyer check never passed: ${x}`));
    if (id !== 'winners') await held(c, o, id, w);
    // nothing is kept, so nothing is drawn, with ungated Arabic (4me),
    // or with any Arabic in an order that asked for none (4yz)
    if (id !== 'winners') {
      const stray = strayArabic(await gated(c, o, w), await langsOf(c, o));
      if (stray.length) throw new Error(`${id}: ${stray.join('; ')}`);
      await arabic(w, { dir: dir(c, o), id, c, o });
    }
    stillWanted();
    fs.mkdirSync(dir(c, o), { recursive: true });
    fs.writeFileSync(sidecar(c, o, id), JSON.stringify(w));
  };
  const asPiece = (id, w, r, film) => ({ id, kind: w.kind,
    platform: w.platform, day: w.day, caption: w.caption,
    form: formOfWritten(w),
    ...(w.hashtags ? { hashtags: w.hashtags } : {}),
    files: film ? filesOf(id, film) : r.files ?? filesOf(id),
    standIn: r.standIn,
    ...(designOf(w, r) ? { design: designOf(w, r) } : {}),
    ...(film ? { film } : {}),
    ...(w.left?.length ? { left: w.left } : {}) });
  // the month written and vetted, before anything is made
  const resume = resumer(jobsRoot, jobOf);
  const { sortOf, things } = commentSorter({ sorter: sorter && ((c, o, ...a) =>
    door('comment-read', 'account-manager', c, o, () => sorter(c, o, ...a))),
  dir, briefOf, resume });
  const saidBefore = (c, o, id) => fs.existsSync(sidecar(c, o, id))
    ? written(c, o, id) : undefined;
  // the campaigns of the order's pieces, for what was refused or taken
  const campaigns = (c, o) => (fs.existsSync(dir(c, o))
    ? fs.readdirSync(dir(c, o)).filter((f) => /^p\d+\.json$/.test(f)) : [])
    .map((f) => ({ id: f.slice(0, -5),
      ...written(c, o, f.slice(0, -5)).campaign }));
  const refusedIdeas = (c, o) => [...refusedOf(campaigns(c, o)),
    ...refusedIdeaLines(base, c)];
  const setOfPiece = async (c, o, id, asked, more = {}) => ({
    opening: id === 'p1',
    used: [...more.used ?? [], ...campaigns(c, o)
      .filter((x) => Number(x.id.slice(1)) < Number(id?.slice(1)))
      .map((x) => x.difference)].filter(Boolean),
    asked, wanted: more.wanted, things: things(c, o),
    passed: refusedIdeas(c, o) });
  const chooseIdea = async (c, o, asked) => {
    const b = await briefOf(c, o);
    if (!ideas || !b.positioning) return '';
    const { id = 'p1', used, wanted, fresh: anew, onIdea, ...more } = asked;
    const passed = [more.passed, ...refusedIdeas(c, o)].filter(Boolean)
      .join(' | ');
    const set = await setOfPiece(c, o, id, more.request, { used, wanted });
    const input = { brief: b, ...set, ...more, passed };
    const make = async () => {
      let idea;
      const line = await withPiece(kindsOf(more.kind ?? ''),
        () => ideas({ ...input, onChoice: (x) => {
          idea = { line: x.idea?.line, difference: x.idea?.difference };
          filed(c, o, x);
        }, door: (step, role, fn) => door(step, role, c, o, fn) }));
      return { line, idea };
    };
    // words asked anew are never the filed ones
    const got = anew ? await make()
      : await resume(c, o, `idea-${id}`, input, make);
    if (got.idea?.line) onIdea?.(got.idea);
    return got.line;
  };
  return {
    arabic, held, keep, asPiece, resume, sortOf, things, saidBefore,
    campaigns, refusedIdeas, setOfPiece, chooseIdea
  };
}
