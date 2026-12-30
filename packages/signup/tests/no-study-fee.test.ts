// LEDGER 5dq, 5dr: there is no study fee.
import * as signup from "../src";
import { describe, expect, it } from "vitest";
import { signedUp, world } from "./kit";

describe("5dq 5dr: no study fee", () => {
  it("opens no fee order for a new client", async () => {
    const w = world();
    const { client, order } = await signedUp(w);
    expect((await w.book.orders(client)).map((o) => o.id))
      .toEqual([order.id]);
  });

  it("has no fee left to ask for", () => {
    expect(Object.keys(signup).filter((n) =>
      /studyFee|studyOrder|mayStudy|credit/i.test(n))).toEqual([]);
  });
});
