// The web host's release gate: on the tree as it stands no passing
// practice round is filed, so only the owner's own site gets in.
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { chatAct, noChatAgent, noChatReviewer }
  from "../src/server/chat-run";
import { hostRelease } from "../src/server/intake-release";

const start = (client: string) => chatAct(
  marketingMemoryHost({ start: "2026-12-16T09:00:00.000Z" }).ports,
  { agent: noChatAgent, reviewer: noChatReviewer,
    release: hostRelease("claude-sonnet-5-6") },
  { kind: "start", client, order: "o-1" });

describe("the web host's release gate", () => {
  it("refuses a paying client while no round has passed", async () => {
    expect(await start("demo-bakery")).toMatchObject({ ok: false,
      code: "not-released" });
  });

  it("lets the owner's own site through to the agent", async () => {
    // the host of this test has no agent: the gate is behind it
    expect(await start("mubinflow-site")).toMatchObject({ ok: false,
      code: "agent-refused" });
  });
});
