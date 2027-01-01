// An alert is a record raised by a rule for one cause. The book keeps
// every alert by its cause key, so a cause is raised once; sending is
// retried (a little) without raising again.
import type { MarketingAgentId }
  from "../../contract/src/marketing-org";
import type { Cause, Rule, Severity } from "./rules";
import { DEFAULT_RULES, evaluate } from "./rules";
import type { Notifier } from "./notifier";
import type { HealthPort } from "./types";

export type SendState = { state: "sent" | "failed" | "refused";
  attempts: number; detail?: string };

export type Alert = {
  /** The cause key: one alert for one cause, for good. */
  id: string; rule: string; severity: Severity; subject: string;
  /** Whose it is; an alert stored before alerts named one has none. */
  agent: MarketingAgentId;
  client: string | null; message: string; raisedAt: string;
  sends: Record<string, SendState>;
};

export interface AlertBook {
  get(id: string): Promise<Alert | undefined>;
  put(a: Alert): Promise<void>;
  list(): Promise<Alert[]>;
}

export function memoryBook(): AlertBook {
  const m = new Map<string, Alert>();
  return { get: async (id) => m.get(id),
    put: async (a) => { m.set(a.id, structuredClone(a)); },
    list: async () => [...m.values()].map((a) => structuredClone(a))
      .sort((a, b) => b.raisedAt.localeCompare(a.raisedAt)) };
}

/** What a host's own store must offer for alerts to outlive a restart. */
export interface KeyValue {
  get(key: string): Promise<string | undefined>;
  put(key: string, value: string): Promise<void>;
  keys(prefix: string): Promise<string[]>;
}

export function kvBook(kv: KeyValue): AlertBook {
  const k = (id: string) => `alert/${id}`;
  return {
    async get(id) {
      const v = await kv.get(k(id));
      return v === undefined ? undefined : JSON.parse(v) as Alert;
    },
    put: (a) => kv.put(k(a.id), JSON.stringify(a)),
    async list() {
      const rows = await Promise.all((await kv.keys("alert/"))
        .map((x) => kv.get(x)));
      return rows.flatMap((v) => v === undefined ? []
        : [JSON.parse(v) as Alert])
        .sort((a, b) => b.raisedAt.localeCompare(a.raisedAt));
    },
  };
}

const MAX_ATTEMPTS = 3;

async function deliver(a: Alert, ns: readonly Notifier[]): Promise<Alert> {
  const sends = { ...a.sends };
  for (const n of ns) {
    const was = sends[n.name];
    if (was && (was.state === "sent" || was.state === "refused"
      || was.attempts >= MAX_ATTEMPTS)) continue;
    const r = await n.send(a);
    const attempts = (was?.attempts ?? 0) + 1;
    sends[n.name] = r.ok ? { state: "sent", attempts }
      : { state: r.refused ? "refused" : "failed", attempts,
        detail: r.reason };
  }
  return { ...a, sends };
}

export type PassOptions = {
  port: HealthPort; book: AlertBook; notifiers: readonly Notifier[];
  rules?: readonly Rule[]; now: () => string;
};
export type PassResult =
  | { ok: true; raised: Alert[]; causes: number }
  | { ok: false; code: string; message: string };

const fresh = (c: Cause, at: string): Alert => ({ id: c.key,
  rule: c.rule, agent: c.agent, severity: c.severity, subject: c.subject,
  client: c.client, message: c.message, raisedAt: at, sends: {} });

/** One look: read health, raise what is new, send, retry the unsent. */
export async function watchPass(o: PassOptions): Promise<PassResult> {
  const at = o.now();
  const h = await o.port.read(at);
  if (!h.ok) return { ok: false, code: h.code, message: h.message };
  const raised: Alert[] = [];
  const causes = evaluate(h.snapshot, o.rules ?? DEFAULT_RULES);
  for (const c of causes) {
    if (await o.book.get(c.key)) continue;
    const a = await deliver(fresh(c, at), o.notifiers);
    await o.book.put(a);
    raised.push(a);
  }
  for (const a of await o.book.list()) {
    if (raised.some((r) => r.id === a.id)) continue;
    const next = await deliver(a, o.notifiers);
    if (JSON.stringify(next.sends) !== JSON.stringify(a.sends)) {
      await o.book.put(next);
    }
  }
  return { ok: true, raised, causes: causes.length };
}
