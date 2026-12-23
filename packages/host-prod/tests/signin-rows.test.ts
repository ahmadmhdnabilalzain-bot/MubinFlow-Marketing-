import { describe, expect, it } from "vitest";
import { CONNECTORS, signInWithRows, syncRows } from "../src";
import { CLIENT, ENV, FULL, consents, freshDb, host, scriptedX }
  from "./kit";

const OP = { userId: "u-op", name: "Op", role: "operator" };
const ORIGIN = "https://app.example.com";
const ALL = Object.fromEntries(CONNECTORS.map((c) => [c,
  { on: true, app: { idSecret: `${c}-id`, secretSecret: `${c}-sec` } }]));
// an id with a hyphen is no name for an environment variable
const env = (c: string) => c.toUpperCase().replaceAll("-", "_");
const SECRETS = { ...FULL.secrets, ...Object.fromEntries(
  CONNECTORS.flatMap((c) => [[`${c}-id`, `${env(c)}_ID`],
    [`${c}-sec`, `${env(c)}_SEC`]])) };
const ENVV = Object.fromEntries(CONNECTORS.flatMap((c) => [
  [`${env(c)}_ID`, `${c}-app-id-0001`],
  [`${env(c)}_SEC`, `${c}-app-secret-0001`]]));

async function rows(h: Awaited<ReturnType<typeof host>>) {
  const l: any = await h.ports.store.list(CLIENT, "capability");
  return l.records.map((r: any) => r.record);
}

describe("capability rows follow a sign-in", () => {
  it("X: a client who signs in inside the connector has its rows, and an "
    + "unlink removes them", async () => {
    const x = scriptedX();
    const h = await host(await freshDb(), { http: { x: x.http },
      env: { ...ENV, ...ENVV, MARKETING_SECRETS_KEY: "ab".repeat(32) },
      sleep: async () => {} }, { secrets: SECRETS as never, connectors:
      ALL as never, app: { origin: ORIGIN } });
    const si: any = h.built.signIn.x;
    const back = `${ORIGIN}/client/connect/x/return`;
    const a: any = await si.address(CLIENT, { redirectUri: back });
    expect(a.ok).toBe(true);
    expect(await rows(h)).toEqual([]);
    const done: any = await si.complete(h.capabilities.link, CLIENT,
      { state: a.state, code: "CODE-123456", accountLabelData: "Bakery",
        consents });
    expect(done.ok).toBe(true);
    const got = await rows(h);
    expect(new Set(got.map((r: any) => r.platform))).toEqual(new Set(["x"]));
    const pub = got.filter((r: any) => r.operation === "publish"
      && r.offered);
    expect(pub.length).toBeGreaterThan(0);
    for (const r of pub) {
      expect(r.quota).toEqual({ amount: 100, per: "hour",
        heldBy: "account" });
      expect(r.source.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    const u: any = await h.ports.connector.unlink(h.capabilities.link,
      CLIENT, "x");
    expect(u.ok).toBe(true);
    expect(await rows(h)).toEqual([]);
    await h.close();
  });
  it("every connector's sign-in is wrapped to write the rows",
    async () => {
      const h = await host(await freshDb(), { env: { ...ENV, ...ENVV,
        MARKETING_SECRETS_KEY: "ab".repeat(32) } }, { secrets:
        SECRETS as never, connectors: ALL as never });
      for (const id of CONNECTORS) {
        const si: any = (h.built.signIn as any)[id];
        expect(typeof si.complete, id).toBe("function");
        expect(si.complete.toString(), id).toContain("syncRows");
      }
      await h.close();
    });
});

describe("the quota a row carries", () => {
  const fake = (rowsOf: object[]) => ({ capabilities: async () => ({
    ok: true, capabilities: rowsOf }) }) as never;
  const publish = (extra: object = {}) => ({ platform: "youtube",
    operation: "publish", contentKind: "short-video", offered: true,
    source: { page: "https://example.test/p", date: "2026-12-07" },
    limits: [], holderConfirmsEachPost: false, consentsToAsk: [],
    ...extra });
  it("says 'operator's' where the platform states no account limit, "
    + "and the operator's limit then stands", async () => {
    const db = await freshDb();
    const h = await host(db);
    await h.ports.store.create(CLIENT, "connection", {
      client: CLIENT, platform: "youtube", state: "linked", secretRef:
        "secret:platform-token:aaaaaaaaaaaa", accountLabelData: "x",
      consents, updatedAt: "2026-12-07T09:00:00.000Z",
      wayIn: "operator-app" } as never);
    const inner = fake([publish({ quota: { amount: 100, per: "day",
      heldBy: "application" } })]);
    let limit: any;
    await syncRows(inner, h.ports.store, CLIENT, "youtube",
      async () => limit);
    expect((await rows(h)).map((r: any) => r.placement ?? "-"))
      .toEqual(["-"]);
    limit = { amount: 6, per: "day", heldBy: "account" };
    await syncRows(inner, h.ports.store, CLIENT, "youtube",
      async () => limit);
    const op = (await rows(h)).find((r: any) => r.placement
      === "operator-limit");
    expect(op.quota).toEqual(limit);
    expect(op.limits[0].name).toContain("the operator's");
    // the operator sets it through the service, audited
    await h.operator.platformLimit(OP, "snapchat", { amount: 9,
      per: "day" });
    expect((await h.operator.platformLimitOf("snapchat"))!.amount)
      .toBe(9);
    expect((await h.operator.platformLimit({ ...OP, role: "client-owner" },
      "snapchat", { amount: 1, per: "day" }) as any).code)
      .toBe("not-permitted");
    await h.close();
  });
  it("a platform that states an account quota needs no operator row",
    async () => {
      const h = await host(await freshDb());
      await h.ports.store.create(CLIENT, "connection", {
        client: CLIENT, platform: "youtube", state: "linked",
        secretRef: "secret:platform-token:aaaaaaaaaaaa",
        accountLabelData: "x", consents, wayIn: "operator-app",
        updatedAt: "2026-12-07T09:00:00.000Z" } as never);
      const inner = fake([publish({ quota: { amount: 15, per: "day",
        heldBy: "account" } })]);
      await syncRows(inner, h.ports.store, CLIENT, "youtube",
        async () => ({ amount: 6, per: "day", heldBy: "account" }));
      expect((await rows(h)).length).toBe(1);
      await h.close();
    });
});
