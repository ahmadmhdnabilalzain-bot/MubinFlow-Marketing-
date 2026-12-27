// A client's change to a built website reaches the maker by itself on
// the runner's own ticks, and never ends silently.
import { describe, expect, it } from "vitest";
import { changeWorld } from "./change-kit";

const changeRows = (rows: { matter: string }[]) =>
  rows.filter((r) => r.matter.startsWith("change-ask/"));

describe("a change asked on a built website", () => {
  it("that no step takes raises one row by the next tick", async () => {
    const w = await changeWorld();
    expect(await w.ask("Make the headline larger.")).toMatchObject(
      { ok: true, round: 1 });
    await w.tick();
    await w.tick();
    await w.tick();
    const rows = changeRows(w.held());
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ to: "account-manager" });
    // the round run by another road: the row goes by itself
    const got = await w.s.list("demo-bakery", "job-adjustment");
    if (!got.ok) throw new Error("unread");
    const one = got.records[0]!;
    const put = await w.s.replace("demo-bakery", "job-adjustment",
      { ...one.record, done: true, change: "x",
        doneAt: w.h.time.iso() }, one.version);
    await w.tick();
    expect(changeRows(w.held())).toHaveLength(0);
  }, 60_000);
});
