// The editor offers no effect that draws an object in code (5ad, 4sf,
// 4tn), and a card effect always carries its pictures.
import { describe, expect, it } from "vitest";
import { marketingEditorExport } from "../src/export";
import { MARKETING_EDITOR_PRESETS, marketingEditorSchema }
  from "../src/schema";
import { marketingEditorServe } from "../src/server";

const DRAWN = ["orb", "blob", "glass", "sculpt", "star", "glow"] as const;

describe("the editor's list", () => {
  it.each(DRAWN)("does not offer %s and refuses it by name", (n) => {
    expect(MARKETING_EDITOR_PRESETS).not.toContain(n);
    expect(() => marketingEditorSchema(n))
      .toThrow(/objects are never drawn in code/);
  });
  it("answers a drawn preset with the reason, and opens on its own "
    + "default", async () => {
    const s = await marketingEditorServe(0);
    const at = `http://127.0.0.1:${(s.address() as { port: number }).port}`;
    try {
      const bad = await fetch(`${at}/?preset=orb`);
      expect(bad.status).toBe(400);
      expect(await bad.text()).toMatch(/never drawn in code/);
      expect((await fetch(`${at}/`)).status).toBe(200);
    } finally { s.close(); }
  });
  it("cannot switch a card effect's pictures off", () => {
    const schema = marketingEditorSchema("gallery");
    expect(() => marketingEditorExport(schema, { atlas: false }))
      .toThrow(/unknown setting: atlas/);
    expect(marketingEditorExport(schema, {}).html).toContain(schema.atlas!);
  });
});
