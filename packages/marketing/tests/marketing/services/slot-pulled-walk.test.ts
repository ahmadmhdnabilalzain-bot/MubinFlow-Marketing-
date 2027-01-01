// A pulled slot opens no task in the real step loop; its neighbour does.
import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingOrchestrator, marketingScriptedClassifier,
} from "../../../src/marketing";
import { createCited } from "./inputs-kit";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";
import { document } from "./people-kit";
import { marketingToolHost } from "./pointed-host";
import { calendarBody, put } from "./w1-kit";

async function release(r: any) {
  const l = await r.ports.store.list(CLIENT, "document");
  for (const { record: d } of l.records) {
    if (!["content-calendar", "marketing-strategy", "brand-guidelines"]
      .includes(d.envelope.artifact)) continue;
    const got = l.records.find((x: any) => x.record === d);
    const date = d.envelope.date;
    const w = await r.ports.store.replace(CLIENT, "document", { ...d,
      envelope: { ...d.envelope, status: "released", clientApproval: {
        name: "Sam Owner", role: "founder", date, proof: "signed in" },
      release: { by: "Sam Owner", date, level: 1 } } }, got.version);
    expect(w).toMatchObject({ ok: true });
  }
}

async function keysAfterWalk(status: string) {
  const r: any = await m2aRig();
  for (const a of ["marketing-strategy", "content-pillars",
    "research-dossier", "brand-guidelines", "arabic-brand-sheet",
    "measurement-plan", "budget-allocation", "creative-direction"]) {
    await put(r, a, "signed-off");
  }
  const body = JSON.parse(JSON.stringify(calendarBody())
    .replaceAll("202702", "202612").replaceAll("2027-02", "2026-12"));
  body["postAssetsAndApprovals"][0].publishStatus = status;
  await put(r, "content-calendar", "signed-off", { body });
  await release(r);
  for (const n of ["001", "002"]) {
    const d: any = document("copy-deliverable", CLIENT, {});
    const { signOff: _, ...envelope } = d.envelope;
    expect(await createCited(r.ports.store, CLIENT, { ...d,
      envelope: { ...envelope, status: "draft" },
      key: `rim-202612-${n}`, period: PERIOD } as never))
      .toMatchObject({ ok: true });
  }
  const tools = marketingToolHost(r.ports, marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) }), {});
  const orch = marketingOrchestrator(r.ports, { run:
    r.host.capabilities.run, tools, meter: r.meter }, {});
  for (let n = 0; n < 3; n += 1) {
    await orch.runClient({ client: CLIENT, period: PERIOD });
  }
  const l = await r.ports.store.list(CLIENT, "task");
  return new Set(l.records.map((x: any) => x.record.key));
}

describe("the step loop and a pulled slot", () => {
  it.each([["planned", true], ["pulled", false]])(
    "where the first slot is %s", async (status, opened) => {
      const keys = await keysAfterWalk(status);
      expect(keys.has("rim-202612-001")).toBe(opened);
      expect(keys.has("rim-202612-002")).toBe(true);
    });
});
