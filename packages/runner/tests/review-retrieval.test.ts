// W-REVIEW retrieval: bugs found reading the knowledge search cold.
import { describe, expect, it, vi } from "vitest";
import { readAgentFile } from "../src/definition";
import { Knowledge } from "../src/knowledge";
import { packsInScope } from "../src/pack-scope";
import { ROOT } from "./kit";

const docsOf = (k: Knowledge) => (k as unknown as {
  docs: { path: string; id?: string; meta?: unknown }[] }).docs;

describe("a pack held under a folder keeps its metadata (4vc)", () => {
  const a = readAgentFile(ROOT, "film-editor");
  const k = new Knowledge(ROOT, a.packs, a.body);
  const ext = docsOf(k).filter((d) => d.path.startsWith("_blender-bridge/"));
  it("gives every section of an external pack its id and meta", () => {
    expect(ext.length).toBeGreaterThan(0);
    expect(ext.filter((d) => !d.id || !d.meta)).toEqual([]);
  });
  it("never lets a section without meta pass a service scope", () => {
    const j = new Knowledge(ROOT, a.packs, a.body);
    j.setScope({ service: ["no-such-service"] });
    expect(j.search("blender bridge", "_blender-bridge"))
      .toMatch(/no section matches/);
  });
});

describe("the section cache follows the pack's hidden files (4vc)", () => {
  const SHUT = "graphic-designer/playbooks/social-carousel.md";
  const know = async (services: string[]) => {
    const { Knowledge: K } = await import("../src/knowledge");
    const a = readAgentFile(ROOT, "graphic-designer");
    const packs = packsInScope(ROOT, a.id, a.packs, services);
    return docsOf(new K(ROOT, packs, a.body)).map((d) => d.path);
  };
  it("shows a file a job may read after one that may not", async () => {
    vi.resetModules();
    expect(await know(["paid"])).not.toContain(SHUT);
    expect(await know(["organic-social"])).toContain(SHUT);
  });
  it("hides a file a job may not read after one that may", async () => {
    vi.resetModules();
    expect(await know(["organic-social"])).toContain(SHUT);
    expect(await know(["paid"])).not.toContain(SHUT);
  });
});
