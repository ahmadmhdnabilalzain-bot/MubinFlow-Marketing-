// A client's words in an order's chat are answered on the real worker,
// across restarts. The Account Manager's seat is a stand-in; the pass of
// the seat that reads its words is given by the test.
import { describe, expect, it } from "vitest";
import { marketingDecide } from "@payroll/marketing/marketing";
import { CLIENT } from "./kit";
import { HOUR, orderChat } from "./chat-answer-kit";

const ANSWER = "Your first post is on Monday.";

describe("an order chat's answer on the worker", () => {
  it("the seat's answer is passed and reaches the client", async () => {
    const x = await orderChat(() => ({ ok: true, settled: true,
      en: ANSWER, ar: "منشورك الأول يوم الاثنين." }));
    expect((await x.sent()).map((m) => m.text.en))
      .toContain("We have your message and will reply here.");
    expect(await x.life(async () => (await x.answered()).length > 0))
      .toBe(true);
    await x.pass();
    x.clock.add(HOUR);
    expect(await x.life(async () => (await x.sent())
      .some((m) => m.text.en === ANSWER))).toBe(true);
    expect(x.seats[0]).toBe("account-manager");
    expect(await x.rows()).toEqual([]);
    await x.close();
  }, 200_000);

  it("a silent seat: one row, sent up, and then an answer", async () => {
    const x = await orderChat(() => ({ ok: false, message: "down" }));
    for (const minutes of [0, 10, 60]) {
      x.clock.add(minutes * 60_000);
      const had = x.seats.length;
      expect(await x.life(async () => x.seats.length > had)).toBe(true);
    }
    expect(await x.life(async () => (await x.rows()).length > 0))
      .toBe(true);
    expect(await x.rows()).toMatchObject([{ owner: "account-manager",
      escalatedTo: "operations-manager" }]);
    await x.pass();
    x.clock.add(HOUR);
    // the honest line: management decides, and the matter goes to it
    expect(await x.life(async () => (await x.sent()).some((m) =>
      /decision from MubinFlow's management/.test(m.text.en))))
      .toBe(true);
    const due = await x.h().ports.store.list(CLIENT, "owner-decision");
    expect(due.ok && due.records).toHaveLength(1);
    const said = await marketingDecide({ store: x.h().ports.store,
      now: () => x.h().time.iso() }, { client: CLIENT, by: "owner-1",
      decision: due.ok ? due.records[0]!.record.id : "", kind: "reply",
      en: ANSWER, ar: "منشورك الأول يوم الاثنين." });
    expect(said.ok).toBe(true);
    expect((await x.sent()).map((m) => m.text.en)).toContain(ANSWER);
    await x.close();
  }, 250_000);
});
