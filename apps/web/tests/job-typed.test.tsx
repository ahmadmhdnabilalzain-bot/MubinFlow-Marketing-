// A refused act on a job page gives the typed words back; secrets are
// never kept.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { memoryKv, useSharedKv } from "../src/server/shared-kv";
import { Went, form, html, went } from "./audit-kit";

const h = vi.hoisted(() => ({ ok: false, broke: false, card: false,
  thrown: null as unknown }));
vi.mock("next/navigation", async (real) => ({
  unstable_rethrow: (await real<typeof import("next/navigation")>())
    .unstable_rethrow,
  redirect: (to: string) => { throw new Went(to); } }));
vi.mock("../src/server/seat", () => ({ requireClientPerson: async () =>
  ({ client: "c1", signer: { userId: "u1" } }) }));
vi.mock("../src/server/data/mine-job", () => ({ jobAct: async () => {
  if (h.thrown) throw h.thrown;
  if (h.broke) throw new Error("down");
  return h.ok ? { ok: true } : { ok: false,
    code: h.card ? "card-number-refused" : "store-failed" };
} }));
vi.mock("../src/server/data/mine-motion", () => ({}));

beforeEach(() => { useSharedKv(memoryKv()); h.ok = false; h.broke = false;
  h.card = false; });
const acts = () => import("../src/app/client/job/[job]/actions");
const typed = async (job = "J1", user = "u1") => (await import(
  "../src/server/job-typed")).typedOf(user, job);

describe("a refused act on a job page", () => {
  it("keeps the words, for that person and job only", async () => {
    const { askChange } = await acts();
    expect(await went(askChange(form({ job: "J1", request: "Bluer" }))))
      .toContain("e=store-failed");
    expect(await typed()).toEqual({ request: "Bluer" });
    expect(await typed("J2")).toEqual({});
    expect(await typed("J1", "u2")).toEqual({});
  });
  it("keeps them when the act fails outright", async () => {
    h.broke = true;
    const { sceneSay } = await acts();
    expect(await went(sceneSay(form({ job: "J1", words: "Slower" }))))
      .toContain("e=other");
    expect(await typed()).toEqual({ words: "Slower" });
  });
  it("lets Next's own redirect and not-found pass through", async () => {
    const real = await vi.importActual<typeof import("next/navigation")>(
      "next/navigation");
    const { askChange } = await acts();
    for (const go of [() => real.redirect("/sign-in"), real.notFound]) {
      try { go(); } catch (e) { h.thrown = e; }
      await expect(askChange(form({ job: "J1", request: "x" })))
        .rejects.toBe(h.thrown);
    }
    h.thrown = null;
  });
  it("never keeps a password, token or code", async () => {
    const { askChange } = await acts();
    await went(askChange(form({ job: "J1", request: "x", user: "noor",
      pass: "p4ss", token: "tok", code: "123" })));
    expect(await typed()).toEqual({ request: "x" });
  });
  it("forgets them once the act goes through", async () => {
    const { askChange, saveHosting } = await acts();
    await went(askChange(form({ job: "J1", request: "Bluer" })));
    await went(saveHosting(form({ job: "J1", domain: "a.ae" })));
    h.ok = true;
    await went(askChange(form({ job: "J1", request: "Bluer" })));
    expect(await typed()).toEqual({ domain: "a.ae" });
  });
});

describe("the forms", () => {
  it("show the words again", async () => {
    const { JobScene } = await import("../src/components/client/job-scene");
    const card = { open: true, turns: [], pending: null, left: 1,
      canSay: true };
    const out = await html(<JobScene job="J1" card={card} lang="en"
      typed={{ words: "Slower, please" }} />);
    expect(out).toContain("Slower, please</textarea>");
  });
});

describe("words too long to keep", () => {
  it("are refused in clear words, never shortened", async () => {
    const { askChange } = await acts();
    expect(await went(askChange(form({ job: "J9",
      request: "a".repeat(20_001) })))).toContain("e=too-long");
    expect(await typed("J9")).toEqual({});
  });
});

describe("a card number typed on a job page", () => {
  it("is not kept, and what was kept is removed", async () => {
    const { askChange } = await acts();
    await went(askChange(form({ job: "J7", request: "Bluer" })));
    h.card = true;
    await went(askChange(form({ job: "J7",
      request: "card 4111 1111 1111 1111" })));
    expect(await typed("J7")).toEqual({});
  });
});
