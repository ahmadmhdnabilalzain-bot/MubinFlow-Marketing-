// A support seat that was never asked (held, or our key refused) is no
// try: nothing is counted and nothing goes up; the key is told at once.
import { marketingAnswerSupport } from "../../src/marketing";
import { describe, expect, it } from "vitest";
import { accountFault } from "../../../../tools/lib/seat-silence.mjs";
import { CLIENT } from "./services/m2a-kit";
import { silentSeat, type SilentSeat } from "./support-silent-kit";

const run = async (x: SilentSeat, fault: () => Error) => {
  for (let m = 0; m <= 1800; m += 60) {
    x.at(m);
    await marketingAnswerSupport(x.env, async () => { throw fault(); });
  }
};
const replies = async (x: SilentSeat) => {
  const l = await x.r.ports.store.list(CLIENT, "support-reply");
  return l.ok ? l.records.length : -1;
};
const rows = async (x: SilentSeat) => {
  const l = await x.r.ports.store.list(CLIENT, "alarm");
  return l.ok ? l.records.map((y) => y.record)
    .filter((y) => y.closedAt === undefined) : [];
};
const held = () => Object.assign(new Error("held"), { held: true });

describe("a support seat that was not asked", () => {
  it("counts no try for a held call", async () => {
    const x = await silentSeat();
    await run(x, held);
    expect(await replies(x)).toBe(0);
    expect(await rows(x)).toEqual([]);
  });
  it("files one row for a refused key and closes it by the answer",
    async () => {
      const x = await silentSeat();
      await run(x, () => accountFault("refused"));
      expect(await replies(x)).toBe(0);
      expect((await rows(x)).map((r) => r.subject))
        .toEqual(["key support"]);
      x.at(2000);
      await marketingAnswerSupport(x.env, async () => ({ ok: true,
        settled: true, en: "Ships Monday.", ar: "يشحن." }));
      expect(await rows(x)).toEqual([]);
    });
});
