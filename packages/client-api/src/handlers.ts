// The client API's reads and acts: pure functions of a seat and the
// ports. The route files only turn a request into these calls, and
// the web pages call the same ones (LEDGER 4qu).
import type { z } from "zod";
import {
  Accounts, AnswerBody, Brief, ConceptChat, ConceptSaid, ConfirmBody,
  Concepts, Done, OwnerConfirm, Home, Marked, Me, MessageBody,
  Messages, MoreBody, Notes, Notifications, OrderDetail, Orders, PickBody,
  PushBody, PushKey, PushSaved, Questions, ReplyBody, Reports, SupportBody,
  SupportFiled, SupportForm, SupportTopic,
} from "./schemas";
import type { ApiSeat, ClientApiPorts, HistoryRow, Res } from "./ports";

export type Out = { status: number; body: unknown };
const out = (status: number, body: unknown): Out => ({ status, body });
const fail = (status: number, code: string, message: string): Out =>
  out(status, { error: { code, message } });

const STATUS: Record<string, number> = { "wrong-role": 403,
  "not-permitted": 403, "not-found": 404, "no-job": 404,
  "bad-input": 400, "already-picked": 409, "locked": 409,
  "not-shown": 400, "unpaid": 409,
  "already-asked": 409, "nothing-to-refuse": 409,
  "no-concepts": 409, "not-ready": 409, "wrong-word": 409,
  "unavailable": 503 };
const refuse = (r: { code: string; message: string }): Out =>
  fail(STATUS[r.code] ?? 403, r.code, r.message);

/** The seat's own client: the operator, and a seat without one, are
 * refused here: the operator's routes are not part of this API. */
export function clientOf(seat: ApiSeat | null): string | Out {
  if (!seat) return fail(401, "unauthenticated", "sign in first");
  if (seat.reader !== "client" || seat.client === null) {
    return fail(403, "wrong-role", "this API is for a client's people");
  }
  return seat.client;
}

/** `service`: the intake service of a service's own chat (LEDGER
 * 4rw, 4rk); absent, the website's. */
export type In = { id?: string; body?: unknown; span?: string;
  service?: string };
export type RunFor = (p: ClientApiPorts, seat: ApiSeat | null,
  input: In) => Promise<Out>;
type H = RunFor;

/** Runs `f` for the seat's client, or says why not. */
async function asClient(p: ClientApiPorts, seat: ApiSeat | null,
  f: (seat: ApiSeat, client: string) => Promise<Out>): Promise<Out> {
  const c = clientOf(seat);
  return typeof c === "string" ? f(seat!, c) : c;
}

const give = <T>(s: z.ZodType<T>, v: unknown, status = 200): Out =>
  out(status, s.parse(v));

export const me: H = (p, seat) => asClient(p, seat, async (s, c) => {
  const a = await p.account(s, c);
  if (!a.ok) return refuse(a);
  return give(Me, { client: c, name: s.signer.name,
    role: s.signer.role, business: a.value?.business ?? "",
    email: a.value?.email ?? "", phone: a.value?.mobile ?? null });
});

export const home: H = (p, seat) => asClient(p, seat, async (s, c) => {
  const [setup, asks, qs, fig] = await Promise.all([p.setup(s, c),
    p.asks(s, c), p.questions(s, c), p.figures(s, c, 30)]);
  if (!setup.ok) return refuse(setup);
  const steps = Object.values(setup.value.steps);
  return give(Home, {
    firstName: s.signer.name.split(" ")[0] ?? s.signer.name,
    waiting: asks.ok ? asks.value.length : 0,
    openQuestions: qs.ok && qs.value ? qs.value.unanswered : 0,
    setup: { done: steps.filter(Boolean).length, of: steps.length },
    targets: fig.ok ? fig.value.targets.map((t) => ({ key: t.key,
      measure: t.measure, standing: t.standing })) : [] });
});

const LABEL: Record<string, string> = { opened: "Work started",
  "step-started": "A step began", "step-closed": "A step finished",
  "client-approval": "You approved", delivered: "Delivered",
  "hosting-recorded": "Hosting noted", adjustment: "A change was made",
  "live-check": "Checked live", closed: "Closed" };

/** Where an order stands, from what its job has done. */
function stageOf(job: string | null, h: HistoryRow[]) {
  const kinds = new Set(h.map((x) => x.kind));
  if (kinds.has("closed")) return "closed" as const;
  if (kinds.has("delivered")) return "delivered" as const;
  return job ? "in-progress" as const : "received" as const;
}

async function ordersWith(p: ClientApiPorts, s: ApiSeat, c: string) {
  const [o, j] = await Promise.all([p.orders(s, c), p.jobs(s, c)]);
  if (!o.ok) return o;
  if (!j.ok) return j;
  return { ok: true as const, orders: o.value, jobs: j.value };
}

async function rowOf(p: ClientApiPorts, s: ApiSeat, c: string,
  o: { id: string; tier: string; state: string;
    period: { start: string; end: string } },
  job: { number: string; title: string; openedAt: string } | undefined) {
  const h: Res<HistoryRow[]> = job ? await p.history(s, c, job.number)
    : { ok: true, value: [] };
  const rows = h.ok ? h.value : [];
  return { row: { id: o.id, tier: o.tier, period: { start:
    o.period.start, end: o.period.end }, state: o.state,
  stage: stageOf(job?.number ?? null, rows), job: job?.number ?? null },
  rows };
}

export const orders: H = (p, seat) => asClient(p, seat, async (s, c) => {
  const w = await ordersWith(p, s, c);
  if (!w.ok) return refuse(w);
  const rows = await Promise.all(w.orders.map((o) => rowOf(p, s, c, o,
    w.jobs.find((j) => j.order === o.id))));
  return give(Orders, { orders: rows.map((r) => r.row) });
});

export const orderDetail: H =
  (p, seat, input) => asClient(p, seat, async (s, c) => {
    const w = await ordersWith(p, s, c);
    if (!w.ok) return refuse(w);
    const o = w.orders.find((x) => x.id === input.id);
    if (!o) return fail(404, "not-found", "no such order");
    const job = w.jobs.find((j) => j.order === o.id);
    const { row, rows } = await rowOf(p, s, c, o, job);
    return give(OrderDetail, { ...row, title: job?.title ?? null,
      openedAt: job?.openedAt ?? null,
      timeline: rows.filter((r) => r.kind in LABEL).map((r) => ({
        at: r.at, kind: r.kind, label: LABEL[r.kind]! })) });
  });

export const questions: H = (p, seat) => asClient(p, seat,
  async (s, c) => {
    const r = await p.questions(s, c);
    if (!r.ok) return refuse(r);
    return give(Questions, { brief: r.value });
  });

export const answer: H = (p, seat, input) =>
  asClient(p, seat, async (s, c) => {
    const b = AnswerBody.safeParse(input.body);
    if (!b.success) return fail(400, "bad-input", "answers are wrong");
    const r = await p.saveAnswers(s, c, b.data.answers);
    return r.ok ? give(Done, { ok: true }) : refuse(r);
  });

export const reports: H =
  (p, seat, input) => asClient(p, seat, async (s, c) => {
    const span = input.span === "90" ? 90 : 30;
    const r = await p.figures(s, c, span);
    if (!r.ok) return refuse(r);
    const v = r.value;
    return give(Reports, { today: v.today, span: v.span,
      targets: v.targets, posts: v.posts, alarms: v.alarms,
      learning: v.note ? { week: v.note.week, findings:
        v.note.findings } : null });
  });

export const accounts: H = (p, seat) => asClient(p, seat,
  async (s, c) => {
    const r = await p.setup(s, c);
    if (!r.ok) return refuse(r);
    return give(Accounts, { accounts: r.value.connections.map((a) => ({
      platform: a.platform, state: a.state, label: a.label,
      lapsesOn: a.lapsesOn ?? null })), links: r.value.links });
  });

export const messages: H = (p, seat, input) => asClient(p, seat,
  async (s, c) => {
    const [t, chat] = await Promise.all([p.thread(s, c, input.service),
      p.chat(s, c, input.service)]);
    if (!t.ok) return refuse(t);
    const { entries, unread, reply } = t.value;
    return give(Messages, { entries, unread, reply, chat: chat && {
      status: chat.status, ready: chat.ready, notice: chat.notice,
      turns: chat.turns } });
  });

/** One word to the intake chat: the same act the chat page runs. */
export const say = (kind: "reply" | "confirm"): H =>
  (p, seat, input) => asClient(p, seat, async (s, c) => {
    const b = MessageBody.safeParse(input.body);
    if (!b.success) return fail(400, "bad-input", "say something");
    const r = await p.say(s, c, kind, b.data.text, input.service);
    return r.ok ? give(Done, { ok: true }) : fail(409,
      r.code ?? "refused", r.message ?? "that was not accepted");
  });

/** A reply in the thread: to the chat that takes one now, or to the
 * chat the body names when that one takes it. */
export const reply: H = (p, seat, input) => asClient(p, seat,
  async (s, c) => {
    const b = ReplyBody.safeParse(input.body);
    if (!b.success) return fail(400, "bad-input", "say something");
    const t = await p.thread(s, c, input.service);
    if (!t.ok) return refuse(t);
    const to = b.data.chat ? { chat: b.data.chat, job: b.data.job }
      : t.value.reply && { chat: t.value.reply.chat,
        job: t.value.reply.job ?? undefined };
    if (!to) return fail(409, "not-open",
      "no chat takes a reply just now");
    const r = await p.reply(s, c, to, b.data.text, input.service);
    return r.ok ? give(Done, { ok: true }) : fail(409, r.code,
      r.message);
  });

export const read: H = (p, seat) => asClient(p, seat, async (s, c) => {
  const r = await p.markThreadRead(s, c);
  return r.ok ? give(Marked, { ok: true, marked: r.value.marked })
    : refuse(r);
});

export const notes: H = (p, seat) => asClient(p, seat, async (s, c) => {
  const r = await p.notes(s, c);
  return r.ok ? give(Notes, r.value) : refuse(r);
});

/** A device says yes: always for the seat's own client. */
export const pushSave: H = (p, seat, input) =>
  asClient(p, seat, async (s, c) => {
    const b = PushBody.safeParse(input.body);
    if (!b.success) return fail(400, "bad-input", "the device is wrong");
    const r = await p.pushSave(s, c, b.data);
    return r.ok ? give(PushSaved, { ok: true, id: r.value.id })
      : refuse(r);
  });

export const pushRemove: H = (p, seat, input) =>
  asClient(p, seat, async (s, c) => {
    const r = await p.pushRemove(s, c, input.id ?? "");
    return r.ok ? give(Done, { ok: true }) : refuse(r);
  });

export const pushKey: H = (p, seat) => asClient(p, seat, async () => {
  const key = await p.pushKey();
  return key ? give(PushKey, { key })
    : fail(503, "push-off", "notifications are not switched on");
});

export const notifications: H = (p, seat) => asClient(p, seat,
  async (s, c) => {
    const r = await p.inbox(s, c);
    return r.ok ? give(Notifications, r.value) : refuse(r);
  });

export const notificationsRead: H = (p, seat) => asClient(p, seat,
  async (s, c) => {
    const r = await p.markRead(s, c);
    return r.ok ? give(Done, { ok: true }) : refuse(r);
  });

/** The concept previews of one order of the seat's own client. */
export const concepts: H = (p, seat, input) => asClient(p, seat,
  async (s, c) => {
    const r = await p.concepts(s, c, String(input.id ?? ""));
    if (!r.ok) return refuse(r);
    const v = r.value;
    const state = v.pick ? "picked" as const
      : v.more === "asked" ? "more-asked" as const
        : v.concepts.length > 0 ? "ready" as const : "none" as const;
    return give(Concepts, { ...v, state });
  });

/** What the owner confirms on this order: the brief, then the page. */
export const confirmView: H = (p, seat, input) => asClient(p, seat,
  async (s, c) => {
    const r = await p.confirmView(s, c, String(input.id ?? ""));
    return r.ok ? give(OwnerConfirm, r.value) : refuse(r);
  });

/** The owner's typed word on one step. The port refuses anyone but the
 * client's owner; the flow judges the word and logs the act. */
export const confirmSign = (step: "brief" | "readback"): H =>
  (p, seat, input) => asClient(p, seat, async (s, c) => {
    const b = ConfirmBody.safeParse(input.body);
    if (!b.success) return fail(400, "bad-input", "type the word");
    const r = await p.confirmSign(s, c, String(input.id ?? ""), step,
      b.data.word);
    return r.ok ? give(Done, { ok: true }) : refuse(r);
  });

/** The client's own pick. The port refuses anyone but the client's
 * owner; the filed record names the client as the actor. */
export const pickConcept: H = (p, seat, input) => asClient(p, seat,
  async (s, c) => {
    const b = PickBody.safeParse(input.body);
    if (!b.success) return fail(400, "bad-input", "pick one concept");
    const r = await p.pickConcept(s, c, String(input.id ?? ""),
      { concept: b.data.concept, comments: b.data.comments ?? "" });
    return r.ok ? give(Done, { ok: true }) : refuse(r);
  });

/** The confirmed brief read back, and the one click to approve it. */
export const brief: H = (p, seat, input) => asClient(p, seat,
  async (s, c) => {
  const r = await p.brief(s, c, input.service);
  return r.ok ? give(Brief, r.value) : refuse(r);
});

export const approveBrief: H = (p, seat, input) => asClient(p, seat,
  async (s, c) => {
    const r = await p.say(s, c, "approve", "", input.service);
    return r.ok ? give(Done, { ok: true }) : fail(409,
      r.code ?? "refused", r.message ?? "that was not accepted");
  });

/** "None of these": one more set of five, once for an order. */
export const moreConcepts: H = (p, seat, input) => asClient(p, seat,
  async (s, c) => {
    const b = MoreBody.safeParse(input.body);
    if (!b.success) return fail(400, "bad-input", "the words are wrong");
    const r = await p.moreConcepts(s, c, String(input.id ?? ""),
      b.data.why ?? "");
    return r.ok ? give(Done, { ok: true }) : refuse(r);
  });

/** The support form, prefilled with the client's e-mail and orders. */
export const supportForm: H = (p, seat) => asClient(p, seat,
  async (s, c) => {
    const [a, o] = await Promise.all([p.account(s, c), p.orders(s, c)]);
    if (!a.ok) return refuse(a);
    return give(SupportForm, { email: a.value?.email ?? "",
      topics: SupportTopic.options,
      orders: o.ok ? o.value.map((x) => x.id) : [] });
  });

/** A complaint or related matter, filed for the seat's own client; the
 * e-mail is the client's own, never taken from the request. */
export const supportFile: H = (p, seat, input) => asClient(p, seat,
  async (s, c) => {
    const b = SupportBody.safeParse(input.body);
    if (!b.success) return fail(400, "bad-input", "the form is wrong");
    const [a, o] = await Promise.all([p.account(s, c), p.orders(s, c)]);
    if (!a.ok) return refuse(a);
    const order = b.data.order || undefined;
    if (order && !(o.ok && o.value.some((x) => x.id === order))) {
      return fail(400, "bad-input", "that order is not yours");
    }
    const r = await p.fileSupport(s, c, { topic: b.data.topic,
      email: a.value?.email ?? "", order, message: b.data.message,
      lang: b.data.lang ?? "en" });
    return r.ok ? give(SupportFiled, { ok: true, ref: r.value.ref })
      : refuse(r);
  });

/** The concept chat so far. */
export const conceptChat: H = (p, seat, input) => asClient(p, seat,
  async (s, c) => {
    const r = await p.conceptChat(s, c, String(input.id ?? ""));
    return r.ok ? give(ConceptChat, r.value) : refuse(r);
  });

/** One word to the account manager about the concepts. */
export const sayConcepts: H = (p, seat, input) => asClient(p, seat,
  async (s, c) => {
    const b = MessageBody.safeParse(input.body);
    if (!b.success) return fail(400, "bad-input", "say something");
    const r = await p.sayConcepts(s, c, String(input.id ?? ""),
      b.data.text);
    return r.ok ? give(ConceptSaid, { say: r.value.say,
      adjusted: r.value.adjustment !== undefined }) : refuse(r);
  });
