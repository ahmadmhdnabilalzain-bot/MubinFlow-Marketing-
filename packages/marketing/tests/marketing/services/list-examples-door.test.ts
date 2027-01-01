// The client's examples are asked and never a must to have (LEDGER 5dv):
// "none" or "you decide" answers the question and the payment door opens;
// a client never asked keeps it shut.
import { describe, expect, it } from "vitest";
import {
  MARKETING_SIGNUP_SERVICES, marketingChatKey,
} from "@payroll/contract";
import { marketingBriefHash }
  from "../../../src/marketing/services/intake-chat-brief";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingListMissing }
  from "../../../src/marketing/services/list-missing";
import { giveList, readWhole } from "./list-kit";

const EXAMPLES = /example/;
type Service = (typeof MARKETING_SIGNUP_SERVICES)[number];

/** A store holding one intake record, filled but for the examples. */
async function unasked(service: Service) {
  let record: any;
  const store = {
    get: async (_c: string, n: string, key: string) =>
      // an ads order's budget yes is a must of its own (4gr)
      n === "signup-order"
        ? { ok: true as const,
          record: { adYes: { aed: 1000 }, briefYes: {} } }
        : record && key === marketingChatKey("c", service)
        ? { ok: true as const, record, version: 1 }
        : { ok: false as const, code: "not-found" as const },
    create: async (_c: string, _n: string, r: unknown) => {
      record = r;
      return { ok: true as const };
    },
  } as never;
  await giveList(store, "c", "o1", service, ["references"]);
  return { store, record: () => record };
}

describe("the examples question at the payment door", () => {
  it.each(MARKETING_SIGNUP_SERVICES)("%s: never asked, the door stays "
    + "shut", async (service) => {
    const { store } = await unasked(service);
    const missing = await marketingListMissing(store, "c", service, "o1");
    expect(missing).toHaveLength(1);
    expect(missing[0]).toMatch(EXAMPLES);
  });

  describe.each(["none", "you decide"])("the client says %j", (said) => {
    it.each(MARKETING_SIGNUP_SERVICES)("%s: the line closes and the door "
      + "opens", async (service) => {
      const { store, record } = await unasked(service);
      const st = record();
      const filed = marketingFloorOf({ ...st,
        turns: [{ from: "client", text: said }] } as never,
      { say: "", floor: [{ field: "references", value: said }] },
      "2026-12-07");
      expect(filed.problems).toEqual([]);
      st.floor = filed.floor;
      // the answer changed the brief, so the client's yes is given anew
      readWhole(st);
      st.briefYes = { ...st.briefYes, hash: marketingBriefHash(st) };
      expect(await marketingListMissing(store, "c", service, "o1"))
        .toEqual([]);
    });
  });
});
