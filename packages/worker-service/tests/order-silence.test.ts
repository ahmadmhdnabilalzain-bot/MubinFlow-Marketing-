// Silence on a name two orders hold: both are asked, and each answer
// serves the one it names; the one left waiting is then its own.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import {
  J1, J2, KEY, P1, put, rigged, rows, S,
} from "../../marketing/tests/marketing/services/two-orders-kit";
import { move } from "../src/silence";

describe("silence on a name two orders hold", () => {
  it("asks, serves the one named, then the other by itself", async () => {
    const r = await rigged();
    await put(r, "copy-deliverable", J1, P1);
    await put(r, "copy-deliverable", J2, P1);
    const ports: any = r.host.ports;
    const w: any = { client: r.client, view: { level: 1, major: false } };
    const step: any = { kind: "client-approve", artifact:
      "copy-deliverable", version: 2, key: KEY, period: P1 };
    const go = () => move(ports, w, step, "silent 48 hours", "2027-02-03");
    const yes = async () => ((await S(r).list(r.client, "document")) as any)
      .records.map((x: any) => x.record).filter((d: any) =>
        d.envelope.clientApproval).map((d: any) => d.jobNumber).sort();
    expect(await go()).toBe(false);
    const [asked] = await rows(r, "order silence ");
    expect(asked.asked).toEqual([J1, J2]);
    await marketingAnswerAlarm(S(r) as never, r.client, asked.kind,
      asked.subject, "2027-02-03T09:00:00Z", "account-manager",
      { kind: "action", words: J2 });
    expect(await go()).toBe(true);
    expect(await yes()).toEqual([J2]);
    expect(await go()).toBe(true);
    expect(await yes()).toEqual([J1, J2]);
  });
});
