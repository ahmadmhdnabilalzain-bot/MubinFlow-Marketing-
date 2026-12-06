import { describe, expect, it } from "vitest";
import {
  MarketingAuditEntry, MarketingFileRef, MarketingRate,
} from "@payroll/contract";
import {
  MARKETING_AUDIT_ROOT,
} from "@payroll/contract";
import type {
  MarketingAudit, MarketingClock, MarketingFiles, MarketingFinance,
  MarketingIdentity, MarketingNotify, MarketingPeople, MarketingRates,
} from "../../../src/marketing";
import { fx, uid } from "../kit";

const A = "demo-bakery", B = "demo-cafe";
const who = <R extends string>(userId: string, name: string, role: R) =>
  ({ userId, name, role });
const OWNER = who("u-1", "Sam Owner", "client-owner" as const);
const OPER = who("u-9", "Olu Operator", "operator" as const);
const MEMBER = who("u-2", "Mia Member", "client-member" as const);

/** Every Identity must pass these; `signIn` makes a session. */
export function identityContract(make: () => Promise<{
  identity: MarketingIdentity;
  signIn: (who: unknown, client: string | null) => Promise<string | null>;
}>) {
  describe("identity contract", () => {
    it("says who is signed in, for which client", async () => {
      const { identity, signIn } = await make();
      const s = (await signIn(OWNER, A)) as string;
      expect(await identity.current(s)).toEqual({ ok: true,
        signer: OWNER, client: A });
      expect(await identity.current("nobody"))
        .toMatchObject({ ok: false, code: "not-signed-in" });
    });
    it("never signs in an agent", async () => {
      const { signIn } = await make();
      const bad = { userId: "a", name: "Agent", role: "account-manager" };
      expect(await signIn(bad, A)).toBeNull();
    });
    it("asks for the client and the role", async () => {
      const { identity, signIn } = await make();
      const o = (await signIn(OWNER, A)) as string;
      const m = (await signIn(MEMBER, A)) as string;
      const op = (await signIn(OPER, null)) as string;
      expect(await identity.require(o, A, ["client-owner"]))
        .toMatchObject({ ok: true });
      expect(await identity.require(m, A, ["client-owner"]))
        .toMatchObject({ code: "wrong-role" });
      expect(await identity.require(o, B, ["client-owner"]))
        .toMatchObject({ code: "not-this-client" });
      expect(await identity.require(op, B, ["operator"]))
        .toMatchObject({ ok: true });
    });
  });
}

const WHO = { kind: "signer" as const, signer: OWNER };
const input = (n: number) => ({ who: WHO, at: "2026-12-06T09:00:00.000Z",
  kind: "release" as const, refersTo: [uid(n)] });

/** Every Audit must pass these. */
export function auditContract(make: () => Promise<MarketingAudit>) {
  describe("audit contract", () => {
    it("chains each entry to the one before", async () => {
      const a = await make();
      const one = (await a.append(A, input(1))) as any;
      const two = (await a.append(A, input(2))) as any;
      expect(one.entry.previousHash).toBe(MARKETING_AUDIT_ROOT);
      expect(two.entry.previousHash).toBe(one.entry.hash);
      expect(two.entry.seq).toBe(2);
      expect(MarketingAuditEntry.safeParse(two.entry).success).toBe(true);
    });
    it("keeps one trail for each client", async () => {
      const a = await make();
      await a.append(A, input(1));
      const b = (await a.append(B, input(2))) as any;
      expect(b.entry.seq).toBe(1);
      expect(((await a.list(A)) as any).entries).toHaveLength(1);
    });
    it("refuses an entry that fails its schema", async () => {
      const a = await make();
      const r = await a.append(A, { ...input(1), refersTo: [] });
      expect(r).toMatchObject({ ok: false, code: "invalid-entry" });
    });
    it("takes nothing from the input but who, when, kind and refs",
      async () => {
        const a = await make();
        await a.append(A, input(1));
        for (const extra of [{ seq: 99 }, { hash: "a".repeat(64) },
          { previousHash: "b".repeat(64) }, { anything: 1 },
          { __proto__: { seq: 5 }, seq: 5 }]) {
          expect(await a.append(A, { ...input(2), ...extra } as never))
            .toMatchObject({ ok: false, code: "invalid-entry" });
        }
        const next = (await a.append(A, input(3))) as any;
        expect(next.entry.seq).toBe(2);
        expect(await a.verify(A)).toEqual({ ok: true,
          verdict: { intact: true, entries: 2 } });
      });
    it("refuses an entry for another client, and keeps both trails",
      async () => {
        const a = await make();
        const r = await a.append(A, { ...input(1), client: B } as never);
        expect(r).toMatchObject({ ok: false, code: "client-mismatch" });
        await a.append(B, input(2));
        expect(((await a.list(A)) as any).entries).toHaveLength(0);
        expect(((await a.list(B)) as any).entries).toHaveLength(1);
        expect(await a.verify(A)).toMatchObject({ verdict:
          { intact: true, entries: 0 } });
        expect(await a.verify(B)).toMatchObject({ verdict:
          { intact: true, entries: 1 } });
      });
    it("refuses what is not an entry", async () => {
      const a = await make();
      for (const bad of [null, undefined, 7, "x", [], {}]) {
        expect(await a.append(A, bad as never))
          .toMatchObject({ ok: false });
      }
      expect(await a.append("Bad Client", input(1)))
        .toMatchObject({ ok: false });
    });
    it("verifies a sound trail, and an empty one", async () => {
      const a = await make();
      expect(await a.verify(A)).toEqual({ ok: true,
        verdict: { intact: true, entries: 0 } });
      await a.append(A, input(1));
      await a.append(A, input(2));
      expect(await a.verify(A)).toEqual({ ok: true,
        verdict: { intact: true, entries: 2 } });
    });
    it("has no way to change or remove an entry", async () => {
      const a = await make();
      const names = Object.keys(a).filter((k) => k !== "tamper");
      expect(names.sort()).toEqual(["append", "list", "verify"]);
    });
  });
}

/** Every Files must pass these; `clock` is the one it expires by. */
export function filesContract(make: () => Promise<{
  files: MarketingFiles; clock: MarketingClock;
}>) {
  const bytes = new Uint8Array([1, 2, 3, 4]);
  describe("files contract", () => {
    it("stores bytes and returns a reference of the contract's shape",
      async () => {
        const { files } = await make();
        const r = (await files.put(A, { purpose: "media", bytes,
          extension: "png" })) as any;
        expect(MarketingFileRef.safeParse(r.ref).success).toBe(true);
        expect(await files.read(A, r.ref)).toEqual({ ok: true, bytes });
      });
    it("limits a file by its purpose: 8 MiB, and 256 MiB for media",
      async () => {
        const { files } = await make();
        const MiB = 1024 * 1024;
        const big = (n: number) => new Uint8Array(n);
        const put = (purpose: string, n: number) => files.put(A,
          { purpose: purpose as never, bytes: big(n) });
        expect((await put("logo", 8 * MiB)).ok).toBe(true);
        expect(await put("logo", 8 * MiB + 1))
          .toMatchObject({ code: "invalid-input" });
        expect(await put("master", 8 * MiB + 1))
          .toMatchObject({ code: "invalid-input" });
        const m = (await put("media", 256 * MiB)) as any;
        expect(m.ok).toBe(true);
        expect(((await files.read(A, m.ref)) as any).bytes.length)
          .toBe(256 * MiB);
        expect(await put("media", 256 * MiB + 1))
          .toMatchObject({ code: "invalid-input" });
      }, 120_000);
    it("refuses a purpose or a type it does not know", async () => {
      const { files } = await make();
      expect(await files.put(A, { purpose: "nonsense" as never, bytes }))
        .toMatchObject({ code: "invalid-input" });
      expect(await files.put(A, { purpose: "media", bytes,
        extension: "../x" })).toMatchObject({ code: "invalid-input" });
    });
    it("keeps one client's files from another", async () => {
      const { files } = await make();
      const r = (await files.put(A, { purpose: "media", bytes })) as any;
      expect(await files.read(B, r.ref))
        .toMatchObject({ code: "client-mismatch" });
      expect(await files.remove(B, r.ref))
        .toMatchObject({ code: "client-mismatch" });
    });
    it("gives a media file a short-lived public address", async () => {
      const { files, clock } = await make();
      const r = (await files.put(A, { purpose: "media", bytes })) as any;
      const now = ((await clock.now()) as any).instant;
      const p = (await files.publicAddress(A, r.ref, 600)) as any;
      expect(p.url).toMatch(/^https:\/\//);
      expect(p.expiresAt).toBe(new Date(Date.parse(now) + 600_000)
        .toISOString());
    });
    it("gives no public address to a private purpose", async () => {
      const { files } = await make();
      const r = (await files.put(A, { purpose: "licence", bytes })) as any;
      expect(await files.publicAddress(A, r.ref, 600))
        .toMatchObject({ code: "not-public" });
    });
    it("removes a file", async () => {
      const { files } = await make();
      const r = (await files.put(A, { purpose: "media", bytes })) as any;
      expect(await files.remove(A, r.ref)).toEqual({ ok: true });
      expect(await files.read(A, r.ref))
        .toMatchObject({ code: "not-found" });
    });
  });
}

const OP = { kind: "operator" as const };
const USER = { kind: "user" as const, userId: "u-1",
  role: "client-owner" as const };

/** Every Notify must pass these. */
export function notifyContract(make: () => Promise<MarketingNotify>) {
  describe("notify contract", () => {
    it("puts an item in a user's inbox, and lists it", async () => {
      const n = await make();
      const p = (await n.put(A, { to: USER, kind: "to-release",
        refersTo: [uid(1)] })) as any;
      expect(p.item).toMatchObject({ read: false, kind: "to-release" });
      expect(((await n.list(A, USER)) as any).items).toHaveLength(1);
      expect(((await n.list(A, OP)) as any).items).toHaveLength(0);
    });
    it("keeps clients' inboxes apart", async () => {
      const n = await make();
      await n.put(A, { to: USER, kind: "to-read", refersTo: [uid(1)] });
      expect(((await n.list(B, USER)) as any).items).toHaveLength(0);
    });
    it("marks an item read, in its own inbox only", async () => {
      const n = await make();
      const p = (await n.put(A, { to: OP, kind: "to-read",
        refersTo: [uid(1)] })) as any;
      expect(await n.markRead(A, USER, p.item.id))
        .toMatchObject({ code: "not-found" });
      const r = (await n.markRead(A, OP, p.item.id)) as any;
      expect(r.item.read).toBe(true);
    });
    it("refuses a kind or a recipient that is not valid", async () => {
      const n = await make();
      expect(await n.put(A, { to: USER, kind: "Bad Kind" as never,
        refersTo: [uid(1)] }))
        .toMatchObject({ code: "invalid-input" });
      const nobody = { kind: "user" as const, userId: "",
        role: "client-owner" as const };
      expect(await n.put(A, { to: nobody,
        kind: "to-read", refersTo: [uid(1)] }))
        .toMatchObject({ code: "invalid-input" });
    });
  });
}

/** Every Clock must pass these. */
export function clockContract(make: () => Promise<MarketingClock>) {
  describe("clock contract", () => {
    it("gives an instant and the Gulf date of it", async () => {
      const c = await make();
      const now = ((await c.now()) as any).instant as string;
      expect(now).toMatch(/Z$/);
      const date = ((await c.localDate()) as any).date as string;
      const gulf = new Date(Date.parse(now) + 4 * 3_600_000)
        .toISOString().slice(0, 10);
      expect(date).toBe(gulf);
    });
  });
}

/** Every Rates must pass these. */
export function ratesContract(make: () => Promise<MarketingRates>) {
  describe("rates contract", () => {
    it("gives a rate record with its date and source", async () => {
      const r = await make();
      const a = (await r.rateOn("2026-12-06")) as any;
      expect(MarketingRate.safeParse(a.rate).success).toBe(true);
      expect(a.rate.date).toBe("2026-12-06");
    });
    it("refuses a date that is not a date", async () => {
      const r = await make();
      expect(await r.rateOn("tomorrow"))
        .toMatchObject({ code: "invalid-date" });
    });
  });
}

/** What a Finance form says it does with an entry. */
export function financeContract(make: () => Promise<MarketingFinance>,
  expectKept: boolean) {
  describe("finance contract", () => {
    it("takes a charge and says whether it kept it", async () => {
      const f = await make();
      const r = (await f.record(A, { kind: "charge",
        charge: fx("charge", A) })) as any;
      expect(r.ok).toBe(true);
      expect(r.kept).toBe(expectKept);
      expect(r.note.length).toBeGreaterThan(0);
    });
    it("takes a spend", async () => {
      const f = await make();
      expect(await f.record(A, { kind: "spend", spend: fx("spend-entry", A) }))
        .toMatchObject({ ok: true });
    });
  });
}

/** The People port, off: every call is refused `not-connected`. */
export function peopleOffContract(make: () => Promise<MarketingPeople>) {
  describe("people contract (off)", () => {
    it("refuses every call with not-connected", async () => {
      const p = await make();
      const cust = fx("customer", A);
      const calls = [
        p.customer(A, "c1"), p.saveCustomer(A, cust),
        p.consent(A, "c1", "marketing-email"),
        p.saveConsent(A, fx("customer-consent", A)),
      ];
      for (const r of await Promise.all(calls)) {
        expect(r).toMatchObject({ ok: false, code: "not-connected" });
      }
    });
  });
}
