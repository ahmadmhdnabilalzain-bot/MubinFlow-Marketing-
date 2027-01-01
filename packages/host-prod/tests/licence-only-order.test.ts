// LEDGER 4lu, 5dq: a client with only a licence, through the real chat,
// payment door and logo approval. The agent's seat is scripted.
import { describe, expect, it } from "vitest";
import { marketingIntakeChat } from "@payroll/marketing/marketing";
import { logoAct, logoEvents, logoState, queuedMessages }
  from "@payroll/marketing-worker-service";
import { scriptedWith, verdicts, YES }
  from "../../marketing/tests/marketing/services/intake-chat-kit";
import { serviceHost } from "../src";
import { pgRecords } from "../src/kv";
import { CLIENT } from "./kit";
import { world } from "./social-world";

describe("a client with only a licence who wants a website", () => {
  it("is asked, told the path, held, and woken by the logo", async () => {
    const w = await world({ unasked: true, noLogo: true });
    const c = await w.s.flow.choose(CLIENT, { start: "2027-03-01", days: 45 },
      "website");
    if (!c.ok) throw new Error(c.message);
    const seat = scriptedWith(false,
      () => ({ say: "Do you have a website, and a logo?" }),
      () => ({ say: "We start with the logo.", asksBack: "logoFiles",
        floor: [{ field: "logoFiles", value: "no, we have no logo" }] }),
      () => ({ say: "First the logo, then your website." }));
    const chat = marketingIntakeChat({ ports: w.h.ports,
      reviewer: verdicts(YES).reviewer, agent: seat.agent });
    await chat.start({ client: CLIENT, order: c.order.id,
      service: "website" });
    expect(seat.seen[0]!.orderOfWork).toMatch(
      /do you have a website\? do you have a logo\?.*website needs your logo/);
    await chat.reply(CLIENT, "We have our licence only, no logo.");
    // "no logo" never closes the line, and the agent is told why
    expect(seat.seen.at(-1)!.notice).toMatch(/logoFiles.*stays open/);
    const stored = async () => {
      const r = await w.h.ports.store.get(CLIENT, "intake-chat", CLIENT);
      if (!r.ok) throw new Error(r.message);
      return r.record;
    };
    expect((await stored()).floor["logoFiles"]).toBeUndefined();
    expect(await w.s.flow.payState(CLIENT, c.order.id))
      .toMatchObject({ ok: false, code: "order-waits" });

    // our logo, shown to the client, and their own approval of it
    const records = pgRecords(w.h.db, w.h.time.iso);
    const events = logoEvents(records), at = w.h.time.iso();
    const early = "2026-12-01T08:00:00Z";
    for (const e of [{ kind: "intake" }, { kind: "brief-confirmed" },
      { kind: "paid" }, { kind: "brief-written", text: "b", by: "s" },
      { kind: "brief-approved", said: "yes" },
      { kind: "routes", set: 1, routes: 5 },
      { kind: "picked", concept: "c1-1" },
      { kind: "kit", languages: ["en"] }, { kind: "kit-gates" },
      { kind: "approved" }]) {
      await events.add(CLIENT, "l1", { ...e, at: early } as never);
    }
    expect(logoState(await events.list(CLIENT, "l1"), at).step)
      .toBe("review");
    expect(await logoAct({ records, host: serviceHost(w.h) } as never,
      events, CLIENT, "l1", { kind: "accept" }, at)).toEqual({ ok: true });

    expect((await stored()).floor["logoFiles"]?.value)
      .toBe("our logo, which you approved");
    expect((await queuedMessages(records, CLIENT))
      .map((m) => m.en).join()).toMatch(/logo is approved.*reply yes/);
    await chat.reply(CLIENT, "Great.");
    expect(seat.seen.at(-1)!.orderOfWork).toMatch(/only for their yes/);
    expect(await w.s.flow.payState(CLIENT, c.order.id))
      .not.toMatchObject({ code: "order-waits" });
    await w.h.close();
  }, 120_000);
});
