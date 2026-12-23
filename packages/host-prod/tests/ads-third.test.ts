// Google's first day, a file address that can be fetched, and a
// disconnect that paused.
import { describe, expect, it } from "vitest";
import { openShared, sharedFiles } from "../src/shared-file";
import { CLIENT } from "./kit";
import { chosen, seen } from "./threads-google-kit";

describe("a Google campaign", () => {
  it("is not served before the approved first day", async () => {
    const g = await chosen();
    await g.build("2026-12-20");
    expect(seen.at(-1)!.body)
      .toContain('"startDateTime":"2026-12-20 00:00:00"');
  });
  it("reads as paused after a disconnect that paused it", async () => {
    const g = await chosen();
    const made = await g.build();
    await g.held(made);
    await g.start(made);
    expect(await g.h.ports.connector.unlink(g.h.capabilities.link, CLIENT,
      "google-ads")).toMatchObject({ ok: true });
    expect(await g.doors.ports.run.status!(CLIENT, "o1", "google", "9"))
      .toBe("paused");
  });
});

describe("a file an outside service must fetch", () => {
  const d = { master: Buffer.alloc(32, 7), origin: "https://app.example",
    nowMs: () => 1000 };
  const files = sharedFiles({ publicAddress: async () => ({ ok: true,
    url: "https://files.example.invalid/x", expiresAt: "" }) } as never, d);
  it("gets an address of ours that runs out", async () => {
    const r = await files.publicAddress("c", "c/media/a.jpg", 60);
    expect(r).toMatchObject({ ok: true });
    const url = new URL((r as { url: string }).url);
    expect(url.origin).toBe("https://app.example");
    const token = url.pathname.split("/").pop()!;
    expect(openShared(d, token)).toEqual({ client: "c",
      ref: "c/media/a.jpg" });
    expect(openShared({ ...d, nowMs: () => 62_000 }, token))
      .toBeUndefined();
    expect(openShared(d, `${token}x`)).toBeUndefined();
  });
});
