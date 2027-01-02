// The answers one turn of the intake agent records (LEDGER 4le, 5dq):
// each against its line of the list, closed only with what counts as in
// hand, and what a changed line touches opened again.
import { marketingLicenceNeeded } from "./intake-prove";
import { marketingLatestWords, marketingRenewed } from "./intake-verdict";
import { marketingSaidAlone, marketingSaidBare,
  marketingSaidWords } from "./intake-words";
import { marketingDodged, marketingPlainNone } from "./intake-guards";
import {
  MARKETING_INTAKE_FIELDS, type MarketingIntakeChatState,
} from "@payroll/contract";
import { marketingRefusalWord } from "./consent-words";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";
import {
  marketingLogoCandidate, marketingLogoFile, marketingLogoFresh,
  marketingLogoReply, marketingLogoYes,
} from "./intake-logo-file";
import {
  alsoSaid, answered, closeRefusal, lastSaid, latestExchange,
  listedAgain, openingOf, outside, squash, unmet, weaker,
} from "./intake-floor-line";
import { marketingChatAddress } from "./intake-chat-fields";
import { marketingRulingsEnded } from "./intake-ruled";
import { marketingFoundTaken } from "./intake-chat-found";
import { marketingIntakeKnown } from "./intake-chat-sets";
import {
  marketingIntakeLine, marketingMustFacts,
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

type Given = NonNullable<MarketingIntakeAgentTurn["floor"]>[number];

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

/** The whole of the client's last word: a long message and a file are
 * kept as several turns. */
function lastWords(st: MarketingIntakeChatState): number[] {
  const after = st.turns.map((x) => x.from !== "client").lastIndexOf(true);
  // an older file's reading, noted now, is not their last word
  return st.turns.map((_, n) => n).slice(after + 1)
    .filter((n) => st.turns[n]!.of === undefined);
}

/** An open must given again from newer words is filed anew with them. */
function renew(st: MarketingIntakeChatState,
  musts: NonNullable<MarketingIntakeChatState["musts"]>,
  given: readonly { field: string; said: string }[]) {
  for (const { field, said } of given) {
    const m = musts[field];
    const words = marketingLatestWords(st);
    if (!m || m.closed || m.ruling || said === m.said || !words
      || m.words.includes(words) || !st.musts?.[field]) continue;
    const q = marketingIntakeLine(st.service, field)!;
    if (!marketingLicenceNeeded(q, st.sector)) continue;
    musts[field] = { ...m, words: marketingRenewed(m.words, words), said,
      opening: (m.opening ?? 0) + 1 };
  }
}

/** The messages each answer of a turn is taken from. */
const marketingSaidFor = (st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn) => (t.floor ?? []).map((f) => ({
  field: f.field,
  said: (f.from?.length ? f.from : lastWords(st)).join(",") }));

/** The answers of one turn, checked against their lines. */
export function marketingFloorOf(had: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, at: string) {
  // the sector may be named by this very turn
  const st = { ...marketingRulingsEnded(had, marketingSaidFor(had, t)),
    sector: had.sector ?? t.sector?.id };
  const floor = { ...st.floor };
  const problems: string[] = [];
  const withdrawn: string[] = [];
  let sentBack = { ...st.sentBack };
  const musts = { ...st.musts };
  let permitUnclear: MarketingIntakeChatState["permitUnclear"];
  const facts = marketingMustFacts(st);
  // the logo line's file: the one the seat names, else the one their
  // plain yes speaks of, else the one it holds
  const logoYes = marketingLogoYes(st);
  // a reply that is no plain yes is the closing read's
  const logoReply = marketingLogoReply(st);
  const named = [...(t.floor ?? []).filter((x) => x.field === "logoFiles")
    .map((x) => x.file), logoYes, st.floor["logoFiles"]?.file
      ? marketingLogoFresh(st) : undefined,
  st.floor["logoFiles"]?.file]
    .find((ref) => marketingLogoFile(st, ref))
    // a PDF becomes their logo by the yes itself
    ?? logoYes;
  const wantsFile = marketingIntakeLine(st.service, "logoFiles")?.waitsFor
    !== undefined;
  let askedLogo = st.askedLogo;
  let site: string | null = null;
  const latest = lastWords(st);
  /** Lines whose held answer waits for the closing read with new words. */
  const noted: string[] = [];
  const hold = (field: string) => {
    const had = st.floor[field]!;
    const toRead = alsoSaid(had.toRead, { ...lastSaid(st), kept: true });
    floor[field] = { ...had, toRead };
    if (toRead === had.toRead) return;
    noted.push(field);
    problems.push(`"${field}" keeps "${had.value}" for now; our check `
      + "reads what they said since: ask nothing more about it");
  };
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
    // the answer in hand said again alone settles it; else both are read
    else if (st.floor[f.field]?.toRead?.kept
      && st.floor[f.field]!.value === v) {
      if (marketingSaidAlone(lastSaid(st).reply)
        === marketingSaidWords(v)) floor[f.field] = { value: v, at, said };
      else hold(f.field);
    }
    // already in hand under its own message: said again, not asked
    // again. A later no or doubt on a consent is no repeat: it is read
    else if (st.floor[f.field]?.value === v
      && st.floor[f.field]?.said !== undefined
      && (f.field !== "logoFiles" || st.floor[f.field]!.file === named)
      && (f.answer ?? "yes") === "yes"
      // an unmet value said again is the second time, never skipped
      && !unmet(st, f.field, v, facts)) continue;
    else if (v === "") problems.push(`"${f.field}" has no value`);
    // with our team, or settled by it: the same "none" changes nothing
    else if (answered(st, musts[f.field], f.field, v)) continue;
    else if (f.field === "logoFiles" && logoReply
      && (!named || named === logoReply.ref)) continue;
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
      // the answer in hand stays; the closing read judges their words
      hold(f.field);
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
      // asked and still unclear: the permit is our team's to say, and
      // a permit holds nothing (4gk)
      const asked = st.sentBack?.[f.field];
      if (f.field === "permits" && !lack
        && (twice || asked && st.turns.length - 1 > asked.turn)) {
        floor[f.field] = { value: v, at, said };
        permitUnclear = { said, team: true };
        continue;
      }
      if (twice && (!musts[f.field] || musts[f.field]!.closed)) {
        musts[f.field] = { words: twice.reply, question: twice.question
          || "(asked in the chat)", said, ...openingOf(musts[f.field]),
        ...(lack ? { lack } : {}) };
        problems.push(`"${f.field}" is with our account manager now: `
          + (lack ? "it stays open on their page; do not ask it twice"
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
        problems.push("ask them, in their language, if their logo is "
          + `the file ${maybe.name}`);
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
  if (logoReply && wantsFile && floor["logoFiles"]?.file === undefined) {
    floor["logoFiles"] = { value: "their file, to be confirmed", at,
      said: String(st.turns.length - 1), file: logoReply.ref,
      toRead: { question: logoReply.question, reply: logoReply.reply } };
  }
  renew(st, musts, marketingSaidFor(st, t));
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
    withdrawn, noted, musts: Object.keys(musts).length ? musts : undefined,
    sentBack: Object.keys(sentBack).length ? sentBack : undefined,
    askedLogo, permitUnclear, site,
    declined: Object.keys(declined).length > 0 || st.declined
      ? declined : undefined };
}
