// LEDGER 4on: an agent opens only the packs of the job's services.
import { describe, expect, it } from "vitest";
import { readAgentFile } from "../src/definition";
import { Knowledge } from "../src/knowledge";
import { packsInScope, storedServices } from "../src/pack-scope";
import { PackAccess, PackRefusal } from "../src/packs";
import { ALL_SERVICES, ROOT, TASK, fakeHost, make, scripted }
  from "./kit";

const WEBSITE = ["always", "website"];
const OUT = ["platform-specs"];
const task = { ...TASK, agent: "graphic-designer",
  artifact: "design-deliverable" } as never;

function scoped(services: readonly string[]) {
  const a = readAgentFile(ROOT, "graphic-designer");
  const packs = packsInScope(ROOT, a.id, a.packs, services);
  return { a, packs, access: new PackAccess(packs, a.body),
    know: new Knowledge(ROOT, packs, a.body) };
}

describe("packs follow the job's services (LEDGER 4on)", () => {
  it("gives a website-only graphic designer no social or out-of-home pack",
    () => {
      const { a, packs, access, know } = scoped(WEBSITE);
      const ids = packs.map((p) => p.id);
      // 5di: the out-of-home pack left with its service
      expect(a.packs.map((p) => p.id)).not.toContain("out-of-home");
      for (const id of OUT) {
        expect(a.packs.map((p) => p.id)).toContain(id);
        expect(ids).not.toContain(id);
        expect(() => access.read(`${id}/SKILL.md`)).toThrow(PackRefusal);
      }
      // the shared packs, the website packs and its own stay
      for (const id of ["graphic-designer", "taste", "website-guide"]) {
        expect(ids).toContain(id);
      }
      const hit = know.search("billboard bleed and safe area for a mall "
        + "screen, instagram carousel size");
      expect(hit).not.toMatch(/out-of-home\/|platform-specs\//);
      expect(know.filesHit().filter((f) => /^(out-of-home|platform-specs)\//
        .test(f))).toEqual([]);
    });
  it("closes the social and ads files of the agent's own pack", () => {
    const SHUT = ["playbooks/social-carousel.md", "playbooks/paid-ads.md",
      "examples/rimal-carousel.md"];
    const { access, know } = scoped(WEBSITE);
    for (const f of SHUT) {
      expect(() => access.read(`graphic-designer/${f}`))
        .toThrow(PackRefusal);
      expect(access.glob(`graphic-designer/${f}`)).toEqual([]);
    }
    expect(access.glob("graphic-designer/playbooks/*"))
      .not.toContain("graphic-designer/playbooks/paid-ads.md");
    const grepped = access.grep("carousel", "graphic-designer")
      .map((l) => l.split(":")[0]);
    expect(grepped.filter((f) => SHUT.some((x) => f!.endsWith(x))))
      .toEqual([]);
    know.search("instagram carousel slide order and paid ad variants");
    know.search("paid ads creative variants for testing");
    expect(know.filesHit().filter((f) => SHUT.some((x) => f.endsWith(x))))
      .toEqual([]);
    expect(access.read("graphic-designer/playbooks/web-visuals.md"))
      .toContain("hero");
    // a job with those services opens them
    const all = scoped(ALL_SERVICES);
    for (const f of SHUT) {
      expect(all.access.read(`graphic-designer/${f}`).length)
        .toBeGreaterThan(0);
    }
  });
  it("keeps every pack the agent lists on an all-in-one order", () => {
    const { a, packs } = scoped(ALL_SERVICES);
    expect(packs.map((p) => p.id)).toEqual(a.packs.map((p) => p.id));
  });
  it("shows the model only the packs in scope, and refuses the rest",
    async () => {
      let said = "";
      let read = "";
      const s = scripted(async (r) => {
        read = (await r.dispatch("read",
          { path: "out-of-home/SKILL.md" })).text;
        await r.dispatch("knowledge_search",
          { query: "digital billboard network spec sheet" });
      });
      const { runner, events } = make(s, undefined, WEBSITE);
      await runner.run(TASK.client, { task, tools: fakeHost().host });
      said = s.seen[0]!.system;
      expect(said).not.toContain("`out-of-home`");
      expect(said).toContain("`website-guide`");
      expect(read).toContain("no such pack");
      const end = events.find((e) => e.kind === "end");
      expect(end).toMatchObject({ packFilesRead: [] });
      const hits = (end as { knowledgeHits: string[] }).knowledgeHits;
      expect(hits.filter((f) => /^(out-of-home|platform-specs)\//.test(f)))
        .toEqual([]);
    });
  it("refuses a run that names no services, never opening all packs",
    async () => {
      const s = scripted(async () => undefined);
      const { runner } = make(s, undefined, []);
      const r = await runner.run(TASK.client, { task,
        tools: fakeHost().host });
      expect(r).toMatchObject({ ok: false, code: "unavailable" });
      expect(s.seen).toEqual([]);
    });
  it("refuses an unknown service and a pack with no entry", () => {
    const a = readAgentFile(ROOT, "graphic-designer");
    expect(() => packsInScope(ROOT, a.id, a.packs, ["no-such"]))
      .toThrow(/unknown services/);
    expect(() => packsInScope(ROOT, a.id, [{ id: "no-such-pack",
      dir: a.packs[0]!.dir }], WEBSITE)).toThrow(/no entry/);
  });
  it("reads the services of a task from its stored scope", async () => {
    const store = { get: async (_c: string, col: string) => col === "scope"
      ? { ok: true as const, record: { inScope: WEBSITE }, version: 1 }
      : { ok: false as const, message: "no" } };
    expect(await storedServices(store as never)(TASK)).toEqual(WEBSITE);
    const none = { get: async () => ({ ok: false as const,
      message: "not found" }),
    list: async () => ({ ok: true as const, records: [] }) };
    await expect(storedServices(none as never)(TASK)).rejects
      .toThrow(/no scope stored/);
  });
});
