import type { RuleEntry, RuleSpec } from "../types";
import { compliance, superlative } from "../data/claims-trust";
import { finance, health } from "../data/claims-promise";
import { tellsA } from "../data/tells-a";
import { tellsB } from "../data/tells-b";
import { tellsC } from "../data/tells-c";
import { dashes, emojiLines, evenRhythm, hashtagBlock, mixedNumerals,
  stiffOpeners } from "./doc-checks";
import { docRule } from "./doc-rule";
import { micDrop } from "./mic-drop";
import { patternRule } from "./pattern-rule";
import { voiceRule } from "./voice-rule";

function fromSpec(s: RuleSpec): RuleEntry {
  return { id: s.id, severity: s.severity,
    ...(s.family === undefined ? {} : { family: s.family }),
    rule: patternRule(s.patterns) };
}

const specs: RuleSpec[] = [compliance, superlative, health, finance,
  ...tellsA, ...tellsB, ...tellsC];

const docRules: RuleEntry[] = [
  { id: "ai-tell-7", family: 7, severity: "warning",
    rule: docRule([dashes, stiffOpeners, evenRhythm]) },
  { id: "ai-tell-6-format", family: 6, severity: "warning",
    rule: docRule([emojiLines, hashtagBlock]) },
  { id: "ai-tell-10-numerals", family: 10, severity: "warning",
    rule: docRule([mixedNumerals]) },
  { id: "ai-tell-11-mic-drop", family: 11, severity: "warning",
    rule: docRule([micDrop]) },
];

/** Every rule that always runs. The voice rule runs with a guide. */
export const RULES: RuleEntry[] = [...specs.map(fromSpec), ...docRules];

export const VOICE_RULE: RuleEntry = { id: "voice", severity: "error",
  rule: voiceRule };
