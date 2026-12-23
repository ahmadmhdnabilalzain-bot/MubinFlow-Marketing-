// The server's half of the sign-in: the address, the state, the
// exchange, the link, and renewal.
import { describe, expect, it } from "vitest";
import {
  APP_ID, APP_SECRET, appRig, at, CLIENT, consents, dec, healthy, json,
  rig,
} from "./kit";

const REDIRECT = "https://app.example.com/connect/linkedin";
const API = "https://www.linkedin.com/oauth/v2/accessToken";

async function build(o: { refresh?: boolean; echo?: boolean } = {}) {
  const bodies: URLSearchParams[] = [];
  const r = await appRig([...healthy(), (q, u) => {
    if (!u.href.startsWith(API)) return undefined;
    const b = new URLSearchParams(dec(q.body));
    bodies.push(b);
    if (o.echo) return json(400, { message: `bad ${b.get(
      "client_secret")} ${b.get("code")}`, status: 400 });
    const n = bodies.length;
    return json(200, { access_token: `ACCESS-${n}-${"x".repeat(12)}`,
      expires_in: 5_184_000, ...(o.refresh ? { refresh_token:
        `REFRESH-${n}-${"y".repeat(12)}`, refresh_token_expires_in:
        31_536_000 } : {}) });
  }], () => ({ redirectUris: [REDIRECT] }));
  const link = r.host.capabilities.link;
  const go = async () => {
    const a: any = await r.signIn.address(CLIENT,
      { redirectUri: REDIRECT, seat: "seat-1" });
    return { a, finish: (extra: object = {}) => r.signIn.complete(link,
      CLIENT, { state: a.state, code: "CODE-123456", accountLabelData:
        "Bakery", consents, seat: "seat-1", expectedOrganization: "5515715",
      ...extra } as never) as Promise<any> };
  };
  return { r, bodies, go, link };
}

describe("sign-in address", () => {
  it("names the scopes, a state and the return address", async () => {
    const { go } = await build();
    const { a } = await go();
    expect(a.ok).toBe(true);
    const u = new URL(a.url);
    expect(u.origin + u.pathname).toBe(
      "https://www.linkedin.com/oauth/v2/authorization");
    expect(u.searchParams.get("response_type")).toBe("code");
    expect(u.searchParams.get("client_id")).toBe(APP_ID);
    expect(u.searchParams.get("redirect_uri")).toBe(REDIRECT);
    expect(u.searchParams.get("state")).toBe(a.state);
    expect(u.searchParams.get("scope")!.split(" ")).toContain(
      "w_organization_social");
    expect(a.url).not.toContain(APP_SECRET);
  });
  it("with no application given it names what is missing", async () => {
    const out: any = await rig().signIn.address(CLIENT,
      { redirectUri: REDIRECT, seat: "seat-1" });
    expect(out).toMatchObject({ ok: false, code: "not-linked" });
    expect(out.message).toContain("platform-app");
  });
  it("refuses a return address that is not https", async () => {
    const { r } = await build();
    expect(await r.signIn.address(CLIENT, { redirectUri: "http://x/y",
      seat: "seat-1" }))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
});

describe("sign-in complete", () => {
  it("exchanges the code (secret in the body), links, notes the lapse",
    async () => {
      const { go, bodies, r } = await build();
      const { finish } = await go();
      const out = await finish();
      expect(out.ok).toBe(true);
      expect(out.lapsesOn).toBe("2027-02-05");
      expect(bodies[0]!.get("grant_type")).toBe("authorization_code");
      expect(bodies[0]!.get("client_secret")).toBe(APP_SECRET);
      for (const q of r.seen) {
        expect(q.url).not.toContain(APP_SECRET);
        expect(q.url).not.toContain("CODE-123456");
      }
      const due: any = await r.signIn.due(CLIENT, 7);
      expect(due).toMatchObject({ ok: true, due: false,
        lapsesOn: "2027-02-05" });
      expect((await r.signIn.due(CLIENT, 90) as any).due).toBe(true);
    });

  it("a wrong state is refused and nothing is exchanged", async () => {
    const { go, bodies, r } = await build();
    const { finish } = await go();
    const before = r.seen.length;
    const out = await r.signIn.complete(r.host.capabilities.link, CLIENT, {
      state: "not-the-state", code: "CODE-123456", accountLabelData: "B",
      consents } as never);
    expect(out).toMatchObject({ ok: false, code: "invalid-input" });
    expect(r.seen.length).toBe(before);
    expect(bodies).toHaveLength(0);
    expect((await finish()).ok).toBe(true);
  });

  it("a state works once", async () => {
    const { go, bodies } = await build();
    const { finish } = await go();
    expect((await finish()).ok).toBe(true);
    expect(await finish()).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect(bodies).toHaveLength(1);
  });

  it("a state lapses after 10 minutes", async () => {
    const { go, r } = await build();
    const { finish } = await go();
    r.host.test.clock.advance(11 * 60_000);
    expect(await finish()).toMatchObject({ ok: false,
      code: "invalid-input" });
  });

  it("scrubs the secret and code from LinkedIn's words", async () => {
    const { go } = await build({ echo: true });
    const { finish } = await go();
    const out = await finish();
    expect(out.ok).toBe(false);
    expect(out.message).not.toContain(APP_SECRET);
    expect(out.message).toContain("[token]");
  });

  it("needs the link capability", async () => {
    const { go, r } = await build();
    const { a } = await go();
    expect(await r.signIn.complete(r.host.capabilities.worker, CLIENT, {
      state: a.state, code: "CODE-123456", accountLabelData: "B",
      consents } as never)).toMatchObject({ ok: false,
      code: "not-permitted" });
  });
});

describe("renew", () => {
  it("without a refresh token says the member signs in again",
    async () => {
      const { go, r } = await build();
      await (await go()).finish();
      const out: any = await r.signIn.renew(r.host.capabilities.link,
        CLIENT);
      expect(out).toMatchObject({ ok: false,
        code: "operation-not-offered" });
      expect(out.message).toContain("approved partners");
    });

  it("with a refresh token exchanges it and keeps the link",
    async () => {
      const { go, r, bodies } = await build({ refresh: true });
      await (await go()).finish();
      const out: any = await r.signIn.renew(r.host.capabilities.link,
        CLIENT);
      expect(out.ok).toBe(true);
      expect(bodies[1]!.get("grant_type")).toBe("refresh_token");
      expect(bodies[1]!.get("refresh_token")).toMatch(/^REFRESH-1/);
      expect(out.lapsesOn).toBe("2027-02-05");
    });
});
