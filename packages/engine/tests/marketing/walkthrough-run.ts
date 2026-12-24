import { marketingDraftJudge } from "../../src/marketing/draft-judge";
import { marketingShowerOf } from "../../src/marketing/shower";
import { marketingCanStart } from "../../src/marketing/gates";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import {
  marketingCatalogueEntry as catalogue,
  marketingLifecycleRow as lifecycle,
} from "../../src/marketing/common";
import {
  CONDITIONS, FULL_SCOPE, PERIOD, WalkRefusal, assertParses, assertSubmit,
  dayOf, freshDoc, haveOf, orderedItems, outsiderOf,
} from "./walkthrough-kit";
import type { Doc, Item, Settings } from "./walkthrough-kit";
import {
  applyOrStop, clientWords, factsOf, moveOfStep, needsApproval, releaseMove,
} from "./walkthrough-steps";
import { marks } from "./marks";

const PAID = { order: "walk-client",
  orders: [{ id: "walk-client", paid: true }] };

/** The result of a walk: every document and the moves made. */
export type Walk = { docs: Doc[]; moves: number; day: number };

type Ctx = { s: Settings; w: Walk; item: Item };

function opened(c: Ctx): boolean {
  const have = haveOf(c.w.docs).filter((h) => {
    const d = c.s.alter?.dropNeed;
    return !(d && d.artifact === c.item.id && d.need === h.artifact);
  });
  return marketingCanStart(c.item.id, have, {
    version: c.item.version, conditions: CONDITIONS, scope: FULL_SCOPE,
    period: PERIOD, ...PAID }).ok;
}

function stepsAccepted(c: Ctx, doc: Doc): void {
  const have = haveOf([...c.w.docs.filter((d) => d !== doc), doc]);
  const answer = marketingNextSteps(have, { major: c.s.major,
    conditions: CONDITIONS, scope: FULL_SCOPE, period: PERIOD,
    client: c.s.client, level: c.s.level, today: dayOf(c.w.day + 1),
    ...PAID });
  const steps = answer.ok ? answer.steps : [];
  const date = dayOf(c.w.day + 1);
  for (const st of steps) {
    const e = catalogue(st.artifact);
    const r = lifecycle(st.artifact);
    const d = [...c.w.docs, doc].find((x) => x.envelope.artifact
      === st.artifact && x.envelope.version === st.version);
    const move = e && r ? moveOfStep(st, e, r, date, c.s.level) : null;
    if (st.kind === "start") continue;
    if (!e || !d || !move) {
      throw new WalkRefusal(st.artifact, `next-${st.kind}`, "no-document");
    }
    applyOrStop(d, move, factsOf(e, date, c.s.major));
  }
}

function move(c: Ctx, doc: Doc, mv: Parameters<typeof applyOrStop>[1]): Doc {
  const e = catalogue(doc.envelope.artifact);
  if (!e) throw new WalkRefusal(doc.envelope.artifact, "move", "unknown");
  c.w.day += 1;
  const next = applyOrStop(doc, mv, factsOf(e, dayOf(c.w.day), c.s.major));
  c.w.moves += 1;
  assertParses(next, mv.kind);
  stepsAccepted(c, next);
  return next;
}

const at = (c: Ctx) => dayOf(c.w.day + 1);

function review(c: Ctx, doc: Doc): Doc {
  const e = catalogue(doc.envelope.artifact);
  let d = doc;
  if (c.s.alter?.outsiderReview === d.envelope.artifact) {
    d = move(c, d, { kind: "review", by: outsiderOf(d.envelope.artifact),
      verdict: "agree", date: at(c), scores: marks(d.envelope.artifact),
      note: "Department position: agreed." });
  }
  for (const by of e?.reviewers ?? []) {
    d = move(c, d, { kind: "review", by, verdict: "agree", date: at(c),
      scores: marks(d.envelope.artifact),
      note: "Department position: agreed." });
  }
  return d;
}

function signed(c: Ctx, doc: Doc): Doc {
  const e = catalogue(doc.envelope.artifact);
  const id = doc.envelope.artifact;
  if (!e) return doc;
  const judge = marketingDraftJudge(id, doc.envelope.author);
  if (judge !== null) {
    return move(c, doc, { kind: "review", by: judge, verdict: "agree",
      date: at(c), scores: marks(id),
      note: "Department position: agreed." });
  }
  if (e.signOff === null) return doc;
  let d = move(c, doc, { kind: "submit", by: e.producer });
  assertSubmit(d, "for-review");
  d = review(c, d);
  if (c.s.alter?.skipSignOff !== id) {
    d = move(c, d, { kind: "sign-off", by: e.signOff, date: at(c),
      scores: marks(id) });
  }
  if (e.approval && needsApproval(e, c.s.major)) {
    d = move(c, d, { kind: "approve", by: e.approval.by, date: at(c) });
  }
  const r = lifecycle(id);
  if (r && r.clientApproval !== "none"
    && c.s.alter?.skipClientApproval !== id) {
    d = move(c, d, { kind: "client-approve", ...clientWords(at(c)) });
  }
  return d;
}

/** The move that sends a document out: a show, or a person's release. */
function outward(e: ReturnType<typeof catalogue> & object,
  r: NonNullable<ReturnType<typeof lifecycle>>, date: string,
  level: 0 | 1 | 2): Parameters<typeof applyOrStop>[1] {
  return r.releasedBy === "show"
    ? { kind: "show", by: marketingShowerOf(e)!, date, level }
    : releaseMove(e, r, date, level);
}

function finish(c: Ctx, start: Doc): Doc {
  const id = start.envelope.artifact;
  const e = catalogue(id);
  const r = lifecycle(id);
  if (!e || !r) throw new WalkRefusal(id, "finish", "unknown-artifact");
  if (e.signOff === null) assertSubmit(start, "draft");
  let d = signed(c, start);
  if (r.release) d = move(c, d, outward(e, r, at(c), c.s.level));
  return d;
}

function work(c: Ctx): void {
  c.w.day += 1;
  const doc = freshDoc(c.item.id, c.item.version, dayOf(c.w.day),
    c.s.client, c.w.docs, c.s.adapt);
  assertParses(doc, "draft");
  const done = finish(c, doc);
  const i = c.w.docs.findIndex((x) => x.envelope.artifact === c.item.id);
  c.w.docs.push(done);
  if (c.item.version === 2 && i >= 0) {
    const old = c.w.docs[i] as Doc;
    c.w.docs[i] = move(c, old, { kind: "supersede" });
  }
}

/** Walks every artifact of the catalogue, in order, for one client. */
export function walk(s: Settings): Walk {
  const w: Walk = { docs: [], moves: 0, day: 0 };
  let queue = orderedItems();
  while (queue.length > 0) {
    const waiting: Item[] = [];
    for (const item of queue) {
      const c = { s, w, item };
      if (opened(c)) work(c);
      else waiting.push(item);
    }
    if (waiting.length === queue.length) {
      const it = waiting[0] as Item;
      throw new WalkRefusal(it.id, "start", "needs-missing",
        `${waiting.length} artifacts wait and none opens`);
    }
    queue = waiting;
  }
  return w;
}
