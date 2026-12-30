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
import { parseReview, sha } from "./gen-loop-record.mjs";
import { endFault } from "./seat-silence.mjs";
import { unsettled } from "./talk-state.mjs";
import { rowed, showsInternals, stuck, unstuck } from "./chat-stuck.mjs";
import { lastChecks, mustBeRead, reviewerReads }
  from "./chat-final.mjs";
import { answeredTalk } from "./chat-answered.mjs";
import { askAll, passedOlder } from "./chat-turn.mjs";
import { turnAnswered, turnMessage, turnMessages, turnRetry,
  turnTexts }
  from "./turn-stop.mjs";
import { carried, NOTE, OUT, outcomesOf, ownerTerms, told }
  from "./chat-seat.mjs";
import { orderAsk } from "./order-context.mjs";
import { usageContext, withUsage } from "./usage.mjs";
export { chatAsk } from "./chat-ask.mjs";

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ["judge:client-message"];

const FORM = "Review this reply to a client against the segments. Answer "
  + 'one JSON object {"adjustments":[{"what","where","rule"}],"checked":'
  + '[{"segment","reason"}]}. An empty list needs a reason per segment.';
export async function review(o, pool, models, ctx, said, cost) {
  const raw = o.ask ?? (await import("./claude-ask.mjs")).claudeAsk;
  const ask = orderAsk(raw, o.orderFile);
  const a = await withUsage({ actions: ACTIONS,
    ...ctx, step: `${ctx.step}-review`,
    stepKind: "review" }, () =>
    ask({ channel: "loop-review",
      model: models.review, system: FORM, step: "review",
      task: `${carried(pool.segments)}\n\n--- reply ---\n${said}` }));
  cost.usd += a.costUsd ?? 0;
  return parseReview(a.text, pool.segments);
}

/** One seat call of the reply talk. */
export const talkSay = (o, ctx, cost) => async (who, model, system, task) => {
  const raw = o.ask ?? (await import("./claude-ask.mjs")).claudeAsk;
  // metered under the caller's job, as the review is
  const a = await withUsage({ actions: ACTIONS, ...ctx, role: who,
    step: "chat-talk" }, () => orderAsk(raw, o.orderFile)({
    channel: "chat-reply", model, system, step: "review", task }));
  cost.usd += a.costUsd ?? 0;
  return a.text;
};

/** The words of the reply tool's last call, where the seat has one. */
const spokenIn = (r, calls) => calls.findLast((c) =>
  c.name === r.tools?.at(-1)?.name && typeof c.input?.say === "string")
  ?.input.say;

/** One run with its messages held back; tools run as they are, and the
 * calls are noted in `calls`. */
async function held(inner, r, first, model, calls, again = false) {
  const messages = [];
  const end = await inner.run({ ...r, first, model, dispatch: (name, input) => {
    calls.push({ name, input, again });
    // a mend says so: its words replace the refused ones
    return r.dispatch(name, input, again);
  }, emit: (e) => {
    if (e.kind === "message") messages.push(e.text); else r.emit(e);
  } });
  if (end.reason !== "finished") {
    throw endFault(end) ?? new Error(`the reply run ended: `
      + `${end.reason}${end.error ? ` (${end.error})` : ""}`);
  }
  // one run, one reply: every message it wrote, so that all are read.
  // A seat that answers by its tool sends that `say`, never its prose
  const prose = messages.filter((m) => m.trim()).join("\n\n");
  const spoken = spokenIn(r, calls);
  const said = spoken ?? prose;
  return { end, messages: said ? [said] : [], said, prose,
    spoke: spoken !== undefined };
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
  // the very request again: its answer on file is never bought twice
  const print = tagOf(JSON.stringify([r.first, r.system]));
  const on = keptFor(book, message);
  const filed = on?.raw ? on.print === print && on : on;
  const kept = filed?.raw ? null : filed;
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
  const calls = filed?.calls ?? [];
  let t = filed ? await replay(r, filed)
    : await held(inner, r, first, cfg.models.draft, calls);
  if (filed?.raw) Object.assign(t, { spoke: filed.spoke, prose: t.said });
  // filed before anything else is done with it: a death buys it once
  if (!filed && book.dir && t.said) {
    book.draft.write({ raw: true, print, message, calls, end: t.end,
      messages: t.messages, said: t.said, spoke: t.spoke, ctx });
  }
  cost.micros += t.end.costMicros;
  let adj = kept ? kept.points : gate(t.said).map((f) => ({ what: f,
    where: "reply", rule: "owner-terms gate" }));
  let reviewed = kept?.reviewed ?? false;
  const read = new Set(kept?.read ?? []);
  if (kept) rec.adjustments = kept.adjustments;
  else if (!reviewHeld(cfg) && adj.length === 0) {
    adj = (await rowed(book, ctx, cfg, "the review of a reply failed",
      () => review(o, pool, cfg.models, ctx, t.said, cost))).adjustments;
    reviewed = adj.length > 0;
    if (!reviewed) read.add(tagOf(t.said));
  }
  const mend = async (list) => {
    t = await held(inner, r, `${first}\n\n--- your reply ---\n${t.said}\n\n`
      + `--- adjustments ---\n${JSON.stringify(list)}${NOTE}`,
    cfg.models.draft, calls, true);
    // the outcomes block is ours, wherever the maker put it
    const m = OUT.exec(t.prose) ?? OUT.exec(t.said);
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
    read: [...read],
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
  const plain = async (words) => {
    if (!await showsInternals(words, r.tools)) return;
    const why = "a reply kept showing our own workings";
    stuck(book, ctx, cfg, why);
    throw new LoopRefusal(`nothing is sent: ${why}`);
  };
  await lastChecks({ text: () => t.said, book, ctx, checks: [
    async () => {
      if (!await showsInternals(t.said, r.tools)) return;
      rec.adjustments.push(...await mend([{ what: "Say it again in plain "
        + "words: no fenced block, data, tool name or file path.",
      where: "reply", rule: "our workings are never shown" }]));
      await plain(t.said);
    },
    () => coverOlder(talk, turnMessages(), name, bookOf),
    async () => {
      if (reviewHeld(cfg)) return;
      await reviewerReads({ read, book, text: () => t.said,
        review: async (words) => (await rowed(book, ctx, cfg,
          "the review of a reply failed", () => review(o, pool, cfg.models,
            ctx, words, cost))).adjustments,
        reread: async () => {
          const done = await rereadTalk(talk(), adj);
          if (done) keep(done.talk);
        },
        open: async (points) => {
          adj = points;
          rec.adjustments.push(...await mend(points));
          keep();
          keep((await replyTalk({ ...talk(), points })).talk);
        } });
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
  if (!reviewHeld(cfg)) mustBeRead(read, book, t.said);
  // the tool is given the very words that go out
  const call = t.spoke && calls.findLast((c) =>
    c.name === r.tools?.at(-1)?.name);
  if (call && call.input.say !== t.said) {
    await r.dispatch(call.name, { ...call.input, say: t.said }, true);
  }
  unstuck(book);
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
