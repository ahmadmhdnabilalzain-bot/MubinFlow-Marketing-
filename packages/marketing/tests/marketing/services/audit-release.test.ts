// An action that waits for a person shows nothing to the client, and
// an action whose flags cannot be read waits for a person.
import { describe, expect, it } from "vitest";
import { marketingToolHost } from "../../../src/marketing";
import {
  CLIENT, RIG, m2aRig, runFor, storeDoc, getDoc,
} from "./m2a-kit";

const ASK = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const UPDATE = { client: CLIENT, action: "send-client-update",
  summary: "Here is the update", ref: { artifact: "client-update",
    version: 1 } };
const OWNER = { kind: "user" as const, userId: "u-owner-1",
  role: "client-owner" as const };

async function rig(flagged: () => Promise<unknown>) {
  const r = await m2aRig();
  await storeDoc(r, "client-update", 1, "draft");
  const tools = marketingToolHost(r.ports,
    { flagAction: flagged } as never, {});
  const { host } = await runFor({ ...r, tools }, "account-manager", "show",
    "client-update");
  return { r, host };
}
const actions = async (r: Awaited<ReturnType<typeof m2aRig>>) => {
  const l = await r.ports.store.list(CLIENT, "action");
  return l.ok ? l.records.map((x) => x.record) : [];
};

describe("release_request and flags", () => {
  it("queues the action under the task's order", async () => {
    RIG.job = "C-0001-J001";
    try {
      const { r, host } = await rig(async () => ({ ok: true, flags: [] }));
      await host.call("release_request", UPDATE);
      expect((await actions(r)).map((a) => a.jobNumber))
        .toEqual(["C-0001-J001"]);
    } finally { delete RIG.job; }
  });
  it("holds a flagged action and shows the client nothing", async () => {
    const { r, host } = await rig(async () => ({ ok: true,
      flags: [{ id: "project-manager-speaks-to-client" }] }));
    const a = ASK(await host.call("release_request", UPDATE));
    expect(a.ok, a.message).toBe(true);
    expect(a.output).toMatchObject({ state: "held", shown: false,
      waitsFor: "a-person" });
    const d = await getDoc(r, "client-update", 1);
    expect(d.ok && d.record.envelope.status).toBe("draft");
    const box = await r.ports.notify.list(CLIENT, OWNER);
    expect(box.ok && box.items.length).toBe(0);
  });
  it("holds the action when the flags cannot be read", async () => {
    const { r, host } = await rig(async () => ({ ok: false,
      code: "port-failed", message: "down" }));
    const a = ASK(await host.call("release_request", UPDATE));
    expect(a.ok).toBe(false);
    expect((await actions(r)).map((x) => x.state)).toEqual(["held"]);
    const d = await getDoc(r, "client-update", 1);
    expect(d.ok && d.record.envelope.status).toBe("draft");
  });
});
