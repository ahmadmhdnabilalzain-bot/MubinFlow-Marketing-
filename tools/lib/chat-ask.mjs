// An ask of a seat that talks to the client outside a session (LEDGER
// 4ty): the same pool, gate, review and talk as a session's reply.
import { alone, needsFolder, replyBook }
  from "./chat-book.mjs";
import { deliveredReply, keptFor, passed, tagOf }
  from "./chat-kept.mjs";
import { delivered, owedTalk, replyTalk, rereadTalk, stillHeld }
  from "./chat-talk.mjs";
import { loopConfig, reviewHeld }
  from "./gen-loop-config.mjs";
import { openPool }
  from "./gen-loop-pool.mjs";
import { sha }
  from "./gen-loop-record.mjs";
import { unsettled }
  from "./talk-state.mjs";
import { lastChecks, mustBeRead, reviewerReads }
  from "./chat-final.mjs";
import { turnMessage }
  from "./turn-stop.mjs";
import { carried, ownerTerms }
  from "./chat-seat.mjs";
import { review, talkSay } from "./gen-loop-chat.mjs";
import { clientWords, rowed, showsInternals, stuck, unstuck }
  from "./chat-stuck.mjs";
import { usageContext }
  from "./usage.mjs";

/** An `ask({ model, system, task })` of a seat that talks to the client
 * (a question, a reminder, a translation), on the loop, not held: the
 * pool segments ride in the message, Sonnet answers, the owner-terms
 * gate reads the answer, the Opus review is wired and on only when the
 * owner's hold lifts. A refused answer is asked again once. */
// the maker's turn in the review talk, so the door asks for its points
const TALK_MEND = 'You were asked to mend these points of the talk.';

export function chatAsk(ask, o = {}) {
  return async (a) => {
    const cfg = o.config ?? loopConfig();
    // the review is metered under the caller's job (`o.usage`)
    const ctx = { step: "client-talk", ...usageContext(), ...o.usage };
    const services = [].concat(o.services ?? ctx.services ?? ctx.service
      ?? (cfg.stubPool ? ["support"] : []));
    const pool = openPool({ id: "ask", services }, undefined, cfg);
    const gate = o.gate ?? ownerTerms([].concat(services));
    const base = `${carried(pool.segments)}\n\n${a.task}`;
    const cost = { usd: 0 };
    const name = turnMessage() ?? ctx.message;
    // with no message named, the request is its own piece
    const book = replyBook(ctx, tagOf(JSON.stringify([a.system, a.work,
      name ? null : base])), name);
    if (!reviewHeld(cfg)) needsFolder(book);
    return alone(book, () => asked(a, { cfg, ctx, name, book, base, pool,
      gate, services, cost }));
  };
  async function asked(a, k) {
    const { cfg, ctx, name, book, base, pool, gate, services, cost } = k;
    const past = deliveredReply(!reviewHeld(cfg) && book.dir,
      [name, { ...a, task: base }]);
    // a desk marks sent once it has stored the reply; a direct caller's
    // answer is the sending
    const send = async () => {
      if (turnMessage() === undefined) await delivered(book, ctx);
    };
    const sent = past.read();
    if (sent) {
      await send();
      o.onRecord?.(sent.record);
      return { ...sent.answer, costUsd: 0 };
    }
    stillHeld(book);
    const message = name ?? tagOf(base);
    const print = tagOf(JSON.stringify([a.system, base]));
    const on = keptFor(book, message);
    const filed = on?.raw ? on.print === print && on : on;
    const kept = filed?.raw ? null : filed;
    // a request that names its channel is not also named as own work
    const own = (work) => (a.channel ? {} : { work });
    let r = filed ? { ...filed.answer, costUsd: 0 } : await ask({
      ...own("draft"), ...a, model: cfg.models.draft, task: base });
    // filed before anything else is done with it: a death buys it once
    if (!filed && book.dir && r.text) {
      book.draft.write({ raw: true, print, message, answer: r, ctx });
    }
    let paid = r.costUsd ?? 0;
    let adj = kept ? kept.points : gate(r.text).map((f) => ({ what: f,
      where: "answer", rule: "owner-terms gate" }));
    let reviewed = kept?.reviewed ?? false;
    if (!kept && !reviewHeld(cfg) && adj.length === 0) {
      adj = (await rowed(book, ctx, cfg, "the review of a reply failed",
        () => review(o, pool, cfg.models, ctx, r.text, cost))).adjustments;
      reviewed = adj.length > 0;
    }
    const mend = async (list, asked = '') => {
      r = await ask({ ...own("adjust"),
        ...a, model: cfg.models.draft, task: `${base}\n\n`
        + `--- your answer ---\n${r.text}\n\n--- adjustments ---\n`
        + `${JSON.stringify(list)}\nAnswer again, in the same form.`
        + (asked && `\n${asked}`) });
      paid += r.costUsd ?? 0;
    };
    if (adj.length > 0 && !kept) await mend(adj);
    const read = new Set(kept?.read ?? []);
    if (!reviewHeld(cfg) && !kept && adj.length === 0) read.add(tagOf(r.text));
    const keep = () => book.draft.write({ message, answer: r, points: adj,
      reviewed, read: [...read], ctx });
    const owed = reviewed || (book.talks.length
      && unsettled(book.talks.at(-1)));
    const talk = () => ({ ctx, cfg, book, reply: r.text, words: r.text,
      say: talkSay(o, ctx, cost), adjust: async (what) => {
        await mend([{ what, where: "answer", rule: "the review talk" }],
          TALK_MEND);
        keep();
        return { words: r.text, text: r.text };
      } });
    if (!passed(book, kept)) {
      if (owed) keep();
      if (reviewed) await replyTalk({ ...talk(), points: adj });
      else await owedTalk(talk());
    }
    // words for a client show none of our workings; a call that names its
    // channel is a talk among ourselves
    const shows = async () => !a.channel
      && showsInternals(clientWords(r.text));
    if (await shows()) {
      await mend([{ what: "Say it again in plain words.", where: "answer",
        rule: "our workings are never shown" }]);
      if (await shows()) {
        const why = "a reply kept showing our own workings";
        stuck(book, ctx, cfg, why);
        throw new Error(why);
      }
    }
    if (!reviewHeld(cfg)) {
      await lastChecks({ text: () => r.text, book, ctx, checks: [
        () => reviewerReads({ read, book, text: () => r.text,
          review: async (words) => (await review(o, pool, cfg.models, ctx,
            words, cost)).adjustments,
          reread: () => rereadTalk(talk(), adj),
          open: async (points) => {
            await mend(points);
            await replyTalk({ ...talk(), points });
          } })] });
      if (!gate(r.text).length) mustBeRead(read, book, r.text);
    }
    if (gate(r.text).length) book.draft.drop();
    if (gate(r.text).length) throw new Error("the owner-terms gate "
      + "refused the answer again");
    const record = { version: 1, kind: "chat-ask", service:
      services.join(","), pool: { segments: pool.segments.map((s) => ({
        id: s.id, sha: s.sha })) }, adjustments: adj,
    talks: book.talks, finalHash:
        sha(r.text), status: reviewHeld(cfg) ? "chat-draft" : "final" };
    unstuck(book);
    past.write({ answer: r, record });
    await send();
    o.onRecord?.(record);
    return { ...r, costUsd: paid + cost.usd };
  };
}
