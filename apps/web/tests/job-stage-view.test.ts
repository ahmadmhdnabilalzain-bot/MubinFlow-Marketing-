import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { jobOf } from "../src/server/data/mine-job";
import { CLIENT, jobWorld } from "./job-world";
import { seedBuild } from "./job-stage-view";
import { payByEvent } from "./pay-by-event";

// The job page's stage, private link and quality check come from the
// job's own records, never from anything typed.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld({ list: true }); }, 120_000);
vi.setConfig({ testTimeout: 60_000 });
afterAll(async () => { await w?.kit.close(); });
const view = async () => {
  const r = await jobOf(w.owner, CLIENT, w.job);
  if (!r.ok) throw new Error(r.message);
  return r.value;
};

describe("the job view's progress", () => {
  it("waits at the first stage while the order is unpaid", async () => {
    const v = await view();
    expect(v.stage.now).toBe("paid");
    expect(v.staging).toBeNull();
    expect(v.quality).toBeNull();
  });
  it("is building once paid with every document in", async () => {
    await payByEvent(w.w, CLIENT, w.orderId);
    const v = await view();
    expect(v.stage.now).toBe("building");
    expect(v.stage.progress.left).toBe(43);
    expect(v.stage.progress.current).toBe("building");
    expect(JSON.stringify(v.stage)).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
  it("is checking when the build exists but its check is not signed",
    async () => {
      await seedBuild(w.kit, w.job, { status: "draft" });
      const v = await view();
      expect(v.stage.now).toBe("checking");
      expect(v.quality).toBeNull();
      expect(v.staging?.url).toBe("https://staging.zahra.example");
      expect(v.staging?.pages.map((p) => p.lang)).toEqual(["en", "ar"]);
    });
});

describe("with a signed check", () => {
  it("is ready for the client and lists what passed", async () => {
    await seedBuild(w.kit, w.job, { qaOnly: true });
    const v = await view();
    expect(v.stage.now).toBe("ready");
    expect(v.quality?.length).toBeGreaterThan(2);
  });
});
