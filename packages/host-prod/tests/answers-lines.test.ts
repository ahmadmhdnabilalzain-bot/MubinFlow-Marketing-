// LEDGER 5dq: for each service, every line of the list that names a
// reader with no artifact of its own is found whole in what that
// reader is given.
import fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerLines, MARKETING_ARTIFACTS,
} from "@payroll/contract";
import { orderContext } from "../../../tools/lib/order-context.mjs";
import type { ProdHost } from "../src/build";
import {
  orderAnswers, profileDoors, profiled, profileRecords,
} from "../src/client-profile";

const SERVICES = ["website", "logo-identity", "organic-social",
  "paid-social", "search-optimisation"];
const words = (field: string) =>
  `My own words on ${field}: value-${field}-z, exactly so.`;

const hostOf = (service: string) => {
  const lines = marketingAnswerLines(service);
  const chat = { service, status: "handed-over",
    floor: Object.fromEntries(lines.map((l, n) => [l.field,
      { value: `value-${l.field}-z`, said: String(n) }])),
    turns: lines.map((l) => ({ from: "client", text: words(l.field) })) };
  return { time: { iso: () => "2026-12-25T10:00:00.000Z" },
    db: { query: async () => { throw new Error("the wrong store"); } },
    ports: { store: { get: async () => ({ ok: false }),
      list: async (_c: string, kind: string) => ({ ok: true,
        records: kind === "intake-chat" ? [{ record: chat }] : [] }) } },
  } as unknown as ProdHost;
};
const env = { MARKETING_SERVICE_FOLDER:
  fs.mkdtempSync(path.join(tmpdir(), "lines-")) };
const asked = async (h: ProdHost, task: "design" | "write") =>
  String(((await profiled(profileRecords(h, env), h.ports.store, "c1",
    { languages: ["en"] }, undefined, task)) as
    { clientAnswers?: string }).clientAnswers);

/** How each reader with no artifact gets its words. */
const ROUTES: Record<string, (h: ProdHost) => Promise<string>> = {
  "ads-order": (h) => asked(h, "write"),
  "logo-kit": (h) => asked(h, "design"),
  "search-set": (h) => profileDoors(h, env).block("c1"),
  "site-build": async (h) => {
    const file = path.join(env.MARKETING_SERVICE_FOLDER, "order.json");
    fs.writeFileSync(file, "{}");
    await orderAnswers(h, "c1", file);
    return JSON.parse(fs.readFileSync(file, "utf8")).clientSaid;
  },
};
// named by the list; no step or output of the code has these names yet
const NO_READER = ["community-report", "search-audit", "site-audit"];
const known = new Set<string>(MARKETING_ARTIFACTS.map((a) => a.id));

describe.each(SERVICES)("%s", (service) => {
  it("finds every answer whole at each such reader", async () => {
    const h = hostOf(service);
    const lost: string[] = [];
    for (const l of marketingAnswerLines(service)) {
      for (const u of l.usedBy) {
        const [of, reader] = u.split("/") as [string, string];
        if ((of !== service && of !== "all") || known.has(reader)
          || NO_READER.includes(reader)) continue;
        const got = await ROUTES[reader]!(h);
        if (!got.includes(`: value-${l.field}-z`)
          || !got.includes(words(l.field))) {
          lost.push(`${l.id} -> ${reader}`);
        }
      }
    }
    expect(lost).toEqual([]);
  });
});

describe("the answers on an order file", () => {
  it("are read by the flow's model calls", async () => {
    const h = hostOf("website");
    const file = path.join(env.MARKETING_SERVICE_FOLDER, "said.json");
    fs.writeFileSync(file, "{}");
    await orderAnswers(h, "c1", file);
    const order = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(order.clientSaid).toContain("CLIENT'S ANSWERS");
    const seen = orderContext({ ...order, orderId: "o1" });
    expect(seen).toContain(order.clientSaid);
    expect(seen).not.toContain("[object Object]");
  });
});
