// Signing out stays signed out, whatever else was under way.
import { describe, expect, it } from "vitest";
import { createClient, memoryStore } from "../src";

const json = (v: unknown) => new Response(JSON.stringify(v), {
  status: 200, headers: { "content-type": "application/json" } });

describe("sign-out while tokens are being renewed", () => {
  it("leaves no tokens behind", async () => {
    const store = memoryStore();
    store.set({ accessToken: "old", refreshToken: "r".repeat(20),
      accessExpiresAt: 0, refreshExpiresAt: 9e15, device: "d" });
    let release!: () => void;
    const held = new Promise<void>((ok) => { release = ok; });
    const client = createClient({ baseUrl: "https://x.test", store,
      fetch: async (url) => {
        if (url.endsWith("/auth/refresh")) {
          await held;
          return json({ tokenType: "Bearer", accessToken: "new",
            expiresIn: 900, refreshToken: "s".repeat(20),
            refreshExpiresIn: 9000, device: "d" });
        }
        return json({ ok: true });
      } });
    const call = client.me();
    await new Promise((r) => setTimeout(r, 5));
    const out = client.signOut();
    setTimeout(release, 5);
    await Promise.all([call, out]);
    expect(await client.isSignedIn()).toBe(false);
  });
});
