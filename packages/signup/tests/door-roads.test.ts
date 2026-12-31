// Every road to a payment is found by search (LEDGER 5dp): a new one
// fails here until it is shown to ask the door, then listed.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const SKIP = /(^|\/)(tests?)\/|\.test\./;
// the files git holds or would hold: no built or installed copy
const files = execFileSync("git", ["ls-files", "-co",
  "--exclude-standard", "apps", "packages", "tools"], { cwd: ROOT,
  encoding: "utf8", maxBuffer: 2 ** 26 }).split("\n")
  .filter((f) => /\.(ts|tsx|mjs)$/.test(f) && !SKIP.test(f)
    && existsSync(path.join(ROOT, f)));
const text = (f: string) => readFileSync(path.join(ROOT, f), "utf8");
const having = (re: RegExp) =>
  files.filter((f) => re.test(text(f))).sort();

const FLOW = "packages/signup/src/flow.ts";

describe("the roads to a payment", () => {
  it("one place opens a payment page", () => {
    // the live run is a harness with made-up keys, no client on it
    expect(having(/\bpay\.create\(/))
      .toEqual([FLOW, "tools/logo-live-run.mjs"]);
  });

  it("asks the door before every page and every free order", () => {
    const methods = text(FLOW).split(/\n(?= {4}async \w+\()/);
    const money = methods.filter((m) =>
      /d\.pay\.create\(|openFree\(client/.test(m));
    // `choose` takes no money: paying is the one road to it
    expect(money.map((m) => /async (\w+)\(/.exec(m)?.[1]))
      .toEqual(["pay"]);
    for (const m of money) {
      const asked = m.search(/priceOfJob\(|stillOwed\(/);
      const taken = m.search(/d\.pay\.create\(|openFree\(client/);
      expect(asked, m.slice(0, 40)).toBeGreaterThanOrEqual(0);
      expect(asked, m.slice(0, 40)).toBeLessThan(taken);
    }
  });

  it("only a free order and the signed event write an order paid", () => {
    expect(having(/state: "paid", paidAt/)
      .filter((f) => f.startsWith("packages/signup/src/")))
      .toEqual(["packages/signup/src/callback.ts",
        "packages/signup/src/settle-free.ts"]);
  });

  it("every page with a pay button asks whether it may be paid", () => {
    const pages = having(/action=\{startPayment\}/);
    expect(pages.length).toBeGreaterThan(2);
    for (const f of pages) {
      expect(text(f), f).toMatch(/\.payState\(/);
    }
  });

  it("one server action starts a payment", () => {
    expect(having(/\bflow\.pay\(/).filter((f) => f.startsWith("apps/web/src")))
      .toEqual(["apps/web/src/app/checkout/[client]/actions.ts"]);
  });

  // the module's billing charges a stored card for a top-up only, behind
  // the list (billing.ts `owes`). The plan approval's charge is gone: a
  // period is paid once, at the order's payment page (callback.ts)
  it("no further road charges a stored card", () => {
    expect(having(/marketingTake\(/)).toEqual([
      "packages/marketing/src/marketing/services/billing-charge.ts",
      "packages/marketing/src/marketing/services/billing.ts"]);
    const billing = text(
      "packages/marketing/src/marketing/services/billing.ts");
    expect(billing.match(/marketingTake\(/g)).toHaveLength(1);
    expect(billing.match(/await owes\(/g)).toHaveLength(1);
  });
});
