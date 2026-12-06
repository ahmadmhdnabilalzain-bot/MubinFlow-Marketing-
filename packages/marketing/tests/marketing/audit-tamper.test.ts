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
