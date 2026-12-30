// Every post passes two checks before it is sent: the release judgement
// an agent's `release_request` passes, and the flagger. The client's own
// approval of this exact piece answers what asks the client; what asks
// anyone else holds the post: the send ends as refused, which the host
// files for the team (`onStopped`).
import { createHash } from "node:crypto";
import {
  marketingCarriesArabic, marketingDecideAction, marketingLevel,
  type MarketingActionDecision,
} from "@payroll/engine/marketing";
import {
  marketingAttentionHoldOf, marketingFlagger, marketingPolicyDoor,
  marketingScriptedClassifier,
  type MarketingPorts,
} from "@payroll/marketing/marketing";
import { signedFilms } from "./film-order";
import type { JobEnv } from "./jobs";

const CLASS = "publish-post-made-after-calendar-release";
const AGENT = "social-media-manager";
type Ports = Pick<MarketingPorts, "store" | "clock" | "audit" | "notify">;

export type PostToRelease = { client: string; order: string; piece: string;
  platform: string; words: string; fingerprint: string;
  how: "client-signed-in" | "silence"; at: string;
  /** The SHA-256 of each film the post sends. */
  films: readonly string[] };

/** A lower-case id of the post as it now stands: the same file, the same
 * flags and the same notice. */
function idOf(x: PostToRelease): string {
  const h = createHash("sha256").update([x.client, x.order, x.piece,
    x.platform, x.fingerprint].join("\n")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${
    h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** A read the judgement needs that failed: the queue tries again. */
const unread = (what: string): never => {
  throw new Error(`busy: ${what} cannot be read`);
};

/** The client's facts; null when it has no switch. No settings record
 * means the defaults, as set-up reads it. */
async function factsOf(ports: Ports, client: string) {
  const [sw, st, day, states] = await Promise.all([
    ports.store.get(client, "switch", client),
    ports.store.get(client, "settings", client), ports.clock.localDate(),
    ports.store.list(client, "account-state")]);
  if (!sw.ok && sw.code === "not-found") return null;
  if (!sw.ok || (!st.ok && st.code !== "not-found") || !day.ok
    || !states.ok) return unread("the client's records");
  const level = marketingLevel(sw.record);
  if (!level.ok) return unread("the client's level");
  return { level, today: day.date,
    settings: st.ok ? st.record : { replies: null, arabicCheck: true },
    holds: states.records.filter((r) => r.record.restricted)
      .map((r) => r.record.platform) };
}

type Facts = NonNullable<Awaited<ReturnType<typeof factsOf>>>;

async function judge(ports: Ports, x: PostToRelease, f: Facts) {
  const attention = await marketingAttentionHoldOf(ports.store, x.client,
    { type: "calendar-slot", id: x.piece }, x.films);
  return marketingDecideAction({ action: CLASS, agent: AGENT,
    client: x.client, level: f.level.level, today: f.today, flags: [],
    holds: f.holds, ...(attention ? { attentionHold: true } : {}),
    platform: x.platform as never, item: x.piece,
    replies: f.settings.replies,
    arabic: marketingCarriesArabic(x.words),
    arabicCheck: f.settings.arabicCheck,
    // the client has been shown the piece and approved it
    clientReleasedPiece: true });
}

/** Whether the client's approval of the piece answers the judgement: it
 * asks only for the client's own release of this post. */
const answered = (d: MarketingActionDecision) => d.ok
  || d.code === "needs-person" || d.code === "no-record"
  || d.code.startsWith("record-");

/** The flags standing against the post, raised now if need be. */
async function flagsOf(e: JobEnv, x: PostToRelease): Promise<Flag[]> {
  const ports = e.host.ports;
  // a signed approval already answers what would ask the client
  const notify = { ...ports.notify, put: ((client, n) =>
    x.how === "client-signed-in" && n.to.kind !== "operator"
      ? Promise.resolve({ ok: true }) : ports.notify.put(client, n)
  ) as MarketingPorts["notify"]["put"] };
  const flagger = marketingFlagger({ ...ports, notify,
    classifier: marketingScriptedClassifier(() => undefined) });
  const subject = idOf(x);
  const sent = await flagger.flagSend({ client: x.client, subject,
    agent: AGENT });
  const acted = await flagger.flagFacts({ client: x.client, subject,
    subjectType: "action", agent: AGENT, rule: "action", facts: {
      agent: AGENT, classId: CLASS, payloadType: "post", releases: [] } });
  if (!sent.ok || !acted.ok) return unread("the flags");
  return (acted as unknown as { flags: Flag[] }).flags;
}

type Flag = { id: string; person: string };

/** A signed-in client answers a flag that asks the client; silence
 * answers none. */
const cleared = (f: Flag, how: PostToRelease["how"]) =>
  how === "client-signed-in" && f.person === "client";

/** The sector and platform gate over the words: a barred matter always
 * holds; what it wants read, the client's own signed approval has read. */
async function policy(e: JobEnv, x: PostToRelease, today: string) {
  const v = await marketingPolicyDoor(e.host.ports.store, x.client, x.words,
    today);
  if (v.kind === "barred") return ["policy-barred"];
  // a gate that did not run is not one a client can answer
  if (v.kind === "hold" && v.unread) return unread(v.why);
  return v.kind === "hold" && x.how !== "client-signed-in"
    ? ["policy-person"] : [];
}

/** Why the post is held, or nothing when it may be sent. */
export async function postHolds(e: JobEnv, x: PostToRelease):
  Promise<string[]> {
  const f = await factsOf(e.host.ports, x.client);
  if (!f) return ["no-switch"];
  await signedFilms(e, x);
  const d = await judge(e.host.ports, x, f);
  const why = [
    ...(f.level.why?.reason === "paused" ? ["client-paused"] : []),
    ...await policy(e, x, f.today),
    ...(!d.ok && !answered(d) ? [`release-${d.code}`] : []),
    ...(await flagsOf(e, x)).filter((f) => !cleared(f, x.how))
      .map((f) => `flagged-${f.id}`)];
  return why;
}
