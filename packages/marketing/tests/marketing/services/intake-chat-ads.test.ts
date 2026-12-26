// The first chat knows the same platform questions as the ads form, from
// the same table: its agent is given them for an ads order only.
import { describe, expect, it } from "vitest";
import { ADS_NEEDS } from "@payroll/contract";
import { CLIENT, chatRig } from "./intake-chat-kit";

async function given(service: string) {
  const rig = await chatRig([() => ({ say: "Hello" })]);
  await rig.chat.start({ client: CLIENT, order: "o-1",
    service: service as never });
  return JSON.stringify(rig.seen[0]);
}

describe("the ads questions in the first chat", () => {
  it("are given to the agent of an ads order", async () => {
    const seen = await given("paid-social");
    for (const n of ADS_NEEDS) expect(seen).toContain(n.ask);
  });
  it("are not given to another service's", async () => {
    expect(await given("website")).not.toContain(ADS_NEEDS[0]!.ask);
  });
});
