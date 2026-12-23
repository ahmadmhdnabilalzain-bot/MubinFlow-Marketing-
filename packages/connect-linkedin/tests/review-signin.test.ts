// The sign-in uses an allowed return address only, and keeps a link
// only for the seat that started it and the Page the client entered.
import { describe, expect, it } from "vitest";
import {
  appRig, at, CLIENT, consents, healthy, json,
} from "./kit";

const BACK = "https://app.example.com/connect/linkedin";

async function start(over: object = {}) {
  const r = await appRig([...healthy(), (q) => q.url.includes(
    "/oauth/v2/accessToken") ? json(200, { access_token:
      `ACCESS-${"x".repeat(12)}`, expires_in: 5_184_000 }) : undefined],
  () => ({ redirectUris: [BACK] }));
  const a: any = await r.signIn.address(CLIENT, { redirectUri: BACK,
    seat: "seat-1", ...over } as never);
  const go = (more: object = {}) => r.signIn.complete(
    r.host.capabilities.link, CLIENT, { state: a.state, seat: "seat-1",
      code: "CODE-123456", accountLabelData: "Bakery", consents,
      expectedOrganization: "5515715", ...more } as never) as Promise<any>;
  return { r, a, go };
}
const linked = async (r: any) => (await r.host.ports.store.get(CLIENT,
  "connection", "linkedin")).ok;

describe("linkedin sign-in", () => {
  it("refuses a return address that was not allowed", async () => {
    const { a } = await start({ redirectUri: "https://evil.example/cb" });
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
  });
  it.each([["another seat", { seat: "seat-2" }],
    ["no Page entered", { expectedOrganization: undefined }],
    ["another Page", { expectedOrganization: "999" }],
    ["another Page name", { expectedOrganization: "other-shop" }]])(
    "keeps no link for %s", async (_n, over) => {
      const { r, go } = await start();
      expect(await go(over)).toMatchObject({ ok: false });
      expect(await linked(r)).toBe(false);
    });
  it("links the Page the client entered, once", async () => {
    const { r, go } = await start();
    expect(await go()).toMatchObject({ ok: true });
    expect(await go()).toMatchObject({ ok: false });
    expect(await linked(r)).toBe(true);
  });
});
