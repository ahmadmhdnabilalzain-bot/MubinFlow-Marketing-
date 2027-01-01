// One look at the task list: send the day's digest once, and raise
// each overdue or at-risk cause once, through the watch's own book
// and notifiers. A failed send is retried on later passes (up to the
// same three tries) without raising again.
import type { Alert, AlertBook, SendState } from "./alerts";
import type { Notifier } from "./notifier";
import type { DigestRules, TaskPort } from "./digest-types";
import { DEFAULT_DIGEST_RULES } from "./digest-types";
import { causeFor, classify } from "./digest-rules";
import { digestAlert, inDubai } from "./digest-build";

const MAX_ATTEMPTS = 3;

async function send(a: Alert, ns: readonly Notifier[]): Promise<Alert> {
  const sends: Record<string, SendState> = { ...a.sends };
  for (const n of ns) {
    const was = sends[n.name];
    if (was && (was.state !== "failed" || was.attempts >= MAX_ATTEMPTS)) {
      continue;
    }
    const r = await n.send(a);
    const attempts = (was?.attempts ?? 0) + 1;
    sends[n.name] = r.ok ? { state: "sent", attempts }
      : { state: r.refused ? "refused" : "failed", attempts,
        detail: r.reason };
  }
  return { ...a, sends };
}

export type DigestOptions = {
  port: TaskPort; book: AlertBook; notifiers: readonly Notifier[];
  rules?: DigestRules; now: () => string;
  /** Hour of the day in Dubai from which the digest may go; default 0. */
  digestFromHour?: number;
};
export type DigestResult =
  | { ok: true; digest: Alert | null; raised: Alert[] }
  | { ok: false; code: string; message: string };

async function settle(book: AlertBook, a: Alert,
  ns: readonly Notifier[]): Promise<Alert> {
  const next = await send(a, ns);
  await book.put(next);
  return next;
}

async function retryUnsent(o: DigestOptions, skip: Set<string>) {
  for (const a of await o.book.list()) {
    const mine = a.id.startsWith("digest/") || a.id.startsWith("task/");
    if (!mine || skip.has(a.id)) continue;
    const next = await send(a, o.notifiers);
    if (JSON.stringify(next.sends) !== JSON.stringify(a.sends)) {
      await o.book.put(next);
    }
  }
}

export async function digestPass(o: DigestOptions): Promise<DigestResult> {
  const at = o.now();
  const r = await o.port.read(at);
  if (!r.ok) return { ok: false, code: r.code, message: r.message };
  const items = classify(r.tasks, at, o.rules ?? DEFAULT_DIGEST_RULES);
  const raised: Alert[] = [];
  for (const i of items) {
    const c = causeFor(i);
    if (await o.book.get(c.key)) continue;
    raised.push(await settle(o.book, { id: c.key, rule: c.rule,
      agent: "project-manager",
      severity: c.severity, subject: c.subject, client: c.client,
      message: c.message, raisedAt: at, sends: {} }, o.notifiers));
  }
  const d = digestAlert(r.tasks, items, at);
  const hour = inDubai(at).getUTCHours();
  let digest: Alert | null = null;
  if (hour >= (o.digestFromHour ?? 0) && !(await o.book.get(d.id))) {
    digest = await settle(o.book, d, o.notifiers);
  }
  const fresh = [...raised, ...(digest ? [digest] : [])];
  await retryUnsent(o, new Set(fresh.map((a) => a.id)));
  return { ok: true, digest, raised };
}

