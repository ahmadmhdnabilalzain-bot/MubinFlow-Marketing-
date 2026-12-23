// A refused renewal does not end a link that still works: the reason
// is kept, the next try is a day later, and only a token that has run
// out, or one Threads no longer takes, is called lapsed.
import { describe, expect, it } from "vitest";
import { memoryLedger } from "../src/ledger";
import { at, CLIENT, healthy, json, link, rig } from "./kit";

const no = { error: { code: 1, message: "Not now" } };
async function linked() {
  const w = { dead: false };
  const ledger = memoryLedger();
  const r = rig([
    at("GET", /refresh_access_token/, () => json(400, no)),
    at("GET", "me", () => w.dead ? json(401, { error: { code: 190,
      message: "revoked" } }) : undefined as never),
    ...healthy()], () => ({ ledger }));
  await link(r);
  const refresh = () => r.connector.refresh(r.host.capabilities.link,
    CLIENT, "threads") as Promise<any>;
  const calls = () => r.seen.filter((q) =>
    q.url.includes("refresh_access_token")).length;
  const on = (day: string) =>
    r.host.test.clock.set(`${day}T09:00:00.000Z`);
  const state = async () => ((await r.host.ports.store.get(CLIENT,
    "connection", "threads")) as any).record.state;
  return { w, ledger, refresh, calls, on, state };
}

describe("a refused renewal", () => {
  it("keeps the link, records why and waits a day", async () => {
    const x = await linked();
    x.on("2026-12-12");
    const a = await x.refresh();
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).toMatch(/stays connected.*Not now/s);
    expect(await x.state()).toBe("linked");
    const e = await x.ledger.get(CLIENT, "renewal:threads");
    expect(e?.steps.reason).toMatch(/Not now/);
    expect((await x.refresh()).code).toBe("platform-error");
    expect(x.calls()).toBe(1);
    x.on("2026-12-13");
    await x.refresh();
    expect(x.calls()).toBe(2);
  });

  it("is a lapse once the token has run out", async () => {
    const x = await linked();
    x.on("2027-02-20"); // over 60 days after it was taken
    expect(await x.refresh()).toMatchObject({ ok: false,
      code: "token-lapsed" });
  });

  it("is a lapse when Threads no longer takes the token", async () => {
    const x = await linked();
    x.on("2026-12-12");
    x.w.dead = true;
    expect(await x.refresh()).toMatchObject({ ok: false,
      code: "token-lapsed" });
  });
});
