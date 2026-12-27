// The website concept screen on the client's front, walked while the
// site is not yet built (rival-gap unit rv-front-walk; see
// front-walk.test.ts for the walk as a whole).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, startApp } from "../../apps/web/tests/e2e/kit";
import { jobWorld } from "../../apps/web/tests/job-world";
import { payOrder, seedConceptDoc, seedPreviews }
  from "../../apps/web/tests/concept-seed";
import { ARABIC } from "./kit";
import {
  as, shot, fits, arabic, loaded, allLoaded, opened, has, stop, front,
  WEB,
} from "./front-walk-kit";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("a website concept screen while the site is not yet built", () => {
  let job = "";
  beforeAll(async () => {
    delete (globalThis as { __mubin?: unknown }).__mubin;
    process.chdir(WEB);
    const w = await jobWorld();
    job = w.job;
    await seedPreviews(w.kit, w.job);
    await seedConceptDoc(w.kit, w.job);
    await payOrder(w.kit, w.orderId);
    const folder = process.env["MARKETING_RUN_FOLDER"] as string;
    await w.kit.close();
    delete (globalThis as { __mubin?: unknown }).__mubin;
    await wait(1_500);
    front.app = await startApp(folder, 3182);
    front.browser = await chromium.launch();
  }, 240_000);
  afterAll(async () => { await front.browser?.close(); stop(); });

  it("shows the five concept pictures, no staging link yet, in both "
    + "languages", async () => {
    const { p, ctx } = await as("owner");
    const text = await opened(p, `/client/job/${job}/concepts`);
    expect(await has(p, "input[name=concept]")).toBe(5);
    await allLoaded(p);
    const seen = await loaded(p);
    expect(seen.length).toBeGreaterThanOrEqual(5);
    expect(seen.every(Boolean)).toBe(true);
    expect(text.length).toBeGreaterThan(40);
    await shot(p, "concepts-en");
    await opened(p, `/client/job/${job}`);
    expect(await has(p, "[data-testid=staging]")).toBe(0);
    await shot(p, "job-building-en");
    await arabic(p);
    expect(ARABIC.test(await opened(p, `/client/job/${job}/concepts`)))
      .toBe(true);
    expect(await fits(p)).toBe(true);
    await shot(p, "concepts-ar");
    await ctx.close();
  }, 180_000);
});
