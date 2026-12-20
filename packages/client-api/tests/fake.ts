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

export const fakePorts = (): ClientApiPorts & { said: string[];
  devices: { id: string; client: string; sub: unknown }[] } => {
  const said: string[] = [];
  const devices: { id: string; client: string; sub: unknown }[] = [];
  const guard = <T>(f: (c: string) => T) =>
    async (seat: ApiSeat, c: string) => mine(seat, c) ? ok(f(c)) : deny;
  return { said, devices,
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
