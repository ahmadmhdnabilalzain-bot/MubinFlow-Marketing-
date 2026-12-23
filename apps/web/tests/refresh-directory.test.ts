// A refresh checks again that the person is still in the directory and
// still belongs to the client the device was opened for.
import { describe, expect, it, vi } from "vitest";

const signer = { userId: "owner-a@b.ae", name: "A", role: "client-owner" };
const h = vi.hoisted(() => ({ found: null as unknown, broken: false }));
vi.mock("../src/server/sign-in-core", () => ({ personOf: async () => {
  if (h.broken) throw new Error("down");
  return h.found;
} }));
vi.mock("../src/server/host", () => ({ kit: async () => ({
  signIn: () => ({ ok: true, session: "s2" }), signOut: () => {} }) }));
vi.mock("../src/server/shared-kv", async (real) => {
  const m = await real<typeof import("../src/server/shared-kv")>();
  const kv = m.memoryKv();
  return { ...m, sharedKv: async () => kv };
});

const device = async () => {
  const { issue } = await import("../src/server/api-tokens");
  return issue({ signer: signer as never, client: "c1", session: "s1",
    email: "a@b.ae" });
};
const again = async (token: string) => (await import(
  "../src/server/api-tokens")).refresh(token);

describe("refreshing a token", () => {
  it("gives a pair to a person still there", async () => {
    h.found = { client: "c1", signer };
    expect(await again((await device()).refreshToken)).not.toBeNull();
  });
  it("ends the device of a person no longer there", async () => {
    const t = await device();
    h.found = null;
    expect(await again(t.refreshToken)).toBeNull();
    h.found = { client: "c1", signer };
    expect(await again(t.refreshToken)).toBeNull();
  });
  it("ends the device of a person who moved to another client",
    async () => {
      const t = await device();
      h.found = { client: "c2", signer };
      expect(await again(t.refreshToken)).toBeNull();
    });
  it("keeps the token good when the directory cannot be read",
    async () => {
      h.found = { client: "c1", signer };
      const t = await device();
      h.broken = true;
      await expect(again(t.refreshToken)).rejects.toThrow("down");
      h.broken = false;
      expect(await again(t.refreshToken)).not.toBeNull();
    });
});
