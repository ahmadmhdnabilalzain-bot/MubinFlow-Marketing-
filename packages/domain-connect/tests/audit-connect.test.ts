import { describe, expect, it } from "vitest";
import { marketingKeepLogin } from "../src/assisted-login";
import { marketingRunAssisted } from "../src/assisted-run";
import { marketingAuthorise, marketingOpenGrant } from "../src/grant";
import { marketingDiscover } from "../src/discover";
import { C, D, fakePage, PASS, RECS, USER, world } from "./assisted-kit";
import { NOW } from "./kit";

const START = "https://dash.cloudflare.com/login";
const run = (page: ReturnType<typeof fakePage>) => marketingRunAssisted({
  page, provider: "cloudflare", startUrl: START,
  login: { user: USER, pass: PASS }, askCode: async () => null,
  now: () => NOW, keepShot: async () => "s", openTicket: async () => {} },
D, RECS);

describe("the assisted runner", () => {
  it("adds nothing beside an address record already there", async () => {
    const page = fakePage(START);
    page.rows = async () => [{ type: "A", name: D, value: "203.0.113.5" }];
    const r = await run(page);
    expect(r).toMatchObject({ done: false, added: [] });
    expect(page.calls).not.toContain("click Save");
  });
  it("types no password on a page it was sent to", async () => {
    const page = fakePage(START);
    page.goto = async () => {};
    page.url = () => "https://elsewhere.example/login";
    await run(page);
    expect(page.typed).toEqual([]);
  });
});

describe("a login given again", () => {
  it("destroys the first one", async () => {
    const w = await world();
    const input = { client: C, job: w.job, domain: D,
      provider: "cloudflare", user: USER, pass: PASS };
    const first = await marketingKeepLogin(w.deps(), input);
    await marketingKeepLogin(w.deps(), input);
    if (!first.ok) throw new Error(first.message);
    const old = await w.secrets.open(C, first.grant.secretRef!,
      w.deps().adapter);
    expect(old.ok).toBe(false);
  });
});

describe("the certificate step", () => {
  it("writes no mail record", () => {
    const g = marketingOpenGrant({ id: "g", client: C, jobNumber: "C-0003-J001",
      domain: D, provider: "p", method: "scoped-token",
      scope: ["certificate"] }, NOW);
    const r = marketingAuthorise(g, { kind: "certificate",
      name: `_dmarc.${D}`, recordType: "TXT", value: "v=DMARC1" }, NOW);
    expect(r.ok).toBe(false);
  });
});

describe("the Domain Connect record", () => {
  it("is followed to a public host only", async () => {
    for (const txt of ["127.0.0.1", "169.254.169.254/latest",
      "localhost:8080", "db.internal"]) {
      const asked: string[] = [];
      await marketingDiscover(D, async (r) => {
        asked.push(r.url);
        return { status: 404, headers: {}, body: new Uint8Array() };
      }, { ns: async () => ["ns1.example.net"], txt: async () => [txt],
        a: async () => [], cname: async () => [] });
      expect(asked, txt).toEqual([]);
    }
  });
});
