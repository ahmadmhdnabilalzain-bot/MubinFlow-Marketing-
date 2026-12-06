import { describe, expect, it } from "vitest";
import { CLIENT, PERIOD, approveAsClient, m2aRig } from "./m2a-kit";

/** The scripted walk of a bilingual client with no identity, from its
 * signed brief to where only a person can go on. */
async function walkFromTheBrief() {
  const r = await m2aRig();
  const p: any = await r.ports.store.get(CLIENT, "profile", CLIENT);
  expect(p.record.languages).toContain("ar");
  const sw: any = await r.ports.store.get(CLIENT, "switch", CLIENT);
  await r.ports.store.replace(CLIENT, "switch", { ...sw.record,
    planApproved: true, pauses: [], level: 1, review: "on" }, sw.version);
  const order: string[] = []; const stopped: string[] = [];
  const orch = r.make();
  for (let i = 0; i < 40; i += 1) {
    const w: any = await orch.runClient({ client: CLIENT, period: PERIOD });
    if (!w.ok) throw new Error(w.message);
    for (const x of w.walk.ran) order.push(`${x.step} ${x.artifact}`);
    for (const s of w.walk.stopped) stopped.push(s.task);
    const ask = w.walk.waiting.filter((s: any) => s.kind === "client-approve");
    if (ask.length === 0 && w.walk.ran.length === 0) break;
    if (ask.length > 0) await approveAsClient(r, ask);
  }
  const tasks: any = await r.ports.store.list(CLIENT, "task");
  const blocked = tasks.records.map((t: any) => t.record)
    .filter((t: any) => t.state === "blocked" || t.state === "failed");
  return { order, stopped, blocked };
}

describe("the walk of a bilingual client with no identity", () => {
  it("goes brief, research, strategy, sheet, guidelines, calendar",
    async () => {
    const { order, stopped, blocked } = await walkFromTheBrief();
    const at = (s: string) => order.indexOf(s);
    const chain = ["start research-dossier", "start marketing-strategy",
      "sign-off marketing-strategy", "start arabic-brand-sheet",
      "sign-off arabic-brand-sheet", "start brand-guidelines",
      "sign-off brand-guidelines", "start content-calendar"];
    chain.forEach((s) => expect(at(s), s).toBeGreaterThanOrEqual(0));
    expect(chain.map(at)).toEqual([...chain.map(at)].sort((a, b) => a - b));
    expect(stopped).toEqual([]);
    expect(blocked).toEqual([]);
  }, 120_000);
});
