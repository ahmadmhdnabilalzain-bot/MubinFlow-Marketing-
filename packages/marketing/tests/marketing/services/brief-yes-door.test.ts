// The link to pay opens only on the client's yes to the whole brief as
// it stands now, for this order (LEDGER 4lq, 5dw): a yes for another
// order or an older brief keeps the door shut.
import { marketingChatKey } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingBriefHash, marketingListMissing, marketingOwnHash,
} from "../../../src/marketing";
import { giveList, readWhole } from "./list-kit";

const SERVICES = ["website", "logo-identity", "organic-social",
  "search-optimisation", "paid-social"] as const;

/** A store of one chat, the list complete and confirmed. */
async function world(service: (typeof SERVICES)[number]) {
  let rec: any;
  const store = {
    get: async () => rec ? { ok: true, record: rec, version: 1 }
      : { ok: false },
    create: async (_c: string, _k: string, r: any) => {
      rec = r; return { ok: true };
    },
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
  return { rec: () => rec, missing, yes,
    key: marketingChatKey("c", service) };
}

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
    expect(await w.missing()).toEqual(shut);
    // their yes alone does not stand for the reader's
    w.yes();
    expect(await w.missing()).toEqual(["our check of your latest answers"]);
    readWhole(w.rec());
    w.yes();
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

describe("a yes is to the client's own answers", () => {
  const PRINTED_AGAIN = "f".repeat(64);
  it("stands when only our lines print otherwise", async () => {
    const w = await world("website");
    w.yes();
    w.rec().briefYes.own = marketingOwnHash(w.rec());
    // our question reworded, moved or taken out: other printed text
    w.rec().briefYes.hash = PRINTED_AGAIN;
    expect(await w.missing()).toEqual([]);
    const [field] = Object.keys(w.rec().floor);
    w.rec().floor[field!].value = "Changed after the yes";
    readWhole(w.rec());
    expect((await w.missing()).join()).toContain("your yes to the whole");
  });
});
