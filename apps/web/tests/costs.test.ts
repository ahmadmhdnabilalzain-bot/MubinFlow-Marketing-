import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createCited } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { mkdtempSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { openFileKit } from "../src/server/host-file";
import { costsOf } from "../src/server/data/costs";
import type { HostKit } from "../src/server/kit";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";

let kit: HostKit;
beforeAll(async () => {
  const folder = mkdtempSync(path.join(tmpdir(), "web-costs-"));
  const r = spawnSync("npx", ["tsx", "scripts/make-demo-run.ts", folder],
    { cwd: path.resolve(import.meta.dirname, ".."), encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  const k = await openFileKit(folder);
  if ("error" in k) throw new Error(k.error);
  kit = k;
}, 120_000);
afterAll(async () => { await kit?.close(); });

describe("the operator's cost screen", () => {
  it("shows the cost table by kind and craft, part by part", async () => {
    const r = await costsOf(kit);
    if (!r.ok) throw new Error(r.message);
    const kinds = r.value.rows.map((x) => `${x.kind}/${x.craft}`);
    expect(kinds).toEqual(expect.arrayContaining(["image/single-picture",
      "carousel/carousel", "short-video/film-one-shot"]));
    for (const row of r.value.rows) {
      expect(row.parts.map((p) => p.part).sort()).toEqual(["agents",
        "finishing", "generation", "review", "sound"]);
      expect(row.total).toBe(row.parts.reduce(
        (n, p) => n + (p.micros ?? 0), 0));
      // nothing is measured yet: the setting is in use, and no
      // observed figure stands behind it
      for (const p of row.parts) {
        expect(p.used).toBe("setting");
        expect(p.observed ?? 0).toBe(0);
      }
    }
    expect(r.value.works.map((w) => w.service)).toContain("search");
  });
  it("sums the study and each month for the client, and spreads it",
    async () => {
      // a recommendation with a standard tier: the demo run has none
      const fx = loadFixture("agency-recommendation") as
        { envelope: object; body: object };
      const doc = await createCited(kit.ports.store, "demo-bakery", {
        client: "demo-bakery", envelope: { ...fx.envelope,
          client: "demo-bakery", version: 99, status: "signed-off" },
        body: fx.body } as never);
      expect(doc.ok ? "" : doc.message).toBe("");
      const r = await costsOf(kit);
      if (!r.ok) throw new Error(r.message);
      const c = r.value.clients.find((x) => x.client === "demo-bakery")!;
      expect(c.studyMicros).toBeGreaterThan(0);
      expect(c.studyByDocument.map((d) => d.document))
        .toContain("client-brief");
      expect(c.unlinked).toBe(0);
      const last = c.months.at(-1);
      expect(c.spread.length).toBeGreaterThan(0);
      expect(c.spread.reduce((n, x) => n + x.micros, 0))
        .toBe(last!.micros);
    });
});
