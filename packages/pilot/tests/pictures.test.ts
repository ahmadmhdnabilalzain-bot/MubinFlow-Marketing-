import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingMemoryFiles } from "@payroll/marketing/marketing";
import { openPilot } from "../src/host";
import { withPictures } from "../src/pictures";
import { ROOT, tempRun } from "./kit";

const clock = { now: async () => ({ ok: true as const,
  instant: "2026-12-06T09:00:00.000Z" }),
localDate: async () => ({ ok: true as const, date: "2026-12-06" }) };
const png = new Uint8Array([137, 80, 78, 71, 1, 2, 3]);

async function rig(output: unknown, ok = true) {
  const files = marketingMemoryFiles(clock);
  const put = await files.put("c1", { purpose: "evidence", bytes: png,
    extension: "png" });
  if (!put.ok) throw new Error(put.message);
  const out = JSON.parse(JSON.stringify(output).replace("REF", put.ref));
  const inner = { forRun: () => ({ call: async () => ok
    ? { ok: true as const, output: out }
    : { ok: false as const, code: "refused" as const, message: "no" } }) };
  const folder = tempRun();
  const host = withPictures(inner, files, folder).forRun({
    client: "c1" } as never);
  return { host, folder };
}

describe("the pictures of a look", () => {
  it("are written to the run folder and listed as images", async () => {
    const { host } = await rig({ pictures: [{ ref: "REF" }] });
    const r: any = await host.call("site_look", {});
    expect(r.output.images).toHaveLength(1);
    const i = r.output.images[0];
    expect(i.mediaType).toBe("image/png");
    expect([...readFileSync(i.path)]).toEqual([...png]);
  });
  it("are not made for another tool, or for a refusal", async () => {
    const a = await rig({ pictures: [{ ref: "REF" }] });
    expect(((await a.host.call("artifact_read", {})) as any).output.images)
      .toBeUndefined();
    const b = await rig({}, false);
    expect(((await b.host.call("site_look", {})) as any).ok).toBe(false);
  });
  it("skip a ref the client's files do not hold", async () => {
    const { host } = await rig({ pictures: [{ ref: "c1/evidence/"
      + "0".repeat(24) + ".png" }, { ref: "c1/evidence/x.exe" }] });
    expect(((await host.call("site_look", {})) as any).output.images)
      .toEqual([]);
  });
});

describe("the pilot's site viewer", () => {
  it("is the browser's; false is the off form", async () => {
    const off = await openPilot({ folder: tempRun(), root: ROOT,
      site: false, media: false, viewer: false });
    if (!off.ok) throw new Error(off.message);
    const r: any = await off.pilot.ports.site.look("c1", {
      address: "https://a.example/", view: "desktop", allowed: [] });
    expect(r.code).toBe("not-connected");
    expect(existsSync(off.pilot.folder)).toBe(true);
    await off.pilot.close();
  }, 30_000);
});
