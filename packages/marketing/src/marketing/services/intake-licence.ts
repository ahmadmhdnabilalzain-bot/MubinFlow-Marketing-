// The trade licence: its activities, read as text, go to the engine
// with the operator's table; the answer is kept on the client's profile.
// Unsure and unreadable are kept as regulated. A change from regulated
// to not regulated waits for the operator.
import type { MarketingSigner } from "@payroll/contract";
import { marketingRegulatedFromLicence } from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse } from "../ports";
import {
  marketingAuditNow, marketingDoor, marketingKeyedId, marketingNow,
  marketingTellOperator,
} from "./common";
import { marketingIntakeFiles } from "./intake-attach";
import { MarketingIntakeLicenceIn } from "./intake-input";
import { marketingIntakeActivities } from "./intake-text";
import {
  MARKETING_INTAKE_ROLES, type MarketingIntakeAnswer,
  type MarketingIntakePorts, type MarketingIntakeSettings,
} from "./intake-types";

/** What the licence came to. */
export type MarketingIntakeVerdict =
  "regulated" | "prohibited" | "not-regulated" | "unsure";

/** The answer a licence gives. `applied` says whether the profile
 * now holds it; `tableVersion` is null when no table was read. */
export type MarketingIntakeLicenceAnswer = {
  verdict: MarketingIntakeVerdict; regulated: boolean;
  applied: boolean; waitingFor: "operator" | null;
  tableVersion: number | null; sectors: string[]; material: string | null;
};

async function readTable(s: MarketingIntakeSettings): Promise<unknown> {
  try {
    return s.table ? await s.table() : null;
  } catch {
    return null;
  }
}

function judge(activities: string[], table: unknown) {
  const v = marketingRegulatedFromLicence({ activities, table });
  const version = (table as { version?: unknown } | null)?.version;
  return v.ok
    ? { verdict: v.overall, sectors: v.sectors,
      version: typeof version === "number" ? version : null }
    : { verdict: "unsure" as const, sectors: [] as string[],
      version: null };
}

/** Reads a licence file and keeps the answer on the profile. */
export async function marketingIntakeLicence(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, input: unknown,
): Promise<MarketingIntakeAnswer<MarketingIntakeLicenceAnswer>> {
  const d = marketingDoor(MarketingIntakeLicenceIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const who = await ports.identity.require(i.session, i.client,
    MARKETING_INTAKE_ROLES);
  if (!who.ok) return who;
  const profile = await ports.store.get(i.client, "profile", i.client);
  if (!profile.ok) {
    return marketingRefuse("no-profile", "the profile is not set up yet");
  }
  const r = await marketingIntakeFiles(ports, s, i.client, who.signer,
    [{ purpose: "licence", ref: i.ref }]);
  if (!r.ok) return r;
  const f = r.files[0];
  if (!f || f.reason === "not-found") {
    return marketingRefuse("file-not-found", "no such file");
  }
  const table = await readTable(s);
  const out = f.status === "refused" ? { verdict: "unsure" as const,
    sectors: [] as string[], version: null }
    : judge(marketingIntakeActivities(f.text), table);
  return keepAnswer(ports, i, who.signer, f.material ?? null, out);
}

type Judged = ReturnType<typeof judge>;

async function keepAnswer(
  ports: MarketingIntakePorts,
  i: { client: string; ref: string; confirmSession?: string | undefined },
  signer: MarketingSigner,
  material: string | null, j: Judged,
): Promise<MarketingIntakeAnswer<MarketingIntakeLicenceAnswer>> {
  const regulated = j.verdict !== "not-regulated";
  const base = { verdict: j.verdict, regulated, tableVersion: j.version,
    sectors: j.sectors, material };
  const key = marketingKeyedId("licence", i.client, i.ref, j.verdict,
    String(j.version));
  let by = signer;
  if (!regulated && i.confirmSession) {
    const c = await ports.identity.require(i.confirmSession, i.client,
      ["operator"]);
    if (c.ok) by = c.signer;
  }
  const now = await marketingNow(ports);
  if (!now.ok) return marketingRefuse("no-clock", now.message);
  const done = await ports.store.transaction(i.client, async (tx) => {
    const p = await tx.get(i.client, "profile", i.client);
    if (!p.ok) return marketingRefuse("no-profile", p.message);
    const held = p.record.regulated;
    // The cautious answer stands until the operator confirms a change.
    if (held.value && !regulated && by.role !== "operator") {
      return marketingOk({ applied: false });
    }
    if (held.value === regulated && held.source === "licence-activity") {
      return marketingOk({ applied: true });
    }
    const w = await tx.replace(i.client, "profile", { ...p.record,
      regulated: { value: regulated, source: "licence-activity" } },
    p.version);
    return w.ok ? marketingOk({ applied: true })
      : marketingRefuse("store-failed", w.message);
  });
  if (!done.ok) {
    return marketingRefuse(done.code === "no-profile" ? "no-profile"
      : "store-failed", done.message);
  }
  const applied = (done as { applied: boolean }).applied;
  await after(ports, i.client, base, applied, key, by, material);
  return marketingOk({ ...base, applied,
    waitingFor: applied ? null : "operator" as const });
}

async function after(
  ports: MarketingIntakePorts, client: string,
  a: { verdict: MarketingIntakeVerdict }, applied: boolean, key: string,
  by: MarketingSigner, material: string | null,
): Promise<void> {
  const about = material ? [material] : ["licence"];
  if (!applied) {
    await marketingTellOperator(ports, client,
      ["confirm-not-regulated", ...about], `confirm:${key}`);
    return;
  }
  await marketingAuditNow(ports, client, { kind: "signer", signer: by },
    "setting", [material ?? marketingKeyedId("licence", client)],
    `regulated:${key}`);
  if (a.verdict === "prohibited") {
    // contract: missing. No field says paid advertising has stopped; the
    // operator is told, and the profile holds the cautious flag.
    await marketingTellOperator(ports, client,
      ["licence-prohibited", ...about], `prohibited:${key}`);
  }
}
