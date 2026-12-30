// A film nobody has watched is held from going out by itself, so our team
// sees it: one item, once, gone when the piece is answered.
import { describe, expect, it } from "vitest";
import { marketingPieceIdOf } from "@payroll/marketing/marketing";
import { approvedPieces } from "../src/approved-job";
import { AT, calendar, copy, film, store } from "./posts-kit";

function world() {
  const x = store([calendar(), copy("rim-202612-001", "Fresh today."),
    film("rim-202612-001")]);
  const base = x.s as any;
  const w = x;
  // the finished film of the piece, with no report of anyone watching it
  const seen = { piece: marketingPieceIdOf("acme", "rim-202612-001",
    "slot"), stepId: "render-final-1", state: "succeeded",
  result: "acme/media/x.mp4" };
  const s = { ...base,
    get: async (c: string, col: string, id: string) =>
      w.all[col] ? base.get(c, col, id) : { ok: false },
    list: async (c: string, col: string,
    f?: (r: any) => boolean) => {
    const got = col === "document" || col === "media-job"
      || w.all[col] ? await base.list(c, col) : { records: [] };
    const more = col === "media-job"
      ? [{ record: seen, version: 1 }] : [];
    return { ok: true, records: [...got.records, ...more]
      .filter((r) => !f || f(r.record)) };
  } };
  const kept = new Map<string, any>();
  const records = { get: async (_a: string, k: string) => kept.get(k),
    put: async (_a: string, k: string, v: unknown) => { kept.set(k, v); },
    list: async (_a: string, prefix = "") => [...kept.keys()]
      .filter((key) => key.startsWith(prefix)).map((key) => ({ key })) };
  const run = () => approvedPieces({ host: { ports: { store: s } },
    records } as never, "acme", AT, []);
  return { x, run, items: () => [...kept.values()]
    .filter((v) => v.kind === "film-unwatched") };
}

describe("a film nobody watched", () => {
  it("is one item on the team's page, until the piece is answered",
    async () => {
      const w = world();
      await w.run();
      await w.run();
      expect(w.items()).toMatchObject([{ client: "acme", status: "open" }]);
      const action = [...w.x.all["action"]!.values()][0];
      w.x.all["action"]!.set(action.id, { ...action, state: "done" });
      await w.run();
      expect(w.items()).toMatchObject([{ status: "released" }]);
    });
});
