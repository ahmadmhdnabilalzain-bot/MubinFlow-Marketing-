// The client is told the logo kit holds a letterhead and a presentation
// (5dj): the order's kit, its gate and its README must hold them.
import { describe, expect, it } from "vitest";
import { logoKitReadme } from "../src/logo-readme";
import { kitFiles, standInMakers, workOf } from "../src/logo-standin";
import { logoEvents, markLogoPaid, openLogoOrder } from "../src/logo-store";
import { memoryRecords } from "../src/records";

const AT = "2026-12-20T06:00:00.000Z";

async function made() {
  const r = memoryRecords();
  await openLogoOrder(r, { client: "c", order: "o", at: AT,
    regulated: true, business: "Demo Bakery" });
  const ev = logoEvents(r);
  await markLogoPaid(r, "c", "o", { paid: true, event: { id: "evt_1",
    amount: 150000, currency: "AED", at: AT } });
  await ev.add("c", "o", { kind: "picked", concept: "c1-1", at: AT });
  return { r, m: standInMakers(r, ev.list) };
}

const PROMISED = ["letterhead/", "deck/"];

describe("the letterhead and presentation the client is promised", () => {
  it("are in the order's kit and its zip", async () => {
    const { r, m } = await made();
    const paths = Object.keys(await kitFiles(r, "c", "o", "c1-1"));
    for (const p of PROMISED) {
      expect(paths.some((x) => x.startsWith(p)), p).toBe(true);
    }
    await m.kit("c", "o");
    await m.deliver("c", "o");
    const zip = (await workOf(r, "c", "o")).zip!.paths;
    for (const p of PROMISED) {
      expect(zip.some((x) => x.startsWith(p)), p).toBe(true);
    }
  });
  it("hold the gate shut when one is missing", async () => {
    for (const p of PROMISED) {
      const { r, m } = await made();
      await m.kit("c", "o");
      const w = await workOf(r, "c", "o");
      const kit = Object.fromEntries(Object.entries(w.kit!)
        .filter(([path]) => !path.startsWith(p)));
      await r.put("logo-work", "c/o", { ...w, kit });
      expect((await m.gates("c", "o")).ok, p).toBe(false);
    }
  });
  it("are explained in the kit's README", () => {
    for (const p of PROMISED) expect(logoKitReadme()).toContain(p);
  });
});
