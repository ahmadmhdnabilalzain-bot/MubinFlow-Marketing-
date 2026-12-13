import { describe, expect, it, vi } from "vitest";

vi.mock("../src/kit-html", async (orig) => ({
  ...(await orig<typeof import("../src/kit-html")>()),
  htmlWriterProblem: async () => "no renderer on this machine",
}));

import { buildBusinessKit } from "../src/index";
import { identity, rawSheet } from "./fixtures";

describe("when the HTML writer cannot run", () => {
  it("uses the classic writer and says so in the manifest", async () => {
    const k = await buildBusinessKit({ identity, sheet: rawSheet,
      logo: false });
    const m = JSON.parse(k.manifest);
    expect(m.notes.join(" ")).toMatch(/classic writer used.*no renderer/);
    expect(k.files.map((f) => f.path))
      .not.toContain("profile/profile-bilingual.pdf");
    expect(k.checks.every((c) => c.ok)).toBe(true);
  }, 120000);
});
