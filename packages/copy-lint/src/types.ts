import type { TextlintRuleModule } from "@textlint/types";

export type Severity = "error" | "warning";

/** One thing a rule can see: a pattern and why it matters. */
export interface Pattern {
  re: RegExp;
  why: string;
}

/** A group of patterns that becomes one textlint rule. */
export interface RuleSpec {
  id: string;
  severity: Severity;
  /** Ai-tell family number (1 to 11) when the rule is a sign. */
  family?: number;
  patterns: Pattern[];
}

export interface RuleEntry {
  id: string;
  severity: Severity;
  family?: number;
  rule: TextlintRuleModule;
}

export interface Finding {
  /** Rule id, for example `claim-compliance` or `ai-tell-2`. */
  rule: string;
  severity: Severity;
  family?: number;
  /** The words that triggered it, as written. */
  words: string;
  message: string;
  line: number;
  column: number;
  index: number;
}

export type Kind = "headline" | "hook" | "caption" | "body";
