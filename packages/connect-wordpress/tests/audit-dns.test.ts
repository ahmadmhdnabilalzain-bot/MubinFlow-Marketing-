// A public name that resolves to a private machine is not called.
import { describe, expect, it, vi } from "vitest";
import { CLIENT, rig } from "./kit";

vi.mock("node:dns/promises", () => ({
  lookup: async () => [{ address: "10.0.0.5", family: 4 }],
}));

describe("a public name with a private address", () => {
  it("is refused on the real seam", async () => {
    const r = await rig({ opts: { allowLoopback: false,
      site: () => ({ baseUrl: "https://shop.example.ae", user: "editor",
        tokenRef: "x" }) } });
    const a: any = await r.wp.siteCheck(CLIENT);
    expect(a).toMatchObject({ ok: false, code: "not-connected" });
    expect(a.message).toContain("private machine");
  });
});
