// What a page shows of its consent: the banner's choices, the name of
// the consent tool if one is known, the consent-mode calls in the data
// layer, and which vendors' libraries are present in the page. It runs
// in the page, reads it as it is, and writes nothing to it, except
// that `pressChoice` presses one named choice of the banner.

const list = (w: readonly string[]) => new RegExp(w.join("|"), "i");

/** The words of a choice, English and Arabic, in the order tested. */
export const CHOICE_WORDS = {
  reject: list(["reject", "decline", "deny", "refuse", "necessary only",
    "essential only", "only necessary", "no thanks", "ارفض", "رفض",
    "لا أوافق", "الضرورية فقط"]),
  manage: list(["manage", "settings", "preferences", "customi[sz]e",
    "options", "إعدادات", "تخصيص", "إدارة", "تفضيلات"]),
  accept: list(["accept", "agree", "allow", "\\bok\\b", "got it",
    "i understand", "موافق", "أوافق", "قبول", "اقبل", "السماح"]),
} as const;

export type Choice = "accept" | "reject" | "manage" | "other";

/** One control of the banner. */
export type Control = { label: string; choice: Choice;
  layer: "first" | "second" };

/** What the page said of its consent. */
export type ConsentState = {
  banner: boolean; tool: string | null; controls: Control[];
  mode: { default: Record<string, string>[];
    update: Record<string, string>[] };
  globals: string[];
};

/** Words of a control to a choice. */
export function choiceOf(label: string): Choice {
  const t = label.replace(/\s+/g, " ").trim();
  if (CHOICE_WORDS.reject.test(t)) return "reject";
  if (CHOICE_WORDS.manage.test(t)) return "manage";
  if (CHOICE_WORDS.accept.test(t)) return "accept";
  return "other";
}

/** The reading of the page's consent, run in the page. The words are
 * passed in as text because a function run in the page carries none
 * of this file's names. */
export const readConsent = (src: { r: string; m: string; a: string }) => {
  const words = { reject: new RegExp(src.r, "i"),
    manage: new RegExp(src.m, "i"), accept: new RegExp(src.a, "i") };
  const pick = (t: string) => words.reject.test(t) ? "reject"
    : words.manage.test(t) ? "manage" : words.accept.test(t) ? "accept"
      : "other";
  const SEL = "[role=dialog],[aria-modal],[id*=cookie i],[id*=consent i],"
    + "[class*=cookie i],[class*=consent i],[id*=cmp i],[id*=gdpr i],"
    + "[id*=onetrust i],[id*=cookiebot i]";
  const shown = (e: Element) => {
    const s = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    return s.display !== "none" && s.visibility !== "hidden"
      && r.width > 0 && r.height > 0;
  };
  const boxes = [...document.querySelectorAll(SEL)].filter(shown)
    .filter((e) => e.querySelector("button,a[role=button],[role=button]"));
  const box = boxes.find((e) => !boxes.some((o) => o !== e
    && e.contains(o))) ?? null;
  const say = (e: Element) => (e.textContent ?? "").replace(/\s+/g, " ")
    .trim().slice(0, 80);
  const controls = box === null ? [] : [...box.querySelectorAll(
    "button,a[role=button],[role=button],input[type=button]")]
    .filter(shown).map((e) => { const label = say(e)
      || (e as HTMLInputElement).value || "";
      return { label, choice: pick(label), layer: "first" as const }; })
    .filter((c) => c.label !== "");
  const w = window as unknown as Record<string, unknown>;
  const tools: [string, boolean][] = [
    ["onetrust", !!w["OneTrust"]], ["cookiebot", !!w["Cookiebot"]],
    ["usercentrics", !!w["UC_UI"] || !!w["usercentrics"]],
    ["osano", !!w["Osano"]], ["didomi", !!w["Didomi"]],
    ["iab-tcf", typeof w["__tcfapi"] === "function"]];
  const layer = (w["dataLayer"] ?? []) as unknown[];
  const calls = layer.map((x) => Array.from(x as ArrayLike<unknown>))
    .filter((a) => a[0] === "consent" && typeof a[2] === "object");
  const state = (k: string) => calls.filter((a) => a[1] === k)
    .map((a) => a[2] as Record<string, string>);
  const libs = ["fbq", "gtag", "ttq", "snaptr", "google_tag_manager"]
    .filter((n) => w[n] !== undefined);
  return { banner: box !== null,
    tool: tools.find((t) => t[1])?.[0] ?? null, controls,
    mode: { default: state("default"), update: state("update") },
    globals: libs };
};

/** Words as the page-side function takes them. */
export const choiceSource = () => ({ r: CHOICE_WORDS.reject.source,
  m: CHOICE_WORDS.manage.source, a: CHOICE_WORDS.accept.source });
