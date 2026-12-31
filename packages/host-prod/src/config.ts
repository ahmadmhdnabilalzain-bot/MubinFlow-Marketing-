// The configuration of the production host: data, nothing else. It
// names where the database is, which parts are switched on, and the
// NAMES of the secrets and of the environment variables that hold
// them. A value of a secret is never in it. `parseConfig` checks it;
// `buildHost` (build.ts) turns it into the host.
import { MarketingAgentId } from "@payroll/contract";
import { z } from "zod";

/** The models the app may run on: the agents' own pair. */
const PAIR = [SONNET, OPUS] as const;
import { WorkspaceConfigSchema } from "./workspace-config";
import { SONNET, OPUS }
  from "../../../tools/lib/claude-pair.mjs";

/** The seven platform connectors, by the name of their package. */
export const CONNECTORS = ["meta", "tiktok", "youtube", "gbp",
  "linkedin", "snapchat", "x", "threads", "google-ads"] as const;
export type ConnectorId = (typeof CONNECTORS)[number];

/** A name for a secret: lower-case words, as the vault keeps them. */
const Name = z.string().regex(/^[a-z][a-z0-9-]{1,59}$/);
/** The name of an environment variable. */
const EnvName = z.string().regex(/^[A-Z][A-Z0-9_]{1,63}$/);

/** `on: false` is "off"; `on: true` with a secret that is not stored
 * is "not connected": both answer by name, never by silence. */
const Switch = z.strictObject({ on: z.boolean().default(false) });

const App = z.strictObject({
  idSecret: Name, secretSecret: Name }).optional();

const Platform = Switch.extend({
  /** The operator's application (id and secret) for sign-in. */
  app: App,
  /** TikTok only: the advertising (API for Business) application, for
   * its own sign-in. */
  adsApp: App,
  /** Looks a file up against its delivery profile before any upload. */
  checkFiles: z.boolean().default(true),
});

const Vendor = Switch.extend({ keySecret: Name.optional() });

const KindRow = z.strictObject({
  kind: z.string().min(1).max(40),
  priority: z.number().int().min(0).max(9),
  /** Units of this kind running at once for one client. */
  perClient: z.number().int().min(1).max(50),
  /** Who is told when a unit of this kind is out of tries; `agent-run`
   * names none: the task has its own agent. */
  agent: MarketingAgentId.optional(),
  /** Each run redoes all the job's work, so its next run that ends well
   * closes the row of one that stopped. */
  standing: z.boolean().optional(),
});

export const HostConfigSchema = z.strictObject({
  /** The web developer's site workspace; off when absent. */
  workspace: WorkspaceConfigSchema.optional(),
  /** Where the jobs' folders are on disk (LEDGER 4ki). A step that can
   * make a paid call is metered by its job and step (LEDGER 4la). */
  jobs: z.strictObject({ root: z.string().min(1) }).optional(),
  /** A name for this deployment, shown on the operator's screen. */
  name: z.string().min(1).max(60).default("marketing"),
  database: z.strictObject({
    /** The variable that holds the database address. */
    urlEnv: EnvName.default("DATABASE_URL"),
    poolMax: z.number().int().min(2).max(100).default(10),
    /** The variable that holds the master key of client tokens. */
    secretsKeyEnv: EnvName.default("MARKETING_SECRETS_KEY"),
    /** Turns row-level isolation on (the roles are the deployment's). */
    isolation: z.boolean().default(true),
  }).default({ urlEnv: "DATABASE_URL", poolMax: 10, isolation: true,
    secretsKeyEnv: "MARKETING_SECRETS_KEY" }),
  objects: z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("database") }),
    z.strictObject({ kind: z.literal("s3"), endpoint: z.string(),
      bucket: z.string(), region: z.string(),
      keyIdSecret: Name, secretKeySecret: Name }),
  ]).default({ kind: "database" }),
  /** Who the operator's own secrets are sealed for. */
  holder: z.string().regex(/^[a-z][a-z0-9-]{1,39}$/).default("operator"),
  /** Each named secret and the variable that holds its value. */
  secrets: z.record(Name, EnvName).default({}),
  connectors: z.strictObject(Object.fromEntries(CONNECTORS.map((c) =>
    [c, Platform.optional()]))).default({}),
  vendors: z.strictObject({
    /** The agents' model: the metered interface when its key opens. */
    model: Vendor.extend({ tier: z.enum(["start", "build", "scale"])
      .default("start"), name: z.enum(PAIR).default(SONNET) })
      .default({ on: false, tier: "start", name: SONNET }),
    media: z.strictObject({ google: Vendor.optional(),
      fal: Vendor.optional(),
      /** `musicPlanInPlace`: the plan covers client music. */
      elevenlabs: Vendor.extend({ musicPlanInPlace: z.boolean()
        .optional() }).optional(),
      /** Our own RunPod studio worker: site films and Blender shots.
       * The endpoint id is the operator's, not the repository's. */
      runpod: Vendor.extend({
        endpointId: z.string().regex(/^[A-Za-z0-9_-]{4,64}$/).optional(),
        /** Measured GPU seconds a Blender frame takes. */
        secondsPerFrame: z.number().positive().max(3600).optional(),
        /** The samples that frame time was measured at. */
        samplesMeasured: z.number().int().positive().max(4096).optional(),
        /** Send 3D shots to the worker's Blender. Off if absent. */
        blenderShots: z.boolean().default(false),
        /** Most one Blender render may cost, in US dollars. */
        blenderMaxUsd: z.number().positive().max(100).default(1),
      }).optional() }).default({}),
    publicProvider: Vendor.default({ on: false }),
    google: Vendor.default({ on: false }),
    stripe: Switch.extend({ keySecret: Name.optional(),
      webhookSecret: Name.optional() }).default({ on: false }),
    /** The scheduling and campaigns service's connector (LEDGER 5di):
     * the agency's one key, by the name of its secret. `live` is off
     * until the owner turns it on: while off, nothing that posts or
     * spends is sent. `agencyAccountIds` are accounts of ours that must
     * never be a target. */
    zernio: Switch.extend({ keySecret: Name.optional(),
      live: z.boolean().default(false),
      agencyAccountIds: z.array(z.string().min(1)).default([]) })
      .default({ on: false, live: false, agencyAccountIds: [] }),
  }).default({ model: { on: false, tier: "start",
    name: SONNET }, media: {},
  publicProvider: { on: false }, google: { on: false },
  stripe: { on: false },
  zernio: { on: false, live: false, agencyAccountIds: [] } }),
  /** Site set-up: host access and integration keys are the client's,
   * sealed by the secure form; the operator names only the login of
   * the protected staging copy. */
  site: Switch.extend({ reviewUserSecret: Name.optional(),
    reviewPassSecret: Name.optional() }).default({ on: false }),
  /** The table of kinds, priorities and caps: data, not code. */
  kinds: z.array(KindRow).optional(),
  queue: z.strictObject({
    leaseMs: z.number().int().min(1000).default(120_000),
    dailyBudgetMicros: z.number().int().min(0).default(20_000_000),
    /** What one agent run reserves of the day's budget before it starts
     * (its ceiling); data, to follow the model's measured cost. */
    runCeilingMicros: z.number().int().min(1).default(5_000_000),
    /** Units one process runs at once. A unit waiting for a vendor
     * holds its place, so this follows the vendors' in-flight limits
     * (docs/plan/capacity.md): 16 a process, two processes for 50
     * clients. */
    slots: z.number().int().min(1).max(64).default(16),
    /** Where nothing else waits within its caps, one client may run
     * this many units at once: a big order uses idle slots and gives
     * them back at once. Unset: three quarters of `slots`. 0: the caps
     * are hard. Over three quarters of `slots` is refused, so that a
     * new client never waits for a lent place. */
    lendClient: z.number().int().min(0).max(64).optional(),
    idleMs: z.number().int().min(50).default(2000),
    /** How long a caller waits for a run to leave the queue before it
     * records "not started" (the run stays queued). */
    runWaitMs: z.number().int().min(1000).default(30 * 60_000),
    /** A walk places its runs in the queue and goes on without waiting
     * for them; a later pass keeps what they made. Off: a walk waits. */
    background: z.boolean().default(false),
  }).default({ leaseMs: 120_000, dailyBudgetMicros: 20_000_000,
    runCeilingMicros: 5_000_000, slots: 16, idleMs: 2000,
    runWaitMs: 30 * 60_000, background: false }),
  notifier: z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("off") }),
    z.strictObject({ kind: z.literal("scripted") }),
    z.strictObject({ kind: z.literal("webhook"),
      urlSecret: Name, keySecret: Name.optional() }),
  ]).default({ kind: "off" }),
  /** Finishing engines by id (`draft` is the FFmpeg one). */
  finishing: z.strictObject({
    /** `blender` (the default final), `resolve` (only where a Resolve
     * session is given), `draft` (FFmpeg: drafts and stills only). */
    engines: z.array(z.enum(["blender", "resolve", "draft"]))
      .default(["blender", "draft"]),
    /** The engine that makes a final; the first professional one on. */
    final: z.enum(["blender", "resolve"]).default("blender"),
  }).default({ engines: ["blender", "draft"], final: "blender" }),
  /** The application's public origin, from which each connector's
   * return address `<origin>/client/connect/<connector>/return` is
   * derived and handed to its sign-in as the one allowed address. */
  app: z.strictObject({ origin: z.url().refine((u) =>
    new URL(u).protocol === "https:" || new URL(u).hostname === "localhost",
  { message: "https, or localhost for local use" }) }).optional(),
  /** One health address for each process. */
  health: z.strictObject({ appPort: z.number().int().default(3001),
    workerPort: z.number().int().default(3002) })
    .default({ appPort: 3001, workerPort: 3002 }),
});

export type HostConfig = z.infer<typeof HostConfigSchema>;

/** What a person writes: the defaults are filled by `parseConfig`. */
export type HostConfigInput = z.input<typeof HostConfigSchema>;

/** The kinds of unit the product queues, with their priorities and
 * caps. A configuration may replace the table. */
export const DEFAULT_KINDS: readonly z.infer<typeof KindRow>[] = [
  { kind: "agent-run", priority: 3, perClient: 6 },
  { kind: "due-action", priority: 6, perClient: 4,
    agent: "project-manager", standing: true },
  { kind: "daily-read", priority: 1, perClient: 2,
    agent: "marketing-analyst" },
  { kind: "post-read", priority: 1, perClient: 2,
    agent: "marketing-analyst" },
  { kind: "alarm-pass", priority: 3, perClient: 1,
    agent: "account-manager", standing: true },
  { kind: "alert-pass", priority: 3, perClient: 1,
    agent: "operations-manager", standing: true },
  { kind: "grant-renewal", priority: 3, perClient: 2,
    agent: "client-onboarding" },
  { kind: "payment-callback", priority: 6, perClient: 2,
    agent: "account-manager" },
  { kind: "website-order-start", priority: 6, perClient: 2,
    agent: "project-manager" },
  // pictures, takes and joins of one order go side by side (W-CAPACITY)
  { kind: "finish-act", priority: 3, perClient: 6,
    agent: "film-editor" },
  { kind: "profile-study", priority: 3, perClient: 2,
    agent: "social-media-manager" },
  { kind: "social-post", priority: 6, perClient: 2,
    agent: "social-media-manager" },
];

/** The one agent of a unit: its task's for an `agent-run`, else its
 * kind's row (the configuration's, or the default table's); undefined
 * where neither names one. */
export function agentOfUnit(u: { kind: string; payload?: unknown },
  kinds: typeof DEFAULT_KINDS = DEFAULT_KINDS): string | undefined {
  if (u.kind === "agent-run") {
    return (u.payload as { task?: { agent?: string } } | null | undefined)
      ?.task?.agent;
  }
  const of = (rows: typeof DEFAULT_KINDS) =>
    rows.find((k) => k.kind === u.kind)?.agent;
  return of(kinds) ?? of(DEFAULT_KINDS);
}

/** What a unit does, named the same at each try: what its payload names,
 * else its key without the try; a standing job's is the kind itself. */
export function workOfUnit(u: { kind: string; payload?: unknown;
  id?: string; uniqueKey?: string | null },
kinds: typeof DEFAULT_KINDS = DEFAULT_KINDS): string {
  const p = (u.payload ?? {}) as Record<string, unknown>;
  const id = (of: unknown) => (of as { id?: unknown } | undefined)?.id;
  const named = [p.action, p.post, p.order, id(p.task), id(p.job),
    p.platform].filter((x) => typeof x === "string");
  if (named.length) {
    return [...named, p.mark, p.day].filter(Boolean).join(".");
  }
  const standing = (rows: typeof DEFAULT_KINDS) =>
    rows.find((k) => k.kind === u.kind)?.standing;
  if (standing(kinds) ?? standing(DEFAULT_KINDS)) return "all";
  return u.uniqueKey?.replace(/:(r|try:)\d+$/, "") ?? u.id ?? "all";
}

/** Most a client may be lent: three quarters of the slots. */
export const lendMax = (slots: number): number => Math.floor(slots * 0.75);

/** Checks a configuration; says plainly what is wrong. */
export function parseConfig(raw: unknown):
  { ok: true; config: HostConfig } | { ok: false; message: string } {
  const r = HostConfigSchema.safeParse(raw);
  if (!r.success) return { ok: false, message: r.error.issues.map((i) =>
    `${i.path.join(".") || "config"}: ${i.message}`).join("; ") };
  const q = r.data.queue;
  if ((q.lendClient ?? 0) > lendMax(q.slots)) {
    return { ok: false, message: `queue.lendClient: ${q.lendClient} is `
      + `over three quarters of the ${q.slots} slots; a new client would `
      + "wait for a lent place" };
  }
  const names = new Set(Object.keys(r.data.secrets));
  const used = usedSecrets(r.data).filter((n) => !names.has(n));
  if (used.length > 0) return { ok: false, message: "a secret is named "
    + `but has no variable: ${[...new Set(used)].join(", ")}` };
  return { ok: true, config: r.data };
}

/** Every secret name the switched-on parts use. */
export function usedSecrets(c: HostConfig): string[] {
  const v = c.vendors;
  const out: (string | undefined)[] = [];
  for (const id of CONNECTORS) {
    const p = c.connectors[id];
    if (p?.on) out.push(p.app?.idSecret, p.app?.secretSecret,
      p.adsApp?.idSecret, p.adsApp?.secretSecret);
  }
  for (const x of [v.model, v.publicProvider, v.google,
    ...Object.values(v.media)]) if (x?.on) out.push(x.keySecret);
  if (v.stripe.on) out.push(v.stripe.keySecret, v.stripe.webhookSecret);
  if (v.zernio.on) out.push(v.zernio.keySecret);
  if (c.site.on) out.push(c.site.reviewUserSecret,
    c.site.reviewPassSecret);
  if (c.objects.kind === "s3") out.push(c.objects.keyIdSecret,
    c.objects.secretKeySecret);
  if (c.notifier.kind === "webhook") out.push(c.notifier.urlSecret,
    c.notifier.keySecret);
  return out.filter((x): x is string => x !== undefined);
}

/** A connector's return address, or undefined with no origin. */
export function returnAddress(c: HostConfig, id: ConnectorId):
string | undefined {
  return c.app ? `${new URL(c.app.origin).origin}/client/connect/${id}`
    + "/return" : undefined;
}
