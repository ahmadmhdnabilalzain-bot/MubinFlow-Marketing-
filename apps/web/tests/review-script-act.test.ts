// Review (LEDGER 4xa): an edited video script reaches the job whole.
// A script runs to several shots, each with its scene, voice line and
// on-screen text: the edit may not be cut short on the way in.
import { CLIENT_WORDS_MAX }
  from "@payroll/marketing-client-api/limits";
import { beforeEach, describe, expect, it, vi } from "vitest";

const acts: Record<string, unknown>[] = [];
vi.mock("../src/server/data/common", async (orig) => ({
  ...(await orig<typeof import("../src/server/data/common")>()),
  seatFor: async () => ({ ok: true, value: { ports: { store: {
    list: async () => ({ ok: true, records: [] }),
    get: async () => ({ ok: false }) } } } }) }));
vi.mock("../src/server/load", () => ({
  loadServer: async () => ({
    piecesOf: async () => [{ id: "p9", kind: "reel",
      scripting: { status: "open" } }],
    fileAct: async (_c: string, _o: string, a: Record<string, unknown>) => {
      acts.push(a); } }) }));

import { actOn } from "../src/server/social-view";
import type { Seat } from "../src/server/seat";

const seat = {} as Seat;
beforeEach(() => { acts.length = 0; });

describe("a script edit", () => {
  it("planted: a script of several shots is kept whole, not cut at 600",
    async () => {
      const shot = (i: number) => `Shot ${i} (6 seconds): a slow pour of `
        + `coffee over warm bread in the morning light\nVoice: Fresh `
        + `bread, baked at dawn, number ${i}\nOn-screen text: Baked fresh`;
      const text = ["Length: 30 seconds", ...[1, 2, 3, 4, 5].map(shot)]
        .join("\n");
      expect(text.length).toBeGreaterThan(600);
      const r = await actOn(seat, "c", "o1", "p9",
        { kind: "script-edit", text });
      expect(r.ok).toBe(true);
      expect(acts[0]!["text"]).toBe(text);
    });
  it("a script past the script limit is refused in words, not cut",
    async () => {
      const r = await actOn(seat, "c", "o1", "p9",
        { kind: "script-edit", text: "x".repeat(CLIENT_WORDS_MAX + 1) });
      expect(r.ok).toBe(false);
      expect(acts).toEqual([]);
    });
});
