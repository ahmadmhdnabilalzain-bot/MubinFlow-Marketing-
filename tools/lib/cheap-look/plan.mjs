// The [code] half read on a concept's plan and picture prompt, before a
// picture is paid for: a plan that asks for a cheap thing is refused.
// A clause that forbids the thing ("no stock", "never a gradient") is
// not asking for it.
import { readList } from './list.mjs';

export const PLAN_BANS = {
  C2: /centred headline[^.]*two buttons/i,
  C4: /(badge|pill|eyebrow chip) (above|over) (the )?headline/i,
  C5: /row of (three|3|four|4) (stats?|numbers?|figures?|metrics?)/i,
  C6: /scroll (indicator|cue|hint|mouse)|bouncing arrow/i,
  C10: /(three|3|four|4) (equal |feature |benefit |service )+cards?/i,
  C30: /(gradient|outlined|shadowed|neon) (text|words|headline|lettering)/i,
  C32: /(neon|purple|violet|teal|electric[ -]blue) glow|neon/i,
  C33: /rainbow|purple[- ]to[- ](cyan|pink|blue) gradient/i,
  C38: /glassmorphism|frosted glass cards/i,
  C47: new RegExp('handshake|stock (photo|image|footage)'
    + '|call cent(re|er) agent|team (at|around) (a )?laptop', 'i'),
  C58: /floating (blobs?|orbs?|spheres?|rings?)|glass knot|abstract blob/i,
  C65: /emoji/i,
  C75: /marquee|scrolling ticker|logo ticker/i,
  C77: /(count(ing|er)s?[ -]up|animated counters?)/i,
  C78: /auto[- ]?(playing |rotating )?(carousel|slider|slideshow)/i,
  C84: /wall of badges|badge strip/i,
  C85: /(five|5)[- ]star|star rating row/i,
  C92: /(?:^|["“])(\p{Lu}\p{Ll}+\. ){2}\p{Lu}\p{Ll}+\./u,
};

const NEGATED = /\b(no|never|not|without|avoid|nor)\b/i;

/** The text's clauses that ask for something (negated ones left out). */
export const asked = (text) => String(text).split(/(?<=[.;!?\n])\s*|,\s+but\s+/)
  .filter((c) => !NEGATED.test(c));

export function planFaults(text, lines = readList()) {
  const clauses = asked(text);
  return Object.entries(PLAN_BANS).flatMap(([id, re]) => {
    const hit = clauses.find((c) => re.test(c));
    if (!hit) return [];
    const line = lines.find((l) => l.id === id);
    return [`cheap look ${id} in the plan: "${hit.trim().slice(0, 80)}"; `
      + `instead ${line.instead}`];
  });
}
