import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(import.meta.dirname, "../src");
const TREES = ["app/owner", "server/owner", "owner", "components/owner"];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? files(p)
      : /\.(ts|tsx)$/.test(p) ? [p] : [];
  });
}

/** What would make the dashboard able to change something. */
export function violations(file: string, text: string): string[] {
  const out: string[] = [];
  const bad: [RegExp, string][] = [
    [/["']use server["']/, "a server action"],
    [new RegExp("\\b(markPaid|setPrice|requestRouting|saveOrder|"
      + "recordPayment|openJob|newClient|approveOrder|cancelOrder)\\b"),
      "a function that changes an order, price, payment or client"],
    [/\.(put|append|delete|remove|update|insert|upsert|write)\(/,
      "a write to a store"],
    [/\bwatchPass\b/, "a health pass that raises and sends"],
    [/app\/operator\/.*actions|\.\.\/actions|auth-actions/,
      "an action of another screen"],
    [/export\s+(async\s+)?function\s+(PUT|PATCH|DELETE)\b/,
      "a route that writes"],
  ];
  for (const [re, what] of bad) if (re.test(text)) out.push(`${file}: ${what}`);
  return out;
}

describe("the owner's dashboard", () => {
  it("4ra: the owner dashboard changes nothing and only the owner can "
    + "open it", () => {
    const all = TREES.flatMap((t) => files(path.join(SRC, t)));
    expect(all.length).toBeGreaterThan(20);
    // 1. nothing in the dashboard's files can change an order, a
    //    price, a payment or a client
    const found = all.flatMap((f) => violations(
      path.relative(SRC, f), readFileSync(f, "utf8")));
    expect(found).toEqual([]);
    // 2. the only write is one queued job, in one route, and that
    //    route reaches no host, no sign-up world and no store
    const posts = all.filter((f) => /export\s+async\s+function\s+POST/
      .test(readFileSync(f, "utf8")));
    expect(posts.map((f) => path.relative(SRC, f))).toEqual(
      ["app/owner/reports/schedule/route.ts"]);
    const post = readFileSync(posts[0]!, "utf8");
    expect(post).not.toMatch(/server\/host|signup|ports\.store|\/data\//);
    // 3. every page and route asks for the owner first
    for (const f of all.filter((x) => x.includes("/app/owner/")
      && /(page\.tsx|route\.ts|layout\.tsx)$/.test(x))) {
      const t = readFileSync(f, "utf8");
      expect(/requireOwner|isOwnerSeat|ownerData/.test(t), f).toBe(true);
    }
    // 4. planted once: the check does fail on a change of an order
    expect(violations("planted.ts", "\"use server\";\nmarkPaid(o);"))
      .toHaveLength(2);
    expect(violations("planted.ts", "store.put(order)")).toHaveLength(1);
  });
});
