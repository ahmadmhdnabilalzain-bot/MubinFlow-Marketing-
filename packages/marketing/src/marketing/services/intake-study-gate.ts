// The study of the client's own pages before the closing read (LEDGER
// 5dq): every website and social page they named has a reading or a try
// that failed, one never tried is opened then, and what was understood
// stands in the brief the client reads before their yes. A page that
// cannot be brought, however it fails, is tried once and holds nothing.
import { MARKETING_PUT_OFF, type MarketingIntakeChatState }
  from "@payroll/contract";
import type { MarketingBrowser } from "./intake-chat-browse";
import {
  marketingBrowseRecord, marketingBrowseUses, type MarketingCalls,
} from "./intake-chat-figures";
import {
  marketingAddressesIn, marketingSamePage,
} from "./intake-chat-guard";
import { marketingArabicChatFaults }
  from "@payroll/marketing-arabic-gate/chat";

type State = MarketingIntakeChatState;

/** The brief's section that says what the pages showed, headed in the
 * language the client writes in. */
export const MARKETING_UNDERSTOOD = "What we understood from your pages";
export const MARKETING_UNDERSTOOD_AR = "ما فهمناه من صفحاتكم";

/** The share of the letters that are Arabic, web addresses aside. */
const arabicShare = (s: string) => {
  const plain = s.replace(/https?:\/\/\S+|\S+\.[a-z]{2,}\S*/gi, " ");
  const letters = plain.match(/\p{L}/gu)?.length ?? 0;
  return letters === 0 ? 0
    : (plain.match(/[\u0621-\u064A]/g)?.length ?? 0) / letters;
};

/** The agent answers in the client's language: its last word tells. */
const inArabic = (st: State) => arabicShare([...st.turns].reverse()
  .find((t) => t.from === "agent")?.text ?? "") >= 0.5;

/** What an Arabic section breaks: the checks a reply passes. */
function unwritten(text: string) {
  if (text === "") return [];
  return arabicShare(text) < 0.5 ? ["write it in Arabic"]
    : marketingArabicChatFaults(text).map((f) => `in Arabic: ${f}`);
}

/** The lines that hold the client's own pages. */
const LINES = ["site", "website", "socialPages", "identity", "metaPage",
  "destination"];
/** Emails and @names are no web address. */
const AT = /(?<![\/\w.+-])[\w.+-]*@[\w.-]*\w/g;
const AT_MAIL = /[\w.+-]+@[\w-]+\.[\w.-]*\w/g;
const HANDLE = /(?<![\w./])@([\w.]*\w)/g;
/** A chat link or a map is no page to study; a file is no page. */
const NOT_A_PAGE = new RegExp("^(wa\\.me|api\\.whatsapp\\.com|"
  + "maps\\.|goo\\.gl|g\\.page)|\\.(pdf|docx?|jpe?g|png|svg|zip|mp4)$",
  "i");
/** The platforms a line names, each where it stands. */
const platforms = (value: string) => MARKETING_PUT_OFF.platforms
  .flatMap(({ words, base }) =>
    [...value.matchAll(new RegExp(words.join("|"), "giu"))]
    .map((m) => ({ at: m.index, base }))).sort((a, b) => a.at - b.at);

/** An @name is a profile of the platform named last before it, or of the
 * only one named. */
function handles(value: string): string[] {
  const on = platforms(value);
  const one = new Set(on.map((p) => p.base)).size === 1;
  return [...value.matchAll(HANDLE)].flatMap((m) => {
    const base = on.filter((p) => p.at < m.index).at(-1)?.base
      ?? (one ? on[0]!.base : undefined);
    return base ? [`${base}${m[1]}`] : [];
  });
}

/** Every website and social page the client named as theirs. */
export function marketingNamedPages(st: Pick<State, "floor" | "study">):
string[] {
  const values = LINES.map((f) => st.floor[f]?.value ?? "");
  const forms = [...values.flatMap((v) => {
    const plain = v.replace(AT, " ");
    return [...marketingAddressesIn(plain), ...handles(v)];
  }), ...(st.study ? marketingAddressesIn(st.study.address) : [])];
  return [...new Set(forms)].filter((f) => !NOT_A_PAGE.test(f))
    .map((f) => `https://${f}`);
}

/** Where each named page stands: never tried, failed or read. */
async function standing(c: MarketingCalls, st: State) {
  const uses = (await marketingBrowseUses(c)).filter((u) =>
    u.tool === "web_read" || u.tool === "web_capture");
  return marketingNamedPages(st).map((page) => {
    const mine = uses.filter((u) => marketingSamePage(u.address, page));
    const surveyed = st.study
      && marketingSamePage(st.study.address, page) ? st.study : undefined;
    return { page, tried: mine.length > 0 || surveyed !== undefined,
      read: mine.some((u) => u.refused === undefined)
        || surveyed?.read === true };
  });
}

/** The whole study of a turn, its pages opened together. */
const WAIT_MS = 60_000;

/** One try at one page: a throw or a hang is a failed try, no more. */
async function tried(browser: MarketingBrowser, page: string) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<boolean>((done) => {
    timer = setTimeout(() => done(true), WAIT_MS);
  });
  let unfinished = false;
  try {
    unfinished = await Promise.race([
      browser.open(page).then(() => false), late]);
  } catch { /* recorded below as a page that cannot be opened */ }
  clearTimeout(timer);
  return unfinished ? page : undefined;
}

/** The brief's row for pages the time ran out on. */
const UNOPENED = ["Pages we could not open in time",
  "صفحات لم نتمكن من فتحها في الوقت"] as const;
export type MarketingBriefNote = (heading: string, text: string) => void;

/** Opens what was never tried; the pages that could then be read. */
async function opened(c: MarketingCalls, st: State,
  browser: MarketingBrowser, late: string[]) {
  const untried = (await standing(c, st)).filter((p) => !p.tried);
  // together: dead pages cost one wait between them, not one each
  const out = await Promise.all(untried.map(({ page }) =>
    tried(browser, page)));
  late.push(...out.filter((p) => p !== undefined));
  const now = await standing(c, st);
  // a page the browser would not even ask for counts as tried
  for (const { page } of now.filter((p) => !p.tried)) {
    await marketingBrowseRecord(c, "web_read", page,
      { refused: "it cannot be opened" });
  }
  return now.filter((p) => p.read && untried.some((u) => u.page === p.page))
    .map((p) => p.page);
}

/** Read pages with no line of their own in the section. */
function untold(st: State, read: string[], heading: string) {
  const lines = (st.brief[heading] ?? "").split("\n");
  return read.filter((p) => !lines.some((l) => l.split(/\s+/).length >= 6
    && marketingAddressesIn(l).some((n) =>
      marketingSamePage(`https://${n}`, p))));
}

/** The @names on a line that no platform is known for. */
const unplaced = (st: State) => LINES.flatMap((f) => {
  const plain = (st.floor[f]?.value ?? "").replace(AT_MAIL, " ");
  const at = [...plain.matchAll(HANDLE)].map((m) => `@${m[1]}`);
  return handles(plain).length < at.length ? at : [];
});

/** What the agent is told to do about it. */
function notice(fresh: string[], left: string[], heading: string,
  bad: string[]) {
  return [...(fresh.length ? [`${fresh.join(", ")} had not been opened; `
    + "it has been now: web_open gives it, ask the client nothing about "
    + "that"] : []), `keep a brief section headed "${heading}" `
    + "with, for each page read, one line: its address and what you "
    + "understood: how "
    + "it looks on a phone and a computer, how old it seems (only what the "
    + "page shows), the services and the sector; then tell the client in "
    + `\`say\` what you understood${left.length
      ? ` (still to write: ${left.join(", ")})` : ""}`, ...bad].join(". ");
}

/** Why the closing read cannot pass yet, or nothing. */
export async function marketingStudyFault(c: MarketingCalls, st: State,
  browser: MarketingBrowser, note?: MarketingBriefNote):
Promise<string | undefined> {
  const late: string[] = [];
  const fresh = await opened(c, st, browser, late);
  if (late.length) {
    note?.(UNOPENED[inArabic(st) ? 1 : 0], late.join("\n"));
  }
  const read = (await standing(c, st)).filter((p) => p.read)
    .map((p) => p.page);
  const arabic = inArabic(st);
  const heading = arabic ? MARKETING_UNDERSTOOD_AR : MARKETING_UNDERSTOOD;
  const left = untold(st, read, heading);
  const bad = arabic && read.length
    ? unwritten(st.brief[heading] ?? "") : [];
  const which = unplaced(st);
  if (left.length + fresh.length + bad.length + which.length === 0) {
    return undefined;
  }
  return [notice(fresh, left, heading, bad), ...(which.length
    ? [`ask which platform ${which.join(", ")} is on`] : [])].join(". ");
}
