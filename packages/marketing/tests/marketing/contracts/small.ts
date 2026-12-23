import { describe, expect, it } from "vitest";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import {
  MarketingAuditEntry, MarketingFileRef, MarketingRate,
} from "@payroll/contract";
import {
  MARKETING_AUDIT_ROOT,
} from "@payroll/contract";
import { marketingFileLimit } from "../../../src/marketing";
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
  /** What the browser does with an upload address: sends the bytes to
   * it. A store that is the server's own folder or database does not
   * need this; the contract then sends them to `receiveUpload`. */
  send?: (address: { url: string; upload: string }, bytes: Uint8Array)
  => Promise<void>;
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
    it("limits a file by its purpose: 8 MiB, 2 GiB for media (4wj), "
      + "200 MiB for a model", async () => {
      const { files } = await make();
      const MiB = 1024 * 1024;
      const big = (n: number) => new Uint8Array(n);
      const put = (purpose: string, n: number) => files.put(A,
        { purpose: purpose as never, bytes: big(n) });
      expect(marketingFileLimit("media")).toBe(2048 * MiB);
      expect(marketingFileLimit("model")).toBe(200 * MiB);
      expect((await put("logo", 8 * MiB)).ok).toBe(true);
      const over = (await put("logo", 8 * MiB + 1)) as any;
      expect(over).toMatchObject({ code: "invalid-input" });
      expect(over.message).toMatch(/8\.0 MB.*at most 8\.0 MB/);
      expect(await put("master", 8 * MiB + 1))
        .toMatchObject({ code: "invalid-input" });
      const m = (await put("media", 256 * MiB + 1)) as any;
      expect(m.ok).toBe(true);
      expect(((await files.read(A, m.ref)) as any).bytes.length)
        .toBe(256 * MiB + 1);
    }, 180_000);
    it("says in words why an upload address is refused", async () => {
      const { files } = await make();
      const ask = async (o: object) => (await files.uploadAddress(A, {
        purpose: "media", name: "film.mp4", size: 5, ttlSeconds: 600,
        ...o })) as any;
      expect((await ask({ size: 3 * 1024 ** 3 })).message)
        .toMatch(/3\.0 GB.*at most 2\.0 GB/);
      expect((await ask({ name: "run.exe" })).message)
        .toMatch(/"exe" is not a type we take for media; send one of mp4/);
      expect((await ask({ ttlSeconds: 0 })).code).toBe("invalid-input");
      expect((await ask({ purpose: "logo" })).message)
        .toMatch(/not sent this way/);
    });
    it("takes a stream, and gives it back as one, to a file too",
      async () => {
        const { files } = await make();
        const data = Uint8Array.from({ length: 3_000_000 }, (_, i) => i % 251);
        async function* pieces() {
          for (let at = 0; at < data.length; at += 700_000) {
            yield data.subarray(at, at + 700_000);
          }
        }
        const r = (await files.putStream(A, { purpose: "media",
          extension: "mp4", stream: pieces() })) as any;
        expect(r).toMatchObject({ ok: true, size: data.length });
        expect(MarketingFileRef.safeParse(r.ref).success).toBe(true);
        const same = (await files.put(A, { purpose: "media", bytes: data,
          extension: "mp4" })) as any;
        expect(same.ref).toBe(r.ref);
        const got = (await files.readStream(A, r.ref)) as any;
        const chunks: Uint8Array[] = [];
        for await (const c of got.stream) chunks.push(c);
        expect(Buffer.concat(chunks).equals(Buffer.from(data))).toBe(true);
        expect(got.size).toBe(data.length);
        const out = join(await mkdtemp(join(tmpdir(), "fc-")), "o.mp4");
        expect(await files.readToFile(A, r.ref, out))
          .toEqual({ ok: true, size: data.length });
        expect(Buffer.from(await readFile(out)).equals(Buffer.from(data)))
          .toBe(true);
        expect(await files.putFile(A, { purpose: "media", path: out }))
          .toEqual({ ok: true, ref: r.ref, size: data.length });
        expect(await files.readStream(B, r.ref))
          .toMatchObject({ code: "client-mismatch" });
        expect(await files.putFile(A, { purpose: "media",
          path: `${out}.none` })).toMatchObject({ code: "invalid-input" });
      }, 60_000);
    it("reads a part of a file by a range, both ends included",
      async () => {
        const { files } = await make();
        const data = Uint8Array.from({ length: 2_500_000 },
          (_, i) => (i * 13) % 253);
        const r = (await files.put(A, { purpose: "media", bytes: data,
          extension: "mp4" })) as any;
        const part = async (start: number, end: number) => {
          const g = (await files.readStream(A, r.ref, { start, end })) as any;
          const got: Uint8Array[] = [];
          for await (const c of g.stream) got.push(c);
          return { size: g.size, bytes: Buffer.concat(got) };
        };
        for (const [s, e] of [[0, 0], [5, 99], [1_048_570, 1_048_600],
          [2_499_990, 2_499_999]] as const) {
          const p = await part(s, e);
          expect(p.size).toBe(data.length);
          expect(p.bytes.equals(Buffer.from(data.subarray(s, e + 1))))
            .toBe(true);
        }
        expect(await files.readStream(A, r.ref, { start: 10,
          end: 2_500_000 })).toMatchObject({ code: "invalid-input" });
        expect(await files.readStream(A, r.ref, { start: 9, end: 3 }))
          .toMatchObject({ code: "invalid-input" });
      }, 60_000);
    it("takes a file by a signed address and checks it after", async () => {
      const { files, send } = await make();
      const give = async (name: string, bytes: Uint8Array) => {
        const a = (await files.uploadAddress(A, { purpose: "media", name,
          size: bytes.length, ttlSeconds: 600 })) as any;
        expect(a).toMatchObject({ ok: true, method: "PUT" });
        expect(a.url).toMatch(/^https:\/\//);
        if (send) await send(a, bytes);
        else expect(await files.receiveUpload(a.url.split("/").pop(),
          Readable.from([bytes]), A)).toEqual({ ok: true });
        return a.upload as string;
      };
      const film = new Uint8Array(2000).fill(7);
      film.set([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
      const up = await give("a.mp4", film);
      const ok = (await files.finishUpload(A, up)) as any;
      expect(ok).toMatchObject({ ok: true, size: 2000 });
      expect(((await files.read(A, ok.ref)) as any).bytes).toEqual(film);
      const text = new TextEncoder().encode("MZ a program, not a film");
      const upload = await give("b.mp4", text);
      const bad = (await files.finishUpload(A, upload)) as any;
      expect(bad.message).toMatch(/says it is mp4 but its contents are/);
      expect(await files.finishUpload(A, upload))
        .toMatchObject({ code: "not-found" });
      expect(await files.finishUpload(B, ok.ref))
        .toMatchObject({ code: "invalid-input" });
    }, 60_000);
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
