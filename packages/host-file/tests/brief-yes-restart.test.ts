// LEDGER 4lq: the client's one yes names the brief as shown. It holds
// after a restart, whatever order the store hands the record back in.
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { marketingChatKey } from "@payroll/contract";
import {
  marketingBriefHash, marketingBriefShown,
} from "@payroll/marketing/marketing";
import { marketingIntakeSet }
  from "../../marketing/src/marketing/services/intake-chat-sets";
import { marketingIntakeLine }
  from "../../marketing/src/marketing/services/intake-lines";
import { giveList } from "../../signup/tests/list-kit";
import { openFileHost } from "../src";

const C = "kestrel-bakery";
const dirs: string[] = [];
afterAll(async () => {
  for (const d of dirs) await rm(d, { recursive: true, force: true });
});

const turned = <T>(o: Record<string, T>) =>
  Object.fromEntries(Object.entries(o).reverse());

async function open(dir: string) {
  const r = await openFileHost(dir);
  if (!r.ok) throw new Error(r.message);
  return r.host;
}

/** A filed website list, as written and as read after a restart. */
async function restarted() {
  const dir = await mkdtemp(join(tmpdir(), "mf-yes-"));
  dirs.push(dir);
  const first = await open(dir);
  await giveList(first.ports.store, C, "o-1", "website");
  const key = marketingChatKey(C, "website");
  const had = await first.ports.store.get(C, "intake-chat", key);
  if (!had.ok) throw new Error(had.message);
  const written = { ...had.record, brief: { "What we sell": "Cakes.",
    "Audience": "Families nearby." },
    orderForm: { zone: "dubai", amount: 5 },
    rowOrder: { brief: ["What we sell", "Audience"],
      form: ["zone", "amount"] } };
  const put = await first.ports.store.replace(C, "intake-chat", written,
    had.version);
  if (!put.ok) throw new Error(put.message);
  await first.close();
  const again = await open(dir);
  const got = await again.ports.store.get(C, "intake-chat", key);
  await again.close();
  if (!got.ok) throw new Error(got.message);
  return { written, read: got.record };
}

describe("the client's yes after a restart", () => {
  it("reads the same brief and hash with the keys turned round", async () => {
    const { written } = await restarted();
    const other = { ...written, floor: turned(written.floor),
      brief: turned(written.brief), rowOrder: undefined,
      orderForm: { z: "1", a: { d: "2", b: "3" } } };
    const one = { ...written, rowOrder: undefined,
      orderForm: { a: { b: "3", d: "2" }, z: "1" } };
    expect(marketingBriefHash(other)).toBe(marketingBriefHash(one));
  });
  it("reads the same after the file host stores it", async () => {
    const { written, read } = await restarted();
    expect(marketingBriefShown(read)).toBe(marketingBriefShown(written));
    expect(marketingBriefHash(read)).toBe(marketingBriefHash(written));
  });
  it("shows the floor's order, then the kept order, not a sorted one",
    async () => {
      const { written, read } = await restarted();
      for (const st of [written, read]) {
        const shown = marketingBriefShown(st);
        const asked = marketingIntakeSet("website").stages.flatMap((s) =>
          s.questions).flatMap((q) => q.field && st.floor[q.field]
          ? [`${marketingIntakeLine("website", q.field)!.what}: `] : []);
        const rows = [...asked, "zone: ", "amount: ", "What we sell: ",
          "Audience: "];
        const at = rows.map((r) => shown.indexOf(r));
        expect(at).toEqual([...at].sort((a, b) => a - b));
        expect(at).not.toContain(-1);
      }
    });
  it("keeps the hash whatever order is noted, or none", async () => {
    const { written } = await restarted();
    for (const rowOrder of [undefined, { brief: ["Audience"],
      form: ["amount", "zone"] }]) {
      expect(marketingBriefHash({ ...written, rowOrder }))
        .toBe(marketingBriefHash(written));
    }
  });
  it("gives another hash for a changed word", async () => {
    const { written, read } = await restarted();
    const changed = { ...read, brief: { ...read.brief,
      "Audience": "Offices nearby." } };
    expect(marketingBriefHash(changed))
      .not.toBe(marketingBriefHash(written));
  });
});
