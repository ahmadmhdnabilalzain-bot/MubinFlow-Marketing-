// The list proved from the back (5dq): every input a later step takes of
// the client's is a line of the intake list, or is named as ours.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  ADS_NEEDS, MarketingAdsFormInput, MarketingClientBriefBody,
  MARKETING_INTAKE_SERVICES,
} from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";
import {
  ADS_FORM, ADS_NEED, BRIEF, FLOOR, SEO_FORM, SOCIAL_FORM, type Walk,
} from "./intake-walk-map";

const ROOT = path.resolve(__dirname, "../../../../..");
const read = (f: string) => readFileSync(path.join(ROOT, f), "utf8");
const lines = (s: (typeof MARKETING_INTAKE_SERVICES)[number]) =>
  new Set(marketingIntakeSet(s).stages.flatMap((t) => t.questions)
    .map((q) => q.field ?? q.records));

const sources = (dir: string): string[] => readdirSync(
  path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
  const f = `${dir}/${e.name}`;
  if (e.isDirectory()) return sources(f);
  return /\.tsx?$/.test(e.name) ? [f] : [];
});

/** Every conversation answer the source code reads by name. */
function floorReads(): string[] {
  const found = new Set<string>();
  const dirs = [...readdirSync(path.join(ROOT, "packages"))
    .map((p) => `packages/${p}/src`), "apps/web/src"];
  for (const dir of dirs) {
    let files: string[];
    try { files = sources(dir); } catch { continue; }
    for (const f of files) {
      const s = read(f);
      for (const m of s.matchAll(/\bfloor(?:\?\.)?\[\s*"([A-Za-z]+)"/g)) {
        found.add(m[1]!);
      }
      if (!s.includes("(floor[k] ??")) continue;
      for (const m of s.matchAll(
        /\b(?:say|ar|arabic)\("([A-Za-z]+)"\)/g)) found.add(m[1]!);
      const brief = /const BRIEF = \[([^\]]*)\]/.exec(s)?.[1] ?? "";
      for (const m of brief.matchAll(/"(\w+)"/g)) found.add(m[1]!);
    }
  }
  return [...found];
}

const block = (s: string, from: string, to: string) => {
  const at = s.indexOf(from);
  expect(at, from).toBeGreaterThan(-1);
  return s.slice(at + from.length, s.indexOf(to, at));
};
const socialKeys = () => [...block(read(
  "packages/host-prod/src/social-form.ts"),
"export type SocialFormInput = {", "export type FormCheck")
  .replace(/\/\*\*[\s\S]*?\*\//g, "").replace(/\{[^{}]*\}/g, "x")
  .matchAll(/(\w+)\??:/g)].map((m) => m[1]!);
const socialAnswers = () => [...block(read(
  "packages/host-prod/src/social-form.ts"), "  answers: {", "\n};")
  .replace(/\/\*\*[\s\S]*?\*\//g, "")
  .matchAll(/^ {4}(\w+)\??:/gm)].map((m) => m[1]!);
const seoKeys = () => [...block(read(
  "apps/web/src/app/start/seo/actions.ts"), "const input = {", "};")
  .matchAll(/(\w+):/g)].map((m) => m[1]!);

type Zod = { def: { innerType?: Zod }; shape?: Record<string, Zod> };
function briefKeys(): string[] {
  return Object.entries(MarketingClientBriefBody.shape).flatMap(
    ([k, v]) => {
      let t = v as unknown as Zod;
      while (t.def.innerType) t = t.def.innerType;
      return t.shape ? Object.keys(t.shape).map((s) => `${k}.${s}`) : [k];
    });
}

/** Faults of one walk: inputs with no line, entries no input uses, and
 * lines a service's list does not hold. */
function faults(name: string, used: string[], walk: Walk): string[] {
  const out = used.filter((u) => !walk[u])
    .map((u) => `${name}: "${u}" has no line`);
  out.push(...Object.keys(walk).filter((k) => !used.includes(k))
    .map((k) => `${name}: "${k}" is used by no step`));
  for (const [input, at] of Object.entries(walk)) {
    if (!("line" in at)) continue;
    for (const s of at.in ?? MARKETING_INTAKE_SERVICES) {
      if (!lines(s).has(at.line)) {
        out.push(`${name}: ${input} -> ${at.line} is not asked in ${s}`);
      }
    }
  }
  return out;
}

describe("every later step's input is a line of the list", () => {
  it("answers code reads back", () => {
    expect(faults("floor", floorReads(), FLOOR)).toEqual([]);
  });
  it("the ad forms", () => {
    expect(faults("ads", ADS_NEEDS.map((n) => n.field), ADS_NEED))
      .toEqual([]);
    expect(faults("ads form",
      Object.keys(MarketingAdsFormInput.shape), ADS_FORM)).toEqual([]);
  });
  it("the social form", () => {
    const used = [...new Set([...socialKeys(), ...socialAnswers()])];
    expect(used).toContain("dialect");
    expect(faults("social", used, SOCIAL_FORM)).toEqual([]);
  });
  it("the search form", () => {
    expect(faults("seo", seoKeys(), SEO_FORM)).toEqual([]);
  });
  it("the client brief every later seat reads", () => {
    expect(faults("brief", briefKeys(), BRIEF)).toEqual([]);
  });
});
