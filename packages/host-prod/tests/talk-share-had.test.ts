// A ruling in the read-back page and in the search change set: only
// {"confirmed": true, words} closes it. A "no" is on file in the seat's
// words and holds the work; the seat is asked again when it is taken up.
import { HAVE_FORM } from "@payroll/marketing-worker-service";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { MarketingTalk } from "@payroll/engine/marketing";
import { newSearchOrder, tickSearchOrder, type SearchOrder }
  from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { checkedPage } from "../src/read-back-talk";
import { searchDoors, type Ask } from "../src/search-doors";
import { signed } from "./signed-store";

const AT = () => "2026-12-25T08:00:00.000Z";
const NO = '{"confirmed":false,"words":"I cannot work by this."}';
const YES = '{"confirmed":true,"words":"I have it."}';

/** Every verdict refuses. `had` answers the rulings in the order given,
 * `rules` are the manager's; `calls` counts every call of a seat. */
const seats = (had: string[], rules: boolean[] = []) => {
  const calls = { all: 0 };
  const ask: Ask = async (a) => {
    calls.all += 1;
    if (a.system === HAVE_FORM) return had.shift() ?? YES;
    if (a.system.includes("Rule on") || a.system.includes("Rule: your")) {
      return `{"send":${rules.shift() ?? true},"words":"So.","drop":[],`
        + `"stands":true}`;
    }
    if (a.role === "client-onboarding") return '{"en":"Page","ar":"صفحة"}';
    if (a.role === "seo-specialist") return '{"words":"Done.","drop":[]}';
    if (a.role === "account-manager") return "Still wrong.";
    return '{"verdict":"returned","notes":["Still wrong."]}';
  };
  return { ask, calls };
};
/** A seat that never accepts a ruling. */
const never = () => seats(Array.from({ length: 40 }, () => NO));

/** What is on file after the ruling. */
const after = (t: MarketingTalk) => {
  const all = t.turns ?? [];
  return all.slice(all.findIndex((x) => x.kind === "ruling") + 1)
    .map((x) => `${x.kind}: ${x.text}`);
};

const ROUND = ["again: I cannot work by this.", "confirm: I have it."];
const page = (ask: Ask, talks: MarketingTalk[]) => {
  let draft: unknown = null;
  // as the host does: the page is kept, and a later run is given it
  return () => checkedPage({ client: "c1", order: "O-1",
    facts: {} as never, corrections: [], talks, draft,
    said: async () => "please",
    keep: async (p?: unknown) => void (draft = p ?? draft) } as never,
  { write: ask, check: ask }, AT);
};

describe("a no to a ruling is filed, and the manager answers it", () => {
  it("read-back page: asked again only on the new ruling", async () => {
    const talks: MarketingTalk[] = [];
    await expect(page(seats([NO]).ask, talks)())
      .resolves.toMatchObject({ en: "Page" });
    const all = talks[0]!.turns!;
    expect(all.filter((x) => x.kind === "ruling")).toHaveLength(2);
    expect(after(talks[0]!)).toContain("again: I cannot work by this.");
    expect(talks[0]!.state).toBe("confirmed");
  });
  it("read-back page: the latest ruling is the one acted on", async () => {
    const talks: MarketingTalk[] = [];
    await expect(page(seats([NO], [true, false]).ask, talks)())
      .resolves.toMatchObject({ refused: "Not sent: So." });
  });
  it("read-back page: held after its rounds, then no call", async () => {
    const talks: MarketingTalk[] = [];
    const { ask, calls } = never();
    const run = page(ask, talks);
    await expect(run()).rejects.toThrow("is not confirmed");
    expect(talks[0]!.turns!.filter((x) => x.kind === "ruling"))
      .toHaveLength(3);
    const spent = calls.all;
    for (let n = 0; n < 10; n += 1) {
      await expect(run()).rejects.toThrow("is not confirmed");
    }
    expect(calls.all).toBe(spent);
  });
  it("search change set: held after its rounds, then no call", async () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "tp-h-"));
    const { ask, calls } = never();
    const ports = searchDoors({ ask, store: signed, out });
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
    const spent = calls.all;
    for (let n = 0; n < 10; n += 1) await tick();
    expect(calls.all).toBe(spent);
  });
});
