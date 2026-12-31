// A store the version on main wrote opens today: every record of work
// still sold is read, removed work is not, and nothing stored changes.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_COLLECTIONS }
  from "../../marketing/src/marketing/ports";
import { storeBook } from "../../signup/src/book";
import { canonTop, sumTop } from "../src/canon";
import { openFileHost } from "../src";
import { tempDir } from "./kit";
import {
  jobOf, mainBatches, mainRows, type MainRow,
} from "./main-store-kit";

const open = (dir: string) =>
  openFileHost(dir, { allowInsideRepository: true });

/** The job a row names, filed first: a record is held to its job. */
function jobFor(r: MainRow): [string, unknown][] {
  const number = jobOf(r);
  if (number === undefined) return [];
  const job = mainRows().find((x) => x.collection === "job")!.record;
  return [["job", { ...job, client: r.client, number }]];
}

function journals(rows: MainRow[]): Map<string, string> {
  const of = new Map<string, string>();
  const count = new Map<string, number>();
  for (const r of rows) {
    for (const args of [...jobFor(r), [r.collection, r.record]]) {
      const n = (count.get(r.client) ?? 0) + 1;
      count.set(r.client, n);
      const rest = { n, ops: [{ op: "create", args }] };
      of.set(r.client, `${of.get(r.client) ?? ""}${
        canonTop({ ...rest, sum: sumTop(rest) })}\n`);
    }
  }
  return of;
}

async function written(rows: MainRow[]) {
  const dir = await tempDir();
  const one = await open(dir);
  if (!one.ok) throw new Error(one.message);
  await one.host.close();
  await mkdir(join(dir, "store"), { recursive: true });
  for (const [client, text] of journals(rows)) {
    await writeFile(join(dir, "store", `${client}.jsonl`), text);
  }
  const two = await open(dir);
  if (!two.ok) throw new Error(two.message);
  return { dir, host: two.host };
}

/** A sent action keeps the release that allowed it, though its class
 * takes none today: it is read, and no longer passes the schema. */
const passes = (r: MainRow, got: unknown) => r.collection === "action"
  || MARKETING_COLLECTIONS[r.collection as "action"].schema
    .safeParse(got).success;

async function misread(rows: MainRow[]): Promise<string[]> {
  const { dir, host } = await written(rows);
  const wrong: string[] = [];
  for (const r of rows) {
    const l = await host.ports.store.list(r.client, r.collection as never);
    const got = l.ok ? l.records.map((x) => x.record) : [];
    if (got.length !== (r.read ? 1 : 0) || got[0] && !passes(r, got[0])) {
      wrong.push(`${r.client} ${r.collection} ${got.length} ${
        JSON.stringify(r.record).slice(0, 120)}`);
    }
  }
  await host.close();
  for (const [client, text] of journals(rows)) {
    const now = await readFile(join(dir, "store", `${client}.jsonl`),
      "utf8");
    if (now !== text) wrong.push(`${client}: the stored bytes changed`);
  }
  return wrong;
}

describe("a store written by main", () => {
  it("opens, and reads all that is still sold", async () => {
    expect(new Set(mainRows().map((r) => r.collection)).size).toBe(156);
    const wrong: string[] = [];
    for (const rows of mainBatches()) wrong.push(...await misread(rows));
    expect(wrong).toEqual([]);
  }, 120_000);

  it("gives sign-up its orders and invoices, lines whole", async () => {
    const sold = mainRows().filter((r) =>
      /^signup-(order|invoice)$/.test(r.collection));
    let read = 0;
    for (const rows of mainBatches(sold)) read += await signupReads(rows);
    expect(sold.length).toBeGreaterThan(0);
    expect(read).toBe(sold.filter((r) => r.read).length);
  }, 120_000);
});

/** How many of `rows` sign-up reads, each held to what was written. */
async function signupReads(rows: MainRow[]) {
  let read = 0;
  const { host } = await written(rows);
  const book = storeBook(host.ports.store, host.capabilities.billing);
  for (const r of rows) {
    const orders = r.collection === "signup-order";
    const got = orders ? await book.orders(r.client)
      : await book.invoices(r.client);
    expect(got.length, r.client).toBe(r.read ? 1 : 0);
    const now = got[0];
    if (!now) continue;
    read += 1;
    expect(now.netFils).toBe(r.record.netFils);
    expect(now.lines.map((x) => x.netFils))
      .toEqual(r.record.lines.map((x: any) => x.netFils));
    if (orders && "state" in now && now.state !== "paid") {
      await book.amend(r.client, now.id, { session: "page-new" });
      expect((await book.order(r.client, now.id))?.session)
        .toBe("page-new");
    }
  }
  await host.close();
  return read;
}
