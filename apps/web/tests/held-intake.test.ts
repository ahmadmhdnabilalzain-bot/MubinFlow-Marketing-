// A failed read of what a client saved is never taken for "nothing
// saved": no page shows it as empty and no save writes over it.
import { describe, expect, it, vi } from "vitest";
import { Went, form, went } from "./audit-kit";

const h = vi.hoisted(() => ({ code: "transaction-failed",
  saved: [] as unknown[] }));
const get = async (_c: string, what: string) => what === "intake"
  ? { ok: false, code: h.code, message: "down" }
  : { ok: false, code: "not-found", message: "none" };
const kit = { ports: { store: { get,
  list: async () => ({ ok: true, records: [{ record: { envelope: {
    artifact: "client-brief", status: "released", version: 1 },
    body: {} } }] }) },
  identity: { require: async () => ({ ok: true }) },
  clock: { localDate: async () => ({ ok: true, date: "2026-12-01" }) } } };
const save = async (i: unknown) => { h.saved.push(i); return { ok: true }; };
const seat = { session: "s", client: "c1", signer: { userId: "u" } };

vi.mock("next/navigation", () => ({ redirect: (to: string) => {
  throw new Went(to); } }));
vi.mock("../src/server/host", () => ({ kit: async () => kit }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => seat }));
vi.mock("../src/server/services", () => ({ services: async () => ({
  intake: { saveDetails: save } }) }));

describe("a failed read of the saved words", () => {
  it("stops the answers from being saved", async () => {
    const { saveAnswersOf } =
      await import("../src/server/data/mine-answers");
    const r = await saveAnswersOf(seat as never, "c1", { a: "new" });
    expect(r).toMatchObject({ ok: false, code: "store-failed" });
    expect(h.saved).toEqual([]);
  });
  it("stops the files step and says so", async () => {
    const { saveFiles } = await import("../src/app/client/actions");
    const to = await went(saveFiles(form({ website: "https://a.ae" })));
    expect(to).toContain("e=store-failed");
    expect(h.saved).toEqual([]);
  });
  it("never shows the set-up or the notes as empty", async () => {
    const { setupOf } = await import("../src/server/data/mine-setup");
    const { notesOf } = await import("../src/server/data/mine-api");
    for (const r of [await setupOf(seat as never, "c1"),
      await notesOf(seat as never, "c1")]) {
      expect(r).toMatchObject({ ok: false, code: "internal-error" });
    }
  });
  it("never shows the questions as unanswered", async () => {
    const { questionsOf } =
      await import("../src/server/data/mine-questions");
    expect(await questionsOf(seat as never, "c1"))
      .toMatchObject({ ok: false, code: "internal-error" });
  });
  it("reads nothing kept yet as empty", async () => {
    h.code = "not-found";
    const { saveAnswersOf } =
      await import("../src/server/data/mine-answers");
    expect(await saveAnswersOf(seat as never, "c1", { a: "new" }))
      .toEqual({ ok: true });
    expect(h.saved).toHaveLength(1);
  });
});
