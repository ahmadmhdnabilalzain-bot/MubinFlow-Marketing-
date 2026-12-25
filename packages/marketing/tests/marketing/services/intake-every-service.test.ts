// The brief's three chats in every service (LEDGER 5dv): one long
// message closes ten lines, half an answer stays open, and a chat that
// jumps about ends with every line closed or no confirmed brief.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES, MARKETING_POSITIONING_FIELDS }
  from "@payroll/contract";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingIntakeLine, marketingLinesMissing }
  from "../../../src/marketing/services/intake-lines";
import { allOf } from "./intake-chat-kit";

type Service = (typeof MARKETING_INTAKE_SERVICES)[number];
const empty = (service: Service, turns: string[]) => ({ service,
  turns: turns.map((text) => ({ from: "client" as const, text })),
  floor: {}, benchmarks: [], uploads: [], sector: "software" }) as never;

/** Lines answered by one plain sentence: no story, choice or ask. */
const plain = (service: Service) => allOf(service, []).filter((f) => {
  const q = marketingIntakeLine(service, f.field)!;
  return !q.minWords && !q.oneOf && !q.ownYes && !q.skipIf
    && !(MARKETING_POSITIONING_FIELDS as readonly string[])
      .includes(f.field);
});
const fill = (service: Service, st: never, floor: object[]) =>
  marketingFloorOf(st, { say: "", floor: floor as never }, "2026-12-25");

describe.each(MARKETING_INTAKE_SERVICES)("%s", (service) => {
  it("closes ten lines from one long first message", () => {
    const ten = plain(service).slice(0, 10);
    expect(ten).toHaveLength(10);
    const st = empty(service, [ten.map((f) => f.value).join(". ")]);
    const r = fill(service, st, ten);
    expect(r.problems).toEqual([]);
    expect(Object.values(r.floor).map((x) => x.said))
      .toEqual(Array(10).fill("0"));
  });
  it("keeps half an answer open however often it comes", () => {
    for (const v of ["we will see", "later", "we will see"]) {
      const r = fill(service, empty(service, [v]),
        [{ field: "contact", value: v }]);
      expect(r.floor["contact"], v).toBeUndefined();
    }
  });
  it("leaves every line not yet answered open in a jumping chat", () => {
    const all = plain(service);
    const jumped = [...all.filter((_, i) => i % 2),
      ...all.filter((_, i) => i % 2 === 0).slice(1)];
    let st = empty(service, []) as never as { turns: object[];
      floor: object };
    for (const f of jumped) {
      st = { ...st, turns: [...st.turns,
        { from: "client", text: f.value }] };
      st.floor = fill(service, st as never, [f]).floor;
    }
    const open = marketingLinesMissing(st as never);
    expect(open).toContain(all[0]!.field);
    for (const f of jumped) expect(open).not.toContain(f.field);
  });
});
