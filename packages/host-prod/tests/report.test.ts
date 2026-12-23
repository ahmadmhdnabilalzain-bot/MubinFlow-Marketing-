import { describe, expect, it } from "vitest";
import { parseConfig } from "../src";
import { ENV, FULL, config, freshDb, host } from "./kit";

describe("the configuration is data", () => {
  it("refuses a secret that names no variable", () => {
    const r = parseConfig({ ...FULL, secrets: {} });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain("x-id");
  });
  it("refuses a field it does not know", () => {
    expect(parseConfig({ ...FULL, nope: 1 }).ok).toBe(false);
  });
  it("fills the defaults, with the table of kinds as data", () => {
    const c = config();
    expect(c.queue.slots).toBe(16);
    expect(c.queue.lendClient).toBeUndefined();
    expect(c.kinds).toBeUndefined();
  });
});

describe("the host's report names every part", () => {
  it("lists on, off and not connected, each with its reason", async () => {
    const h = await host(await freshDb());
    const by = Object.fromEntries(h.report().parts.map((p) =>
      [p.id, p]));
    expect(by["connector:x"]!.state).toBe("on");
    expect(by["connector:meta"]!.state).toBe("on");
    expect(by["connector:tiktok"]!).toMatchObject({
      state: "not-connected" });
    expect(by["connector:tiktok"]!.note).toContain("tt-id");
    expect(by["connector:youtube"]!.state).toBe("off");
    expect(by["connector:linkedin"]!.state).toBe("off");
    expect(by["secrets"]!.state).toBe("on");
    expect(by["files"]!.state).toBe("on");
    expect(by["queue"]!.state).toBe("on");
    expect(by["health"]!.state).toBe("on");
    expect(by["notifier"]!.state).toBe("on");
    expect(by["media:studio"]!.state).toBe("on");
    expect(by["vendor:model"]!.state).toBe("off");
    expect(by["finishing:draft"]!.state).toBe("on");
    for (const id of ["vendor:google", "vendor:public-provider",
      "email", "whatsapp"]) expect(by[id]!.state).toBe("off");
    expect(by["payments"]!.state).toBe("on");
    await h.close();
  });
  it("never carries the value of a secret", async () => {
    const h = await host(await freshDb());
    const text = JSON.stringify(h.report());
    for (const v of Object.values(ENV)) expect(text).not.toContain(v);
    await h.close();
  });
  it("answers not connected, by name, where a part has no secret",
    async () => {
      const h = await host(await freshDb());
      const r: any = await h.ports.connector.read("demo-bakery",
        { platform: "tiktok" } as never);
      expect(r.ok).toBe(false);
      expect(r.message).toContain("not connected");
      expect(r.message).toContain("connector:tiktok");
      const off: any = await h.ports.connector.read("demo-bakery",
        { platform: "youtube" } as never);
      expect(off.message).toContain("connector:youtube is off");
      await h.close();
    });
});

describe("the return address of a sign-in", () => {
  it("is derived from the application's origin, and no other is taken",
    async () => {
      const h = await host(await freshDb(), {}, { app: {
        origin: "https://app.example.com/some/path" } });
      const meta = (h.built.signIn as any).meta;
      const ok = `${"https://app.example.com"}/client/connect/meta/return`;
      const a: any = await meta.address("demo-bakery", { platform:
        "instagram", redirectUri: ok, seat: "seat-0000000001" });
      expect(a.ok).toBe(true);
      expect(a.url).toContain(encodeURIComponent(ok));
      for (const other of ["https://evil.example.com/client/connect/meta/"
        + "return", "https://app.example.com/client/connect/x/return",
      "https://app.example.com/client/connect/meta/return?x=1"]) {
        const r: any = await meta.address("demo-bakery", { platform:
          "instagram", redirectUri: other, seat: "seat-0000000001" });
        expect(r.ok).toBe(false);
      }
      await h.close();
    });
  it("is refused unless https (localhost allowed for local use)", () => {
    expect(parseConfig({ ...FULL, app: { origin: "http://app.example.com" }
    }).ok).toBe(false);
    expect(parseConfig({ ...FULL, app: { origin: "http://localhost:3000" }
    }).ok).toBe(true);
  });
});
