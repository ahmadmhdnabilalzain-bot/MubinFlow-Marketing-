// The link to pay opens only on the client's yes to the whole brief as
// it stands now, for this order (LEDGER 4lq, 5dw): a yes for another
// order or an older brief keeps the door shut.
import { marketingChatKey } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingBriefHash, marketingFormChanged, marketingListMissing,
  marketingLogoApproved,
} from "../../../src/marketing";
import { marketingVerdictStands }
  from "../../../src/marketing/services/intake-verdict";
import { giveList, readWhole } from "./list-kit";

const SERVICES = ["website", "logo-identity", "organic-social",
  "search-optimisation", "paid-social"] as const;

/** A store of one chat, the list complete and confirmed. */
async function world(service: (typeof SERVICES)[number]) {
  let rec: any;
  const store = {
    // no row of our team's is on file
    get: async (_c: string, kind: string) => rec && kind !== "task"
      ? { ok: true, record: rec, version: 1 }
      : { ok: false, code: "not-found" },
    create: async (_c: string, _k: string, r: any) => {
      rec = r; return { ok: true };
    },
    replace: async (_c: string, n: string, _k: string, r: any) => {
      if (n === "intake-chat") rec = r;
      return { ok: true };
    },
    transaction: async (_c: string, run: (tx: any) => unknown) =>
      run(store),
  } as never;
  await giveList(store, "c", "o-1", service);
  delete rec.briefYes;
  // this store answers for the signed-up order too: an ads order has
  // the client's yes to its monthly budget
  if (service === "paid-social") rec.adYes = { aed: 3000 };
  const missing = () => marketingListMissing(store, "c", service, "o-1");
  const yes = (order = "o-1") => {
    rec.briefYes = { order, at: rec.confirmedAt, by: "c",
      hash: marketingBriefHash(rec) };
  };
  return { rec: () => rec, missing, yes, store,
    key: marketingChatKey("c", service) };
}

const ONCE = "your approval once more: open the chat, read your "
  + "answers and press Approve";

describe("the yes to the whole brief, asked at the door", () => {
  it.each(SERVICES)("%s: shut without it, open with it, shut again "
    + "when an answer changes", async (service) => {
    const w = await world(service);
    const name = service.replace(/-/g, " ");
    const shut = [`your yes to the whole ${name} brief as it is now`];
    expect(await w.missing()).toEqual(shut);
    w.yes();
    expect(await w.missing()).toEqual([]);
    const [field] = Object.keys(w.rec().floor);
    w.rec().floor[field!].value = "Changed after the yes";
    expect(await w.missing()).toEqual([ONCE]);
    readWhole(w.rec());
    expect(await w.missing()).toEqual([]);
  });
  it("does not take a yes given for another order", async () => {
    const w = await world("website");
    w.yes("o-0");
    expect(await w.missing()).toHaveLength(1);
  });
});

describe("a record confirmed before a line was added", () => {
  it("is not held for a question it can no longer answer", async () => {
    const w = await world("paid-social");
    delete w.rec().floor["socialPages"];
    readWhole(w.rec());
    w.yes();
    expect(await w.missing()).toEqual([]);
    // an open chat still owes it, and so does a confirmed record
    // short of a line that was always asked
    delete w.rec().floor["offer"];
    expect(await w.missing()).not.toEqual([]);
    delete w.rec().confirmedAt;
    expect((await w.missing()).join()).toContain("social pages");
  });
});

describe("a confirmed record's yes stands as it was given", () => {
  it("is not recounted when our lines print otherwise", async () => {
    const w = await world("website");
    w.yes();
    w.rec().briefYes.hash = "f".repeat(64);
    expect(await w.missing()).toEqual([]);
  });
  // no road writes an answer to a confirmed record without reopening
  it("takes no logo answer when our logo is approved", async () => {
    const w = await world("website");
    w.yes();
    delete w.rec().floor["logoFiles"];
    const before = JSON.stringify(w.rec());
    expect(await marketingLogoApproved(w.store, "c", "2026-12-31"))
      .toEqual([]);
    expect(JSON.stringify(w.rec())).toBe(before);
  });
  it("is taken back when they change the ads form", async () => {
    const w = await world("paid-social");
    w.yes();
    await marketingFormChanged(w.store, { client: "c", order: "o-1",
      fields: { monthlyAdBudgetAed: 4000 }, at: "2026-12-31" });
    expect(w.rec().confirmedAt).toBeUndefined();
    expect(w.rec().briefYes).toBeUndefined();
    expect(await w.missing()).not.toEqual([]);
  });
  it.each([["read before it", true], ["not yet read", false]])(
    "the form's change keeps a verdict on words %s", async (_n, read) => {
      const w = await world("paid-social");
      w.yes();
      if (!read) {
        w.rec().turns.push({ from: "client", at: "2026-12-30",
          text: "We have no licence." });
      }
      expect(marketingVerdictStands(w.rec())).toBe(read);
      await marketingFormChanged(w.store, { client: "c", order: "o-1",
        fields: { monthlyAdBudgetAed: 4000 }, at: "2026-12-31" });
      expect(marketingVerdictStands(w.rec())).toBe(read);
    });
});
