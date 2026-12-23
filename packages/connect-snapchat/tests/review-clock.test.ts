// A clock that gives no time refuses; it never stores or sends a
// 1970 date (LEDGER 4vd, follow-up to the ads guard).
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { CLIENT, at, consents, json, link, me, post, rig } from "./kit";

const REDIRECT = "https://demo.example/back";
function world() {
  const minted = marketingMintCapabilities({}, ["platform-app"]);
  if (!minted.ok) throw new Error("mint");
  const app = { holder: "operator", idRef: "", secretRef: "",
    adapter: minted.capabilities.adapter };
  let down = false;
  const r = rig([me, at("POST", "/login/oauth2/access_token", () =>
    json(200, { access_token: `ACC-${randomUUID()}`, refresh_token:
      `REF-${randomUUID()}`, expires_in: 3600 }))], (h) => ({ app,
    clock: { now: async () => down ? { ok: false, code: "unavailable",
      message: "no clock" } : h.ports.clock.now() } } as never));
  const seal = async (v: string) => ((await r.host.ports.secrets.seal(
    "operator", { purpose: "platform-app", value: v })) as any).ref;
  return { r, app, seal, off: () => { down = true; },
    on: () => { down = false; } };
}
const refused = (x: any) => expect(x).toMatchObject({ ok: false,
  code: "platform-error", message: expect.stringContaining("clock") });

describe("a clock that gives no time", () => {
  it("refuses a sign-in address, writing no state", async () => {
    const w = await world();
    w.app.idRef = await w.seal("APPID-123456");
    w.app.secretRef = await w.seal("APPSECRET-123456");
    w.off();
    refused(await w.r.signIn.address(CLIENT, { redirectUri: REDIRECT }));
  });
  it("refuses to finish a sign-in", async () => {
    const w = await world();
    w.app.idRef = await w.seal("APPID-123456");
    w.app.secretRef = await w.seal("APPSECRET-123456");
    const a: any = await w.r.signIn.address(CLIENT,
      { redirectUri: REDIRECT });
    w.off();
    refused(await w.r.signIn.complete(w.r.host.capabilities.link, CLIENT,
      { state: a.state, code: "CODE-123456", accountLabelData: "Bakery",
        consents }));
  });
  it("refuses to unlink, keeping the link as it was", async () => {
    const w = await world();
    await link(w.r);
    w.off();
    refused(await w.r.connector.unlink(w.r.host.capabilities.link,
      CLIENT, "snapchat" as never));
    w.on();
    const c = await w.r.host.ports.store.get(CLIENT, "connection",
      "snapchat");
    expect(c.ok && c.record.state).not.toBe("revoked");
  });
  it("refuses a read, with no request and no 1970 stamp", async () => {
    const w = await world();
    await link(w.r);
    const before = w.r.seen.length;
    w.off();
    refused(await w.r.connector.readResults(CLIENT, { platform:
      "snapchat", from: "2026-11-01", to: "2026-11-07" } as never));
    expect(w.r.seen.length).toBe(before);
  });
  it("refuses a read that takes its dates from the clock", async () => {
    const w = await world();
    await link(w.r);
    w.off();
    refused(await w.r.connector.read(CLIENT, { client: CLIENT,
      platform: "snapchat", question: "results" } as never));
  });
  it("refuses a publish before it plans on a 1970 date", async () => {
    const w = await world();
    await link(w.r);
    w.off();
    refused(await w.r.connector.publish(w.r.host.capabilities.worker,
      CLIENT, { idempotencyKey: "key-1234567890",
        post: post("short-video", ["demo-bakery/film.mp4"]) as never }));
  });
});
