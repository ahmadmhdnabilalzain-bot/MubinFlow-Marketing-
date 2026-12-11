// The Business authorisation-code exchange, against a fake fetch.
// No real secret: the values are made up at run time.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { exchangeBusinessCode } from "../src";
import type { Http, HttpRequest } from "../src";
import { json, START } from "./kit";

const APP = "app" + randomUUID().slice(0, 6);
const SECRET = "bs-" + randomUUID();
const CODE = "code-" + randomUUID();
const TOKEN = "bt-" + randomUUID();

function rig(answer: (b: any) => ReturnType<typeof json>) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    return answer(JSON.parse(new TextDecoder().decode(r.body)));
  };
  const host = marketingMemoryHost({ start: START });
  return { seen, o: { clock: host.ports.clock, http } };
}
const input = (extra: object = {}) => ({ client: "demo-bakery",
  appId: APP, appSecret: SECRET, authCode: CODE, ...extra });
// Raw text: a JS number cannot hold 7043626160646946818.
const good = (data: object = {}) => json(200, JSON.stringify({ code: 0,
  message: "OK", subcode: "OK", request_id: "r1", data: {
    access_token: TOKEN, advertiser_ids: ["7001", "7002"],
    scope: ["@4", "@44", "@big"], ...data } }).replace('"@big"',
  "7043626160646946818").replace('"@4"', "4").replace('"@44"', "44"));

describe("business code exchange", () => {
  it("posts the JSON body to the v2.0 address, no auth header",
    async () => {
      const r = rig(() => good());
      const a: any = await exchangeBusinessCode(r.o, input());
      const c = r.seen[0]!;
      expect(c.method).toBe("POST");
      expect(c.url).toBe("https://business-api.tiktok.com/open_api/"
        + "v2.0/oauth2/access_token/");
      expect(c.headers["content-type"]).toContain("application/json");
      expect(c.headers.authorization).toBeUndefined();
      expect(c.url).not.toContain(SECRET);
      expect(JSON.parse(new TextDecoder().decode(c.body))).toEqual({
        app_id: APP, secret: SECRET, auth_code: CODE,
        return_advertiser_ids: true });
      expect(a.ok).toBe(true);
    });
  it("returns the token, advertiser ids and numeric scopes",
    async () => {
      const r = rig(() => good());
      const a: any = await exchangeBusinessCode(r.o, input());
      expect(a.grant).toEqual({ accessToken: TOKEN,
        advertiserIds: ["7001", "7002"],
        scopes: ["4", "44", "7043626160646946818"] });
    });
  it("asks for a short-term token and keeps its lifetimes",
    async () => {
      const r = rig(() => good({ refresh_token: "rf-" + randomUUID(),
        expires_in: 86399, refresh_token_expires_in: 31535999 }));
      const a: any = await exchangeBusinessCode(r.o,
        input({ longTerm: false }));
      expect(JSON.parse(new TextDecoder().decode(r.seen[0]!.body))
        .is_long_term).toBe(false);
      const t0 = Date.parse(START);
      expect(a.grant.refreshToken).toMatch(/^rf-/);
      expect(a.grant.accessAt).toBe(t0 + 86399_000);
      expect(a.grant.refreshAt).toBe(t0 + 31535999_000);
    });
  it("refuses a failure code in words, without the secret",
    async () => {
      const r = rig(() => json(200, { code: 40002, message:
        `bad auth_code ${CODE} secret ${SECRET}`, data: {} }));
      const a: any = await exchangeBusinessCode(r.o, input());
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("40002");
      expect(a.message).not.toContain(SECRET);
      expect(a.message).not.toContain(CODE);
    });
  it("refuses an HTTP error and a server fault", async () => {
    const e = rig(() => json(401, { code: 40105, message: "no" }));
    expect(await exchangeBusinessCode(e.o, input()))
      .toMatchObject({ ok: false });
    const s = rig(() => json(503, "down"));
    expect(await exchangeBusinessCode(s.o, input()))
      .toMatchObject({ ok: false, code: "platform-error" });
  });
  it("refuses an answer with no usable token or odd ids", async () => {
    for (const d of [{ access_token: "x" },
      { advertiser_ids: ["12; drop"] }]) {
      const r = rig(() => good(d));
      expect(await exchangeBusinessCode(r.o, input()))
        .toMatchObject({ ok: false, code: "platform-error" });
    }
  });
  it("refuses missing input before any call", async () => {
    for (const x of [{ appSecret: "" }, { authCode: "" },
      { appId: "" }, { client: "" }]) {
      const r = rig(() => good());
      expect(await exchangeBusinessCode(r.o, input(x)))
        .toMatchObject({ ok: false, code: "invalid-input" });
      expect(r.seen).toHaveLength(0);
    }
  });
});
