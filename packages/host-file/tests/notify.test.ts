// A notice is in the folder before it counts as sent: a killed process
// loses none, a key is taken once, read stays read.
import { describe, expect, it } from "vitest";
import { marketingKeyedId } from "@payroll/marketing/marketing";
import { openFileHost } from "../src";
import { child, tempDir } from "./kit";
import { notifyContract }
  from "../../marketing/tests/marketing/contracts/small";

const C = "demo-bakery";
const KEY = (k: string) => marketingKeyedId("team-matter", C, k);
const OP = { kind: "operator" } as const;

async function open(dir: string) {
  const r = await openFileHost(dir, { allowInsideRepository: true });
  if (!r.ok) throw new Error(r.message);
  return r.host;
}

describe("the inbox in the folder", () => {
  it("keeps every notice of a killed process, shown once", async () => {
    const dir = await tempDir();
    const w = await child("notify-child.ts", dir);
    expect(w.signal).toBe("SIGKILL");
    const one = await open(dir);
    const l = await one.ports.notify.list(C, OP);
    expect(l.ok && l.items).toHaveLength(3);
    const again = await one.ports.notify.put(C, { to: OP, kind: "to-read",
      refersTo: ["team-queue", "ads-held"], idempotencyKey: KEY("k-1") });
    expect(again.ok && again.duplicate).toBe(true);
    const id = l.ok ? l.items[0]!.id : "";
    expect((await one.ports.notify.markRead(C, OP, id)).ok).toBe(true);
    await one.close();
    const two = await open(dir);
    const after = await two.ports.notify.list(C, OP);
    expect(after.ok && after.items.map((i) => i.read))
      .toEqual([true, false, false]);
    await two.close();
  }, 60_000);
});

notifyContract(async () => (await open(await tempDir())).ports.notify);
