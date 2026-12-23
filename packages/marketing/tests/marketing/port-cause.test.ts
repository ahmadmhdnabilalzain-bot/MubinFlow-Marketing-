import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingGuard } from "../../src/marketing/ports/common";

const SECRET = "sk_live_9f8e7d and the client's words";

class StoreDown extends Error {
  code = "ECONNRESET";
}

describe("a port call that fails inside", () => {
  afterEach(() => vi.restoreAllMocks());

  const port = marketingGuard({
    async save(_x: string) { throw new StoreDown(`row ${SECRET}`); },
    async odd() { throw SECRET; },
  }, "invalid-input");

  it("keeps the client's words and keeps the cause inside", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = await port.save("x") as unknown as
      { message: string; cause: Error };
    expect(r.message).toBe("save could not take that input");
    expect(r.cause).toBeInstanceOf(StoreDown);
    expect(JSON.stringify(r)).not.toContain("sk_live");
    expect(Object.keys(r)).toEqual(["ok", "code", "message"]);
  });

  it("logs what failed and where, never the text", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await port.save("x");
    await port.odd();
    const logged = warn.mock.calls.flat().join("\n");
    expect(logged).toContain("port save failed: StoreDown ECONNRESET");
    expect(logged).toContain("port-cause.test.ts:");
    expect(logged).toContain("port odd failed: thrown string");
    expect(logged).not.toContain("sk_live");
    expect(logged).not.toContain("words");
  });

  it("keeps the frames whatever the message is", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const short = marketingGuard({
      async empty() { throw new Error(""); },
      async tiny() { throw new Error("a"); },
      async odd() { throw new Error("at sk_live_x (row 1:2)"); },
    }, "invalid-input");
    await short.empty();
    await short.tiny();
    await short.odd();
    const logged = warn.mock.calls.flat() as string[];
    for (const l of logged) expect(l).toContain("port-cause.test.ts:");
    expect(logged.join()).not.toContain("sk_live");
  });
});
