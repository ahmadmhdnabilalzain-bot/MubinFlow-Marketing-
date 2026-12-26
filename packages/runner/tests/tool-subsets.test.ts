// Each step is shown only the tools it needs (cost, LEDGER 4kg). The
// table is `src/tool-rules.ts`; these tests fail when it drops a tool
// a gate needs, or when the compact form of a schema means something else.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { MARKETING_AGENTS, MARKETING_TOOLS } from "@payroll/contract";
import { readAgentFile } from "../src/definition";
import { compactSchema, expandSchema } from "../src/schema-compact";
import { LOOP_PREFIX, loopOf, stepKindOf, toolNamesFor,
  releasedArtifacts, outwardRoles } from "../src/subsets";
import { ALWAYS, LOOPS, RULES, STEP_KINDS } from "../src/tool-rules";
import { sessionTools } from "../src/tools";
import { ROOT } from "./kit";

// Owner rule 4yi: a size ceiling warns and is logged, never a stop.
// One tool's schema, as the model is shown it: the
// largest is release_request (its action classes, its document and
// its payload shapes are the contract); artifact_submit was 20 KB
// before its repeated lists were written once.
const SINGLE_CEILING = 12_000;
// What a maker's step may carry in all. The widest real one is the web
// developer building a landing page (site workspace, checks, speed,
// pictures, release): 54 KB of the 112 KB the file lists.
const MAKER_CEILING = 56_000;
// Every other step: a review, a sign-off, a release, a consult, a
// meeting. The widest is a review by the web developer: 32 KB.
const OTHER_CEILING = 33_000;
// a test run files in its own temp folder; `pnpm monitor` names the
// tracked folder and refreshes the filed figures
const MONITOR = path.join(process.env["MF_MONITOR_DIR"]
  ?? mkdtempSync(path.join(tmpdir(), "tool-bytes-")), "tool-bytes.json");

/** Files the measurements. The date moves only when a figure does, so a
 * run that measures the same leaves the tracked file alone. */
function file(body: string): void {
  const had = existsSync(MONITOR) ? readFileSync(MONITOR, "utf8") : "";
  if (had.endsWith(`",\n${body}`)) return;
  mkdirSync(path.dirname(MONITOR), { recursive: true });
  const today = new Date().toISOString().slice(0, 10);
  writeFileSync(MONITOR, `{\n"date": "${today}",\n${body}`);
}

/** Whether `n` passes its ceiling; a warning then, never an error. */
function over(label: string, n: number, cap: number): boolean {
  if (n < cap) return false;
  console.warn(`WARNING tool bytes ${label}: ${n} is over its ceiling `
    + `${cap}`);
  return true;
}

type Art = { id: string; producer: string };
const AGENT_IDS: string[] = MARKETING_AGENTS.map((a) => a.id);
const ARTS = (JSON.parse(readFileSync(path.join(ROOT, "org",
  "artifacts.json"), "utf8")) as { artifacts: Art[] }).artifacts;
const AGENTS = readdirSync(path.join(ROOT, "agents")).sort();
const FILES = new Map(AGENTS.map((a) => [a, readAgentFile(ROOT, a)]));
const names = (agent: string, artifact: string, step: string) =>
  toolNamesFor(ROOT, agent, { artifact: artifact as never, step });
const bytes = (agent: string, list: string[]) => sessionTools(
  FILES.get(agent)!, list).reduce((s, t) => s + JSON.stringify(t).length, 0);

describe("the table", () => {
  it("has a rule for every tool of the contract, and no other", () => {
    expect(Object.keys(RULES).sort()).toEqual(
      Object.keys(MARKETING_TOOLS).sort());
    for (const t of ALWAYS) expect(RULES[t]).toBeDefined();
  });
  it("lists only agents and kinds that exist", () => {
    for (const r of Object.values(RULES)) {
      for (const k of r.kinds) expect(STEP_KINDS).toContain(k);
      for (const role of r.roles ?? []) {
        expect(AGENT_IDS).toContain(role);
      }
    }
    expect(AGENTS).toEqual([...AGENT_IDS].sort());
  });
  it("keeps the contract's order, the same on every call", () => {
    const a = names("web-developer", "website-build", "start");
    expect(a).toEqual(names("web-developer", "website-build", "start"));
    expect(a).toEqual(Object.keys(RULES).filter((n) => a.includes(n)));
    const j = (x: string[]) => JSON.stringify(sessionTools(
      FILES.get("web-developer")!, x));
    expect(j(a)).toBe(j(a));
  });
});

// Every document that is released: one that goes missing is named.
const RELEASING = [
  "access-checklist", "agency-recommendation", "arabic-brand-sheet",
  "brand-guidelines", "budget-allocation", "business-kit", "campaign-build",
  "client-brief", "client-report", "client-update", "community-rules",
  "content-calendar", "copy-deliverable", "creative-direction",
  "design-deliverable", "logo-brief", "logo-routes", "marketing-strategy",
  "onboarding-pack", "paid-media-plan", "paid-report", "ranking-report",
  "request-routing", "seo-change-set", "video-deliverable", "website-brief",
  "website-concept", "website-copy", "website-launch",
  "website-motion-choice"];

// What each step's gate cannot be done without.
const NEEDS: Record<string, string[]> = {
  start: ["artifact_read", "artifact_submit", "task_update"],
  submit: ["artifact_read", "artifact_submit", "task_update"],
  review: ["artifact_read", "review_record", "task_update"],
  "sign-off": ["artifact_read", "signoff_decide", "task_update"],
  approve: ["artifact_read", "signoff_decide", "task_update"],
  return: ["artifact_read", "signoff_decide", "task_update"],
  release: ["artifact_read", "release_request", "task_update"],
  show: ["artifact_read", "release_request", "task_update"],
  consult: ["artifact_read", "consult_answer", "task_update"],
  "meeting-r1": ["meeting_read", "meeting_contribute", "task_update"],
  "meeting-r2": ["meeting_read", "meeting_contribute", "task_update"],
  "meeting-close": ["meeting_read", "meeting_close", "task_update"],
};

describe("every lifecycle artifact", () => {
  it.each(Object.entries(NEEDS))("gets what a %s step needs", (kind, need) => {
    for (const a of ARTS) for (const agent of AGENTS) {
      const got = names(agent, a.id, kind);
      for (const n of need) {
        expect(got, `${agent} ${a.id} ${kind}`).toContain(n);
      }
    }
  });
  it("asks for release_request where the row releases and the role "
    + "has an outward class", () => {
    const rel = releasedArtifacts(ROOT);
    const out = outwardRoles(ROOT);
    expect([...rel].sort()).toEqual(RELEASING);
    expect(out.has("account-manager") && out.has("web-developer")).toBe(true);
    expect(out.has("copywriter") || out.has("film-editor")).toBe(false);
    for (const a of ARTS) for (const k of ["start", "submit"]) {
      const got = names(a.producer, a.id, k);
      expect(got.includes("release_request"), `${a.id} ${k}`)
        .toBe(rel.has(a.id) && out.has(a.producer));
    }
  });
  it("never shows a role a tool its caller list refuses", () => {
    for (const [tool, r] of Object.entries(RULES)) {
      if (!r.roles) continue;
      for (const agent of AGENTS) {
        if (r.roles.includes(agent)) continue;
        for (const a of ARTS.slice(0, 6)) for (const k of STEP_KINDS) {
          if (r.also?.some((x) => x.roles.includes(agent))) continue;
          expect(names(agent, a.id, k)).not.toContain(tool);
        }
      }
    }
  });
  it("lets an action's owner report it on the action task", () => {
    for (const agent of AGENTS) {
      expect(names(agent, "meeting-notes", "meeting-action"), agent)
        .toContain("consult_answer");
      expect(names(agent, "meeting-notes", "meeting-r1"), agent)
        .not.toContain("consult_answer");
    }
  });
  it("gives each producer the tools only it may use", () => {
    const at = (agent: string, art: string) => names(agent, art, "start");
    expect(at("web-developer", "website-build")).toEqual(
      expect.arrayContaining(["site_workspace", "site_check", "media_make",
        "media_render", "web_capture"]));
    expect(at("generation-specialist", "generation-plan"))
      .toContain("media_make");
    expect(at("film-editor", "rough-cut")).toContain("film_finish");
    expect(at("ppc-specialist", "campaign-build")).toEqual(
      expect.arrayContaining(["ad_build", "spend_watch", "ad_math"]));
    expect(at("client-onboarding", "client-brief")).toContain("intake_read");
    expect(at("copywriter", "copy-deliverable")).not.toContain("ad_build");
  });
});

describe("a step that is not a lifecycle step", () => {
  it("is a maker's step, never all the tools", () => {
    const odd = names("copywriter", "copy-deliverable", "generate");
    expect(odd).toEqual(names("copywriter", "copy-deliverable", "start"));
    expect(odd.length).toBeLessThan(15);
    expect(stepKindOf({ step: "generate", artifact: "copy-deliverable" }))
      .toBe("start");
    expect(stepKindOf({ step: "start", artifact: "consult" as never }))
      .toBe("consult");
  });
  it("names a loop by `loop-<name>`: the intake chat and the council", () => {
    for (const [loop, list] of Object.entries(LOOPS)) {
      const t = { step: `${LOOP_PREFIX}${loop}`, artifact: "client-brief" };
      expect(loopOf(t)).toBe(loop);
      const got = names("client-onboarding", t.artifact, t.step);
      expect(got).toEqual(expect.arrayContaining([...ALWAYS, ...list]));
      expect(got.length).toBe(new Set([...ALWAYS, ...list]).size);
    }
    expect(loopOf({ step: "loop-nothing" })).toBeUndefined();
    expect(LOOPS["intake-chat"]).toContain("intake_read");
    expect([...ALWAYS, ...LOOPS["council"]!].sort()).toEqual(
      ["artifact_read", "task_update"]);
  });
});

describe("artifact_patch (4xx)", () => {
  it("is on no start step and on every revise step of a maker", () => {
    for (const agent of AGENTS) for (const a of ARTS) {
      if (a.producer !== agent) continue;
      expect(names(agent, a.id, "start"), `${agent} ${a.id}`)
        .not.toContain("artifact_patch");
      expect(names(agent, a.id, "submit"), `${agent} ${a.id}`)
        .toContain("artifact_patch");
    }
  });
});

describe("the ceilings", () => {
  it("4yi: a size over its ceiling is a warning, never a stop", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      expect(over("planted", 2, 1)).toBe(true);
      expect(over("small", 1, 2)).toBe(false);
      expect(warn.mock.calls.map((c) => String(c[0]))).toEqual([
        "WARNING tool bytes planted: 2 is over its ceiling 1"]);
    } finally { warn.mockRestore(); }
  });
  it("are measured for every tool's own schema", () => {
    for (const t of sessionTools(FILES.get("creative-director")!)) {
      const n = JSON.stringify(t).length;
      over(`tool ${t.name}`, n, SINGLE_CEILING);
      expect(n, t.name).toBeGreaterThan(0);
    }
  });
  // Owner rule: an internal size ceiling is measured and monitored, it
  // never stops work midway. Every real pair's bytes are filed in
  // org/monitor/tool-bytes.json; a pair over its ceiling is a warning.
  it("are monitored for every step of every real pair",
    { timeout: 120_000 }, () => {
      // pairs that share a tool set share their bytes: one row each,
      // with the count and the first artifact; a pair at 90% of its
      // ceiling or more is also named in `near`
      const groups = new Map<string, [string, string, number, number,
        string]>();
      const near: string[][] = [];
      for (const k of STEP_KINDS) {
        let widest = 0;
        for (const agent of AGENTS) for (const a of ARTS) {
          const maker = k === "start" || k === "submit";
          if (maker && a.producer !== agent) continue;
          const n = bytes(agent, names(agent, a.id, k));
          widest = Math.max(widest, n);
          const cap = maker ? MAKER_CEILING : OTHER_CEILING;
          const key = `${agent}|${k}|${n}`;
          const g = groups.get(key);
          if (g) g[3] += 1;
          else groups.set(key, [agent, k, n, 1, a.id]);
          if (n >= cap * 0.9) near.push([agent, a.id, k, String(n)]);
          over(`${agent} ${a.id} ${k}`, n, cap);
        }
        expect(widest).toBeGreaterThan(0);
      }
      file(`"makerCeiling": ${MAKER_CEILING},\n`
        + `"otherCeiling": ${OTHER_CEILING},\n"columns": ["agent", `
        + `"step", "bytes", "pairs", "first artifact"],\n"rows": [\n${
          [...groups.values()].map((r) => JSON.stringify(r)).join(",\n")
        }\n],\n"near": [\n${near.map((r) => JSON.stringify(r))
          .join(",\n")}\n]\n}\n`);
    });
  it("files its measurements, well formed", () => {
    const m = JSON.parse(readFileSync(MONITOR, "utf8"));
    expect(m.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(m.makerCeiling).toBe(MAKER_CEILING);
    expect(m.rows.length).toBeGreaterThan(0);
    for (const [agent, step, n, pairs, art] of m.rows) {
      expect(AGENTS).toContain(agent);
      expect(STEP_KINDS).toContain(step);
      expect(typeof art).toBe("string");
      expect(Number.isInteger(n) && n > 0).toBe(true);
      expect(Number.isInteger(pairs) && pairs > 0).toBe(true);
    }
    expect(Array.isArray(m.near)).toBe(true);
  });
  it("leave the whole list far above any step", () => {
    const all = bytes("creative-director", Object.keys(RULES));
    expect(all).toBeGreaterThan(MAKER_CEILING);
  });
});

describe("a compact schema", () => {
  it("means what the file's schema means, for every tool", () => {
    for (const c of FILES.get("creative-director")!.custom) {
      const small = compactSchema(c.inputSchema);
      expect(expandSchema(small), c.name).toEqual(c.inputSchema);
    }
  });
  it("is much shorter where a list repeats (artifact_submit)", () => {
    const c = FILES.get("creative-director")!.custom
      .find((x) => x.name === "artifact_submit")!;
    const was = JSON.stringify(c.inputSchema).length;
    const now = JSON.stringify(compactSchema(c.inputSchema)).length;
    expect(was).toBeGreaterThan(16_000);
    expect(now).toBeLessThan(was * 0.5);
  });
  it("leaves a schema with no repeat as it was", () => {
    const s = { type: "object", properties: { a: { type: "string" } } };
    expect(compactSchema(s)).toBe(s);
  });
  it("never points into a plain list such as an enum", () => {
    const long = Array.from({ length: 40 }, (_, i) => `value-${i}`);
    const s = { type: "object", properties: {
      a: { type: "string", enum: long }, b: { type: "string", enum: long },
      c: { type: "array", items: { enum: long } } } };
    const out = compactSchema(s) as { $defs: object };
    expect(JSON.stringify(out).length).toBeLessThan(
      JSON.stringify(s).length);
    expect(expandSchema(out)).toEqual(s);
  });
});
