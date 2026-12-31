// A class shown to the client has no platform to carry it: its release
// is its act. It is filed done, and the action worker never meets it.
import { describe, expect, it } from "vitest";
import { MarketingOperatorSettings } from "@payroll/contract";
import {
  marketingFixture, marketingQueue, marketingWorker,
} from "../../../src/marketing";
import { marketingToolHost } from "./pointed-host";
import { CLIENT, getDoc, m2aRig, runFor, storeDoc } from "./m2a-kit";

const UPDATE = { client: CLIENT, action: "send-client-update",
  summary: "Here is the update", ref: { artifact: "client-update",
    version: 1 } };
const OWNER = { kind: "user" as const, userId: "u-owner-1",
  role: "client-owner" as const };
type Rig = Awaited<ReturnType<typeof m2aRig>>;

async function asked(flagged: () => Promise<unknown>) {
  const r = await m2aRig();
  await storeDoc(r, "client-update", 1, "draft", {}, CLIENT, false,
    (b: unknown) => JSON.parse(JSON.stringify(b)
      .replace(/[\u0600-\u06FF]/g, "a")));
  const tools = marketingToolHost(r.ports,
    { flagAction: flagged } as never, {});
  const { host } = await runFor({ ...r, tools }, "account-manager",
    "show", "client-update");
  await host.call("release_request", UPDATE);
  return r;
}
async function all(r: Rig, kind: "action" | "task") {
  const l = await r.ports.store.list(CLIENT, kind);
  return l.ok ? l.records.map((x) => x.record as any) : [];
}
/** Filed done, shown once, and the worker's run finds nothing to do. */
async function doneAndLeftAlone(r: Rig) {
  const [a] = await all(r, "action");
  expect(a).toMatchObject({ state: "done", attempts: 1,
    answerData: { outcome: "done" } });
  expect(a.answerData.at).toBeTruthy();
  const tasks = (await all(r, "task")).length;
  const ran = await marketingWorker(r.host.ports,
    r.host.capabilities.worker).runClient({ client: CLIENT }) as any;
  expect(ran.results).toEqual([]);
  expect((await all(r, "action")).map((x) => x.state)).toEqual(["done"]);
  expect((await all(r, "task")).length).toBe(tasks);
  const box = await r.ports.notify.list(CLIENT, OWNER);
  expect(box.ok && box.items.filter((i) => i.kind === "to-read").length)
    .toBe(1);
  const d = await getDoc(r, "client-update", 1);
  expect(d.ok && d.record.envelope.status).not.toBe("draft");
  return a;
}

describe("a client update's release is its act", () => {
  it("files it done when it may go alone", async () => {
    const r = await asked(async () => ({ ok: true, flags: [] }));
    await doneAndLeftAlone(r);
  });
  it("files it done when a person releases a flagged one", async () => {
    const r = await asked(async () => ({ ok: true,
      flags: [{ id: "project-manager-speaks-to-client" }] }));
    const [a] = await all(r, "action");
    expect(a.state).toBe("held");
    expect(a.answerData).toBeUndefined();
    const settings = MarketingOperatorSettings.parse(
      marketingFixture("operator-settings"));
    const session = (r.host.test.identity.signIn({ userId: "u-op-1",
      name: "Olu Operator", role: "operator" }, null) as
      { session: string }).session;
    const got = await marketingQueue(r.ports, async () => settings)
      .release({ session, client: CLIENT,
        shown: [{ action: a.id, hash: a.payload.hash }] });
    expect(got).toMatchObject({ ok: true });
    const done = await doneAndLeftAlone(r);
    expect(done.allowedBy.by).toBe("person");
  });
});
