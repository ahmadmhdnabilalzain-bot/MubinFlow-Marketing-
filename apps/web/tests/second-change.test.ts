// A second change while one is open: the typed words stay in the field,
// and once the first is delivered the client sends them as they are.
import { createCited }
  from "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { marketingAdjustmentMade, marketingAdjustmentReviewed }
  from "@payroll/marketing/marketing";
import { typedOf } from "../src/server/job-typed";
import { payByEvent } from "./pay-by-event";
import { CLIENT, jobWorld } from "./job-world";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";

type W = Awaited<ReturnType<typeof jobWorld>>;
const seat = vi.hoisted(() => ({ now: null as unknown }));
vi.mock("../src/server/seat", async (real) => ({
  ...await real<object>(), requireClientPerson: async () => seat.now }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error(`to ${url}`); },
  unstable_rethrow: () => undefined }));

let w: W;
beforeAll(async () => {
  w = await jobWorld({ list: true });
  seat.now = w.owner;
  await payByEvent(w.w, CLIENT, w.orderId);
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const put = await createCited(w.kit.ports.store, CLIENT,
      {
    client: CLIENT, jobNumber: w.job, envelope: { ...base, client: CLIENT,
      version: 40, status: "signed-off", signOff: {
        by: "operations-manager", date: "2027-07-01" } },
    body: f["body"] } as never);
  if (!put.ok) throw new Error(put.message);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

/** The page's own act; where it sends the client. */
async function send(words: string) {
  const { askChange } = await import(
    "../src/app/client/job/[job]/actions");
  const f = new FormData();
  f.set("job", w.job);
  f.set("request", words);
  const e = await askChange(f).then(() => null, (x: Error) => x);
  return new URL(e!.message.slice(3), "https://x.test").searchParams;
}
const kept = () => typedOf(w.owner.signer.userId, w.job);

describe("a second change while one is open", () => {
  it("keeps the words, and they are sent once the first is done",
    async () => {
      expect((await send("Make the phone larger.")).get("r")).toBe("ok");
      const second = await send("And move the address up.");
      expect(second.get("e")).toBe("round-open");
      expect(second.get("m")).toBe("the last change is not done yet");
      expect((await kept()).request).toBe("And move the address up.");
      const env = { store: w.kit.ports.store,
        now: () => new Date().toISOString() };
      const k = { client: CLIENT, job: w.job, round: 1 };
      expect((await marketingAdjustmentMade(env, k,
        { kind: "agent", id: "web-developer" }, "Made larger.")).ok)
        .toBe(true);
      const passed = await marketingAdjustmentReviewed(env, k,
        { kind: "agent", id: "quality-reviewer" }, "approved",
        "The phone number is larger.");
      expect(passed.ok && passed.backToClient).toBe(true);
      const again = await send((await kept()).request!);
      expect(again.get("r")).toBe("ok");
      expect((await kept()).request).toBeUndefined();
    }, 60_000);
});
