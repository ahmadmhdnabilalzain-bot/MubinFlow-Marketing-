// Support has a limit per e-mail address and per visitor, through its
// own port, and takes nothing without it.
import { describe, expect, it } from "vitest";
import { marketingFileSupport, marketingMemoryStore }
  from "../../src/marketing";
import { tryCounter } from "./try-counter-kit";

const env = (limit?: ReturnType<typeof tryCounter>) => ({
  store: marketingMemoryStore(), fallbackClient: "operator-own",
  now: () => "2026-12-16T09:00:00.000Z", ...(limit ? { limit } : {}) });
const file = (e: ReturnType<typeof env>, email: string, visitor: string) =>
  marketingFileSupport(e, { client: null, topic: "other", email, visitor,
    message: "hello", lang: "en" });

describe("support limits", () => {
  it("refuses when there is no counter", async () => {
    expect(await file(env(), "a@b.example", "v1"))
      .toMatchObject({ ok: false, code: "no-limit" });
  });
  it("stops one address, whoever the visitor", async () => {
    const e = env(tryCounter());
    for (let n = 0; n < 5; n++) {
      expect((await file(e, "A@b.example", `v${n}`)).ok).toBe(true);
    }
    expect(await file(e, "a@b.example", "v9"))
      .toMatchObject({ ok: false, code: "too-many" });
  });
  it("stops one visitor, whatever the address", async () => {
    const e = env(tryCounter());
    for (let n = 0; n < 10; n++) {
      expect((await file(e, `a${n}@b.example`, "v1")).ok).toBe(true);
    }
    expect(await file(e, "z@b.example", "v1"))
      .toMatchObject({ ok: false, code: "too-many" });
  });
});

describe("a support message of ninety thousand characters", () => {
  it("is kept whole in the entry", async () => {
    const long = "we bake sourdough. ".repeat(4_800).trim();
    const r = await marketingFileSupport(env(tryCounter()), { client: null,
      topic: "other", email: "a@b.example", visitor: "v1", message: long,
      lang: "en" });
    expect(r.ok && r.entry.message).toBe(long);
  });
});
