// What a pass of the finish needs before it is made: each pass is a
// document of the roster, and the tool refuses a pass whose earlier
// pass is not signed. The rows are data; the lifecycle's own table
// says the same of the documents.
import { marketingMine, marketingThisPeriod } from "./piece-work";
import type { MarketingToolEnv } from "./toolhost-types";
import { marketingToolNo } from "./toolhost-types";
import { makeKit } from "./toolhost-make-view";
import type { FinishAct } from "./finish-types";

const SIGNED = ["signed-off", "released"];

type Need = { artifact: string; signed: boolean };

/** The documents of the piece each act needs, and how far on. */
export const MARKETING_FINISH_NEEDS: Record<FinishAct, readonly Need[]> = {
  conform: [{ artifact: "production-plan", signed: true }],
  grade: [{ artifact: "rough-cut", signed: true }],
  mix: [{ artifact: "rough-cut", signed: true }],
  composite: [{ artifact: "production-plan", signed: false },
    { artifact: "rough-cut", signed: true }],
  export: [{ artifact: "rough-cut", signed: true },
    { artifact: "grade-pass", signed: false },
    { artifact: "sound-pass", signed: false }],
  // the picture is exported inside the task that makes the design,
  // before the design is signed: the signed plan is the gate
  "export-picture": [{ artifact: "production-plan", signed: true }],
};

async function latest(env: MarketingToolEnv, artifact: string,
  piece: string) {
  const { run, ports } = env;
  const l = await ports.store.list(run.client, "document", (d) =>
    d.envelope.artifact === artifact && d.key === piece);
  if (!l.ok) return l;
  const docs = (await marketingMine(ports.store, run.client, piece,
    marketingThisPeriod(l.records.map((r) => r.record), run.task.period),
    run.task))
    .sort((a, b) => b.envelope.version - a.envelope.version);
  return { ok: true as const, doc: docs[0] };
}

/** A generated piece's film is made of what the reviewer accepted:
 * the generation plan is signed and every asset of it is accepted. */
async function generated(env: MarketingToolEnv, piece: string) {
  const { run } = env;
  const g = await latest(env, "generation-plan", piece);
  if (!g.ok) return marketingToolNo("store-failed", g.message);
  if (!g.doc) return null;
  if (!SIGNED.includes(g.doc.envelope.status)) {
    return marketingToolNo("not-ready", "the piece's generation plan is "
      + "not signed off");
  }
  const assets = (g.doc.body as { assets?: { id: string }[] })
    .assets ?? [];
  const rows = await makeKit(env).attempts.list(run.client, piece);
  const open = assets.filter((a) => !rows.some((r) =>
    r.asset === a.id && r.state === "accepted"));
  return open.length === 0 ? null : marketingToolNo("not-ready",
    `assets not yet accepted: ${open.map((a) => a.id).join(", ")}`);
}

/** The refusal of an act whose earlier pass is not there or not
 * signed, or null. */
export async function marketingFinishGate(env: MarketingToolEnv,
  act: FinishAct, piece: string) {
  for (const n of MARKETING_FINISH_NEEDS[act]) {
    const d = await latest(env, n.artifact, piece);
    if (!d.ok) return marketingToolNo("store-failed", d.message);
    if (!d.doc) return marketingToolNo("not-ready", `the piece has no `
      + `${n.artifact} yet`);
    if (n.signed && !SIGNED.includes(d.doc.envelope.status)) {
      return marketingToolNo("not-ready", `the ${n.artifact} is `
        + `${d.doc.envelope.status}: a pass needs it signed off`);
    }
  }
  if (act === "composite") return planned(env, piece);
  return act === "conform" ? generated(env, piece) : null;
}

/** A composite act is made only where the production plan declares
 * compositing for the piece; otherwise it is not planned. */
async function planned(env: MarketingToolEnv, piece: string) {
  const p = await latest(env, "production-plan", piece);
  if (!p.ok) return marketingToolNo("store-failed", p.message);
  const declares = (p.doc?.body as { piece?: { declares?: string[] } })
    ?.piece?.declares ?? [];
  return declares.includes("piece-needs-compositing") ? null
    : marketingToolNo("not-ready", "not planned: the production plan "
      + "does not declare compositing for this piece");
}
