// Silence approves after 48 hours and no sooner (LEDGER 4ry): the
// set-up screen says so, offers no shorter time and saves none.
import { describe, expect, it, vi } from "vitest";
import en from "../src/messages/en.json";
import ar from "../src/messages/ar.json";
import { MARKETING_SILENCE_DEFAULT_HOURS }
  from "../../../packages/engine/src/marketing/silence";
import { Went, form, went } from "./audit-kit";

const saved = vi.hoisted(() => [] as { hours: unknown }[]);
vi.mock("next/navigation", () => ({ redirect: (to: string) => {
  throw new Went(to); } }));
vi.mock("../src/server/seat", () => ({ requireClientPerson: async () =>
  ({ client: "c1", session: "s", signer: { userId: "u" } }) }));
vi.mock("../src/server/services", () => ({ services: async () => ({
  setup: { saveSilence: async (i: { hours: unknown }) => {
    saved.push(i); return { ok: true }; } } }) }));
vi.mock("../src/server/host", () => ({ kit: async () => ({ ports: {
  store: { get: async () => ({ ok: false, code: "not-found" }),
    list: async () => ({ ok: true, records: [] }) },
  identity: { require: async () => ({ ok: true }) },
  clock: { localDate: async () => ({ ok: true, date: "2026-12-01" }) } } }) }));

describe("when silence counts as a yes", () => {
  it("shows and saves 48 hours unless the client says longer", async () => {
    const { setupOf } = await import("../src/server/data/mine-setup");
    const r = await setupOf({ client: "c1", session: "s" } as never, "c1");
    expect(r.ok && r.value.silence).toBe(MARKETING_SILENCE_DEFAULT_HOURS);
    const { savePeople } = await import("../src/app/client/actions");
    await went(savePeople(form({ silence: "" })));
    await went(savePeople(form({ silence: "12" })));
    expect(saved.map((s) => s.hours)).toEqual([48, 48]);
  });
  it("says 48 in both languages", () => {
    for (const m of [en, ar]) {
      expect(m.me.setup.silenceNote).toContain("48");
    }
  });
});
