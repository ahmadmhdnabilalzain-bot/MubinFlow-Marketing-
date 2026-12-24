// A held "shown to client" action released by a person shows the client
// the document without the agent asking again; a held action of a class
// that normally acts alone can be released.
import { describe, expect, it } from "vitest";
import {
  marketingFixture, marketingQueue, marketingToolHost,
} from "../../../src/marketing";
import { MarketingOperatorSettings } from "@payroll/contract";
import {
  CLIENT, getDoc, m2aRig, runFor, storeDoc,
} from "./m2a-kit";
import { judgedUpdate } from "./m2a-marks";

const UPDATE = { client: CLIENT, action: "send-client-update",
  summary: "Here is the update", ref: { artifact: "client-update",
    version: 1 } };
const OWNER = { kind: "user" as const, userId: "u-owner-1",
  role: "client-owner" as const };

describe("a held update released by the operator", () => {
  it("shows the client the document", async () => {
    const r = await m2aRig();
    await storeDoc(r, "client-update", 1, "draft", judgedUpdate(), CLIENT,
      false,
      (b: unknown) => JSON.parse(JSON.stringify(b)
        .replace(/[\u0600-\u06FF]/g, "a")));
    const tools = marketingToolHost(r.ports, { flagAction: async () =>
      ({ ok: false, code: "port-failed", message: "down" }) } as never, {});
    const { host } = await runFor({ ...r, tools }, "account-manager",
      "show", "client-update");
    await host.call("release_request", UPDATE);
    const l = await r.ports.store.list(CLIENT, "action");
    const a = (l as { records: { record: { id: string; state: string;
      payload: { hash: string } } }[] }).records[0]!.record;
    expect(a.state).toBe("held");
    const settings = MarketingOperatorSettings.parse(
      marketingFixture("operator-settings"));
    const queue = marketingQueue(r.ports, async () => settings);
    const session = (r.host.test.identity.signIn({ userId: "u-op-1",
      name: "Olu Operator", role: "operator" }, null) as
      { session: string }).session;
    const got = await queue.release({ session, client: CLIENT,
      shown: [{ action: a.id, hash: a.payload.hash }] });
    expect(got).toMatchObject({ ok: true });
    const d = await getDoc(r, "client-update", 1);
    expect(d.ok && d.record.envelope.status).not.toBe("draft");
    const box = await r.ports.notify.list(CLIENT, OWNER);
    expect(box.ok && box.items.map((i) => i.kind)).toContain("to-read");
  });
});
