// The stand-in of a piece's maker cites what its task was built from, as
// a real agent does: a refused citation is a fault to see, not one the
// stand-in swaps away.
import { describe, expect, it } from "vitest";
import { scripted } from "./kit";

describe("the stand-in's citations", () => {
  it("are its task's own, sent once", async () => {
    const builtFrom = [{ artifact: "creative-brief", version: 1 },
      { artifact: "brand-guidelines", version: 1 }];
    const task = { client: "demo-bakery", agent: "copywriter",
      artifact: "copy-deliverable", step: "start", version: 1,
      key: "rim-202612-001", period: "2026-12-01-31d", todo: "",
      builtFrom };
    const sent: any[] = [];
    await scripted()(task as never).run({ dispatch: async (_n: string,
      input: unknown) => {
      sent.push(input);
      return { text: "builds on creative-brief v1, which is not on file" };
    } } as never);
    expect(sent.map((i) => i.document.envelope.builtFrom))
      .toEqual([builtFrom]);
  });
});
