import { describe, expect, it } from "vitest";
import { freshDb } from "../../host-prod/tests/kit";
import { openWorld } from "../src";

describe("probe", () => {
  it("opens", async () => {
    const w = await openWorld({ db: await freshDb(),
      start: "2026-12-07T05:00:00.000Z" });
    console.log(w.h.report().parts.map((p) => `${p.id}=${p.state}`)
      .join(" "));
    await w.stop();
    expect(true).toBe(true);
  });
});
