// The judgement on a positioning (LEDGER 4zd, 4ze): refused when the
// difference is only a list of features, is what any rival could say
// word for word, has no source, or claims a superlative no proof holds.
// Every fault says in words what is missing. Also tells a vague answer
// of the client, which stays open until it says enough (5dv).
import type {
  MarketingPositioning, MarketingPositioningLine,
  MarketingPositioningResearch,
} from "./marketing-positioning";
import { marketingWebSource } from "./marketing-positioning";

/** A line needs this many words of its own, once stock ones are out. */
const OWN_WORDS_MIN = 3;
/** An answer of stock phrases with fewer words of its own is vague. */
const VAGUE_WORDS_MIN = 2;
/** This many separators make a row of things. */
const ROW_MIN = 2;
/** A rival name shorter than this is not looked for. */
const NAME_MIN = 3;

// a run of what is no letter, digit or "#": matches ", " and "!" ,
// rejects "abc"
const NOT_WORD = /[^\p{L}\p{N}#]+/gu;
const norm = (s: string) => s.toLowerCase().normalize("NFKC")
  .replace(NOT_WORD, " ").trim();

/** Phrases any business says about itself. */
const STOCK = ["best service", "great service", "good service",
  "quality service", "excellent service", "good quality", "high quality",
  "best quality", "great quality", "competitive prices",
  "competitive price", "affordable prices", "affordable price",
  "good prices", "good price", "great prices", "best prices",
  "value for money", "customer satisfaction", "satisfied customers",
  "experienced team", "professional team", "professional service",
  "friendly staff", "trusted", "reliable", "we care", "one stop shop",
  "fast service", "quick service", "years of experience", "expertise",
  "customer focused", "tailored solutions", "innovative solutions",
  "we are the best", "quality", "price", "service"];

const FILLER = new Set(("a an the we our your you they their is are and or "
  + "of for with to in on at it that this so very really always give get "
  + "offer offers provide provides have has").split(" "));

/** The words left once stock phrases and fillers are taken out. */
function ownWords(s: string): string[] {
  const t = [...STOCK].sort((a, b) => b.length - a.length)
    .reduce((held, p) => held.split(` ${p} `).join(" "), ` ${norm(s)} `);
  return t.split(" ").filter((w) => w && !FILLER.has(w));
}

/** What shows that a line sets the client against today: matches
 * "one system instead of three", rejects "quotes, CRM and HR". */
const CONTRAST = new RegExp("\\b(instead|without|no longer|rather than|"
  + "than|no more|no need|(have|has) no|today|not \\w+ separate|"
  + "in one|one (system|place|"
  + "screen|team|visit|call|number|invoice|message|record)|same (day|"
  + "system|record|place)|before|unlike|saves?|less|fewer|never|once|"
  + "so (that )?(you|they|the)|because|only when)\\b", "i");

// a claim to be above all others: matches "the best garage" and "#1",
// rejects "a better day"
const SUPERLATIVE = new RegExp("(#1|\\b(number one|no ?1|the best|best in|"
  + "the only|only one|the leading|leading|the first|cheapest|fastest|"
  + "unbeatable|unmatched|unrivalled)\\b)", "i");

// what separates things in a row: matches "," and " and ", rejects "."
const SEPARATOR = /,|;|\band\b|&|\+|\//gi;
/** A line that is only things in a row, with nothing they change. */
const bareList = (s: string) => !CONTRAST.test(s)
  && (s.match(SEPARATOR)?.length ?? 0) >= ROW_MIN;

// a client's answer or the owner's rule: matches "client: we ..." and
// "owner, LEDGER 4zd", rejects "the internet"
const CLIENT_SOURCE = /^(client: .+|owner, LEDGER \S+.*)$/s;
// a page with the day it was read: matches
// "https://a.ae/x (read 2026-12-22)", rejects "https://a.ae/x"
const WEB_SOURCE = /^(https?:\/\/\S+) \(read \d{4}-\d{2}-\d{2}\)$/;

const PARTS = [["today", "what this buyer uses or does today"],
  ["cost", "what that costs or annoys them"],
  ["difference", "why this client is the stronger choice"]] as const;

/** What the check may be held against: the research and its names. */
export type MarketingPositioningHeld = {
  research?: MarketingPositioningResearch | undefined };

const allLines = (p: MarketingPositioning) => [...p.today, ...p.cost,
  ...p.difference, ...(p.access ?? []), ...p.proof, ...p.notYet];

function sourceFaults(p: MarketingPositioning,
  held: MarketingPositioningHeld): string[] {
  const known = new Set((held.research?.findings ?? [])
    .map(marketingWebSource));
  const buyer = { say: p.buyer.who, source: p.buyer.source };
  return [buyer, ...allLines(p)].flatMap((l) => {
    if (CLIENT_SOURCE.test(l.source)) return [];
    if (!WEB_SOURCE.test(l.source)) {
      return [`"${l.say}" has no client answer or source: give the `
        + "client's answer, or a page the research read, with its date"];
    }
    return held.research && !known.has(l.source)
      ? [`"${l.say}" cites a page the research did not read`] : [];
  });
}

function rivalFaults(p: MarketingPositioning,
  held: MarketingPositioningHeld): string[] {
  const said = norm([p.buyer.who, p.buyer.wants, p.buyer.decides,
    ...allLines(p).map((l) => l.say)].join(" "));
  return (held.research?.names ?? []).filter((n) => norm(n).length >= NAME_MIN
    && ` ${said} `.includes(` ${norm(n)} `))
    .map((n) => `"${n}" is a rival's name: no line names one`);
}

function lineFaults(l: MarketingPositioningLine,
  proof: string): string[] {
  const out: string[] = [];
  if (ownWords(l.say).length < OWN_WORDS_MIN) {
    out.push(`"${l.say}" is what any rival could say word for word: say `
      + "what is different here, for this buyer");
  } else if (bareList(l.say)) {
    out.push(`"${l.say}" only lists features: say what changes for the `
      + "buyer against what they do today");
  }
  const top = SUPERLATIVE.exec(l.say)?.[0];
  if (top && !norm(proof).includes(norm(top))) {
    out.push(`"${l.say}" says "${top}" with no proof filed: show the `
      + "contrast with today instead");
  }
  return out;
}

// one part of a product: matches "a customer app", rejects "apply"
const ONE_FEATURE =
  /\b(app|portal|dashboard|feature|module|reminder|report)s?\b/i;
// the whole answer: matches "one complete system", rejects "a system"
const WHOLE =
  /\b(complete|everything|all.in.one|one (system|place|solution))\b/i;

/** The first difference is the main contrast every opening piece stands
 * on: against today, and never one part of the product. */
function mainFaults(first?: MarketingPositioningLine): string[] {
  if (!first) return [];
  const { say } = first;
  const part = ONE_FEATURE.test(say) && !WHOLE.test(say);
  return CONTRAST.test(say) && !part ? [] : [`"${say}" cannot lead: the `
    + "first difference is the main contrast with today, not one feature"];
}

/** Why this positioning cannot be written from yet; [] when it can. */
export function marketingPositioningFaults(p: MarketingPositioning,
  held: MarketingPositioningHeld = {}): string[] {
  const out: string[] = PARTS.filter(([k]) => p[k].length === 0)
    .map(([k, what]) => `${k} is missing: ${what}`);
  if (marketingAnswerVague(p.buyer.who)) {
    out.push(`buyer.who is vague ("${p.buyer.who}"): name what kind of `
      + "person or company, exactly");
  }
  const proof = p.proof.map((l) => l.say).join(" ");
  for (const l of p.difference) out.push(...lineFaults(l, proof));
  out.push(...mainFaults(p.difference[0]));
  if (p.difference.length && !p.difference.some((l) =>
    CONTRAST.test(l.say))) {
    out.push("difference shows no contrast: set it against what the "
      + "buyer does today");
  }
  return [...out, ...sourceFaults(p, held), ...rivalFaults(p, held)];
}

// an answer that means everybody: matches "everyone" and "all ages",
// rejects "owners of small fleets" and "everyone who owns a cat"
const ANYONE = new RegExp("\\b(every ?one|any ?one|every ?body|any ?body|"
  + "all (people|customers|kinds|types|ages|businesses)|general public|"
  + "the public)\\b(?! (who|whose|with|that) )", "i");
// a client who cannot say: matches "not sure" and "I don't know",
// rejects "sure thing"
const UNSURE = new RegExp("\\b(not sure|don'?t know|do not know|no idea|"
  + "can'?t say)\\b", "i");

// an answer that is only a no: matches "nothing yet", rejects "note"
const NOTHING = /^(no|none|nothing)\b/;

/** An answer that says nothing a writer can use: everyone, a stock
 * phrase, or "not sure". "Nothing" is an answer, not a vague one. */
export function marketingAnswerVague(value: string): boolean {
  if (ANYONE.test(value) || UNSURE.test(value)) return true;
  const n = norm(value);
  if (NOTHING.test(n)) return false;
  return STOCK.some((p) => ` ${n} `.includes(` ${p} `))
    && ownWords(value).length < VAGUE_WORDS_MIN;
}
