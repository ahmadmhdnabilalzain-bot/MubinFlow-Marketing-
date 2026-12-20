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

export const fakePorts = (): ClientApiPorts & { said: string[] } => {
  const said: string[] = [];
  const guard = <T>(f: (c: string) => T) =>
    async (seat: ApiSeat, c: string) => mine(seat, c) ? ok(f(c)) : deny;
  return { said,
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
    markRead: guard(() => ({ marked: 2 })),
    notes: guard(() => ({ where: "Dubai", notes: "hi" })),
  };
};
