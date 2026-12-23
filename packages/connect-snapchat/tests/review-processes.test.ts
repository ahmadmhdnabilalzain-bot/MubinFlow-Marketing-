// Two processes on one store spend a refresh token once.
import { describe, expect, it } from "vitest";
import { marketingStoreLedger } from "@payroll/marketing/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { createSnapchatConnector } from "../src";
import { at, CLIENT, json, link, me, rig } from "./kit";

describe("two processes renewing one token", () => {
  it("spend it once", async () => {
    let spent = 0;
    const minted = marketingMintCapabilities({}, ["platform-app"]);
    if (!minted.ok) throw new Error("mint");
    const app = { holder: "operator", idRef: "", secretRef: "",
      adapter: minted.capabilities.adapter };
    const handlers = [me, at("POST", "/login/oauth2/access_token", () => {
      spent++;
      return json(200, { access_token: `ACC-${spent}-xxxxxxxx`,
        refresh_token: `REF-${spent}-yyyyyyyy`, expires_in: 3600 });
    })];
    const ledgerOn = (store: Parameters<typeof marketingStoreLedger>[0]) => {
      const l = marketingStoreLedger(store);
      return { get: l.get, put: l.put, claim: l.lease } as never;
    };
    let seam: any;
    const r = rig(handlers, (h) => {
      seam = { app, ledger: ledgerOn(h.ports.store) };
      return seam;
    });
    const seal = async (v: string) => ((await r.host.ports.secrets.seal(
      "operator", { purpose: "platform-app", value: v })) as any).ref;
    app.idRef = await seal("app-id-4242");
    app.secretRef = await seal("app-secret-4242");
    await link(r, { refreshToken: r.refresh, expiresIn: 30 });
    const slow = async (q: any) => {
      await new Promise((done) => setTimeout(done, 20));
      const u = new URL(q.url);
      for (const h of handlers) { const a = h(q, u); if (a) return a; }
      return json(404, {});
    };
    const make = () => createSnapchatConnector({ store: r.host.ports.store,
      secrets: r.host.ports.secrets, adapter: r.host.capabilities.adapter,
      clock: r.host.ports.clock, http: slow, ...seam }).connector;
    const both = await Promise.all([make(), make()].map((c) =>
      c.accountState(CLIENT, "snapchat")));
    expect(both.map((x) => x.ok)).toEqual([true, true]);
    expect(spent).toBe(1);
  });
});
