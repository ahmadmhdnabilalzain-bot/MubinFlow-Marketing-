// A site that does not back a guideline is pruned from it, not the
// guideline from the set (LEDGER 4mr, 4mw): code drops the refused
// sites, the guideline stands when it still meets its minimum, and only
// one below it, or refused on a threshold, goes back to the writer.
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { MarketingFloorDraft } from "@payroll/contract";
import { marketingFloorGuidelines } from "../../src/marketing";
import { floorPrune } from "../../src/marketing/services/floor-guide-prune";
import {
  checkerOn, floorRoot, goodDraft, studyOf, verdicts, writerOn, rulerOn,
} from "./floor-guide-kit";

/** Verdicts item by item: `bad` maps `guideline@site` to the reason. */
const byItem = (prompt: string, bad: Record<string, string>) => {
  const json = /GUIDELINES:\n(\{.*\})\n/.exec(prompt)?.[1] ?? "{}";
  const ids = (JSON.parse(json) as { guidelines: { id: string }[] })
    .guidelines.map((g) => g.id);
  return JSON.stringify({ verdicts: ids.map((id) => bad[id] === undefined
    ? { id, ok: true, why: "backed" } : { id, ok: false, why: bad[id] }) });
};
const NOW = () => "2026-12-17T08:00:00Z";

/** A draft whose speed guideline cites three sites. */
function threeSites(root: string) {
  const sites = studyOf(root).sites;
  const d = goodDraft(sites);
  const speed = d.general.find((g) => g.id === "general-speed")!;
  const extra = sites.find((s) => !speed.sites.includes(s.id))!.id;
  speed.sites = [...speed.sites, extra];
  return { d, speed: speed.sites };
}

describe("a site that does not back a guideline is pruned", () => {
  it("files a guideline of three sites with the two that back it",
    async () => {
      const root = floorRoot();
      const { d, speed } = threeSites(root);
      const w = writerOn(() => JSON.stringify(d));
      const c = checkerOn((_, k) => byItem(k.prompt, {
        [`general-speed@${speed[1]}`]: "its study did not measure this" }));
      const out = await marketingFloorGuidelines({ ruler: rulerOn(),
        root, writer: w,
        checker: c, now: NOW });
      expect(out.status).toBe("accepted");
      expect(w.calls).toHaveLength(1);
      if (out.status !== "accepted") return;
      expect(out.guidelines.rounds).toBe(0);
      expect(out.guidelines.general.find((g) => g.id === "general-speed")
        ?.sites).toEqual([speed[0], speed[2]]);
      expect(out.rounds[0]!.dropped).toEqual([{ guideline: "general-speed",
        site: speed[1], why: "its study did not measure this" }]);
      expect(out.rounds[0]!.refused).toEqual([]);
    });
  it("sends one below its minimum back, with the sites left and why",
    async () => {
      const root = floorRoot();
      const sites = studyOf(root).sites;
      const d = goodDraft(sites);
      const speed = d.general.find((g) => g.id === "general-speed")!;
      const fixed = { ...speed, sites: [...speed.sites, sites.find((s) =>
        !speed.sites.includes(s.id))!.id] };
      const w = writerOn((n) => n === 0 ? JSON.stringify(d)
        : JSON.stringify({ general: [fixed] }));
      let first = true;
      const c = checkerOn((_, k) => {
        const bad = first ? { [`general-speed@${speed.sites[0]}`]:
          "nobody measured it" } : {};
        first = false;
        return byItem(k.prompt, bad);
      });
      const out = await marketingFloorGuidelines({ ruler: rulerOn(),
        root, writer: w,
        checker: c, now: NOW });
      expect(out.status).toBe("accepted");
      expect(w.calls).toHaveLength(2);
      expect(out.rounds[0]!.refused.map((v) => v.id))
        .toEqual(["general-speed"]);
      const back = w.calls[1]!.prompt;
      expect(back).toContain(`general-speed: ${speed.sites[0]}: nobody `
        + `measured it | sites left: ${speed.sites[1]} (needs 2)`);
      expect(back).toMatch(/drop its id if the study cannot back it/);
      expect(back).toContain('| as it stands: {"id":"general-speed",');
    });
  it("sends a threshold refusal back even when sites are to spare",
    async () => {
      const root = floorRoot();
      const { d, speed } = threeSites(root);
      const w = writerOn(() => JSON.stringify(d));
      const c = checkerOn((_, k) => byItem(k.prompt, {
        [`general-speed@${speed[0]}`]:
          "asks for less than the study shows: it measured 1.9 s" }));
      const out = await marketingFloorGuidelines({ root, writer: w,
        ruler: rulerOn(() => false), checker: c, now: NOW });
      expect(out.status).toBe("held");
      // four drafts, then the writer's confirmation of the ruling
      expect(w.calls).toHaveLength(5);
      expect(out.rounds[0]!.dropped).toEqual([]);
      expect(out.rounds[0]!.refused.map((v) => v.why).join())
        .toMatch(/measured 1\.9 s.*meet or exceed the numbers/);
    });
  it("records what was dropped for every round of a run", async () => {
    const root = floorRoot();
    const { d, speed } = threeSites(root);
    const out = await marketingFloorGuidelines({ ruler: rulerOn(),
      root, now: NOW,
      writer: writerOn(() => JSON.stringify(d)),
      checker: checkerOn((_, k) => byItem(k.prompt, {
        [`general-speed@${speed[2]}`]: "not measured" })) });
    expect(JSON.parse(JSON.stringify(out.rounds))[0].dropped)
      .toHaveLength(1);
  });
  it("asks nothing again when the kept answers are replayed",
    async () => {
      const root = floorRoot();
      const parts = mkdtempSync(path.join(tmpdir(), "floor-parts-"));
      const { d, speed } = threeSites(root);
      const bad = { [`general-speed@${speed[1]}`]: "not measured" };
      const go = (w: ReturnType<typeof writerOn>,
        c: ReturnType<typeof checkerOn>) => marketingFloorGuidelines({
          ruler: rulerOn(),
        root, writer: w, checker: c, partsDir: parts, now: NOW });
      const first = await go(writerOn(() => JSON.stringify(d)),
        checkerOn((_, k) => byItem(k.prompt, bad)));
      const none = () => new Error("asked again, though kept");
      const w = writerOn(none);
      const c = checkerOn(none);
      const again = await go(w, c);
      expect(w.calls.length + c.calls.length).toBe(0);
      expect(again.status).toBe("accepted");
      expect(again.status === "accepted" && again.rounds[0]!.dropped)
        .toEqual(first.status === "accepted" && first.rounds[0]!.dropped);
    });
});

describe("a draft that fails a gate is not a round back", () => {
  const stray = (root: string) => {
    const d = goodDraft(studyOf(root).sites);
    d.general.find((g) => g.id === "general-speed")!.sites.push("no.example");
    return d;
  };
  it("fixes a made-up site without using one of the rounds",
    async () => {
      const root = floorRoot();
      const full = goodDraft(studyOf(root).sites);
      const w = writerOn((n) => n === 0 ? JSON.stringify(stray(root))
        : JSON.stringify({ general: [full.general.find((g) =>
          g.id === "general-speed")!] }));
      const c = checkerOn((_, k) => verdicts(k.prompt,
        { "general-motion": "asks for less than the study shows" }));
      const out = await marketingFloorGuidelines({ root, writer: w,
        ruler: rulerOn(() => false), checker: c, now: NOW });
      expect(out.status).toBe("held");
      expect(out.rounds[0]!.checked).toBe(false);
      // the made-up draft, four judged drafts and one confirmation
      expect(w.calls).toHaveLength(6);
      expect(out.rounds.filter((r) => r.checked)).toHaveLength(4);
    });
  // after the fixes the draft goes to the managing director: the study
  // does not end on a count (the lead's ruling)
  const confirms = (ok: boolean) => JSON.stringify({ confirm: ok,
    words: "my words" });
  const stuck = (root: string, ok = true) => writerOn((_n, c) =>
    c.prompt.startsWith("Confirm the draft") ? confirms(ok)
      : JSON.stringify(stray(root)));
  const boss = (root: string) => writerOn(() =>
    JSON.stringify(goodDraft(studyOf(root).sites)));
  const run = (root: string, w: ReturnType<typeof writerOn>,
    extra: object = {}) => marketingFloorGuidelines({ root, writer: w,
    ruler: boss(root), checker: checkerOn((_, k) => verdicts(k.prompt)),
    now: NOW, ...extra });
  it("has the managing director write after two fixes", async () => {
    const root = floorRoot();
    const w = stuck(root);
    const said: string[] = [];
    const out = await run(root, w, { alarm: (x: string) => said.push(x) });
    expect(out.status).toBe("accepted");
    expect(w.calls.filter((c) => !c.prompt.startsWith("Confirm")))
      .toHaveLength(3);
    expect(w.calls.at(-1)!.prompt).toContain("Confirm the draft");
    expect(said.join(" ")).toContain("managing director");
  });
  it("holds after two asks when the writer will not confirm", async () => {
    const root = floorRoot();
    const w = stuck(root, false);
    const out = await run(root, w);
    expect(out.status).toBe("held");
    expect(out.status === "held" && out.why).toContain("not confirmed");
    expect(w.calls.filter((c) => c.prompt.startsWith("Confirm")))
      .toHaveLength(2);
  });
  it("gives the director one more write with the gate's finding, then "
    + "holds as technical, both drafts kept", async () => {
    const root = floorRoot();
    const parts = mkdtempSync(path.join(tmpdir(), "floor-md-"));
    const md = writerOn(() => JSON.stringify(stray(root)));
    const go = () => marketingFloorGuidelines({ root, writer: stuck(root),
      ruler: md, checker: checkerOn((_, k) => verdicts(k.prompt)),
      now: NOW, partsDir: parts });
    const out = await go();
    expect(out.status).toBe("held");
    if (out.status !== "held") return;
    expect(out.heldFor).toBe("technical");
    expect(md.calls).toHaveLength(2);
    expect(md.calls[1]!.prompt).toContain("no.example");
    expect(out.why).toContain("no.example");
    expect(out.why).toContain("the code gates");
    for (const n of [1, 2]) {
      const file = path.join(parts, `director-draft-${n}.json`);
      expect(out.why).toContain(file);
      expect(existsSync(file)).toBe(true);
    }
    // it comes back: the director is asked again, not read from a file
    await go();
    expect(md.calls).toHaveLength(4);
  });
  it("is held for a person when the writer will not confirm", async () => {
    const root = floorRoot();
    const out = await run(root, stuck(root, false));
    expect(out.status === "held" && out.heldFor).toBe("seat");
  });
});

describe("a guideline still refused after the third revision", () => {
  const spare = (root: string) => {
    const d = goodDraft(studyOf(root).sites);
    d.general.push({ ...d.general.find((g) => g.id === "general-speed")!,
      id: "general-speed-spare" });
    return d;
  };
  const run = async (draft: (root: string) => unknown, id: string,
    root = floorRoot()) => {
    const d = JSON.stringify(draft(root));
    const w = writerOn(() => d);
    const c = checkerOn((_, k) => verdicts(k.prompt,
      { [id]: "asks for less than the study shows" }));
    return marketingFloorGuidelines({ root, writer: w, checker: c,
      now: NOW, ruler: rulerOn(() => false) });
  };
  it("is dropped on the ruling, confirmed by both seats", async () => {
    const out = await run(spare, "general-speed-spare");
    expect(out.status).toBe("accepted");
    if (out.status !== "accepted") return;
    expect(out.guidelines.rounds).toBe(3);
    expect(out.guidelines.general).toHaveLength(10);
    expect(out.guidelines.general.some((g) =>
      g.id === "general-speed-spare")).toBe(false);
    expect(out.talks.map((t) => t.state)).toEqual(["confirmed"]);
  });
  it("holds the run when the ruling would uncover a point", async () => {
    const out = await run((r) => goodDraft(studyOf(r).sites),
      "general-motion");
    expect(out.status).toBe("held");
    if (out.status === "held") {
      expect(out.why).toMatch(/rulings leave: point motion: no general/);
    }
  });
});

describe("the minimum after pruning", () => {
  const draft = (sectorSites: string[]): MarketingFloorDraft => ({
    general: [], sectors: [{ sector: "s", guidelines: [{ id: "s-one",
      point: "layout", sentence: "The first screen names the offer.",
      sites: sectorSites, check: "picture" }] }] });
  const items = (ok: boolean[]) => ok.map((o, i) => ({ id: `s-one@x${i}`,
    ok: o, why: o ? "backed" : "not backed" }));
  it("holds a sector guideline to two sites when its sector has two",
    () => {
      const sites = new Map([["s", 3]]);
      const one = floorPrune(draft(["x0", "x1"]), items([true, false]),
        sites);
      expect(one.refused.map((v) => v.id)).toEqual(["s-one"]);
      const two = floorPrune(draft(["x0", "x1", "x2"]),
        items([true, false, true]), sites);
      expect(two.refused).toEqual([]);
      expect(two.draft.sectors[0]!.guidelines[0]!.sites)
        .toEqual(["x0", "x2"]);
    });
  it("leaves a sector guideline one site when its sector has one", () => {
    const one = floorPrune(draft(["x0", "x1"]), items([true, false]),
      new Map([["s", 1]]));
    expect(one.refused).toEqual([]);
    expect(one.draft.sectors[0]!.guidelines[0]!.sites).toEqual(["x0"]);
  });
  it("refuses a guideline whose every site is refused", () => {
    const r = floorPrune(draft(["x0"]), items([false]), new Map([["s", 1]]));
    expect(r.refused[0]!.why).toContain("sites left: none (needs 1)");
  });
});
