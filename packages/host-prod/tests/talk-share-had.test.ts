// A ruling in the read-back page and in the search change set: only
// {"confirmed": true, words} closes it. A "no" is on file in the seat's
// words and holds the work; the seat is asked again when it is taken up.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { MarketingTalk } from "@payroll/engine/marketing";
import { newSearchOrder, tickSearchOrder, type SearchOrder }
  from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { checkedPage } from "../src/read-back-talk";
import { searchDoors, type Ask } from "../src/search-doors";

const AT = () => "2026-12-25T08:00:00.000Z";
const NO = '{"confirmed":false,"words":"I cannot work by this."}';
const YES = '{"confirmed":true,"words":"I have it."}';

/** Every verdict refuses; `had` answers the ruling in the order given. */
const seats = (had: string[]): Ask => async (a) => {
  if (a.system.startsWith("Say in one line")) return had.shift() ?? YES;
  if (a.system.includes("Rule on") || a.system.includes("Rule: your")) {
    return '{"send":true,"words":"Send it.","drop":[]}';
  }
  if (a.role === "client-onboarding") return '{"en":"Page","ar":"صفحة"}';
  if (a.role === "seo-specialist") return '{"words":"Done.","drop":[]}';
  if (a.role === "account-manager") return "Still wrong.";
  return '{"verdict":"returned","notes":["Still wrong."]}';
};

/** What is on file after the ruling. */
const after = (t: MarketingTalk) => {
  const all = t.turns ?? [];
  return all.slice(all.findIndex((x) => x.kind === "ruling") + 1)
    .map((x) => `${x.kind}: ${x.text}`);
};

describe("a no to a ruling is filed and holds", () => {
  it("read-back page", async () => {
    const ask = seats([NO]);
    const talks: MarketingTalk[] = [];
    let draft: unknown = null;
    // as the host does: the page is kept, and a later run is given it
    const run = () => checkedPage({ client: "c1", order: "O-1",
      facts: {} as never, corrections: [], talks, draft,
      keep: async (p?: unknown) => void (draft = p ?? draft) } as never,
    { write: ask, check: ask }, AT);
    await expect(run()).rejects.toThrow("is not confirmed");
    expect(after(talks[0]!)).toEqual(["again: I cannot work by this.",
      "confirm: I have it."]);
    expect(talks[0]!.state).not.toBe("confirmed");
    await expect(run()).resolves.toMatchObject({ en: "Page" });
    expect(talks[0]!.state).toBe("confirmed");
  });
  it("search change set", async () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "tp-h-"));
    const ports = searchDoors({ ask: seats([NO]), out });
    const o: SearchOrder = newSearchOrder("S-1", "c1",
      "https://client.example/", false, undefined, ["en", "ar"]);
    o.done = ["brief", "readback", "payment", "audit-technical",
      "audit-onpage", "audit-local", "audit-geo", "themes"];
    o.paid = true;
    o.findings = [{ id: "title-missing", level: "high",
      owner: "seo-specialist", count: 1,
      evidence: [{ url: "https://client.example/" }] }];
    const tick = () =>
      tickSearchOrder(o, ports, AT(), { seat: "performance-lead" });
    await tick();
    expect(after(o.talks![0]!)).toContain("again: I cannot work by this.");
    expect(o.talks![0]!.state).not.toBe("confirmed");
    expect(o.set?.approval?.verdict).not.toBe("approved");
    await tick();
    expect(o.talks![0]!.state).toBe("confirmed");
    expect(o.set?.approval?.verdict).toBe("approved");
  });
});
