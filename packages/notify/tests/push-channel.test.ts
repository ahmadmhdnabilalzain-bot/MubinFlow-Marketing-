// LEDGER 4rt: the owner's copy of a support entry goes out through the
// channel, but it is no news for the client: no bell, no push.
import { describe, expect, it } from "vitest";
import { marketingMemoryChannel } from "@payroll/marketing/marketing";
import { pushChannel } from "../src/hooks";

const m = (reason: string) => ({ id: `m-${reason}`, client: "c-one",
  to: "x@placeholder.example", subject: "s", en: "e", ar: "a", reason });

describe("pushChannel", () => {
  it("tells the client of a message, but not of the owner's copy",
    async () => {
      const told: string[] = [];
      const ch = pushChannel(marketingMemoryChannel(), async (_c, _k, key) => {
        told.push(key);
        return true;
      });
      await ch.send(m("reminder"));
      await ch.send(m("support-forward"));
      expect(told).toEqual(["msg:m-reminder"]);
    });
});
