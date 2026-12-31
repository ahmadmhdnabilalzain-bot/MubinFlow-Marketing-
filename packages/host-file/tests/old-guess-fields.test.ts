// Every field that was once open to a guess and is now stated or not
// given (the list is taken from the schemas before and after that change):
// a journal holding a guess there still opens, and only that is not read.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingDocumentStorageKey } from "@payroll/contract";
import { marketingHoldsRemoved } from "@payroll/marketing/marketing";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import { createCited }
  from "../../marketing/tests/marketing/services/inputs-kit";
import { canonTop, sumTop } from "../src/canon";
import { openFileHost } from "../src";
import { tempDir } from "./kit";

const G = "goalTargetCeilingLeadDefinition";
const MOVED: [string, string][] = [
  ["budget-allocation", "allocation.envelope"],
  ["budget-allocation", "unitEconomics.averageOrder"],
  ["budget-allocation", "unitEconomics.contributionPerOrder.amount"],
  ["budget-allocation", "unitEconomics.costCeiling"],
  ["client-brief", "budget.agencyFee"],
  ["client-brief", "budget.mediaMonthly"],
  ["client-brief", `${G}.baselineValue`],
  ["client-brief", `${G}.costCeiling`],
  ["client-brief", `${G}.targetDate`],
  ["client-brief", `${G}.targetValue`],
  ["content-pillars", "campaignIdeas.ideas.0.baseline"],
  ["marketing-strategy", "budgetAndForecast.contributionPerSale"],
  ["marketing-strategy", "budgetAndForecast.firstSaleContribution"],
];
const C = "demo-bakery";
const MARK = { basis: "A benchmark", source: "a pack", date: "2026-12-01" };
const GUESS = { assumed: "5000.00", ...MARK };
/** How a kind is filed when not as a plain job's document. A budget, a
 * strategy holding a guess was filed marked provisional, as it had to
 * be, as were the other two. */
const PROVISIONAL = [{ field: "unitEconomics.contributionPerOrder.amount",
  basis: "A benchmark", owner: "performance-lead" }];
const OWN: Record<string, { period?: string; jobNumber?: string; key?: string;
  provisional?: object }> = {
  "budget-allocation": { period: "2026-12-01-31d", provisional: PROVISIONAL },
  "content-pillars": { period: "2026-12-01-90d", provisional: PROVISIONAL },
  "marketing-strategy": { provisional: PROVISIONAL },
  "disclosure-record": { period: "2026-12-01-31d", key: "p1" },
};
const open = (dir: string) =>
  openFileHost(dir, { allowInsideRepository: true });

const at = (o: any, path: string[]) => path.reduce((v, k) => v?.[k], o);

/** A sound stored document of the kind, then its journal line rewritten
 * as the code of the time would have written it. */
async function reopen(kind: string, change: (body: any) => void) {
  const f = loadFixture(kind as never) as any;
  const { clientApproval, release, ...env } = f.envelope;
  const { provisional, ...own } = OWN[kind]
    ?? { jobNumber: "C-0001-J001" };
  const doc = { client: C, ...own, envelope: { ...(provisional || own.key
    ? env : f.envelope), ...(provisional ? { provisional } : {}), client: C },
  body: f.body };
  const dir = await tempDir();
  const one = await open(dir);
  if (!one.ok) throw new Error(one.message);
  const store = one.host.ports.store;
  if ("jobNumber" in doc) {
    const job = await store.create(C, "job", { client: C,
      number: "C-0001-J001", n: 1, kind: "website", title: "Site",
      openedBy: { kind: "agent", id: "account-manager" },
      openedAt: "2026-12-22T09:00:00.000Z" } as never);
    if (!job.ok) throw new Error(job.message);
  }
  // what it cites is filed first: nothing builds on an unfiled document
  const made = await createCited(store, C, doc as never);
  if (!made.ok) throw new Error(made.message);
  await one.host.close();
  const path = join(dir, "store", `${C}.jsonl`);
  const lines = (await readFile(path, "utf8")).trim().split("\n");
  // the document's own line, the cited ones stay as they are
  const mine = lines.map((l) =>
      JSON.parse(l).ops[0].args[1].envelope?.artifact).lastIndexOf(kind);
  const o = JSON.parse(lines[mine]!);
  delete o.sum;
  change(o.ops[0].args[1].body);
  lines[mine] = canonTop({ ...o, sum: sumTop(o) });
  await writeFile(path, `${lines.join("\n")}\n`);
  const two = await open(dir);
  if (!two.ok) return { opened: two.message };
  const got = await two.host.ports.store.get(C, "document",
    marketingDocumentStorageKey(doc as never));
  await two.host.close();
  return { opened: "yes", got };
}

describe("an old guess in any field that no longer takes one", () => {
  it.each(MOVED)("%s %s: the store opens, not given", async (kind, p) => {
    const path = p.split(".");
    const last = path.pop()!;
    const r = await reopen(kind, (body) => {
      const holder = at(body, path);
      expect(holder, `${kind} fixture has ${p}`).toBeDefined();
      holder[last] = GUESS;
    });
    expect(String(r.opened).replace(/^.*jsonl:?/, "")).toBe("yes");
    const got = r.got!;
    expect(got.ok && at(got.record.body, [...path, last]).notKnown)
      .toContain("was a guess");
  });

  it("a brief row marked assumed is left out, and asked", async () => {
    let name = "", rows = 0, was: unknown;
    const r = await reopen("client-brief", (body) => {
      name = body.competitors[0].name;
      rows = body.competitors.length;
      body.competitors[0].evidence = "assumed";
      body.customers.sourceOfClaims = "assumed";
      was = body;
    });
    expect(r.opened).toBe("yes");
    const body = r.got!.ok ? (r.got!.record.body as any) : {};
    expect(body.competitors.length).toBe(rows - 1);
    expect(body.competitors.map((c: any) => c.name)).not.toContain(name);
    expect(body.questionsForClient.questions.map((q: any) => q.field))
      .toEqual(expect.arrayContaining(
        ["competitors", "customers.sourceOfClaims"]));
    // replayed even once the word is no longer allowed at all
    expect(marketingHoldsRemoved({ envelope: { artifact: "client-brief" },
      body: was })).toBe(true);
  });
  it("a disclosure chain that says assumed: opens, not read", async () => {
    const r = await reopen("disclosure-record", (body) => {
      body.chain.hops[0].howKnown = "assumed";
    });
    expect(r.opened).toBe("yes");
    expect(r.got!.ok).toBe(false);
  });
});
