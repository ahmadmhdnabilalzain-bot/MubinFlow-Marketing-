// The answers one turn of the intake agent records (LEDGER 4le, 5dq):
// each against its line of the list, closed only with what counts as in
// hand, and what a changed line touches opened again.
import { marketingSaidBare } from "./intake-words";
import {
  marketingDodged, marketingListed, marketingMust, type MarketingMustFacts,
} from "./intake-guards";
import { marketingPlainNone } from "./legal-must-rows";
import {
  MARKETING_INTAKE_FIELDS, type MarketingIntakeChatState,
} from "@payroll/contract";
import { marketingPlain, marketingRefusalWord } from "./consent-words";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";
import {
  marketingLogoCandidate, marketingLogoFile, marketingLogoYes,
} from "./intake-logo-file";
import { marketingChatAddress } from "./intake-chat-fields";
import { marketingFoundTaken } from "./intake-chat-found";
import { marketingIntakeKnown } from "./intake-chat-sets";
import {
  marketingIntakeLine, marketingLineRefusal, marketingMustFacts,
  marketingLineValue,
  marketingReopened,
} from "./intake-lines";
import {
  marketingAskBack, marketingExchange, marketingSent, marketingSentAgain,
} from "./intake-ask-once";
import {
  marketingConfirms, marketingPutOff, marketingRetracts,
} from "./intake-words";
import { marketingWords } from "./chat-words";

export const tooLong = (what: string, max: number) =>
  `${what} is longer than ${max} characters: say it in ${max} or less, `
  + "or split it, and leave nothing out";

export const marketingIntakeSpoke = (st: MarketingIntakeChatState) =>
  st.turns.some((t) => t.from === "client");

/** A story is counted in the client's own words (5dv). */
function closeRefusal(st: MarketingIntakeChatState, field: string,
  v: string, own: string, kept = false) {
  const q = marketingIntakeLine(st.service, field)!;
  // a story held and agreed to is judged as held, not as their yes
  return marketingLineRefusal(q, q.minWords && !kept ? own : v, kept, true);
}

type Given = NonNullable<MarketingIntakeAgentTurn["floor"]>[number];

const squash = (s: string) => marketingPlain(s);

/** The client's latest messages in one go, and what we said before. */
function latestExchange(st: MarketingIntakeChatState) {
  const said: string[] = [];
  const asked: string[] = [];
  for (let i = st.turns.length - 1; i >= 0; i -= 1) {
    const t = st.turns[i]!;
    if (t.text.startsWith("[the client ")) continue;
    if (t.from === "client") {
      if (asked.length) break;
      said.unshift(t.text);
    } else if (said.length) asked.unshift(t.text);
  }
  return { said, asked: squash(asked.join(" ")) };
}

/** A consent line: what the agent declares of the client's answer to
 * our question, a yes only with no word of refusal in it. */
function consentOf(st: MarketingIntakeChatState, f: Given) {
  const why = (x: string) => ({ ok: false as const,
    problem: `"${f.field}": ${x}` });
  if (!f.answer || !f.question) {
    return why("is a consent: give `answer` (yes, no or unclear) and "
      + "`question` (the words of yours that asked for it)");
  }
  const x = latestExchange(st);
  if (!x.said.length || !x.asked.includes(squash(f.question))) {
    return why("the client's latest message does not answer that "
      + "question: ask, and read the reply");
  }
  // the agent decides; a word of refusal in the text stops a yes
  const answer = f.answer === "yes" && x.said.some(marketingRefusalWord)
    ? "unclear" as const : f.answer;
  return { ok: true as const, answer, words: x.said.join(" ") };
}

/** The must this answer to this line does not meet. */
function unmet(st: MarketingIntakeChatState, field: string, v: string,
  facts: MarketingMustFacts) {
  const q = marketingIntakeLine(st.service, field)!;
  return marketingMust(q, marketingSaidBare(v), v, facts);
}

/** Why this value is none of its line's names. */
function outside(st: MarketingIntakeChatState, field: string, v: string) {
  const q = marketingIntakeLine(st.service, field)!;
  return marketingListed(q, marketingSaidBare(v), v);
}

/** Outside the names again, after the client answered our asking. A bare
 * yes to a line we never named says nothing of it. */
function listedAgain(st: MarketingIntakeChatState, field: string,
  v: string) {
  const x = marketingExchange(st, field);
  return x !== undefined && outside(st, field, v) !== undefined
    && (x.asked || !marketingConfirms(x.reply));
}

/** Our last message and the client's words since. */
function lastSaid(st: MarketingIntakeChatState) {
  const x = latestExchange(st);
  const last = st.turns.map((t) => t.from).lastIndexOf("agent");
  return { question: st.turns[last]?.text ?? "(asked in the chat)",
    reply: x.said.join("\n") };
}

/** True where the line holds an answer that passed its guards and `v`,
 * which one refuses, would stand in its place. A taking back is theirs
 * to make; a consent is read on its own. */
function weaker(st: MarketingIntakeChatState, field: string, v: string,
  own: string, facts: MarketingMustFacts) {
  const was = st.floor[field];
  const q = marketingIntakeLine(st.service, field)!;
  if (was?.said === undefined || was.value === v || q.answer === "consent"
    || !latestExchange(st).said.length
    || marketingRetracts(own || v)) return false;
  return !unmet(st, field, was.value, facts)
    && !outside(st, field, was.value)
    && !closeRefusal(st, field, was.value, was.value, true)
    // a question answers nothing
    && Boolean(/[?؟]/u.test(v) || unmet(st, field, v, facts)
      || outside(st, field, v) || closeRefusal(st, field, v, own));
}

const openingOf = (was: { opening?: number | undefined } | undefined) =>
  was ? { opening: (was.opening ?? 0) + 1 } : {};

/** True where this value adds nothing to the line's open must: "we have
 * none" again while our team has it, or a value short of the must on a
 * line the team settled. */
function answered(st: MarketingIntakeChatState,
  m: NonNullable<MarketingIntakeChatState["musts"]>[string] | undefined,
  field: string, v: string, facts: MarketingMustFacts) {
  if (!m || m.closed) return false;
  return m.ruling ? st.floor[field]?.said !== undefined
    && Boolean(unmet(st, field, v, facts))
    : Boolean(m.lack) && marketingPlainNone(field, v);
}

/** A must whose line now holds its thing, or lost what the team settled:
 * that opening is over. */
function closeMusts(st: MarketingIntakeChatState,
  floor: MarketingIntakeChatState["floor"],
  musts: NonNullable<MarketingIntakeChatState["musts"]>,
  facts: MarketingMustFacts) {
  for (const [field, m] of Object.entries(musts)) {
    const at = floor[field];
    const met = at?.said !== undefined && !unmet(st, field, at.value, facts);
    if (!m.closed && (met || m.ruling && at?.said === undefined)) {
      musts[field] = { ...m, closed: true };
    }
  }
}

/** The answers of one turn, checked against their lines. */
export function marketingFloorOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, at: string) {
  const floor = { ...st.floor };
  const problems: string[] = [];
  const withdrawn: string[] = [];
  let sentBack = { ...st.sentBack };
  const musts = { ...st.musts };
  const facts = marketingMustFacts({ ...st,
    sector: st.sector ?? t.sector?.id });
  // the logo line's file: the one the seat names, else the one their
  // plain yes speaks of, else the one it holds
  const logoYes = marketingLogoYes(st);
  const named = [...(t.floor ?? []).filter((x) => x.field === "logoFiles")
    .map((x) => x.file), logoYes, st.floor["logoFiles"]?.file]
    .find((ref) => marketingLogoFile(st, ref))
    // a PDF becomes their logo by the yes itself
    ?? logoYes;
  const wantsFile = marketingIntakeLine(st.service, "logoFiles")?.waitsFor
    !== undefined;
  let askedLogo = st.askedLogo;
  let site: string | null = null;
  // the whole of the client's last word: a long message and a file
  // are kept as several turns
  const after = st.turns.map((x) => x.from !== "client").lastIndexOf(true);
  const latest = st.turns.map((_, n) => n).slice(after + 1);
  const siteKept = MARKETING_INTAKE_FIELDS[st.service].site;
  const declined = { ...st.declined };
  for (const f of t.floor ?? []) {
    const known = marketingIntakeKnown(st.service).includes(f.field);
    const given1 = marketingLineValue(
      marketingIntakeLine(st.service, f.field), marketingWords(f.value));
    const again = marketingSentAgain(st, f.field, given1);
    const kept = again !== undefined && "keep" in again;
    const v = again ? "keep" in again ? again.keep : again.held : given1;
    const from = f.from?.length ? f.from : latest;
    const said = from.join(",");
    const own = from.map((n) => st.turns[n]).filter((x) => x?.from
      === "client").map((x) => x!.text).join(" ");
    if (!marketingIntakeSpoke(st)) {
      problems.push("nothing is recorded before the client speaks");
    } else if (f.from && from.some((n) =>
      st.turns[n]?.from !== "client")) {
      problems.push(`"${f.field}": ${said} is not a message of the client`);
    } else if (!known) problems.push(`"${f.field}" is not a field of the `
      + "questions; write it in the brief");
    // already in hand under its own message: said again, not asked
    // again. A later no or doubt on a consent is no repeat: it is read
    else if (st.floor[f.field]?.value === v
      && st.floor[f.field]?.said !== undefined
      && (f.answer ?? "yes") === "yes"
      // an unmet value said again is the second time, never skipped
      && !unmet(st, f.field, v, facts)) continue;
    else if (v === "") problems.push(`"${f.field}" has no value`);
    // with our team, or settled by it: the same "none" changes nothing
    else if (answered(st, musts[f.field], f.field, v, facts)) continue;
    else if (f.field === "logoFiles" && wantsFile && named) {
      floor[f.field] = { value: v, at, said, file: named };
    } else if (marketingIntakeLine(st.service, f.field)?.answer === "consent") {
      const c = consentOf(st, f);
      if (!c.ok) { problems.push(c.problem); continue; }
      const may = marketingIntakeLine(st.service, f.field)!.mayRefuse;
      const refusal = c.answer === "yes"
        ? closeRefusal(st, f.field, v, own) : undefined;
      if (refusal) problems.push(refusal);
      else if (c.answer === "yes") {
        floor[f.field] = { value: v, at, said };
        delete declined[f.field];
      } else {
        // not given: an earlier yes goes too, and the line stays open
        delete floor[f.field];
        if (c.answer === "no") {
          // refused again: our team's row, as for any must
          if (may !== true && st.declined?.[f.field]
            && (!musts[f.field] || musts[f.field]!.closed)
            && st.declined[f.field]!.said !== said) {
            musts[f.field] = { words: c.words,
              question: f.question!, said,
              ...openingOf(musts[f.field]) };
          }
          declined[f.field] = { value: c.words, at, said };
          // a line the client may turn down closes as the no it is
          if (may === true) floor[f.field] = { value: "no", at, said };
        }
      }
    } else if (weaker(st, f.field, v, own, facts)) {
      // the answer in hand stays; the closing read judges their reply
      floor[f.field] = { ...st.floor[f.field]!,
        toRead: lastSaid(st) };
    } else if (kept && marketingDodged(f.field,
      marketingSaidBare(v))) {
      const x = marketingExchange(st, f.field)!;
      floor[f.field] = { value: v, at, said,
        toRead: { question: x.question, reply: x.reply } };
    } else if (listedAgain(st, f.field, v)) {
      // outside the line's names: the closing read maps it, or not
      const x = marketingExchange(st, f.field)!;
      floor[f.field] = { value: v, at, said,
        toRead: { question: x.question, reply: x.reply } };
    } else if (again && "read" in again && !unmet(st, f.field, v, facts)) {
      floor[f.field] = { value: v, at, said, toRead: again.read };
    } else if (unmet(st, f.field, v, facts)
      || closeRefusal(st, f.field, v, own, kept)) {
      const must = unmet(st, f.field, v, facts);
      // refused by a word list alone: held, to be kept if said again
      const lists = !must && !closeRefusal(st, f.field, v, own, true);
      // a must given twice without the thing goes to our team, once
      // for each opening of the line; a record that holds it unmet has
      // had it once
      // a plain "we have none" is not asked twice
      const lack = Boolean(must) && marketingPlainNone(f.field, v);
      const twice = !must ? undefined : lack ? lastSaid(st)
        : marketingExchange(st, f.field)
          ?? (st.floor[f.field]?.value === v ? lastSaid(st) : undefined);
      // a list's line is marked sent back too: the next time is read
      if (must || outside(st, f.field, v)) {
        sentBack = marketingSent(sentBack, st, f.field, v);
      }
      if (twice && (!musts[f.field] || musts[f.field]!.closed)) {
        musts[f.field] = { words: twice.reply, question: twice.question
          || "(asked in the chat)", said, ...openingOf(musts[f.field]),
        ...(lack ? { lack } : {}) };
        problems.push(`"${f.field}" is with our account manager now: `
          + (lack ? "they are told so for you; do not ask it again"
            : "tell the client, once, that we look at it with them"));
      }
      // a held line answered in other words: the closing read's to judge
      const x = lists ? marketingExchange(st, f.field) : undefined;
      // a plain yes to what we never asked says nothing of this line
      if (x && !marketingConfirms(x.reply)) {
        floor[f.field] = { value: x.held, at, said,
          toRead: { question: x.question, reply: x.reply } };
        continue;
      }
      if (lists) sentBack = marketingSent(sentBack, st, f.field, v);
      // a file we cannot tell is the logo is asked about, once
      const maybe = f.field === "logoFiles" && wantsFile && !askedLogo
        ? marketingLogoCandidate(st) : undefined;
      if (maybe) {
        askedLogo = { ref: maybe.ref, turn: st.turns.length };
        problems.push(`ask them, in their language, "is this your logo?" `
          + `of the file ${maybe.name}`);
        continue;
      }
      problems.push((closeRefusal(st, f.field, v, own, kept) ?? must!)
        + (lists ? marketingAskBack(sentBack[f.field]!) : ""));
      // taken back: the earlier words stay shown, to confirm or change
      const had = floor[f.field];
      if (had && marketingRetracts(own || v)) {
        floor[f.field] = { value: had.value, at };
        withdrawn.push(f.field);
      }
    // "none" after examples were named drops nothing they gave
    } else if (v === "none" && marketingPutOff(marketingWords(f.value))
      && st.floor[f.field] !== undefined) {
      continue;
    } else if (f.field === "site" && siteKept) {
      const a = v.toLowerCase() === "none" ? "none"
        : marketingChatAddress(v);
      if (!a) problems.push(`site is a web address, or exactly the word `
        + `none when the client has no website (you wrote "${v.slice(0,
          60)}")`);
      else {
        if (a !== "none" && a !== st.floor["site"]?.value) site = a;
        floor["site"] = { value: a, at, said };
      }
    } else floor[f.field] = { value: v, at, said };
  }
  // their yes stands whether or not the seat records it
  if (logoYes && wantsFile && floor["logoFiles"]?.file === undefined) {
    floor["logoFiles"] = { value: "the file they confirmed", at,
      said: String(st.turns.length - 1), file: logoYes };
  }
  closeMusts(st, floor, musts, facts);
  const given = new Set((t.floor ?? []).map((x) => x.field));
  const re = marketingReopened(st.service, st.floor, floor, given);
  const seen = marketingFoundTaken(st, t, re.floor, at);
  for (const f of Object.keys(floor)) {
    if (floor[f] !== st.floor[f]) delete sentBack[f];
  }
  const shown = Object.fromEntries(withdrawn
    .map((f) => [f, "read" as const]));
  return { floor: seen.floor, prefilled: { ...seen.prefilled, ...shown },
    readFrom: seen.readFrom, problems: [...problems, ...seen.problems],
    withdrawn, musts: Object.keys(musts).length ? musts : undefined,
    sentBack: Object.keys(sentBack).length ? sentBack : undefined,
    askedLogo, site, declined: Object.keys(declined).length > 0 || st.declined
      ? declined : undefined };
}
