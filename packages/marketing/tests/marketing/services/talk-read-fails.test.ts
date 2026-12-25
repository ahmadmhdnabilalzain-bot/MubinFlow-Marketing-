// A task that could not be read stops the move and says so in the log:
// it is never taken for a task that needs nothing.
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { describe, expect, it, vi } from "vitest";
import { marketingTalkFollow } from "../../../src/marketing/services/talks";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const A = "00000000-0000-4000-8000-00000000000a";
const B = "00000000-0000-4000-8000-00000000000b";

describe("a failed task read in a talk's move", () => {
  it.each([["holding the asker", A, undefined],
    ["closing the moved task", B, B]])(
    "stops and is logged: %s", async (_name, broken, moved) => {
      const r = await m2aRig();
      const talk = marketingTalkOpen({ id: A, client: CLIENT,
        channel: "consult", opener: "copywriter", to: "project-manager",
        question: "Warm?", askerTask: A, consultTask: B }, AT);
      await r.ports.store.create(CLIENT, "consult", talk);
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      const done = await r.ports.store.transaction(CLIENT, (tx) =>
        marketingTalkFollow({ ...tx, get: (async (c: string, col: string,
          key: string) => (col === "task" && key === broken
          ? { ok: false, code: "store-failed", message: "down" }
          : tx.get(c, col as never, key))) as never }, talk, 1,
        { now: AT, period: "2026-12-01-31d",
          ...(moved ? { moved } : {}) }) as never);
      expect((done as { ok: boolean } | null)?.ok).toBe(false);
      expect(log.mock.calls.join(" ")).toContain(broken);
      log.mockRestore();
    });
});
