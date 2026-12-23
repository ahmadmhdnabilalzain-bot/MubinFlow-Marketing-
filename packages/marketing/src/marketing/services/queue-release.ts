// A person's release of the exact action: stored against its id and
// the hash of its payload as read now, in one transaction, by the
// signed-in person of the kind the engine asked for.
import {
  MarketingRelease, type MarketingAction, type MarketingSigner,
} from "@payroll/contract";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingAllowByRelease } from "./queue-allow";
import { marketingAsked, marketingJudge } from "./queue-judge";
import { marketingPayloadOf } from "./queue-payload";
import {
  marketingActRefuse, marketingPersonKind, type MarketingActAnswer,
  type MarketingActPorts,
} from "./queue-types";

/** What one release gesture is made of. */
export type MarketingReleaseArgs = {
  client: string; signer: MarketingSigner; now: string;
  screen: "queue" | "batch";
  pairs: readonly { action: string; hash: string }[];
  /** The automated checks (gate.ts) run before a release is stored:
   * a refusal here means the piece is not released. */
  gate?: (actions: MarketingAction[]) => Promise<
    { ok: true } | { ok: false; message: string }>;
};
type Pair = MarketingReleaseArgs["pairs"][number];
const OPEN = ["stored", "held"];

async function loadActions(s: MarketingStoreOps, a: MarketingReleaseArgs):
  Promise<MarketingActAnswer<{ actions: MarketingAction[] }>> {
  const actions: MarketingAction[] = [];
  for (const p of a.pairs) {
    const got = await s.get(a.client, "action", p.action);
    if (!got.ok) return marketingActRefuse("not-found", "no such action");
    const x = got.record;
    if (x.client !== a.client) {
      return marketingActRefuse("not-this-client", "another client's");
    }
    const read = await marketingPayloadOf(s, x);
    if (!read.ok) return read;
    if (read.carried.hash !== p.hash) {
      return marketingActRefuse("hash-changed",
        "the action changed after it was shown");
    }
    if (!OPEN.includes(x.state)) {
      return marketingActRefuse("action-closed",
        "it is being carried out, or closed");
    }
    if (x.notAfter !== undefined && Date.parse(x.notAfter)
      < Date.parse(a.now)) {
      return marketingActRefuse("expired", "its latest time has passed");
    }
    actions.push(x);
  }
  return marketingOk({ actions });
}

function releaseOf(a: MarketingReleaseArgs, p: Pair,
  mine: MarketingRelease[]): { record: MarketingRelease; fresh: boolean } {
  const same = mine.filter((r) => r.by.userId === a.signer.userId
    && r.actions.some((x) => x.action === p.action
      && x.payloadHash === p.hash));
  const live = same.find((r) => r.withdrawnAt === undefined);
  if (live) return { record: live, fresh: false };
  return { fresh: true, record: MarketingRelease.parse({
    id: marketingKeyedId("release", a.client, a.signer.userId, a.screen,
      p.action, p.hash, String(same.length)),
    client: a.client, by: a.signer,
    personKind: marketingPersonKind(a.signer), screen: a.screen,
    actions: [{ action: p.action, payloadHash: p.hash }], at: a.now }) };
}

/** The held actions the engine would let go alone: something held them
 * (a flag, flags that could not be read), so a person's release does. */
function heldAlone(actions: MarketingAction[],
  judged: readonly { action: string; answer: { ok: boolean } }[]) {
  return new Set(judged.filter((j) => j.answer.ok
    && actions.some((x) => x.id === j.action && x.state === "held"))
    .map((j) => j.action));
}

async function asked(s: MarketingStoreOps,
  ports: Pick<MarketingActPorts, "clock">, a: MarketingReleaseArgs,
  actions: MarketingAction[]): Promise<MarketingActAnswer<object>> {
  const first = await marketingJudge(s, ports, a.client, actions, []);
  if (!first.ok) return first;
  const held = heldAlone(actions, first.judged);
  for (const j of first.judged) {
    // held for a person though its class goes alone: the operator's
    if (held.has(j.action)) {
      if (marketingPersonKind(a.signer) !== "operator") {
        return marketingActRefuse("wrong-person",
          "another kind of person is asked for this action");
      }
      continue;
    }
    const persons = marketingAsked(j.answer);
    if (!persons) {
      return j.answer.ok ? marketingActRefuse("not-asked",
        "no person's release is asked for this action")
        : marketingActRefuse("rule-refused",
          `${j.answer.code}: ${j.answer.message}`);
    }
    if (!persons.includes(marketingPersonKind(a.signer)!)) {
      return marketingActRefuse("wrong-person",
        "another kind of person is asked for this action");
    }
  }
  return marketingOk();
}

async function enough(s: MarketingStoreOps,
  ports: Pick<MarketingActPorts, "clock">, a: MarketingReleaseArgs,
  actions: MarketingAction[], all: MarketingRelease[]):
  Promise<MarketingActAnswer<{ released: string[] }>> {
  const second = await marketingJudge(s, ports, a.client, actions, all);
  if (!second.ok) return second;
  const released: string[] = [];
  const held = heldAlone(actions, second.judged);
  for (const j of second.judged) {
    if (j.answer.ok && (j.answer.via === "release" || held.has(j.action))) {
      released.push(j.action);
    }
    const more = marketingAsked(j.answer);
    const waits = more !== null && more.length > 1
      && j.answer.ok === false && j.answer.code === "no-release";
    if (!j.answer.ok && !waits) {
      return marketingActRefuse("rule-refused",
        `${j.answer.code}: ${j.answer.message}`);
    }
  }
  return marketingOk({ released });
}

async function keepAll(s: MarketingStoreOps, client: string,
  made: MarketingRelease[]): Promise<MarketingActAnswer<object>> {
  for (const r of made) {
    const w = await s.create(client, "release", r);
    if (!w.ok && w.code !== "exists") {
      return marketingActRefuse("store-failed", w.message);
    }
  }
  return marketingOk();
}

/** Stores a release for each action, all or none. Runs inside the
 * caller's transaction. */
export async function marketingReleaseStep(
  s: MarketingStoreOps, ports: Pick<MarketingActPorts, "clock">,
  a: MarketingReleaseArgs,
): Promise<MarketingActAnswer<{ releases: MarketingRelease[];
  fresh: string[] }>> {
  const loaded = await loadActions(s, a);
  if (!loaded.ok) return loaded;
  const g = await a.gate?.(loaded.actions);
  if (g && !g.ok) return marketingActRefuse("rule-refused", g.message);
  const q = await asked(s, ports, a, loaded.actions);
  if (!q.ok) return q;
  const list = await s.list(a.client, "release");
  if (!list.ok) return marketingActRefuse("store-failed", list.message);
  const all = list.records.map((x) => x.record);
  const made = a.pairs.map((p) => releaseOf(a, p, all));
  const live = all.filter((r) => r.withdrawnAt === undefined);
  const now = made.filter((m) => m.fresh).map((m) => m.record);
  const ok = await enough(s, ports, a, loaded.actions, [...live, ...now]);
  if (!ok.ok) return ok;
  const kept = await keepAll(s, a.client, now);
  if (!kept.ok) return kept;
  const allowed = await marketingAllowByRelease(s, a.client, ok.released,
    [...live, ...now]);
  if (!allowed.ok) return allowed;
  return marketingOk({ releases: made.map((m) => m.record),
    fresh: now.map((r) => r.id) });
}
