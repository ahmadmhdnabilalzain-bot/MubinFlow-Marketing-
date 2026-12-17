// LEDGER 4no: no agent, flow step or automatic rule issues a refund or
// a credit, on any service. A reversal the payment provider itself
// reports is read as a fact (`refundedAmount`, the `charge.refunded`
// event); nothing here may give money back. Each check below fails when
// a path is added: see org/ledger-map for the plan, and the planted
// faults in lab/w-no-refunds/.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MARKETING_TOOLS, MarketingActionPayloadType,
} from "@payroll/contract";
import { marketingMemoryHost } from "../../src/marketing";
import { rig } from "./services/kit";

const GIVES = new RegExp("refund|credit(?!ed|s?\\s*note)|giveback|"
  + "give-back|reimburs|chargeback-?(issue|make)", "i");
const ROOT = resolve(__dirname, "../../../..");

describe("no refund and no credit can be issued", () => {
  it("no agent tool gives money back", () => {
    expect(Object.keys(MARKETING_TOOLS).filter((t) => GIVES.test(t)))
      .toEqual([]);
  });
  it("no stored action does", () => {
    expect(MarketingActionPayloadType.options.filter((t) => GIVES.test(t)))
      .toEqual([]);
  });
  it("no port call does", () => {
    const { ports } = marketingMemoryHost();
    const bad: string[] = [];
    for (const [name, port] of Object.entries(ports)) {
      for (const m of Object.keys(port as object)) {
        if (GIVES.test(m)) bad.push(`${name}.${m}`);
      }
    }
    expect(bad).toEqual([]);
  });
  it("no billing service does", async () => {
    const r = await rig();
    expect(Object.keys(r.billing).filter((m) => GIVES.test(m))).toEqual([]);
  });
});

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (f === "node_modules" || f === "tests") return [];
    return statSync(p).isDirectory() ? sources(p)
      : /\.(ts|tsx)$/.test(f) ? [p] : [];
  });
}
const SCANNED = ["packages/marketing/src", "packages/engine/src/marketing",
  "packages/contract/src", "packages/pay-telr/src", "packages/pay-stripe/src",
  "packages/signup/src", "packages/host-prod/src", "packages/host-file/src",
  "apps/web/src"];
// A definition or a call of something that gives money back.
const DEFINES = new RegExp("(?:function\\s+|^\\s+(?:async\\s+)?|"
  + "(?:const|let)\\s+)(?:marketing)?(?:issue)?(?:refund|"
  + "credit(?!s?\\s*note))\\w*\\s*(?:\\(|=|:)", "im");
const CALLS = /\.(?:refund|issueRefund|issueCredit|giveCredit)\s*\(/;
// Names that read what the provider reports, or a price rule, not an act.
const READS = new RegExp("refundedAmount|refundDays|refundCheck|"
  + "creditFils|creditFrom|creditedTo|creditNote|creditLine|creditsFor|"
  + "credits:|refund: \"none\"");

describe("the source holds no issuing path", () => {
  it("defines and calls none, outside what the provider reports", () => {
    const hits: string[] = [];
    for (const dir of SCANNED) {
      for (const f of sources(join(ROOT, dir))) {
        readFileSync(f, "utf8").split("\n").forEach((line, i) => {
          const code = line.replace(/\/\/.*$/, "");
          if (READS.test(code)) return;
          if (DEFINES.test(code) || CALLS.test(code)) {
            hits.push(`${f.slice(ROOT.length + 1)}:${i + 1}: ${line.trim()}`);
          }
        });
      }
    }
    expect(hits).toEqual([]);
  });
});
