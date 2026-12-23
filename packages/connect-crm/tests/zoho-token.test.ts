// Zoho's access token lasts an hour: it is renewed before it ends from
// the client's sealed refresh token, and a refusal is said plainly.
import { describe, expect, it } from "vitest";
import { createCrmConnector } from "../src";
import { CLIENT, json, rig, START, type Route } from "./kit";

const GRANT = JSON.stringify({ refreshToken: "RT-made-up-0001",
  clientId: "made-up-client", clientSecret: "made-up-secret",
  accountsUrl: "https://accounts.zoho.eu" });

async function setup(answer: (n: number) => ReturnType<typeof json>) {
  let n = 0, now = START;
  const route: Route = (_r, u) => {
    if (u.pathname === "/oauth/v2/token") return answer(++n);
    return json(200, { data: [], info: { more_records: false } });
  };
  const base = await rig(route);
  const sealed = await base.host.ports.secrets.seal(CLIENT,
    { purpose: "platform-token", value: GRANT }) as { ref: string };
  const crm = createCrmConnector({ secrets: base.host.ports.secrets,
    adapter: base.host.capabilities.adapter, http: base.http,
    clock: { now: async () => ({ ok: true, instant: now }) } as never,
    keyRef: () => sealed.ref });
  const read = () => crm.readContacts(CLIENT,
    { provider: "zoho" }) as Promise<any>;
  const tokens = () => base.seen.filter((r) =>
    r.url.includes("/oauth/v2/token"));
  const last = () => base.seen.at(-1)!.headers["authorization"];
  return { read, tokens, last, at: (t: string) => { now = t; } };
}
const good = (n: number) => json(200, { access_token: `AT-made-up-${n}`,
  expires_in: 3600, token_type: "Bearer" });

describe("a Zoho token", () => {
  it("is fetched once, kept, and renewed before it ends", async () => {
    const z = await setup(good);
    expect((await z.read()).ok).toBe(true);
    await z.read();
    expect(z.tokens()).toHaveLength(1);
    expect(z.last()).toBe("Zoho-oauthtoken AT-made-up-1");
    const u = new URL(z.tokens()[0]!.url);
    expect(u.origin).toBe("https://accounts.zoho.eu");
    expect(u.searchParams.get("grant_type")).toBe("refresh_token");
    z.at("2026-12-07T07:56:00.000Z");
    await z.read();
    expect(z.last()).toBe("Zoho-oauthtoken AT-made-up-2");
  });

  it("that Zoho will not renew is said in plain words, with no secret",
    async () => {
      const z = await setup(() => json(200, { error: "invalid_code" }));
      const a = await z.read();
      expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
      expect(a.message).toMatch(/connect Zoho CRM again/);
      expect(a.message).not.toMatch(/RT-made-up|made-up-secret/);
    });

  it("is not called lapsed when Zoho has a fault", async () => {
    const z = await setup(() => json(500, {}));
    expect(await z.read()).toMatchObject({ ok: false,
      code: "platform-error" });
  });
});

describe("a Zoho grant that was refused", () => {
  it("is not sent again until a day has passed", async () => {
    const z = await setup(() => json(200, { error: "invalid_code" }));
    expect((await z.read()).code).toBe("token-lapsed");
    z.at("2026-12-07T07:01:00.000Z");
    expect((await z.read()).message).toMatch(/connect Zoho CRM again/);
    expect(z.tokens()).toHaveLength(1);
    z.at("2026-12-08T07:01:00.000Z");
    await z.read();
    expect(z.tokens()).toHaveLength(2);
  });
});
