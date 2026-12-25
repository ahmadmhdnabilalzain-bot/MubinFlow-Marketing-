// The five agents that took over seats, each on a document it took over,
// through the real tool host with the scripted runner stand-in: the maker
// submits, the row's reviewers and signer act, and the maker is refused
// its own review. `ORG23_WALK=<file>` also writes what happened.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import { readAgentFile } from "../../../../runner/src/definition";
import { afterAll, describe, expect, it, vi } from "vitest";
import {
  CLIENT, docOf, m2aRig, runFor, said, scriptOf,
} from "./m2a-kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../../../..");
const WALKS = [
  { agent: "film-editor", artifact: "grade-pass", key: "k1",
    packs: ["colour-grading", "sound-design", "compositing"] },
  { agent: "social-media-manager", artifact: "community-rules",
    packs: ["community", "trends"] },
  { agent: "project-manager", artifact: "cost-model", key: "k1",
    packs: ["costing"] },
  { agent: "cro-specialist", artifact: "lifecycle-map",
    packs: ["crm-email"] },
  { agent: "logo-designer", artifact: "business-kit",
    packs: ["business-kit"] },
] as const;
const log: string[] = [];
const note = (s: string) => log.push(s);

afterAll(() => {
  const out = process.env["ORG23_WALK"];
  if (out) writeFileSync(out, `${log.join("\n")}\n`);
});

async function act(r: Awaited<ReturnType<typeof m2aRig>>, by: string,
  kind: string, artifact: string, key?: string) {
  const { host, task } = await runFor(r, by, kind, artifact, 1,
    key ? { key } : {});
  const calls = scriptOf(task).calls;
  expect(calls.length, `${kind} by ${by}`).toBeGreaterThan(0);
  const done = [];
  for (const c of calls) {
    const a: any = await host.call(c.tool, c.input as never);
    note(`  ${kind} by ${by}: ${c.tool} -> ${a.ok ? "ok" : said(a)}`);
    done.push(a);
  }
  return { host, done };
}

describe("an order for each agent that took over a seat", () => {
  it.each(WALKS)("$agent makes $artifact", async (w) => {
    const row = MARKETING_ARTIFACTS.find((a) => a.id === w.artifact)!;
    expect(row.producer).toBe(w.agent);
    const file = readAgentFile(ROOT, w.agent);
    const held = file.packs.map((p) => p.id);
    for (const p of w.packs) expect(held, w.agent).toContain(p);
    note(`## ${w.agent}: ${w.artifact}`);
    note(`  packs held: ${w.packs.join(", ")}`);
    const r = await m2aRig();
    const key = "key" in w ? w.key : undefined;
    const made = await act(r, w.agent, "start", w.artifact, key);
    for (const a of made.done) expect(a.ok, said(a)).toBe(true);
    // its own review is refused
    const own: any = await (await runFor(r, w.agent, "review", w.artifact,
      1, key ? { key } : {})).host.call("review_record", { client: CLIENT,
        ref: { artifact: w.artifact, version: 1 }, verdict: "agree",
        note: "Mine." });
    note(`  its own review -> ${own.ok ? "ACCEPTED" : said(own)}`);
    expect(own.ok).toBe(false);
    for (const by of row.reviewers as readonly string[]) {
      const v = await act(r, by, "review", w.artifact, key);
      for (const a of v.done) expect(a.ok, said(a)).toBe(true);
    }
    const signer = row.signOff as string | null;
    if (signer) {
      const s = await act(r, signer, "sign-off", w.artifact, key);
      for (const a of s.done) expect(a.ok, said(a)).toBe(true);
    }
    const end = await docOf(r, w.artifact, 1);
    const env: any = end!.record.envelope;
    note(`  end: ${env.status}, reviews by `
      + `${env.reviews.map((x: any) => x.by).join(", ") || "none"}, `
      + `signed by ${env.signOff?.by ?? "none"}`);
    expect(env.author).toBe(w.agent);
    expect(env.status).toBe(signer ? "signed-off" : "draft");
    expect(env.signOff?.by).not.toBe(w.agent);
  });
});
