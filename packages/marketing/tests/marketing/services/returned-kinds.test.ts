// Every kind a client can send back reaches its maker, or one row with
// the client's words reaches the account manager. Never neither.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { MarketingArtifactId } from "@payroll/contract";
import { marketingLifecycleRow } from "@payroll/engine/marketing";
import { CLIENT, PERIOD, m2aRig, storeDoc } from "./m2a-kit";

const KINDS = (MarketingArtifactId.options as readonly string[]).filter(
  (a) => (marketingLifecycleRow(a as never)?.clientApproval ?? "none")
    !== "none");
const WORDS = "please change the second line";

async function returned(artifact: string) {
  const r = await m2aRig({ script: () => ({ calls: [] }) });
  // the rig may hold one already: then that one is sent back
  await storeDoc(r, artifact, 1, "changes-requested").catch(async () => {
    const l = await r.ports.store.list(CLIENT, "document",
      (d) => d.envelope.artifact === artifact);
    const { record, version } = (l.ok ? l.records : [])[0]!;
    const { signOff: _s, approval: _a, clientApproval: _c, release: _r,
      ...envelope } = record.envelope;
    const w = await r.ports.store.replace(CLIENT, "document", { ...record,
      envelope: { ...envelope, status: "changes-requested" } }, version);
    if (!w.ok) throw new Error(w.message);
  });
  const all = await r.ports.store.list(CLIENT, "document");
  const doc = (all.ok ? all.records : []).map((x) => x.record)
    .find((d) => d.envelope.artifact === artifact)!;
  const w = await r.ports.store.create(CLIENT, "client-change", {
    id: randomUUID(), client: CLIENT, by: { userId: "u-owner-1",
      name: "Sam Owner", role: "client-owner" }, about: { type: "document",
      artifact, version: doc.envelope.version,
      ...doc.key ? { key: doc.key } : {},
      ...doc.period ? { period: doc.period } : {} }, wordsData: WORDS,
    at: "2026-12-06T09:00:00.000Z" } as never);
  if (!w.ok) throw new Error(w.message);
  const orch = r.make({});
  await orch.runClient({ client: CLIENT, period: PERIOD });
  await orch.runClient({ client: CLIENT, period: PERIOD });
  const tasks = await r.ports.store.list(CLIENT, "task", (t) =>
    t.artifact === artifact && t.step === "submit");
  const rows = await r.ports.store.list(CLIENT, "alarm",
    (a) => a.subject.startsWith("unmade "));
  return { makers: tasks.ok ? tasks.records.length : 0,
    rows: rows.ok ? rows.records.map((x) => x.record) : [] };
}

describe("a returned document is never left with nobody", () => {
  it("covers every kind the client approves", () => {
    expect(KINDS.length).toBeGreaterThan(15);
  });
  it.each(KINDS)("%s: its maker, or one row with the words", async (kind) => {
    const { makers, rows } = await returned(kind);
    if (makers) return expect(rows).toEqual([]);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.words).toBe(WORDS);
    expect(rows[0]!.owner).toBe("account-manager");
  }, 60_000);
});
