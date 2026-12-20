// Two clients' worth of fake ports, to prove seat isolation.
import type { ApiSeat, ClientApiPorts } from "../src";

export const seatOf = (client: string | null,
  role = "client-owner"): ApiSeat => ({ session: `s-${client}`,
  signer: { userId: `u-${client}`, name: `Noor ${client}`, role },
  client, reader: role === "operator" ? "operator" : "client" });

const ok = <T>(value: T) => ({ ok: true as const, value });
const mine = (seat: ApiSeat, client: string) => seat.client === client;
const deny = { ok: false as const, code: "not-permitted",
  message: "not your client" };

const data = (c: string) => ({
  order: { id: `ord-${c}`, tier: "lean", state: "paid",
    period: { start: "2026-12-01", end: "2026-12-31" } },
  job: { number: `J-${c}`, order: `ord-${c}`, title: "Website",
    openedAt: "2026-12-02T08:00:00Z" } });

/** The store's clock in the fake: tests move it. */
export const clock = { now: Date.parse("2026-12-20T08:00:00Z") };
const iso = (ms: number) => new Date(ms).toISOString();
const WINDOW = 5 * 60_000;

const five = (c: string) => ["c1", "c2", "c3", "c4", "c5"].map((id) => ({
  id, headline: { en: `Idea ${id}`, ar: "فكرة" },
  image: `/client/job/J-${c}/concepts/image/${id}` }));

const pickRead = (p?: { concept: string; firstAt: number }) => p ? {
  concept: p.concept, comments: "", at: iso(p.firstAt), by: "Noor",
  changeUntil: iso(p.firstAt + WINDOW), secondsLeft: Math.max(0,
    Math.ceil((p.firstAt + WINDOW - clock.now) / 1000)) } : null;

export const fakePorts = (): ClientApiPorts & { said: string[];
  picks: { client: string; actor: string; concept: string;
    firstAt: number }[];
  asked: string[]; signed: string[];
  support: { client: string; email: string;
    topic: string; order?: string | undefined }[];
  devices: { id: string; client: string; sub: unknown }[] } => {
  const said: string[] = [];
  const picks: { client: string; actor: string; concept: string;
    firstAt: number }[] = [];
  const asked: string[] = [];
  const support: { client: string; email: string; topic: string;
    order?: string | undefined }[] = [];
  const devices: { id: string; client: string; sub: unknown }[] = [];
  const guard = <T>(f: (c: string) => T) =>
    async (seat: ApiSeat, c: string) => mine(seat, c) ? ok(f(c)) : deny;
  const signed: string[] = [];
  return { said, picks, asked, devices, support, signed,
    confirmView: async (seat, c, order) => !mine(seat, c) ? deny
      : order !== `ord-${c}` ? { ok: false as const, code: "not-found",
        message: "no such order" }
        : ok({ order, next: signed.includes("brief")
          ? "confirm-readback" as const : "sign-brief" as const,
        brief: signed.includes("brief") ? null
          : { version: 6, since: "2026-12-20T10:58:25+04:00" },
        readBack: signed.includes("brief") ? { status: "awaiting-client",
          lang: "en" as const, en: "page", ar: "صفحة" } : null }),
    confirmSign: async (seat, c, order, step, word) => {
      if (!mine(seat, c) || seat.signer.role !== "client-owner") {
        return deny;
      }
      if (order !== `ord-${c}`) {
        return { ok: false as const, code: "not-found",
          message: "no such order" };
      }
      if (word !== "Confirmed") {
        return { ok: false as const, code: "wrong-word",
          message: "that is not the confirming word" };
      }
      if (step === "readback" && !signed.includes("brief")) {
        return { ok: false as const, code: "not-ready",
          message: "sign the brief first" };
      }
      signed.push(step);
      return ok(true as const);
    },
    fileSupport: async (seat, c, e) => !mine(seat, c) ? deny
      : (support.push({ client: c, email: e.email, topic: e.topic,
        order: e.order }), ok({ ref: `sp-${c}-0001` })),
    concepts: async (seat, c, order) => !mine(seat, c) ? deny
      : order !== `ord-${c}` ? { ok: false as const, code: "not-found",
        message: "no such order" }
        : ok({ order, job: `J-${c}`, concepts: five(c),
          more: asked.includes(c) ? "asked" as const : "available" as const,
          pick: pickRead(picks.find((p) => p.client === c)) }),
    pickConcept: async (seat, c, order, i) => {
      if (!mine(seat, c) || seat.signer.role !== "client-owner") {
        return deny;
      }
      if (order !== `ord-${c}`) {
        return { ok: false as const, code: "not-found",
          message: "no such order" };
      }
      if (!five(c).some((x) => x.id === i.concept)) {
        return { ok: false as const, code: "not-shown",
          message: "not shown" };
      }
      const had = picks.find((p) => p.client === c);
      if (had && clock.now - had.firstAt >= WINDOW) {
        return { ok: false as const, code: "locked",
          message: "locked" };
      }
      if (had) had.concept = i.concept;
      else picks.push({ client: c, actor: "client", concept: i.concept,
        firstAt: clock.now });
      return ok(true as const);
    },
    moreConcepts: async (seat, c, order) => {
      if (!mine(seat, c) || seat.signer.role !== "client-owner") {
        return deny;
      }
      if (order !== `ord-${c}`) {
        return { ok: false as const, code: "not-found",
          message: "no such order" };
      }
      if (asked.includes(c)) {
        return { ok: false as const, code: "already-asked",
          message: "once" };
      }
      asked.push(c);
      return ok(true as const);
    },
    conceptChat: async (seat, c, order) => !mine(seat, c) ? deny
      : order !== `ord-${c}` ? { ok: false as const, code: "not-found",
        message: "no such order" }
        : ok({ turns: said.filter((x) => x.startsWith("concept:")).map(
          (x) => ({ from: "client", text: x.slice(8) })),
        pending: null }),
    sayConcepts: async (seat, c, order, text) => {
      if (!mine(seat, c) || seat.signer.role !== "client-owner") {
        return deny;
      }
      if (order !== `ord-${c}`) {
        return { ok: false as const, code: "not-found",
          message: "no such order" };
      }
      said.push(`concept:${text}`);
      return ok(/yes/i.test(text) ? { say: "Done.", adjustment: 1 }
        : { say: "What is missing for you?" });
    },
    brief: guard(() => ({ state: "ready" as const,
      make: ["A website of five pages"], pages: ["Home", "About"],
      languages: ["English", "Arabic"], vision: "A leader in its city",
      approvedAt: null })),
    account: guard((c) => ({ business: `Biz ${c}`,
      email: `${c}@x.test`, mobile: "+971500000001" })),
    setup: guard(() => ({ steps: { business: true, files: false },
      connections: [{ platform: "instagram", state: "linked",
        label: "@shop" }], links: [] })),
    asks: guard(() => [{}, {}]),
    questions: guard((c) => ({ version: 1, unanswered: 1, groups: [
      { group: "Brand", questions: [{ field: `f-${c}`, ask: "Who?",
        why: "to know", answer: "", waits: [] }] }] })),
    saveAnswers: async (s, c, a) => (said.push(JSON.stringify(a)),
      mine(s, c) ? ok(true as const) : deny),
    figures: guard(() => ({ today: "2026-12-20", span: 30 as const,
      targets: [], posts: [], alarms: [] })),
    orders: guard((c) => [data(c).order]),
    jobs: guard((c) => [data(c).job]),
    history: guard(() => [{ at: "2026-12-02T08:00:00Z", kind: "opened" },
      { at: "2026-12-03T08:00:00Z", kind: "cost" },
      { at: "2026-12-09T08:00:00Z", kind: "delivered" }]),
    chat: async () => ({ status: "open", ready: false, notice: null,
      turns: [{ from: "agent", text: "Hello" }] }),
    say: async (_s, _c, kind, text) => (said.push(`${kind}:${text}`),
      { ok: true }),
    thread: guard((c) => ({ unread: 2, reply: { chat: "intake" as const,
      job: null }, intake: { status: "open", ready: false, notice: null },
    entries: [
      { id: "intake:intake:0", at: "2026-12-01T09:00:00Z",
        kind: "intake" as const, from: "agent" as const,
        text: { en: `Hello ${c}`, ar: `Hello ${c}` }, job: null,
        unread: false, download: null },
      { id: "message:delivery", at: "2026-12-09T09:00:00Z",
        kind: "delivery" as const, from: "system" as const,
        text: { en: "Your site is ready", ar: "موقعك جاهز" },
        job: `J-${c}`, unread: true, download: { job: `J-${c}`,
          version: 1, name: `J-${c}-v1.zip`, bytes: 10,
          sha256: "a".repeat(64),
          url: `/client/messages/download/J-${c}/1` } }] })),
    reply: async (s, c, to, text) => (said.push(`${to.chat}:${text}`),
      mine(s, c) ? ok(true as const) : deny),
    markThreadRead: guard(() => ({ marked: 2 })),
    notes: guard(() => ({ where: "Dubai", notes: "hi" })),
    pushSave: async (seat, c, sub) => {
      if (!mine(seat, c)) return deny;
      const id = `psh-${c}-${devices.length}`;
      devices.push({ id, client: c, sub });
      return ok({ id });
    },
    pushRemove: async (seat, c, id) => {
      const at = devices.findIndex((d) => d.id === id && d.client === c);
      if (!mine(seat, c) || at < 0) return { ok: false as const,
        code: "not-found", message: "no such device" };
      devices.splice(at, 1);
      return ok(true as const);
    },
    pushKey: async () => "BKEY-test",
    inbox: guard((c) => ({ unread: 1, items: [{ id: `n-${c}`,
      kind: "concepts-ready", title: "Your concepts are ready",
      body: "Pick one.", url: "/client/waiting",
      at: "2026-12-20T08:00:00Z", read: false }] })),
    markRead: guard(() => true as const),
  };
};
