// The shared first-shot gate of the host (LEDGER 4eb): the media
// package's gate, given the three things only a host holds: the rule
// table for the model a spec names, the client's asset locks, and the
// best route of each kind (4db). Every paid call passes it, in the
// tools and in the media adapters, because both take the one gate.
import {
  checkRules, createFirstShot, latest, RULES_TABLE,
  type FirstShotDeps, type FirstShotGate, type Registry,
  type RulesRequest,
} from "@payroll/marketing-media-gen";
import type { MarketingPorts, ShotSpec } from "@payroll/marketing/marketing";
import type { KeyValue } from "@payroll/marketing-watch";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "_")
  .replace(/^_|_$/g, "");

/** The settings a spec's size line states: a resolution, a ratio, a
 * length in seconds. Whatever it does not state is not sent. */
function fieldsOf(size: string | undefined): RulesRequest["fields"] {
  const t = size ?? "";
  const res = /\b(480p|720p|1080p|4k)\b/i.exec(t)?.[1]?.toLowerCase();
  const ratio = /\b\d{1,2}:\d{1,2}\b/.exec(t)?.[0];
  const secs = /\b(\d{1,3})\s*s(?:ec(?:onds?)?)?\b/i.exec(t)?.[1];
  return { ...(res ? { resolution: res } : {}),
    ...(ratio ? { ratio } : {}),
    ...(secs ? { duration: Number(secs) } : {}) };
}

/** The rule request of a film spec, where the rule table has the model;
 * undefined for everything else (a picture, a voice, an unknown model). */
export function rulesOf(s: ShotSpec): RulesRequest | undefined {
  if (!s.kind.startsWith("film-")) return undefined;
  const m = RULES_TABLE.find((r) => r.id === norm(s.model));
  if (!m) return undefined;
  const modes = Object.keys(m.modes);
  const mode = s.kind === "film-from-still" && modes.includes("i2v")
    ? "i2v" : modes.includes("t2v") ? "t2v"
      : modes.includes("generate") ? "generate" : undefined;
  if (!mode) return undefined;
  return { model: m.id, mode, media: { images: s.references.length },
    fields: fieldsOf(s.size) ?? {} };
}

/** The best model of a kind (4db, 4pc): a shot's still is Nano
 * Banana 3 (4zm: the model goes by picture kind).
 * A film's model is one of two by what the clip needs (the rule of
 * org/gen-models.json and hf-routing.ts), which the gate checks as the
 * allow-list, not as one best row. */
export function bestOf(s: ShotSpec):
{ provider: string; model: string } | undefined {
  return s.kind === "picture" ? { provider: "fal",
    model: "nano_banana_3" } : undefined;
}

/** The lock book: each client's registry, kept in the database and read
 * into memory before a gate looks at it (the gate itself is sync). */
export function lockBook(kv: KeyValue) {
  const seen = new Map<string, Registry>();
  return {
    /** Reads the client's registry; call before `admit`. */
    async load(client: string): Promise<void> {
      const v = await kv.get(client);
      seen.set(client, v ? JSON.parse(v) as Registry : []);
    },
    /** Stores a new registry for a client. */
    async save(client: string, reg: Registry): Promise<void> {
      await kv.put(client, JSON.stringify(reg));
      seen.set(client, reg);
    },
    get: (client: string) => seen.get(client),
  };
}
export type LockBook = ReturnType<typeof lockBook>;

/** The signed client brief of each client, read from the Store before
 * a gate looks at it (4bt): the id of the newest `client-brief` that is
 * signed off or released. A client with none has no brief id, so no
 * paid job runs for it. */
export function briefBook(store: MarketingPorts["store"]) {
  const seen = new Map<string, string>();
  return {
    async load(client: string): Promise<void> {
      const r = await store.list(client, "document", (d) =>
        d.envelope.artifact === "client-brief"
        && (d.envelope.status === "signed-off"
          || d.envelope.status === "released"));
      if (!r.ok) throw new Error(`briefs not read: ${r.message}`);
      const v = r.records.map((x) => x.record)
        .sort((a, b) => a.envelope.version - b.envelope.version).pop();
      if (v) seen.set(client, `${client}/${v.jobNumber ?? "-"}/`
        + `client-brief-v${v.envelope.version}`);
      else seen.delete(client);
    },
    get: (client: string) => seen.get(client),
  };
}

/** What a host may add to its gate: the Store that holds the signed
 * briefs, and (for a test only) the gate state, brief and clearance. */
export type HostShotExtras = { store?: MarketingPorts["store"];
  deps?: Pick<FirstShotDeps, "gateOpen" | "brief" | "clearance"> };

/** The shots of a spec for the lock gate: each reference that is a
 * registered asset, by the kind the registry gives it. A reference that
 * names no asset is a file and is not a lock matter. */
function locksOf(book: LockBook, client: string, s: ShotSpec) {
  const registry = book.get(client);
  if (!registry) return undefined;
  const of = (kind: string) => s.references.filter((r) =>
    latest(registry, r)?.kind === kind);
  const shot = { id: s.piece, prompt: s.prompt, seconds: 0,
    characters: of("character"), products: of("product") };
  const place = of("place")[0];
  return { registry, shots: [{ ...shot, ...(place ? { place } : {}) }] };
}

/** The rule check, in words, that a spec would meet: free. */
export const ruleWords = (s: ShotSpec): string[] => {
  const q = rulesOf(s);
  const v = q ? checkRules(q) : undefined;
  return v && !v.ok ? v.breaks.map((b) => `rule ${b.rule}: ${b.said}`)
    : [];
};

/** The host's gate: the media package's, with the host's checks, and
 * the client's locks and signed brief read before each admission. The
 * gate itself stays closed until the owner opens `org/gate.json`. */
export function hostFirstShot(book: LockBook,
  written4k?: FirstShotDeps["written4k"],
  more: HostShotExtras = {}): FirstShotGate {
  const briefs = more.store ? briefBook(more.store) : undefined;
  const deps: FirstShotDeps = { rules: rulesOf, best: bestOf,
    locks: (client, s) => locksOf(book, client, s),
    ...(briefs ? { brief: (c: string) => briefs.get(c) } : {}),
    ...(written4k ? { written4k } : {}), ...(more.deps ?? {}) };
  const gate = createFirstShot(deps);
  return { ...gate, admit: async (client, spec) => {
    await book.load(client);
    await briefs?.load(client);
    return gate.admit(client, spec);
  } };
}
