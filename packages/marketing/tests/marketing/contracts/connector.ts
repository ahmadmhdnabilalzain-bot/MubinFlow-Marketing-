import { describe, expect, it } from "vitest";
import type {
  MarketingConnector, MarketingWorkerCapability,
} from "../../../src/marketing";
import { fx, uid } from "../kit";

/** What a connector test needs: the connector, the one capability
 * that lets it write, a client linked to three platforms (one
 * organic, one advertising, one whose holder confirms each post) and
 * a way to sign a call-back as the platform does. */
export type ConnectorRig = {
  connector: MarketingConnector; worker: MarketingWorkerCapability;
  client: string; organic: "instagram"; advertising: "meta-ads";
  holderConfirms: "tiktok"; sign(body: string): string;
};

const K = (n: number) => `idem-key-${n}`;

const postOf = (r: ConnectorRig, more = {}) => fx("post", r.client,
  { id: uid(50), state: "ready", ...more });
const specOf = (r: ConnectorRig, more = {}) =>
  fx("campaign-spec", r.client, more);

/** Every Connector must pass these. */
export function connectorContract(make: () => Promise<ConnectorRig>) {
  describe("connector contract", () => {
    it("returns the capability records it works from", async () => {
      const r = await make();
      const c = (await r.connector.capabilities(r.client,
        r.organic)) as any;
      expect(c.capabilities.length).toBeGreaterThan(0);
      expect(c.capabilities.every((x: any) => x.platform === r.organic))
        .toBe(true);
    });
    publishing(make);
    campaigns(make);
    reading(make);
    linking(make);
  });
}

function publishing(make: () => Promise<ConnectorRig>) {
  describe("publishing", () => {
    it("publishes a post that a capability offers", async () => {
      const r = await make();
      const p = (await r.connector.publish(r.worker, r.client, {
        idempotencyKey: K(1), post: postOf(r) })) as any;
      expect(p).toMatchObject({ ok: true, status: "published",
        replayed: false });
      expect(p.platformPostId.length).toBeGreaterThan(0);
    });
    it("refuses what the capability does not offer, before any call",
      async () => {
        const r = await make();
        const x = await r.connector.publish(r.worker, r.client, {
          idempotencyKey: K(1), post: postOf(r, { kind: "long-video" }) });
        expect(x).toMatchObject({ ok: false,
          code: "operation-not-offered" });
        const rm = await r.connector.removePost(r.worker, r.client, {
          idempotencyKey: K(2), platform: r.holderConfirms,
          platformPostId: "anything" });
        expect(rm).toMatchObject({ ok: false });
      });
    it("refuses a writing call without the worker capability",
      async () => {
        const r = await make();
        for (const cap of [undefined, {}, { purposes: ["x"] }]) {
          expect(await r.connector.publish(cap as never, r.client, {
            idempotencyKey: K(1), post: postOf(r) }))
            .toMatchObject({ ok: false, code: "not-permitted" });
        }
      });
    it("acts once for one key and returns the first answer", async () => {
      const r = await make();
      const send = () => r.connector.publish(r.worker, r.client, {
        idempotencyKey: K(1), post: postOf(r) }) as Promise<any>;
      const a = await send(), b = await send();
      expect(b.platformPostId).toBe(a.platformPostId);
      expect(b.replayed).toBe(true);
    });
    it("refuses a key reused for another post", async () => {
      const r = await make();
      await r.connector.publish(r.worker, r.client, {
        idempotencyKey: K(1), post: postOf(r) });
      const x = await r.connector.publish(r.worker, r.client, {
        idempotencyKey: K(1), post: postOf(r, { words: "Something else." }) });
      expect(x).toMatchObject({ ok: false, code: "idempotency-conflict" });
    });
    it("waits for a holder who must confirm each post", async () => {
      const r = await make();
      const p = (await r.connector.publish(r.worker, r.client, {
        idempotencyKey: K(1), post: postOf(r, { platform: r.holderConfirms,
          kind: "short-video" }) })) as any;
      expect(p.status).toBe("awaiting-holder-confirmation");
    });
    it("refuses a post of another client, or an invalid one", async () => {
      const r = await make();
      expect(await r.connector.publish(r.worker, r.client, {
        idempotencyKey: K(1), post: postOf(r, { client: "demo-cafe" }) }))
        .toMatchObject({ code: "client-mismatch" });
      expect(await r.connector.publish(r.worker, r.client, {
        idempotencyKey: K(1), post: { nonsense: 1 } as never }))
        .toMatchObject({ code: "invalid-input" });
    });
    it("removes its own post, once", async () => {
      const r = await make();
      const p = (await r.connector.publish(r.worker, r.client, {
        idempotencyKey: K(1), post: postOf(r) })) as any;
      const rm = { idempotencyKey: K(2), platform: r.organic,
        platformPostId: p.platformPostId };
      expect(await r.connector.removePost(r.worker, r.client, rm))
        .toMatchObject({ ok: true, replayed: false });
      expect(await r.connector.removePost(r.worker, r.client, rm))
        .toMatchObject({ ok: true, replayed: true });
    });
  });
}

function campaigns(make: () => Promise<ConnectorRig>) {
  describe("campaigns and audiences", () => {
    it("creates a campaign paused, with its total as the spec says",
      async () => {
        const r = await make();
        const c = (await r.connector.createCampaign(r.worker, r.client, {
          idempotencyKey: K(1), spec: specOf(r) })) as any;
        expect(c.campaign).toMatchObject({ state: "paused",
          total: "400.00", totalEnforced: true, client: r.client });
      });
    it("starts and pauses it, and only by the worker", async () => {
      const r = await make();
      const c = (await r.connector.createCampaign(r.worker, r.client, {
        idempotencyKey: K(1), spec: specOf(r) })) as any;
      const id = c.campaign.id;
      expect(await r.connector.activate(undefined as never, r.client,
        { idempotencyKey: K(2), campaignId: id }))
        .toMatchObject({ code: "not-permitted" });
      const on = (await r.connector.activate(r.worker, r.client, {
        idempotencyKey: K(2), campaignId: id })) as any;
      expect(on.campaign.state).toBe("active");
      const off = (await r.connector.pause(r.worker, r.client, {
        idempotencyKey: K(3), campaignId: id })) as any;
      expect(off.campaign.state).toBe("paused");
    });
    it("creates a campaign once for one key", async () => {
      const r = await make();
      const send = () => r.connector.createCampaign(r.worker, r.client, {
        idempotencyKey: K(1), spec: specOf(r) }) as Promise<any>;
      const a = await send(), b = await send();
      expect(b.campaign.id).toBe(a.campaign.id);
      expect(b.replayed).toBe(true);
    });
    it("changes a campaign without starting it", async () => {
      const r = await make();
      const c = (await r.connector.createCampaign(r.worker, r.client, {
        idempotencyKey: K(1), spec: specOf(r) })) as any;
      const spec = specOf(r, { common: { ...specOf(r).common,
        total: "500.00" } });
      const u = (await r.connector.updateCampaign(r.worker, r.client, {
        idempotencyKey: K(2), campaignId: c.campaign.id, spec })) as any;
      expect(u.campaign).toMatchObject({ total: "500.00",
        state: "paused" });
    });
    it("refuses another client's campaign", async () => {
      const r = await make();
      const c = (await r.connector.createCampaign(r.worker, r.client, {
        idempotencyKey: K(1), spec: specOf(r) })) as any;
      expect(await r.connector.activate(r.worker, "demo-cafe", {
        idempotencyKey: K(2), campaignId: c.campaign.id }))
        .toMatchObject({ ok: false });
      expect(await r.connector.createCampaign(r.worker, r.client, {
        idempotencyKey: K(3), spec: specOf(r, { client: "demo-cafe" }) }))
        .toMatchObject({ code: "client-mismatch" });
    });
    it("creates an audience, sets a limit and boosts a post", async () => {
      const r = await make();
      const a = await r.connector.createAudience(r.worker, r.client, {
        idempotencyKey: K(1), audience: fx("audience-spec", r.client) });
      expect(a).toMatchObject({ ok: true });
      expect(await r.connector.setAccountLimit(r.worker, r.client, {
        idempotencyKey: K(2), platform: r.advertising, amount: "500.00" }))
        .toMatchObject({ ok: true });
      const p = (await r.connector.publish(r.worker, r.client, {
        idempotencyKey: K(3), post: postOf(r) })) as any;
      expect(await r.connector.boost(r.worker, r.client, {
        idempotencyKey: K(4), platform: r.advertising, total: "50.00",
        platformPostId: p.platformPostId, amount: "10.00" }))
        .toMatchObject({ ok: true });
    });
  });
}

function reading(make: () => Promise<ConnectorRig>) {
  describe("reading", () => {
    it("returns an answer as data", async () => {
      const r = await make();
      const a = (await r.connector.read(r.client, { client: r.client,
        platform: r.advertising, question: "structure" })) as any;
      expect(a.answer).toMatchObject({ asData: true,
        platform: r.advertising });
    });
    it("refuses a read it does not offer or cannot parse", async () => {
      const r = await make();
      expect(await r.connector.read(r.client, { client: r.client,
        platform: "linkedin", question: "structure" }))
        .toMatchObject({ code: "operation-not-offered" });
      expect(await r.connector.read(r.client, { nonsense: 1 } as never))
        .toMatchObject({ code: "invalid-input" });
    });
    it("reads results, spend and invoices over a span of days",
      async () => {
        const r = await make();
        const span = { platform: r.advertising, from: "2026-12-01",
          to: "2026-12-06" };
        expect(await r.connector.readResults(r.client, span))
          .toMatchObject({ ok: true });
        expect(await r.connector.readSpend(r.client, span))
          .toMatchObject({ ok: true, spend: [] });
        expect(await r.connector.readInvoices(r.client, span))
          .toMatchObject({ ok: true });
        expect(await r.connector.readSpend(r.client, { ...span,
          from: "2026-12-09" })).toMatchObject({ code: "invalid-input" });
      });
    it("refuses a call-back with a bad signature, takes a good one",
      async () => {
        const r = await make();
        const body = JSON.stringify({ kind: "deauthorisation",
          client: r.client });
        expect(await r.connector.handleCallback(r.organic,
          { body, signature: "0".repeat(64) }))
          .toMatchObject({ code: "bad-signature" });
        expect(await r.connector.handleCallback(r.organic,
          { body, signature: r.sign(body) }))
          .toMatchObject({ ok: true, callback: { kind: "deauthorisation",
            client: r.client, platform: r.organic } });
      });
  });
}

function linking(make: () => Promise<ConnectorRig>) {
  describe("linking", () => {
    it("shows no secret in the connection, and unlinks", async () => {
      const r = await make();
      const token = `tok-${crypto.randomUUID()}`;
      const l = (await r.connector.link("demo-cafe", {
        platform: r.organic, wayIn: "client-key", credential: token,
        accountLabelData: "cafe-account", consents: [] })) as any;
      expect(l.connection).toMatchObject({ state: "linked",
        client: "demo-cafe" });
      expect(JSON.stringify(l)).not.toContain(token);
      expect(await r.connector.accountState("demo-cafe", r.organic))
        .toMatchObject({ ok: true,
          state: { paymentMethodPresent: true, restricted: false } });
      const u = (await r.connector.unlink("demo-cafe", r.organic)) as any;
      expect(u.connection.state).toBe("revoked");
      expect(u.connection.secretRef).toBeUndefined();
      expect(await r.connector.accountState("demo-cafe", r.organic))
        .toMatchObject({ code: "not-linked" });
    });
    it("refreshes a link", async () => {
      const r = await make();
      const a = (await r.connector.refresh(r.client, r.organic)) as any;
      expect(a.connection.state).toBe("linked");
      expect(a.connection.lapsesOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
    it("refuses a client with no link", async () => {
      const r = await make();
      expect(await r.connector.publish(r.worker, "demo-cafe", {
        idempotencyKey: K(1), post: postOf(r, { client: "demo-cafe" }) }))
        .toMatchObject({ ok: false });
      expect(await r.connector.accountState("demo-cafe", r.organic))
        .toMatchObject({ code: "not-linked" });
    });
    it("refuses a bad credential or label", async () => {
      const r = await make();
      expect(await r.connector.link("demo-cafe", { platform: r.organic,
        wayIn: "operator-app", credential: "", accountLabelData: "x",
        consents: [] })).toMatchObject({ code: "invalid-input" });
    });
  });
}
