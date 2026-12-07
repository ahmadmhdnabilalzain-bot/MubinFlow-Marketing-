// A dossier that said "figures not read" waits for a source: when one
// can read the client's accounts, the engine opens a new version.
import { describe, expect, it } from "vitest";
import { marketingReadView } from "../../../src/marketing";
import {
  marketingStepsOf, marketingTriggers,
} from "../../../src/marketing/services/orchestrator-steps";
import { CLIENT, PERIOD, m2aRig, submission } from "./m2a-kit";
import { put } from "./w1-kit";

const NOT_READ = "figures not read: no source connected";

/** A signed-off dossier whose leaders were found, not read. */
function body(read: boolean) {
  const b: any = submission("research-dossier", 1, "draft").document.body;
  b.competitors.leaders = { field: "cafe, premium, Dubai",
    widened: "no", table: [], notRead: read ? [] : [{
      platform: "instagram", line: NOT_READ }],
    found: [{ name: "Leader 1", foundBy: "web",
      siteShows: "Its own page lists a roast date on each bag" }] };
  return b;
}

async function stepsWith(can: boolean, read = false) {
  const r = await m2aRig();
  await put(r, "research-dossier", "signed-off", { body: body(read) });
  const ports = { ...r.ports, publicFigures: { ...r.ports.publicFigures,
    can: async () => can } };
  const v = await marketingReadView(ports, ports.store, CLIENT, PERIOD);
  if (!v.ok) throw new Error(v.message);
  const trig = await marketingTriggers(ports.store, v.view);
  const s = marketingStepsOf(v.view, trig);
  return { view: v.view, steps: s.ok ? s.steps : [] };
}

const again = (x: { steps: { kind: string; artifact?: string;
  version?: number }[] }) => x.steps.filter((s) => s.kind === "start"
  && s.artifact === "research-dossier" && s.version === 2);

describe("a dossier waiting for a source", () => {
  it("is left alone while no source can read", async () => {
    const x = await stepsWith(false);
    expect(x.view.sourceReady).toBe(false);
    expect(again(x)).toHaveLength(0);
  });
  it("is opened again for the strategist when a source can", async () => {
    const x = await stepsWith(true);
    expect(x.view.sourceReady).toBe(true);
    const s = again(x) as { by?: string }[];
    expect(s).toHaveLength(1);
    expect(s[0]!.by).toBe("marketing-strategist");
  });
  it("is not opened again when it read every platform", async () => {
    const x = await stepsWith(true, true);
    expect(x.view.sourceReady).toBeUndefined();
    expect(again(x)).toHaveLength(0);
  });
});
