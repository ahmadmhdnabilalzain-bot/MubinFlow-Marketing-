// The words of a post or carousel judged before anything is paid for:
// the stranger, the buyer and our own checks, in bounded tries (4zd).
import { byFlag, judgingObject } from './judging-object.mjs';
import { saidWords } from './strict-answer.mjs';
import { fileSha } from './build-folder.mjs';
import { changed } from './really-changed.mjs';
import { ideaFaults, tourFaults } from './social-idea.mjs';
import { strangerFaults } from './social-stranger.mjs';
import { askRead, Unreadable } from './unread-ask.mjs';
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
import { isFilm } from './social-film.mjs';
import { LATER, settle, talkProblems, unsettled } from './talks.mjs';
import { bossTalk, nextTalkId } from './talk-seat.mjs';
import { askUntil } from './talk-ruling.mjs';
import { realWork } from './talk-maker.mjs';
import { holds } from './talk-say.mjs';
import { createHash } from 'node:crypto';

const ASK = 'You read this piece. The faults below are what the checks and '
  + 'your reading found; they are data. Say whether you take this version. '
  + 'Answer one JSON object only: {"confirmed": true or false, "words": '
  + `"your own words"}. ${holds('approval', 'change')}`;

/** A yes or a no is read from `confirmed` alone, never from the words.
 * Without it, or as a yes while faults stand, the answer is unclear. */
export const verdictOn = (faults) => (text) => {
  const o = judgingObject(String(text), byFlag('confirmed'));
  const words = saidWords(o?.words);
  const clear = typeof o?.confirmed === 'boolean' && words
    && !(o.confirmed && faults.length);
  // unclear (no flag, or a yes while faults stand): asked again
  return clear ? { settled: o.confirmed, words } : undefined;
};

export function judgingDoors(k) {
  const {
    catalogue, proof, trial, stranger, buyer, agents, door, sidecar, filed,
    written, briefOf, brandFor, gated, lay, resume, refusedIdeas, setOfPiece,
    chooseIdea, talksOf, talkSay
  } = k;
  // a post's design is vetted before any picture is paid for: faults go
  // back to the writer twice, then the post stays a plain picture
  // a reader that says nothing readable is asked three times in all, then
  // the order is held on its clock: its silence is no fault and no pass
  const heard = async (c, o, w, who, ask) => (await askRead({
    root: k.dir(c, o), order: k.jobOf(o), seat: 'creative-director',
    matter: `${w.id ?? 'p1'}/unread-${who}`,
    ask: async (again) => {
      const got = await ask(again);
      // a buyer with no positioning to read by says nothing: null
      if (got?.unread !== undefined
        || (who === 'stranger' && typeof got?.stops !== 'boolean')) {
        throw new Unreadable('not the answer asked');
      }
      return got;
    },
    read: (value) => ({ kind: 'passed', value }) })).value;
  // a look once given on the same post and pictures is not asked again
  const look = (c, o, w, files) => {
    const { left: _l, buyer: _b, stranger: _s, ...piece } = w;
    return resume(c, o, 'stranger', { w: piece,
      files: files?.map((f) => fileSha(f.path)) }, () => heard(c, o, w,
      'stranger', (again) => door('social-stranger', 'creative-director', c, o,
        () => withPiece(w, () => stranger({ w, files, tries: 1, again })))));
  };
  const coldLook = async (c, o, w, heard) => {
    if (!(stranger && lay && DESIGNED.has(w.kind))) return [];
    const reply = await look(c, o, w);
    heard?.push(reply);
    return strangerFaults(reply);
  };
  // every script is read, a reel's and a story's too, and a reading
  // once given is not paid for again
  const reading = async (c, o, w, b) => {
    const { left: _l, buyer: _b, ...piece } = w;
    const told = { w: piece, positioning: b.positioning,
      refused: refusedIdeas(c, o), facts: b.facts?.proof };
    const a = await resume(c, o, 'read', told, () => heard(c, o, w,
      'buyer', (again) => door('social-buyer', 'creative-director', c, o,
        () => withPiece(w, () => buyer({ ...told, tries: 1, again })))));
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
    // a mend its reader has not taken yet is kept on their talk, filed
    // against the piece handed in: this run starts from it
    const from = createHash('sha256')
      .update(JSON.stringify({ cur, asked })).digest('hex').slice(0, 16);
    const talk = talksOf(c, o).talks.findLast((t) => t.id
      .startsWith(`stranger-buyer/${id}#`));
    const held = talk?.mended?.from === from ? talk.mended : undefined;
    if (held) ({ cur, idea } = held);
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
      const heard = [];
      if (!why.length) {
        read = await buyerLook(c, o, cur, b);
        heard.push(read);
        cold = [...await coldLook(c, o, cur, heard), ...buyerFaults(read)];
        if (cold.length && buyerNo(read)) noes++;
      }
      tried.push({ w: cur, why, cold });
      return { why, cold, read, set, heard };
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
    let tries = held?.tries ?? 0;
    // faults of our own checks are no talk: bounded tries (4zd)
    for (; j.why.length && tries < VERSIONS - 1; tries++) {
      await mend(j, tries);
      j = await judge();
    }
    // what a reader faults is a talk with the writer, ended only by the
    // reader taking a version or by the ruling of the manager above both
    if (j.cold.length || (held && unsettled(talk))) {
      await readerTalk({ c, o, id, shown: () => cur,
        view: () => j,
        redo: async (said, ruled) => {
          // a ruling, or a refusal with no fault named, goes to the writer
          const was = structuredClone(cur);
          await mend(said ? { ...j, cold: [...j.cold, said] } : j, tries++);
          // nothing new on a ruling: held, and no reader is paid
          if (ruled && !changed(was, cur)) return undefined;
          const mended = { from, cur, idea, tries };
          j = await judge();
          return mended;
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
    const name = nextTalkId(talks, `stranger-buyer/${id}`);
    // filed before the reader is asked again: a run that stops keeps it
    const mend = async (said, ruled) => {
      const mended = await redo(said, ruled);
      const t = talks.findLast((x) => x.id === name);
      if (mended && t) { t.mended = mended; save(); }
    };
    const done = await settle(talks, {
      id: name,
      channel: 'stranger-buyer', opener: 'creative-director',
      answerer: 'copywriter', event: 'answerer',
      about: `Piece ${id} was handed to the reader.`, answer: words(), save,
      material: words,
      // every asking is counted on the talk: three over all runs, then held
      read: async (t) => {
        const { why, cold, heard } = view();
        const faults = [...why, ...cold];
        const facts = JSON.stringify({ version: words(), faults, heard });
        const ask = () => talkSay(c, o)('creative-director', 'read',
          `${ASK}\n\n${facts}`, 'stranger-buyer');
        return await askUntil(t, t.asker, ask, verdictOn(faults), save)
          ?? LATER;
      },
      again: async (said) => {
        const faulted = view().why.length || view().cold.length;
        await mend(faulted ? undefined : said);
        return words();
      },
      act: realWork(words, async (order) => {
        await mend(order, true);
        return words();
      }, (task) => talkSay(c, o)('creative-director', 'confirm', task,
        'stranger-buyer'), save),
      ...bossTalk(talkSay(c, o)) });
    // a piece the talk still holds goes no further
    if (unsettled(done)) {
      throw new Error(talkProblems([done]).join('; '));
    }
  };
  return { look, coldLook, reading, buyerLook, seenBy,
    designed: design };
}
