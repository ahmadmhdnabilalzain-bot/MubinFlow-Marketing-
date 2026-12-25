// What each intake chat's browsing cost, on the owner's cost report
// (LEDGER 5dq): by order and by provider, free reads counted too.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { datasetFor } from "../src/owner/build";
import { loadFacts } from "../src/server/owner/facts";
import type { Seat } from "../src/server/seat";
import { demoStore } from "./owner-demo-store";

const use = (n: number, task: string, tool: string, micros?: number) => ({
  client: "x", task, n, tool, address: "https://dune.example/",
  at: "2026-12-25T10:00:00.000Z",
  ...(micros === undefined ? {} : { micros }) });

describe("the cost of a chat's browsing", () => {
  it("is on the report by order and by source", async () => {
    const f = demoStore();
    const client = f.clients[0]!.client;
    f.records[client]!["web-use"] = [use(1, "intake:o-chat", "web_read"),
      use(2, "intake:o-chat", "places", 40_000),
      use(3, "intake:o-chat", "search", 1_880),
      // another agent's tool use is not a chat's
      use(1, "write-captions", "web_read")];
    const file = path.join(mkdtempSync(path.join(tmpdir(), "cost-")),
      "store.json");
    writeFileSync(file, JSON.stringify(f));
    const was = process.env.MARKETING_OWNER_FIXTURE;
    process.env.MARKETING_OWNER_FIXTURE = file;
    const r = await loadFacts({} as Seat);
    if (was === undefined) delete process.env.MARKETING_OWNER_FIXTURE;
    else process.env.MARKETING_OWNER_FIXTURE = was;
    if (!r.ok) throw new Error(r.message);
    const d = datasetFor(r.value, "costs", {})!;
    const rows = (id: string) => d.tables.find((t) => t.id === id)!.rows;
    const order = rows("order").find((x) => x[0] === "o-chat")!;
    expect([order[1], order[3], order[4]]).toEqual([client, 3, 41_880]);
    expect(rows("provider").map((x) => x[0])).toEqual(expect.arrayContaining(
      ["intake chat web_read", "intake chat places"]));
  });
});
