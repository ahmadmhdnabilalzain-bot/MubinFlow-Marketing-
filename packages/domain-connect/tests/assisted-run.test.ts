// The runner, on a fake page that shows what is typed into it
// (LEDGER 4np). Planted faults, each seen failing then removed:
// `mask: true` passed as the screenshot's only option replaced by an
// unmasked picture; `marketingRedact` skipped in the runner's error
// path; the `onList` check removed after an action; the sign-in code
// kept in the run's result.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingLeaks, marketingPageAllowed, marketingRunAssisted,
  type RunDeps,
} from "../src";
import {
  CODE, fakePage, PASS, RECS, USER, type FakeOpts,
} from "./assisted-kit";
import { NOW } from "./kit";

const START = "https://sso.godaddy.com/";
const DNS = "https://dcc.godaddy.com/control/dns/client-site.ae";
function setup(o: FakeOpts = {}, ask: string | null = CODE) {
  const page = fakePage(START, o);
  const tickets: string[] = []; const shots: Uint8Array[] = [];
  const d: RunDeps = { page, provider: "godaddy", startUrl: START,
    login: { user: USER, pass: PASS }, askCode: async () => ask,
    now: () => NOW, openTicket: async (r) => { tickets.push(r); },
    keepShot: async (n, b) => { shots.push(b); return `shot-${n}.png`; } };
  return { page, tickets, shots, d };
}
const everything = (r: object, t: string[], shots: Uint8Array[]) =>
  JSON.stringify(r) + t.join("\n") + shots.map((b) =>
    new TextDecoder().decode(b)).join("\n");

describe("a run adds the records, reads them back, logs each act", () => {
  it("signs in once and does the steps the guide teaches", async () => {
    const s = setup(); s.page.url = () => DNS;
    const r = await marketingRunAssisted(s.d, "client-site.ae", RECS);
    expect(r.done).toBe(true);
    expect(s.page.calls).toContain("signIn");
    expect(s.page.calls).toContain("click Add New Record");
    expect(s.page.calls.filter((c) => c === "click Save")).toHaveLength(2);
    expect(s.page.calls).toContain("fill Value");
    expect(r.log.every((l) => /^shot-\d+\.png$/.test(l.shot))).toBe(true);
    expect(r.log.length).toBeGreaterThan(8);
    expect(s.page.closed).toBe(true);
  });
  it("stops with a ticket when the records are not in the list",
    async () => {
      const s = setup({ wrongRows: true }); s.page.url = () => DNS;
      const r = await marketingRunAssisted(s.d, "client-site.ae", RECS);
      expect(r.done).toBe(false);
      expect(s.tickets[0]).toContain("not in the list");
    });
});

describe("the password reaches no prompt, log, ticket or picture", () => {
  it("is in none of the run's output, pictures or tickets", async () => {
    const s = setup(); s.page.url = () => DNS;
    const r = await marketingRunAssisted(s.d, "client-site.ae", RECS);
    expect(marketingLeaks(everything(r, s.tickets, s.shots),
      [PASS, USER])).toBe(false);
    expect(s.page.typed).toContain(PASS);
  });
  it("every picture is asked for masked; an unmasked one would leak",
    async () => {
      const bad = setup({ unmasked: true }); bad.page.url = () => DNS;
      const r = await marketingRunAssisted(bad.d, "client-site.ae", RECS);
      // the runner always asks for a masked picture; the fault is a
      // page that ignores it, which the fake shows as a leak
      expect(marketingLeaks(everything(r, bad.tickets, bad.shots),
        [PASS])).toBe(true);
      const good = setup(); good.page.url = () => DNS;
      const g = await marketingRunAssisted(good.d, "client-site.ae", RECS);
      expect(good.shots.every((b) => new TextDecoder().decode(b)
        === "PNG[masked]")).toBe(true);
      expect(g.done).toBe(true);
    });
  it("an error that names the password is redacted before it is kept",
    async () => {
      const s = setup({ failFillWith: PASS }); s.page.url = () => DNS;
      const r = await marketingRunAssisted(s.d, "client-site.ae", RECS);
      expect(r.done).toBe(false);
      expect(r.stopped).toContain("[login]");
      expect(marketingLeaks(everything(r, s.tickets, s.shots),
        [PASS, USER])).toBe(false);
    });
  it("no runner file talks to a model or writes a log of its own",
    () => {
      const dir = new URL("../src/", import.meta.url);
      const files = readdirSync(dir).filter((f) =>
        f.startsWith("assisted-"));
      expect(files.length).toBeGreaterThan(6);
      for (const f of files) {
        const src = readFileSync(new URL(f, dir), "utf8");
        expect(src, f).not.toMatch(/claude-ask|lib\/usage|anthropic|gemini/i);
        expect(src, f).not.toMatch(/console\.(log|error|warn)/);
      }
    });
});

describe("the sign-in code is asked live and not kept", () => {
  it("is typed, redacted, and in no result", async () => {
    const s = setup({ wantsCode: true }); s.page.url = () => DNS;
    const r = await marketingRunAssisted(s.d, "client-site.ae", RECS);
    expect(s.page.typed).toContain(CODE);
    expect(r.done).toBe(true);
    expect(marketingLeaks(everything(r, s.tickets, s.shots), [CODE]))
      .toBe(false);
  });
  it("waits, without a ticket, when no code comes", async () => {
    const s = setup({ wantsCode: true }, null);
    const r = await marketingRunAssisted(s.d, "client-site.ae", RECS);
    expect(r.needsCode).toBe(true);
    expect(r.done).toBe(false);
    expect(s.tickets).toEqual([]);
  });
});

describe("the runner stays on the allowed pages", () => {
  it("stops and opens a ticket on a page off the list", async () => {
    const s = setup({ leaveOn: "https://account.godaddy.com/billing" });
    const r = await marketingRunAssisted(s.d, "client-site.ae", RECS);
    expect(r.done).toBe(false);
    expect(s.tickets).toHaveLength(1);
    expect(s.tickets[0]).toContain("not on the allowed list");
    // the first act that left the list was the last act
    expect(s.page.calls.filter((c) => c.startsWith("click"))).toHaveLength(1);
    expect(s.page.calls.at(-1)).toMatch(/^click /);
    expect(s.page.closed).toBe(true);
  });
  it("keeps to a list per provider and refuses the rest", () => {
    const ok = (p: "godaddy" | "cloudflare", u: string) =>
      marketingPageAllowed(p, u);
    expect(ok("godaddy", DNS)).toBe(true);
    expect(ok("godaddy", "https://dcc.godaddy.com/control/dns/x.ae/delete"))
      .toBe(false);
    expect(ok("godaddy", "https://evil.example/control/dns/x.ae")).toBe(false);
    expect(ok("godaddy", "http://dcc.godaddy.com/control/dns/x.ae"))
      .toBe(false);
    expect(ok("godaddy", "https://account.godaddy.com/billing")).toBe(false);
    const acct = "0123456789abcdef0123456789abcdef";
    expect(ok("cloudflare", `https://dash.cloudflare.com/${acct}/x.ae/dns`))
      .toBe(true);
    expect(ok("cloudflare", "https://dash.cloudflare.com/profile")).toBe(false);
    expect(ok("cloudflare", DNS)).toBe(false);
  });
});
