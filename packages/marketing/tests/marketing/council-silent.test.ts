// A silent seat, a refused key or a held door is no bad answer: the run
// hands the error on as it came. No slip is taken, nobody is replaced or
// dropped, and the other seats' answers are let in first.
import { describe, expect, it } from "vitest";
import {
  accountFault, noAnswer,
} from "../../../../tools/lib/seat-silence.mjs";
import { marketingRunCouncil } from "../../src/marketing";
import { input, member, three } from "./council-kit";

const FAULTS: [string, () => Error][] = [
  ["a silent seat", () => noAnswer("no answer came")],
  ["a refused key", () => accountFault("the key was refused")],
  ["a held door", () => Object.assign(new Error("held"), { held: {} })]];

/** `beta` answers `good` asks, then every ask of it fails with `fault`. */
function failing(good: number, fault: () => Error, broken = false) {
  const m = three();
  const beta = m[1]!;
  const real = beta.ask.bind(beta);
  let asks = 0, fresh = 0, done = 0;
  beta.ask = async (a) => {
    asks += 1;
    if (broken && asks === 1) return { ...await real(a), text: "{}" };
    if (asks > good) throw fault();
    return real(a);
  };
  beta.renew = () => { fresh += 1; return member("beta"); };
  for (const other of [m[0]!, m[2]!]) {
    const ask = other.ask.bind(other);
    other.ask = async (a) => {
      await new Promise((ok) => setTimeout(ok, 5));
      done += 1;
      return ask(a);
    };
  }
  return { m, asks: () => asks, fresh: () => fresh, done: () => done };
}

describe("a council seat that gives no answer", () => {
  it.each(FAULTS)("%s on the first ask ends the run with it",
    async (_n, fault) => {
      const f = failing(0, fault);
      const want = fault();
      await expect(marketingRunCouncil(input, f.m)).rejects
        .toMatchObject({ message: want.message, ...want });
      expect([f.asks(), f.fresh(), f.done()]).toEqual([1, 0, 2]);
    });
  it.each(FAULTS)("%s on the repair turn does the same",
    async (_n, fault) => {
      const f = failing(1, fault, true);
      await expect(marketingRunCouncil(input, f.m)).rejects
        .toThrow(fault().message);
      expect([f.asks(), f.fresh()]).toEqual([2, 0]);
    });
  it("a fresh member that is silent is not dropped either", async () => {
    const m = three();
    m[1]!.ask = async () => { throw new Error("broke"); };
    m[1]!.renew = () => ({ ...member("beta"),
      ask: async () => { throw noAnswer("no answer came"); } });
    await expect(marketingRunCouncil(input, m)).rejects
      .toMatchObject({ noAnswer: true });
  });
});
