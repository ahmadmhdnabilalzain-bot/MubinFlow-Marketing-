// LEDGER 5dp: a client whose payment waits is told why, in both
// languages, and is shown where to mend it.
import { beforeAll, describe, expect, it } from "vitest";
import { giveList }
  from "../../../packages/signup/tests/list-kit";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";
import { payNeed } from "../src/server/data/order-truth";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;

describe("a payment that waits says why and where to mend it", () => {
  let w: W;
  beforeAll(async () => { w = await jobWorld({ brief: false }); },
  120_000);
  it("waits its turn with no link while there is no logo", async () => {
    expect(await payNeed(CLIENT, w.orderId))
      .toEqual({ code: "order-waits", href: null, service: "website",
        words: expect.stringContaining("logo") });
  });
  it("leads a short list to the chat of the order's service", async () => {
    await giveList(w.kit.ports.store, CLIENT, w.orderId, "website",
      ["offer"]);
    expect(await payNeed(CLIENT, w.orderId)).toEqual({
      code: "list-not-complete",
      href: "/client/chat?service=website", short: 1 });
  });
  it.each(["list-not-complete", "order-waits"])(
    "has its own words for %s in both languages", (code) => {
      for (const words of [en.payFirst, ar.payFirst]) {
        expect((words as Record<string, string>)[code]).toBeTruthy();
      }
    });
});
