// Phase 1 used: the client's accounts and the five leaders read, the
// targets made for two tiers, and the page that shows it all: for the
// operator with the leaders, and for the client without them.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingProcessFigureIn } from "@payroll/contract";
import { buildPage } from "../src/page";
import { openPilot } from "../src/host";
import { seedClient } from "../src/seed";
import { CLIENT, ROOT, decisionsOf, tempRun, writeDecisions }
  from "./kit";
import { LEADERS, NOW, OWN, provider, seam, secrets, toolsFor }
  from "./p1-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

describe("Phase 1 used, scripted, no model", () => {
  it("reads, projects and shows, with the leaders for the operator only",
    async () => {
      const t = secrets();
      const folder = tempRun();
      const prov = seam(provider);
      const d = decisionsOf({ intake: { by: "owner",
        at: "2026-12-06T08:00:00+04:00", website:
          "https://demo-bakery.example/", socialLinks: [{ platform:
            "tiktok", url: "https://www.tiktok.com/@demo.bakery" }],
        notes: "A made-up bakery." } });
      writeDecisions(folder, d);
      const o = await openPilot({ folder, root: ROOT,
        sources: { env: { P: t.PROVIDER }, now: () => NOW,
          provider: { env: "P" }, http: { provider: prov.http } } });
      if (!o.ok) throw new Error(o.message);
      const p = o.pilot;
      expect((await seedClient(p, d)).ok).toBe(true);
      const an = await toolsFor(p.ports, "marketing-analyst");
      const read = async (handle: string) => {
        for (const what of ["account", "posts", "measures"]) {
          const a = ask(await an.call("public_read", { client: CLIENT,
            platform: "tiktok", handle, what, ...(what === "posts"
              ? { since: "2026-09-01", max: 6 } : what === "measures"
                ? { since: "2026-09-01", until: "2026-12-06" } : {}) }));
          expect(a.ok, a.message).toBe(true);
        }
      };
      for (const h of [OWN.handle, ...LEADERS.map((l) => l.handle)]) {
        await read(h);
      }
      const lead = await toolsFor(p.ports, "performance-lead");
      for (const [tier, perWeek, aed] of [["lean", 2, 500],
        ["standard", 3, 1500]] as const) {
        const a = ask(await lead.call("targets_project", { client: CLIENT,
          platform: "tiktok", tier, boostingAed: aed,
          postsPerWeek: [{ kind: "video", perWeek }],
          leaders: LEADERS.map((l) => l.handle) }));
        expect(a.ok, a.message).toBe(true);
        expect(a.output.rows.map((r: any) => r.measure))
          .toContain("unpaid reach");
      }
      await p.close();
      const page = await buildPage(folder);
      if (!page.ok) throw new Error(page.message);
      const op = readFileSync(page.file, "utf8");
      expect(op).toContain("Phase 1");
      expect(op).toContain("tiktok/leader.1, 90 days");
      expect(op).toContain("posts read");
      expect(op).toContain("lean");
      const client = readFileSync(path.join(path.dirname(page.file),
        "client.html"), "utf8");
      expect(client).toContain("tiktok/demo.bakery, 28 days");
      expect(client).toContain("What we aim at");
      expect(client).toContain("the leaders' median");
      expect(client).not.toMatch(/leader\.\d/);
      // nothing of how the work was made: the operator's page keeps it
      const words = client.replace(/<style[\s\S]*?<\/style>/g, " ")
        .replace(/<[^>]+>/g, " ");
      expect(marketingProcessFigureIn(words)).toBeNull();
      expect(words).not.toMatch(/Agent runs|machine time/i);
      expect(op).toContain("Agent runs");
    }, 120_000);
});
