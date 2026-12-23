// A confirmation whose audit entry fails is audited on a later run.
import { describe, expect, it } from "vitest";
import {
  marketingRefuse, marketingWorker,
} from "../../../src/marketing";
import { postAction, release, stored, workerHost } from "./worker-kit";

describe("a confirmation whose audit entry fails", () => {
  it("is tried again on the next run", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1, {}, { platform: "tiktok",
      kind: "short-video" });
    await release(h, 901, [a]);
    await h.worker.runClient({ client: h.client });
    const pid = (await stored(h, a.id)).answerData.answer.platformPostId;
    h.conn.setReadData("tiktok", "structure",
      { posts: { [pid]: { state: "public" } } });
    let down = true;
    const audit = { ...h.host.ports.audit, append: async (c: string,
      e: never) => down ? marketingRefuse("unavailable", "down")
      : h.host.ports.audit.append(c, e) };
    const worker = marketingWorker({ ...h.host.ports, audit } as never,
      h.host.capabilities.worker);
    expect(await worker.confirmHolder({ client: h.client, action: a.id }))
      .toMatchObject({ ok: true, confirmed: true });
    const trail = async () => ((await h.host.ports.audit.list(h.client)) as
      { entries: { refersTo: string[] }[] }).entries.filter((e) =>
      e.refersTo.includes(a.id)).length;
    const before = await trail();
    down = false;
    await worker.runClient({ client: h.client });
    expect(await trail()).toBe(before + 1);
    expect((await stored(h, a.id)).answerData.auditOwed).toBeUndefined();
  });
});
