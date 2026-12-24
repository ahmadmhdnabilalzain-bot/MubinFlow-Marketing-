// English stock phrasing, from skills/taste/slop-english.md (read
// 2026-12-10). Each entry says why it is a tell and what to do.
import stock from "../../../../org/stock-words.json";
import { tasteEn } from "./taste-entry";
import type { MarketingTasteEntry } from "./taste-entry";

const W = { weight: "weak" } as const;

// The shared stock-word list; the verbs keep their own reason.
const VERB = /^(?:elevat|unlock|leverag|empower(?!ment)|delv)/;
const source = (w: string) => w.replace(/'/g, "(?:'|\\u2019)");
const VERBS = stock.en.filter((w) => VERB.test(w)).map(source).join("|");
const OTHERS = stock.en.filter((w) => !VERB.test(w)).map(source).join("|");

export const MARKETING_TASTE_ENGLISH: readonly MarketingTasteEntry[] = [
  tasteEn("en-not-just",
    "\\bnot (?:just|only|merely|simply) [^.!?;]{1,60}?,? but\\b",
    "Stages a contrast nobody asked for instead of stating the point.",
    "Say the second half; keep the contrast only if a real reader " +
    "holds the first."),
  tasteEn("en-not-about",
    "\\b(?:it|this|that)(?:'|\u2019)?s not about [^.!?;]{1,60}?[,;] " +
    "(?:it|this|that)(?:'|\u2019)?s about\\b",
    "Argues with a reader nobody is.",
    "State what it is about; name who believes the rebuttal or drop it."),
  tasteEn("en-run-up",
    "\\b(?:here(?:'|\u2019)?s the thing|let(?:'|\u2019)?s be honest|" +
    "the truth is|let(?:'|\u2019)?s face it)\\b",
    "A run-up before the point.", "Start at the point."),
  tasteEn("en-stock-verb", `\\b(?:${VERBS})\\b`,
    "Stock vocabulary that stands for no particular thing.",
    "Name the thing it stands for."),
  tasteEn("en-stock-adjective", `\\b(?:${OTHERS})\\b`,
    "Stock vocabulary; a rival could print the same word.",
    "Give the size, date, count or material instead."),
  tasteEn("en-journey",
    "\\b(?:your|our|the|a) journey\\b|\\bon a journey\\b",
    "A stock frame for any product or service.",
    "Describe the steps the person actually takes.", W),
  tasteEn("en-landscape",
    "\\b(?:in today(?:'|\u2019)?s (?:fast-paced|digital|modern) world|" +
    "navigat(?:e|ing) the (?:\\w+ )?landscape|in the world of)\\b",
    "Opens with a backdrop instead of the subject.",
    "Start with the subject."),
  tasteEn("en-borrowed-authority",
    "\\b(?:experts say|studies show|research shows|" +
    "experts agree|science says)\\b",
    "Borrowed authority with no source.",
    "Cite the source with its date, or cut. Claims need proof on file."),
  tasteEn("en-serves-as",
    "\\b(?:serves as|stands as|boasts|stands as a testament|" +
    "a testament to)\\b",
    "Avoids plain \"is\" and \"has\" to sound grander.",
    "Write \"is\" or \"has\"."),
  tasteEn("en-grand-word",
    "\\b(?:pivotal|iconic|game-changer|revolutionary|" +
    "groundbreaking|transformative)\\b",
    "An ordinary fact called grand.", "Give the size, date or count.", W),
  tasteEn("en-intensifier",
    "\\b(?:truly|incredibly|absolutely|utterly|simply)\\b",
    "An empty intensifier.", "Delete it.", W),
  tasteEn("en-hedge",
    "\\b(?:may help to potentially|can potentially|could potentially|" +
    "might possibly|somewhat|quite|rather)\\b",
    "A stacked qualifier.", "Say what is known, or that it is not.", W),
  tasteEn("en-closer",
    "\\b(?:in conclusion|in summary|looking ahead|at the end of the day|" +
    "that(?:'|\u2019)?s the difference)\\b",
    "An outline-shaped or repeating closer.",
    "Stop on the last fact."),
  tasteEn("en-chat-residue",
    "\\b(?:certainly!|i hope this helps|as an ai\\b|" +
    "as a large language model|great question|sure thing!)",
    "Chat residue left in the copy.", "Cut it and re-run the file."),
  tasteEn("en-placeholder",
    "\\b(?:lorem ipsum|insert (?:name|brand|company|date)|" +
    "your (?:company|brand) name|tbc|tbd)\\b|\\[(?:insert|add) [^\\]]*\\]",
    "Placeholder text.", "Find the fact or flag the gap to the owner."),
  tasteEn("en-self-reference",
    "\\b(?:this (?:post|article|piece|page|video) " +
    "(?:explores|looks at|dives into|delves into)|" +
    "in this (?:post|article|piece) we)\\b",
    "The piece talks about itself.", "Start with the subject."),
  tasteEn("en-emoji-bullet",
    "(?:^|\\n)\\s*[\\u2705\\u2728\\u{1F680}\\u{1F4A1}\\u{1F525}]",
    "Emoji standing in for a bullet.", "Plain type; bold for one thing."),
];
