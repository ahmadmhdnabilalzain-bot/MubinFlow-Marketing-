// Every kind of ask the app writes for the tools has a reader on the
// server's own road: a tick of the runner reads it. A new kind that
// looks like an ask is named here until it has a reader or a reason.
import { describe, expect, it } from "vitest";
import { MARKETING_COLLECTIONS } from
  "../../marketing/src/marketing/ports/collections";
import { runnerSteps, runnerTick } from "../src";
import { changeWorld } from "./change-kit";
import { stand } from "./change-stand";

const LOOKS = /pick|approval|adjust|hosting|answer|request|change|entry/;
/** Filed by the client's side for the tools to act on. */
const ASKS = ["concept-pick", "concept-adjustment", "job-adjustment",
  "job-approval", "job-hosting", "support-entry"];
/** Kinds that look like one and are none. */
const NOT_ASKS: Record<string, string> = {
  "adjust-chat": "the chat's own turns; its ask is job-adjustment",
  "job-request-routing": "the app's note of where a request went",
  // read and written by the packages' own services, never by the tools
  "client-request": "the orchestrator's queue",
  "client-change": "the orchestrator's sent-back road",
  "post-answer": "the post revision services",
  "consent-answer": "the consent reader",
  "paid-request": "the payment services",
  "owner-answer": "the support services",
  "cost-entry": "a ledger, not an ask",
  "spend-entry": "a ledger, not an ask",
};

describe("the client's asks", () => {
  it("are all named: a new kind fails here by its name", () => {
    const unnamed = Object.keys(MARKETING_COLLECTIONS).filter((k) =>
      LOOKS.test(k) && !ASKS.includes(k) && !(k in NOT_ASKS));
    expect(unnamed).toEqual([]);
  });

  it("are each read by a tick of the runner", async () => {
    const s = stand();
    const w = await changeWorld(s.makers, s.flow);
    const read = new Set<string>();
    const store = w.h.ports.store as never as
      Record<string, (...a: unknown[]) => Promise<unknown>>;
    for (const m of ["get", "list"]) {
      const real = store[m]!.bind(store);
      store[m] = async (...a) => {
        read.add(String(a[1]));
        return real(...a);
      };
    }
    await w.tick();
    // the kit ticks the jobs alone; what a client writes in support is
    // read by the runner's step that wakes the held talks
    const wake = runnerSteps(w.h, {}, "w").filter((x) =>
      x.id === "talks-wake");
    expect(wake).toHaveLength(1);
    await runnerTick(w.h, wake, "w");
    expect(ASKS.filter((k) => !read.has(k))).toEqual([]);
  }, 60_000);
});
