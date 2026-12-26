// The client's chat on the loop (LEDGER 4ty, ruling of the lead): the
// client's Q&A must not stop, so a chat reply is not held. A seat's
// session is wrapped by `chatSession`:
//   1 pool    the services' segments ride in the first message
//   2 draft   Sonnet answers, live, as it always did
//   3 review  Opus reviews the answer: wired, OFF while the owner's hold
//             (4ua, config reviewHold) stands; on when it lifts
//   4 adjust  a second run, told the adjustments, when the review gave any
//   5 talk    the reviewer reads the adjusted answer (chat-talk.mjs)
//   6 final   the answer said to the client
// `o.gate(text)` is the owner-terms gate (FIX-ROLE): its faults send
// the answer back once, whatever the hold says. Each reply files a loop
// record through `o.onRecord`, and rides on the end as `loop`.
import { alone, needsFolder, needsMessage, replyBook }
  from "./chat-book.mjs";
import { deliveredReply, keptFor, passed, replay, sayAgain, tagOf }
  from "./chat-kept.mjs";
import { coverOlder, delivered, owedTalk, replyTalk, replyTalkOf,
  rereadTalk,
  stillHeld }
  from "./chat-talk.mjs";
import { LoopRefusal, loopConfig, reviewHeld } from
  "./gen-loop-config.mjs";
import { openPool } from "./gen-loop-pool.mjs";
import { sha } from "./gen-loop-record.mjs";
import { clientTextFaults } from "./owner-terms-gate.mjs";
import { unsettled } from "./talk-state.mjs";
import { lastChecks } from "./chat-final.mjs";
import { answeredTalk } from "./chat-answered.mjs";
import { askAll, passedOlder } from "./chat-turn.mjs";
import { turnAnswered, turnMessage, turnMessages, turnRetry,
  turnTexts }
  from "./turn-stop.mjs";
import { carried, NOTE, OUT, outcomesOf, review, talkSay, told }
  from "./chat-seat.mjs";
import { usageContext } from "./usage.mjs";
export { talkSay };

/** The owner-terms gate at the chat's exit: a fault per line. */
const ownerTerms = (services) => (t) => clientTextFaults(t,
  `reply:${services.join(",")}`).map((f) =>
  `${f.id}: the term "${f.term}" (line ${f.line})`);

/** One run with its messages held back; tools run as they are, and the
 * calls are noted in `calls`. */
async function held(inner, r, first, model, calls) {
  const messages = [];
  const end = await inner.run({ ...r, first, model, dispatch: (name, input) => {
    calls.push({ name, input });
    return r.dispatch(name, input);
  }, emit: (e) => {
    if (e.kind === "message") messages.push(e.text); else r.emit(e);
  } });
  if (end.reason !== "finished") throw new Error(`the reply run ended: `
    + `${end.reason}${end.error ? ` (${end.error})` : ""}`);
  // one run, one reply: every message it wrote, so that all are read
  const said = messages.filter((m) => m.trim()).join("\n\n");
  return { end, messages: said ? [said] : [], said };
}

async function chat(inner, r, o) {
  const cfg = o.config ?? loopConfig();
  const ctx = { ...usageContext() };
  const name = turnMessage() ?? ctx.message;
  if (!reviewHeld(cfg)) needsMessage(name);
  const book = replyBook(ctx, r.tools?.at(-1)?.name, name);
  if (!reviewHeld(cfg)) needsFolder(book);
  return alone(book, () => reply(inner, r, o, { cfg, ctx, name, book }));
}

async function reply(inner, r, o, { cfg, ctx, name, book }) {
  const services = [].concat(o.services ?? ctx.services ?? ctx.service
    ?? (cfg.stubPool ? ["support"] : []));
  const pool = openPool({ id: ctx.job ?? "chat", services }, undefined, cfg);
  let first = `${carried(pool.segments)}\n\n${r.first}`;
  const cost = { micros: 0, usd: 0 };
  // a reviewed reply already delivered for this very request
  const past = deliveredReply(!reviewHeld(cfg) && book.dir, [name, first,
    r.system, r.tools?.map((x) => x.name), r.firstImages]);
  const sent = past.read();
  stillHeld(book);
  const message = name ?? "";
  const kept = keptFor(book, message);
  const rec = { version: 1, job: `${ctx.job ?? "chat"}:${ctx.step ?? ""}`,
    kind: "chat", service: services.join(","), pool: { segments:
      pool.segments.map((s) => ({ id: s.id, sha: s.sha })) },
    draftModel: cfg.models.draft, reviewModel: cfg.models.review,
    adjustments: [], talks: book.talks, status: "chat-draft" };
  // this message's book, and any older one this one reply answers
  const bookOf = (id) => replyBook(ctx, r.tools?.at(-1)?.name, id);
  const ids = turnMessages() ?? [];
  // a desk marks sent once it has stored the reply; a direct caller's
  // emit is the sending
  const finish = async () => {
    if (turnMessage() === undefined) await delivered(book, ctx);
  };
  const older = passedOlder(ids, name, bookOf);
  if (older) {
    turnAnswered([older.id]);
    return sayAgain(r, older.kept, rec, o);
  }
  turnAnswered(ids.length ? ids : undefined);
  if (sent) {
    const again = await sayAgain(r, sent, rec, o);
    await finish();
    return again;
  }
  first += askAll(ids, turnTexts());
  if (turnRetry()) first += `\n\n${turnRetry()}`;
  const gate = o.gate ?? ownerTerms([].concat(services));
  const calls = kept?.calls ?? [];
  let t = kept ? await replay(r, kept)
    : await held(inner, r, first, cfg.models.draft, calls);
  cost.micros += t.end.costMicros;
  let adj = kept ? kept.points : gate(t.said).map((f) => ({ what: f,
    where: "reply", rule: "owner-terms gate" }));
  let reviewed = kept?.reviewed ?? false;
  if (kept) rec.adjustments = kept.adjustments;
  else if (!reviewHeld(cfg) && adj.length === 0) {
    adj = (await review(o, pool, cfg.models, ctx, t.said, cost))
      .adjustments;
    reviewed = adj.length > 0;
  }
  const mend = async (list) => {
    t = await held(inner, r, `${first}\n\n--- your reply ---\n${t.said}\n\n`
      + `--- adjustments ---\n${JSON.stringify(list)}${NOTE}`,
    cfg.models.draft, calls);
    const m = OUT.exec(t.said);
    t.said = t.said.replace(OUT, "").trimEnd();
    t.messages = t.said ? [t.said] : [];
    cost.micros += t.end.costMicros;
    const outs = m ? outcomesOf(m[1]) : [];
    return list.map((a, i) => ({ ...a, outcome:
      outs[i]?.status ?? "applied", reason: outs[i]?.reason ?? "" }));
  };
  if (adj.length > 0 && !kept) rec.adjustments = await mend(adj);

  const keep = (talk) => book.draft.write({ message, calls, end: t.end,
    messages: t.messages, said: t.said, points: adj, reviewed,
    adjustments: rec.adjustments, ctx, ...(talk ? { talk } : {}) });
  const last = replyTalkOf(book);
  const owed = reviewed || Boolean(last && unsettled(last));
  const several = ids.length > 1 && Boolean(turnTexts());
  const talk = () => ({ ctx, cfg, book, reply: t.said,
    words: told(rec.adjustments) || t.said,
    say: talkSay(o, ctx, cost), adjust: async (what) => {
      const rows = await mend([{ what, where: "reply",
        rule: "the review talk" }]);
      rec.adjustments.push(...rows);
      keep();
      return { words: told(rows), text: t.said,
        refused: rows[0].outcome === "refused" };
    } });
  // the reply is kept before any checker is asked
  if (owed || several) keep(kept?.talk);
  if (!passed(book, kept)) {
    const done = reviewed ? await replyTalk({ ...talk(), points: adj })
      : await owedTalk(talk());
    if (done) keep(done.talk);
  }
  // older messages' talks, the reply's points and the check of each
  // message: whichever mends the reply, all of them read the new words
  await lastChecks({ text: () => t.said, book, ctx, checks: [
    () => coverOlder(talk, turnMessages(), name, bookOf),
    async () => {
      if (reviewHeld(cfg)) return;
      const done = await rereadTalk(talk(), adj);
      if (done) keep(done.talk);
    },
    async () => {
      const open = book.talks.some((x) => x.covers && unsettled(x));
      if (several && !reviewHeld(cfg)) {
        await answeredTalk({ ...talk(), ids, texts: turnTexts(),
          adjust: async (what) => {
            rec.adjustments.push(...await mend([{ what, where: "reply",
              rule: "every message is answered" }]));
            keep(book.draft.read()?.talk);
            return t.said;
          } });
      } else if (open) {
        throw new LoopRefusal("the reply's check of each message is open: "
          + "nothing is sent");
      }
    }] });
  if (gate(t.said).length) {
    book.draft.drop();
    return { ...t.end, reason: "error",
      costMicros: cost.micros + Math.round(cost.usd * 1e6),
      error: "the owner-terms gate refused the reply again", loop: rec };
  }
  rec.status = reviewHeld(cfg) ? "chat-draft" : "final";
  if (reviewHeld(cfg)) rec.note = "review off while the owner's hold "
    + "stands (4ua)";
  rec.finalHash = sha(t.said);
  // the delivered record first: a death here buys nothing again
  past.write({ calls, end: t.end, messages: t.messages, record: rec });
  for (const m of t.messages) {
    r.emit({ kind: "message", text: m });
  }
  o.onRecord?.(rec);
  await finish();
  return { ...t.end, costMicros: cost.micros + Math.round(cost.usd * 1e6),
    loop: rec };
}

/** `inner`, with each chat reply on the loop. `o`: { services, config,
 * orderFile,
 * ask, gate, onRecord }. */
export function chatSession(inner, o = {}) {
  return { run: (r) => chat(inner, r, o) };
}

/** An `ask({ model, system, task })` of a seat that talks to the client
 * (a question, a reminder, a translation), on the loop, not held: the
 * pool segments ride in the message, Sonnet answers, the owner-terms
 * gate reads the answer, the Opus review is wired and on only when the
 * owner's hold lifts. A refused answer is asked again once. */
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
    // stored for the client first, under the message's id, then marked
    const send = async (text) => {
      if (turnMessage() !== undefined) return;
      await o.store?.(name, text);
      await delivered(book, ctx);
    };
    const sent = past.read();
    if (sent) {
      await send(sent.answer.text);
      o.onRecord?.(sent.record);
      return { ...sent.answer, costUsd: 0 };
    }
    stillHeld(book);
    const message = name ?? tagOf(base);
    const kept = keptFor(book, message);
    // a request that names its channel is not also named as own work
    const own = (work) => (a.channel ? {} : { work });
    let r = kept ? { ...kept.answer, costUsd: 0 } : await ask({
      ...own("draft"), ...a, model: cfg.models.draft, task: base });
    let paid = r.costUsd ?? 0;
    let adj = kept ? kept.points : gate(r.text).map((f) => ({ what: f,
      where: "answer", rule: "owner-terms gate" }));
    let reviewed = kept?.reviewed ?? false;
    if (!kept && !reviewHeld(cfg) && adj.length === 0) {
      adj = (await review(o, pool, cfg.models, ctx, r.text,
        cost)).adjustments;
      reviewed = adj.length > 0;
    }
    const mend = async (list) => {
      r = await ask({ ...own("adjust"),
        ...a, model: cfg.models.draft, task: `${base}\n\n`
        + `--- your answer ---\n${r.text}\n\n--- adjustments ---\n`
        + `${JSON.stringify(list)}\nAnswer again, in the same form.` });
      paid += r.costUsd ?? 0;
    };
    if (adj.length > 0 && !kept) await mend(adj);
    const keep = () => book.draft.write({ message, answer: r, points: adj,
      reviewed, ctx });
    const owed = reviewed || (book.talks.length
      && unsettled(book.talks.at(-1)));
    const talk = () => ({ ctx, cfg, book, reply: r.text, words: r.text,
      say: talkSay(o, ctx, cost), adjust: async (what) => {
        await mend([{ what, where: "answer", rule: "the review talk" }]);
        keep();
        return { words: r.text, text: r.text };
      } });
    if (!passed(book, kept)) {
      if (owed) keep();
      if (reviewed) await replyTalk({ ...talk(), points: adj });
      else await owedTalk(talk());
    }
    if (gate(r.text).length) book.draft.drop();
    if (gate(r.text).length) throw new Error("the owner-terms gate "
      + "refused the answer again");
    const record = { version: 1, kind: "chat-ask", service:
      services.join(","), pool: { segments: pool.segments.map((s) => ({
        id: s.id, sha: s.sha })) }, adjustments: adj,
    talks: book.talks, finalHash:
        sha(r.text), status: reviewHeld(cfg) ? "chat-draft" : "final" };
    past.write({ answer: r, record });
    await send(r.text);
    o.onRecord?.(record);
    return { ...r, costUsd: paid + cost.usd };
  };
}
