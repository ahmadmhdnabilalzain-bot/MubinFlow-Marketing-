import { MarketingAuditWho } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { marketingMemoryAudit } from "../../src/marketing";
import { uid } from "./kit";

const A = "demo-bakery";
const WHO = { kind: "agent" as const, agent: "account-manager" as const };
const entry = (n: number) => ({ who: WHO, at: "2026-12-06T09:00:00.000Z",
  kind: "move" as const, refersTo: [uid(n)] });

async function trail(n = 4) {
  const a = marketingMemoryAudit();
  for (let i = 1; i <= n; i++) await a.port.append(A, entry(i));
  return a;
}
const verdict = async (a: Awaited<ReturnType<typeof trail>>) =>
  ((await a.port.verify(A)) as any).verdict;

describe("audit chain, tampered in the form's own storage", () => {
  it("sees an entry whose content was changed", async () => {
    const a = await trail();
    a.test.tamper(A)[1]!.kind = "charge";
    expect(await verdict(a)).toEqual({ intact: false, firstBroken: 2 });
  });
  it("sees a changed entry even when its hash is made again", async () => {
    const a = await trail();
    const t = a.test.tamper(A);
    t[1] = { ...t[1]!, refersTo: [uid(99)], hash: "f".repeat(64) };
    expect(await verdict(a)).toEqual({ intact: false, firstBroken: 2 });
  });
  it("sees an entry removed from the start, the middle or the end",
    async () => {
      for (const [at, first] of [[0, 1], [1, 2], [3, 4]] as const) {
        const a = await trail();
        a.test.tamper(A).splice(at, 1);
        expect(await verdict(a)).toEqual({ intact: false,
          firstBroken: first });
      }
    });
  it("sees an entry slipped in at the end", async () => {
    const a = await trail(2);
    const t = a.test.tamper(A);
    t.push({ ...t[1]!, seq: 3, hash: "e".repeat(64) });
    expect((await verdict(a)).intact).toBe(false);
  });
  it("sees two entries swapped", async () => {
    const a = await trail();
    const t = a.test.tamper(A);
    [t[1], t[2]] = [t[2]!, t[1]!];
    expect(await verdict(a)).toEqual({ intact: false, firstBroken: 2 });
  });
  it("calls an untouched trail intact", async () => {
    expect(await verdict(await trail())).toEqual({ intact: true,
      entries: 4 });
  });
});

describe("only the module's agents and signers write the trail (4aj)",
  () => {
  const ok = (v: unknown) => MarketingAuditWho.safeParse(v).success;
  it("accepts an agent of the module", () => {
    expect(ok(WHO)).toBe(true);
  });
  it.each(["lead", "worker", "session", "human", "system"])(
    "refuses a %s as the author of an entry", (kind) => {
      expect(ok({ kind, agent: "account-manager" })).toBe(false);
      expect(ok({ kind, name: "someone" })).toBe(false);
    });
  it("refuses an agent that is not in the module's org", () => {
    expect(ok({ kind: "agent", agent: "the-lead" })).toBe(false);
  });
  it("refuses an agent entry that also names a person", () => {
    expect(ok({ ...WHO, signer: { userId: "u", name: "n",
      role: "operator" } })).toBe(false);
  });
});
