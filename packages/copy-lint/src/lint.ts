import { TextlintKernel } from "@textlint/kernel";
import markdown from "@textlint/textlint-plugin-markdown";
import text from "@textlint/textlint-plugin-text";
import { RULES, VOICE_RULE } from "./rules/index";
import type { Finding, Kind, RuleEntry } from "./types";
import { verdict, type Verdict } from "./verdict";
import type { Voice } from "./voice";
import { countWords, hasArabic } from "./words";

export interface LintOptions {
  format?: "text" | "markdown";
  voice?: Voice;
  /** Phrases the client can prove, from the claims log. */
  proven?: string[];
  kind?: Kind;
}

export interface LintResult {
  findings: Finding[];
  /** Claim findings dropped because a proven phrase covers them. */
  cleared: Finding[];
  words: number;
  verdict: Verdict;
  /** No error finding and the ai-tells verdict is not a fail. */
  pass: boolean;
}

function toFinding(m: Record<string, unknown>,
  byId: Map<string, RuleEntry>): Finding {
  const entry = byId.get(String(m["ruleId"]));
  const message = String(m["message"]);
  const cut = message.lastIndexOf(': "');
  return {
    rule: String(m["ruleId"]),
    severity: entry?.severity ?? "error",
    ...(entry?.family === undefined ? {} : { family: entry.family }),
    words: cut < 0 ? "" : message.slice(cut + 3, -1),
    message,
    line: Number(m["line"]),
    column: Number(m["column"]),
    index: Number(m["index"]),
  };
}

function wordsAround(s: string, from: number, to: number) {
  while (from > 0 && /[\p{L}\p{M}]/u.test(s[from - 1]!)) from--;
  while (to < s.length && /[\p{L}\p{M}]/u.test(s[to]!)) to++;
  return [from, to] as const;
}

function covered(f: Finding, src: string, proven: string[]): boolean {
  const low = src.toLowerCase();
  return proven.some((p) => {
    const needle = p.toLowerCase().trim();
    if (!needle) return false;
    for (let at = low.indexOf(needle); at >= 0;
      at = low.indexOf(needle, at + 1)) {
      // an Arabic phrase grows to the words it stands in: what is
      // written onto it is part of the same claim
      const [from, to] = hasArabic(needle)
        ? wordsAround(low, at, at + needle.length)
        : [at, at + needle.length];
      if (f.index >= from && f.index + f.words.length <= to) return true;
    }
    return false;
  });
}

export async function lintCopy(src: string,
  opts: LintOptions = {}): Promise<LintResult> {
  const md = opts.format === "markdown";
  const entries = opts.voice ? [...RULES, VOICE_RULE] : RULES;
  const byId = new Map(entries.map((e) => [e.id, e]));
  const res = await new TextlintKernel().lintText(src, {
    ext: md ? ".md" : ".txt",
    plugins: [md ? { pluginId: "markdown", plugin: markdown }
      : { pluginId: "text", plugin: text }],
    rules: entries.map((e) => ({ ruleId: e.id, rule: e.rule,
      ...(e.id === "voice" ? { options: opts.voice as never } : {}) })),
  });
  const allow = new Set(opts.voice?.allowSigns ?? []);
  const all = res.messages.map((m) => toFinding(m as never, byId))
    .filter((f) => !allow.has(f.rule))
    .sort((a, b) => a.index - b.index);
  const cleared = all.filter((f) => f.rule.startsWith("claim-")
    && covered(f, src, opts.proven ?? []));
  const findings = all.filter((f) => !cleared.includes(f));
  const words = countWords(src);
  const v = verdict(findings, words, opts.kind ?? "caption");
  const errors = findings.some((f) => f.severity === "error");
  return { findings, cleared, words, verdict: v,
    pass: !errors && v.result !== "fail" };
}
