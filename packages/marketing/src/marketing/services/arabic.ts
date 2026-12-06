// The Arabic check: the check that stands in for the Arabic reader the
// operator does not have. It reads stored facts, asks the engine
// (`marketingArabicReady`) and stores and shows what the engine says.
// It holds no rule: nothing here turns a held piece into a ready one,
// and the script is never given to the Media or Viewer port.
import { z } from "zod";
import {
  MarketingClientId, MarketingId, type MarketingAnalysis,
} from "@payroll/contract";
import {
  marketingCarriesArabic, type MarketingArabicProblem,
} from "@payroll/engine/marketing";
import { marketingRefuse, type MarketingPorts } from "../ports";
import {
  MARKETING_METER_ACTOR, marketingAuditNow, marketingDoor,
  marketingKeyedId, marketingNow, marketingSafely,
} from "./common";
import {
  marketingArabicFacts, type MarketingArabicFacts,
} from "./arabic-facts";
import {
  marketingArabicViewer, type MarketingArabicSettings,
} from "./arabic-input";
import { marketingArabicConfirm } from "./arabic-confirm";
import { marketingArabicSee } from "./arabic-see";

/** The ports the Arabic check is made over, and nothing else. */
export type MarketingArabicPorts = Pick<MarketingPorts, "store"
  | "identity" | "audit" | "notify" | "clock" | "media" | "viewer">;
/** Reads the operator's settings. */
export type MarketingArabicSettingsReader =
  () => Promise<MarketingArabicSettings>;

const Check = z.strictObject({ client: MarketingClientId, piece: MarketingId });

/** Why the Arabic check refused. */
export type MarketingArabicCheckCode = "bad-input" | "card-number-refused"
  | "internal-error" | "no-clock" | "store-failed";

const inside = (message: string) =>
  marketingRefuse("internal-error" as const, message);

function note(code: string, who: MarketingArabicProblem["who"],
  message: string): MarketingArabicProblem {
  return { what: code, who, message };
}

/** What the service itself could not read, named for the report. */
function missing(f: MarketingArabicFacts, s: unknown, speech: boolean) {
  const out: MarketingArabicProblem[] = [];
  const add = (c: string, m: string) => out.push(note(c, "operator", m));
  if (f.sheetState === "unreadable") {
    add("brand-sheet-unreadable", "The released brand sheet cannot be read.");
  }
  if (!speech) return out;
  if (!f.file) add("file-hash-missing", "The file has no stored hash.");
  else if (!f.master) add("file-missing", "The asset has no master file.");
  if (!s) add("settings-unreadable", "The operator's settings are unread.");
  return out;
}

/** Makes the Arabic check, over the ports it needs and nothing else. */
export function marketingArabic(
  ports: MarketingArabicPorts, settings: MarketingArabicSettingsReader,
) {
  const door = <T>(run: (v: unknown) => Promise<T>) =>
    async (raw: unknown) => {
      let copy: unknown;
      try { copy = structuredClone(raw); } catch {
        return marketingRefuse("bad-input" as const, "unreadable input");
      }
      return marketingSafely(() => run(copy) as never, inside) as
        Promise<T>;
    };
  // Only the client and the file's name go out; never the script.
  const analyse = async (c: string, f: MarketingArabicFacts) => {
    if (f.analysis || !f.master) return { a: f.analysis, changed: false };
    try {
      const r = await ports.media.analyse(c, f.master);
      const ok = r.ok && r.analysis.client === c
        && r.analysis.file === f.master;
      return { a: ok ? r.analysis : undefined, changed: ok };
    } catch { return { a: undefined, changed: false }; }
  };
  const listen = async (c: string, f: MarketingArabicFacts,
    x: { a: MarketingAnalysis | undefined; changed: boolean }) => {
    if (!x.a || !f.master || marketingArabicViewer(x.a, f.master)) return x;
    try {
      const r = await ports.viewer.listen(c, f.master);
      if (!r.ok || r.report.file !== f.master) return x;
      return { changed: true, a: { ...x.a, parts: { ...x.a.parts,
        viewerReport: { status: "present" as const, report: r.report } } } };
    } catch { return x; }
  };
  // The operator is told once of what only they can supply.
  const advise = async (c: string, p: string,
    ps: MarketingArabicProblem[]) => {
    const codes = ps.filter((x) => x.who === "operator").map((x) => x.what);
    if (codes.length === 0) return;
    const key = marketingKeyedId("arabic-advice", c, p, ...codes.sort());
    await ports.notify.put(c, { to: { kind: "operator" },
      kind: "operator-advice", refersTo: [p, ...codes.slice(0, 5)],
      idempotencyKey: key }).catch(() => undefined);
  };
  // Each distinct answer is entered once in the client's trail.
  const trail = async (c: string, p: string, r: {
    ready: boolean; problems: unknown[]; fileHash?: string }) => {
    const key = marketingKeyedId("arabic-check-trail", c, p,
      r.fileHash ?? "", String(r.ready),
      ...(r.problems as MarketingArabicProblem[]).map((x) => x.what).sort());
    await marketingAuditNow(ports, c, MARKETING_METER_ACTOR,
      "arabic-check", [p], key).catch(() => undefined);
  };
  const run = async (c: string, p: string) => {
    const first = await marketingArabicFacts(ports.store, c, p);
    const speech = marketingCarriesArabic(first.texts?.speechScriptData);
    const got = speech ? await listen(c, first, await analyse(c, first))
      : { a: undefined, changed: false };
    const now = await marketingNow(ports);
    if (!now.ok) return marketingRefuse("no-clock" as const, now.message);
    const s = await settings().catch(() => undefined);
    return ports.store.transaction(c, async (tx) => {
      const f = await marketingArabicFacts(tx, c, p);
      const same = f.file?.hash === first.file?.hash;
      const a = same ? (got.a ?? f.analysis) : f.analysis;
      return marketingArabicSee(tx, c, p, f, s, a, same && got.changed,
        now.instant, missing(f, s, speech));
    });
  };
  return {
    /** Checks a piece's Arabic and stores one record for each check. */
    check: door(async (raw) => {
      const d = marketingDoor(Check, raw);
      if (!d.ok) return d;
      const r = await run(d.value.client, d.value.piece);
      if (!r.ok) return marketingRefuse("store-failed" as const, r.message);
      const ps = r.problems as MarketingArabicProblem[];
      await advise(d.value.client, d.value.piece, ps);
      if (r.carriesArabic) await trail(d.value.client, d.value.piece, r);
      return r;
    }),
    /** The client's own user confirms the current file. */
    confirm: door((raw) => marketingArabicConfirm(ports, raw)),
  };
}

/** The Arabic check as made. */
export type MarketingArabicCheck = ReturnType<typeof marketingArabic>;
