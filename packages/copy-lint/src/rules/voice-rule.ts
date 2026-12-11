import type { TextlintRuleModule } from "@textlint/types";
import { VoiceSchema, type Voice } from "../voice";
import { arTerms, countWords, enTerms, hasArabic } from "../words";

function termRe(term: string): RegExp {
  return hasArabic(term) ? arTerms([term]) : enTerms([term]);
}

type Say = (index: number, words: string, why: string) => void;

function listChecks(v: Voice, text: string, say: Say): void {
  for (const a of v.avoid) {
    const why = a.reason ?? "this client avoids the word";
    for (const m of text.matchAll(termRe(a.term))) {
      say(m.index ?? 0, m[0], why);
    }
  }
  for (const p of v.prefer) {
    const why = `${p.reason ?? "voice guide"}: say "${p.to}"`;
    for (const m of text.matchAll(termRe(p.from))) {
      say(m.index ?? 0, m[0], why);
    }
  }
}

function styleChecks(v: Voice, text: string, say: Say): void {
  if (v.noExclamation) {
    for (const m of text.matchAll(/[^.!?؟\n]{0,40}[!！]/gu)) {
      say(m.index ?? 0, m[0].trim(), "this voice does not shout");
    }
  }
  if (v.noEmoji) {
    for (const m of text.matchAll(/\p{Extended_Pictographic}/gu)) {
      say(m.index ?? 0, m[0], "this voice uses no emoji");
    }
  }
  const max = v.maxSentenceWords;
  if (max === undefined) return;
  for (const m of text.matchAll(/[^.؟?!\n]+/gu)) {
    if (countWords(m[0]) > max) {
      const head = m[0].trim().split(/\s+/).slice(0, 8).join(" ");
      say(m.index ?? 0, `${head} …`, `a sentence over ${max} words`);
    }
  }
}

/** The per-client voice rule; the guide arrives as rule options. */
export const voiceRule: TextlintRuleModule = (context, options) => {
  const { Syntax, RuleError, report, getSource } = context;
  const parsed = VoiceSchema.safeParse(options);
  return {
    [Syntax.Str](node) {
      if (!parsed.success) return;
      const say: Say = (index, words, why) => {
        report(node, new RuleError(`${why}: "${words}"`, { index }));
      };
      const text = getSource(node);
      listChecks(parsed.data, text, say);
      styleChecks(parsed.data, text, say);
    },
  };
};
