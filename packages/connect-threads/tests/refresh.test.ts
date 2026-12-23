// The long-lived token is renewed before it ends; a refusal to renew
// is said in plain words, and a passing fault is not called a lapse.
import { describe, expect, it } from "vitest";
import { at, CLIENT, healthy, json, link, rig } from "./kit";

const DAY = 86_400_000;
const renewal = (status = 200, body: unknown = {
  access_token: "NEW-TOKEN-0001", token_type: "bearer",
  expires_in: 5_184_000 }) =>
  at("GET", /refresh_access_token/, () => json(status, body));
const linked = async (h = renewal()) => {
  const r = rig([h, ...healthy()]);
  await link(r);
  const calls = () => r.seen.filter((q) =>
    q.url.includes("refresh_access_token"));
  const refresh = () => r.connector.refresh(r.host.capabilities.link,
    CLIENT, "threads") as Promise<any>;
  return { r, calls, refresh };
};

describe("a Threads token", () => {
  it("is left alone in its first day, as Threads asks", async () => {
    const x = await linked();
    expect(await x.refresh()).toMatchObject({ ok: true });
    expect(x.calls()).toHaveLength(0);
  });

  it("is renewed after a day and says when it now ends", async () => {
    const x = await linked();
    x.r.host.test.clock.set("2026-12-12T09:00:00.000Z");
    const a = await x.refresh();
    expect(a.connection.lapsesOn).toBe("2027-02-10");
    const u = new URL(x.calls()[0]!.url);
    expect(u.origin + u.pathname).toBe(
      "https://graph.threads.com/refresh_access_token");
    expect(u.searchParams.get("grant_type")).toBe("th_refresh_token");
    await x.r.connector.accountState(CLIENT, "threads");
    expect(x.r.seen.at(-1)!.url).toContain("NEW-TOKEN-0001");
  });

  it("that Threads will not renew is said in plain words", async () => {
    const x = await linked(renewal(400, { error: { code: 190,
      message: "Session has expired" } }));
    x.r.host.test.clock.set(new Date(Date.parse("2026-12-10T09:00:00.000Z")
      + 61 * DAY).toISOString());
    const a = await x.refresh();
    expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
    expect(a.message).toMatch(/link your Threads account again/);
  });

  it("is not called lapsed when Threads has a fault", async () => {
    const x = await linked(renewal(500, {}));
    x.r.host.test.clock.set("2026-12-12T09:00:00.000Z");
    expect(await x.refresh()).toMatchObject({ ok: false,
      code: "platform-error" });
  });
});
