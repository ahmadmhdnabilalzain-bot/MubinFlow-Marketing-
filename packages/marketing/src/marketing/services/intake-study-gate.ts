// The study of the client's own pages before the closing read (LEDGER
// 5dq): every website and social page they named has a reading or a try
// that failed, one never tried is opened then, and what was understood
// stands in the brief the client reads before their yes.
import type { MarketingIntakeChatState } from "@payroll/contract";
import type { MarketingBrowser } from "./intake-chat-browse";
import {
  marketingBrowseRecord, marketingBrowseUses, type MarketingCalls,
} from "./intake-chat-figures";
import {
  marketingAddressesIn, marketingSamePage,
} from "./intake-chat-guard";

type State = MarketingIntakeChatState;

/** The brief's section that says what the pages showed. */
export const MARKETING_UNDERSTOOD = "What we understood from your pages";

/** The lines that hold the client's own pages. */
const LINES = ["site", "website", "socialPages", "identity", "metaPage",
  "destination"];
/** Emails and @names are no web address. */
const AT = /[\w.+-]*@[\w.-]*\w/g;
/** A chat link or a map is no page to study; a file is no page. */
const NOT_A_PAGE = new RegExp("^(wa\\.me|api\\.whatsapp\\.com|"
  + "maps\\.|goo\\.gl|g\\.page)|\\.(pdf|docx?|jpe?g|png|svg|zip|mp4)$",
  "i");
const PROFILE: [RegExp, string][] = [
  [/instagram|insta\b|انستغرام|إنستغرام/i, "instagram.com/"],
  [/tiktok|تيك توك/i, "tiktok.com/@"],
  [/snapchat|سناب/i, "snapchat.com/add/"],
  [/facebook|فيسبوك/i, "facebook.com/"],
  [/twitter|\bx\b/i, "x.com/"]];

/** An @name with one platform named beside it is that profile. */
function handles(value: string): string[] {
  const at = [...value.matchAll(/(?<![\w.])@([\w.]*\w)/g)];
  const on = PROFILE.filter(([p]) => p.test(value));
  return on.length === 1 ? at.map((m) => `${on[0]![1]}${m[1]}`) : [];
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

/** Opens what was never tried; the pages that could then be read. */
async function opened(c: MarketingCalls, st: State,
  browser: MarketingBrowser) {
  const untried = (await standing(c, st)).filter((p) => !p.tried);
  for (const { page } of untried) await browser.open(page);
  const now = await standing(c, st);
  // a page the browser would not even ask for counts as tried
  for (const { page } of now.filter((p) => !p.tried)) {
    await marketingBrowseRecord(c, "web_read", page,
      { refused: "it cannot be opened" });
  }
  return now.filter((p) => p.read && untried.some((u) => u.page === p.page))
    .map((p) => p.page);
}

/** Read pages the section does not speak of. */
function untold(st: State, read: string[]) {
  const text = st.brief[MARKETING_UNDERSTOOD] ?? "";
  const named = marketingAddressesIn(text);
  const thin = text.split(/\s+/).length < 8 * read.length;
  return read.filter((p) => thin
    || !named.some((n) => marketingSamePage(`https://${n}`, p)));
}

/** Why the closing read cannot pass yet, or nothing. */
export async function marketingStudyFault(c: MarketingCalls, st: State,
  browser: MarketingBrowser): Promise<string | undefined> {
  const fresh = await opened(c, st, browser);
  const read = (await standing(c, st)).filter((p) => p.read)
    .map((p) => p.page);
  const left = untold(st, read);
  if (left.length === 0 && fresh.length === 0) return undefined;
  return [...(fresh.length ? [`${fresh.join(", ")} had not been opened; `
    + "it has been now: web_open gives it, ask the client nothing about "
    + "that"] : []), `keep a brief section headed "${MARKETING_UNDERSTOOD}" `
    + "with, for each page read, its address and what you understood: how "
    + "it looks on a phone and a computer, how old it seems (only what the "
    + "page shows), the services and the sector; then tell the client in "
    + `\`say\` what you understood${left.length
      ? ` (still to write: ${left.join(", ")})` : ""}`].join(". ");
}
