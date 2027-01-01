// The owner's rule: nothing goes out while a talk about it has no final
// confirmation. A talk about figures already read is not about a post or
// an ad: it holds only their delivery, even where it names the order.
import { describe, expect, it } from "vitest";
import { MarketingAlarmKind } from "@payroll/contract";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import {
  marketingAboutDelivery, marketingTalkShut,
} from "../../../src/marketing/services/talk-door";
import {
  marketingAlarmTalkId,
} from "../../../src/marketing/services/talk-figures";

const C = "client-a";
const JOB = "C-0001-J001";
const FIGURES = ["week-behind", "post-behind", "days-not-read"];
const post = { order: { jobs: [JOB] }, piece: ["content-calendar", "p1"] };
const ad = { order: { jobs: [JOB] }, piece: null,
  governedBy: ["paid-media-plan"] };
const delivery = marketingAboutDelivery({ jobs: [JOB] });

function talk(kind: MarketingAlarmKind, more: object = {}) {
  const history = [{ closedAt: "2026-12-01T07:30:00.000Z" }];
  const alarm = { kind, subject: "s", history } as never;
  return { ...marketingTalkOpen({ id: marketingAlarmTalkId(C, alarm),
    client: C, channel: "escalation", opener: "account-manager",
    to: "operations-manager", question: "What do we say of this?",
    event: "answerer", jobNumber: JOB }, "2026-12-23T07:30:00.000Z"),
  ...more, alarm };
}

/** A store that applies what is asked for, as the real one does. */
const ops = (t: ReturnType<typeof talk>) => {
  const { alarm, ...record } = t;
  const all: Record<string, unknown[]> = { consult: [record],
    alarm: [alarm], job: [{ number: JOB }] };
  return { list: async (_c: string, what: string,
    keep: (r: unknown) => boolean = () => true) => ({ ok: true,
    records: (all[what] ?? []).filter(keep)
      .map((r) => ({ record: r })) }) } as never;
};
const held = async (t: ReturnType<typeof talk>, about: object) =>
  await marketingTalkShut(ops(t), C, about as never) !== null;

describe("a talk about figures already read", () => {
  // our own housekeeping holds nothing at all, by its own rule
  for (const kind of MarketingAlarmKind.options
    .filter((k) => k !== "price-stale")) {
    const figures = FIGURES.includes(kind);
    it(`${kind}: ${figures ? "holds delivery only" : "holds its order"}`,
      async () => {
        // marked as it is opened now, and one stored before the mark
        for (const more of [figures ? { aboutFigures: true } : {}, {}]) {
          const t = talk(kind, more);
          expect(await held(t, delivery)).toBe(true);
          expect(await held(t, post)).toBe(!figures);
          expect(await held(t, ad)).toBe(!figures);
        }
      });
  }

  it("a talk it leads to about a post still holds that post", async () => {
    const t = { ...talk("week-behind"), id: "follow-up", piece: "p1" };
    expect(await held(t, post)).toBe(true);
  });
});
