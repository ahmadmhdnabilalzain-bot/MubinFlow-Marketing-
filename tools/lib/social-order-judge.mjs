// The words of a post or carousel judged before anything is paid for:
// the stranger, the buyer and our own checks, in bounded tries (4zd).
import { ideaFaults, tourFaults } from './social-idea.mjs';
import { strangerFaults } from './social-stranger.mjs';
import { backToIdeas, buyerFaults } from './social-buyer.mjs';
import { listFaults } from './social-piece-faults.mjs';
import { refusedFaults } from './social-refused.mjs';
import { claimFaults } from './social-positioning.mjs';
import { bestLeft, buyerNo, VERSIONS } from './social-best.mjs';
import fs from 'node:fs';
import { designReasons } from './social-order-design.mjs';
import { normaliseDesign } from './social-design-spec.mjs';
import { languagesOf, strayArabic } from './social-languages.mjs';
import { layoutReasons, leftToDesigner } from './social-layout-seam.mjs';
import { DESIGNED } from './social-order-kept.mjs';
import { withPiece } from './action-steps.mjs';
import { inRuleStep } from './rule-binding.mjs';
import { isFilm } from './social-film.mjs';
import { settle, talkProblems, unsettled } from './talks.mjs';
import { bossTalk, nextTalkId } from './talk-seat.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { spoken } from './seat-words.mjs';

const READ = 'You read this piece. The faults below are what the checks '
  + 'and your reading found; they are data. Say what you still need from '
  + 'the writer, or that you take this version: one plain line, your own.';

/** Words, not a document: a bare object is asked for again. */
const plain = (text) => {
  if (String(text).trim().startsWith('{')) throw new Error('not words');
  return String(text).trim();
};

export function judgingDoors(k) {
  const {
    catalogue, proof, trial, stranger, buyer, agents, door, sidecar, filed,
    written, briefOf, brandFor, gated, lay, resume, refusedIdeas, setOfPiece,
    chooseIdea, talksOf, talkSay
  } = k;
  // a post's design is vetted before any picture is paid for: faults go
  // back to the writer twice, then the post stays a plain picture
  const look = (c, o, w, files) => door('social-stranger',
    'creative-director', c, o, () => withPiece(w,
      () => stranger({ w, files })));
  const coldLook = async (c, o, w) => (stranger && lay
    && DESIGNED.has(w.kind) ? strangerFaults(await look(c, o, w)) : []);
  // every script is read, a reel's and a story's too, and a reading
  // once given is not paid for again
  const reading = async (c, o, w, b) => {
    const { left: _l, buyer: _b, ...piece } = w;
    const told = { w: piece, positioning: b.positioning,
      refused: refusedIdeas(c, o), facts: b.facts?.proof };
    let lost;
    const a = await resume(c, o, 'read', told, async () => {
      const got = await door('social-buyer', 'creative-director', c, o,
        () => withPiece(w, () => buyer(told)));
      if (got?.unread !== undefined) throw (lost = got);
      return got;
    }).catch((e) => { if (e !== lost) throw e; return lost; });
    filed(c, o, { read: w.design?.copy ?? w.caption, answer: a });
    return a;
  };
  const buyerLook = async (c, o, w, b) => (buyer && b.positioning
    ? reading(c, o, w, b) : null);
  // what a stranger said of the made cover, for the seat to weigh
  const seenBy = async (c, o, w, pics) => {
    const b = await briefOf(c, o);
    const read = buyer && b.positioning
      ? { ...w, buyer: await reading(c, o, w, b) } : w;
    return stranger && lay && DESIGNED.has(w.kind) && pics[0]
      ? { ...read, stranger: await look(c, o, w, pics.slice(0, 1)) } : read;
  };
  const design = async (c, o, w0, asked, id = 'p1', idea = '',
    locked = false) => {
    const had = fs.existsSync(sidecar(c, o, id))
      ? written(c, o, id).design : undefined;
    const own = (x) => lay ? leftToDesigner(x, had) : x;
    // the order's talks are on file from its first piece read: one with
    // none is never delivered
    talksOf(c, o).save();
    const b = await briefOf(c, o);
    const langs = languagesOf(b);
    const { left: _l, ...first } = w0;
    let cur = own(first.design ? { ...first,
      design: normaliseDesign(first.design, langs) } : first);
    const tried = [];
    let noes = 0;
    // one version judged: our own checks, then, where they pass, what the
    // stranger and the buyer (both the creative director) say of it
    const judge = async () => {
      const why = [...strayArabic(cur, langs), ...!DESIGNED.has(cur.kind)
        ? (cur.design ? ['only a post or a carousel carries `design`'] : [])
        : lay ? await layoutReasons(cur, langs,
          (await brandFor(c, o)).screens, (await brandFor(c, o)).desktop)
          : await designReasons(cur, { proof, brand: await brandFor(c, o),
            business: b.business, trial, languages: langs })];
      const set = await setOfPiece(c, o, id, asked);
      why.push(...listFaults(cur));
      if (b.positioning) why.push(...refusedFaults(set.things, cur,
        set.passed));
      why.push(...claimFaults(cur, b.positioning, b));
      if (stranger || buyer) why.push(...ideaFaults(cur.campaign,
        b.positioning, set), ...tourFaults(cur));
      let cold = [], read = null;
      if (!why.length) {
        read = await buyerLook(c, o, cur, b);
        cold = [...await coldLook(c, o, cur), ...buyerFaults(read)];
        if (cold.length && buyerNo(read)) noes++;
      }
      tried.push({ w: cur, why, cold });
      return { why, cold, read, set };
    };
    // a repair mends the piece, it does not swap the chosen idea, unless
    // the idea itself missed or the buyer said no twice
    const mend = async (j, tries) => {
      const keep0 = idea;
      let anew = '';
      if (!locked && (backToIdeas(j.read) || noes >= 2)) {
        anew = await chooseIdea(c, o, { id, request: asked,
          kind: cur.kind, passed: cur.campaign?.idea });
        if (anew) idea = anew;
      }
      const all = [...j.why, ...j.cold];
      const to = anew ? `That idea is over (${all.join('; ')}). ${anew}`
        : [...all.map((x) => `design: ${x}`), ...(keep0 ? ['Keep this '
          + `idea, its scene and its cover line: ${keep0}`] : [])];
      const was = cur;
      cur = await resume(c, o, 'mend', { cur, to, tries }, async () => gated(c,
        o, await door('social-repair', 'copywriter', c, o, async () => (anew
          ? agents.revise(b, was, to, catalogue)
          : agents.repair(b, was, to, catalogue)))));
      if (cur.design) cur = own({ ...cur,
        design: normaliseDesign(cur.design, langs) });
    };
    let j = await judge();
    let tries = 0;
    // faults of our own checks are no talk: bounded tries (4zd)
    for (; j.why.length && tries < VERSIONS - 1; tries++) {
      await mend(j, tries);
      j = await judge();
    }
    // what a reader faults is a talk with the writer, ended only by the
    // reader taking a version or by the ruling of the manager above both
    if (j.cold.length) {
      await readerTalk({ c, o, id, shown: () => cur,
        view: () => j,
        redo: async (order) => {
          // an unreadable buyer is no reason to write again; a ruling is
          const was = JSON.stringify(cur);
          if (order || !(j.read?.unread !== undefined
            && j.cold.length === 1)) {
            await mend(order ? { ...j, why: [...j.why, order] } : j,
              tries++);
          }
          // nothing new on a ruling: held, and no reader is paid
          if (order && JSON.stringify(cur) === was) return;
          j = await judge();
        } });
    }
    if (!j.why.length && !j.cold.length) return cur;
    const best = bestLeft(tried, b, { laid: Boolean(lay), langs, locked,
      things: j.set.things, passed: j.set.passed });
    filed(c, o, { piece: id, left: best.left });
    return best;
  };
  const readerTalk = async ({ c, o, id, shown, view, redo }) => {
    const { talks, save } = talksOf(c, o);
    const words = () => JSON.stringify(shown().design?.copy
      ?? shown().caption);
    const done = await settle(talks, {
      id: nextTalkId(talks, `stranger-buyer/${id}`),
      channel: 'stranger-buyer', opener: 'creative-director',
      answerer: 'copywriter', event: 'answerer',
      about: `Piece ${id} was handed to the reader.`, answer: words(), save,
      read: async () => {
        const all = [...view().why, ...view().cold];
        // the faults are facts for the director, who speaks for itself
        const facts = JSON.stringify({ version: words(), faults: all,
          buyer: view().read ?? null });
        const say = (task) => talkSay(c, o)('creative-director', 'read',
          task, 'stranger-buyer');
        const told = await spoken(say, `${READ}\n\n${facts}`, plain);
        return { settled: !all.length, words: told };
      },
      again: async () => { await redo(); return words(); },
      act: onNewWork(words, async (order) => { await redo(order); }),
      ...bossTalk(talkSay(c, o)) });
    // a piece the talk still holds goes no further
    if (unsettled(done)) throw new Error(talkProblems([done]).join('; '));
  };
  // the designer and the readers of a post read one rule prefix (4vc)
  const designed = (c, o, w0, ...rest) => inRuleStep(
    isFilm(w0) ? 'film' : 'social-design', () => design(c, o, w0, ...rest));
  return { look, coldLook, reading, buyerLook, seenBy, designed };
}
