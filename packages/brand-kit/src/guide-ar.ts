// The Arabic edition of the guide: the fixed words of the pages, set
// right to left. The words are ours and written for the UAE reader in
// plain modern standard Arabic; the brand's own story and values are
// shown as the designer signed them. A page text with no entry here
// stays English, and a test lists any such text, so none slips through.
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/brand-kit-guide-ar.json";
const arIn = marketingArabicIn("brand-kit-guide-ar", arGroup);
const KIND: Record<string, string> = { text: "k901",
  "large-text": "k902", graphic: "k903" };
const T: Record<string, string> = {
  "Brand guidelines": arIn("k001", "Brand guidelines"),
  "Mark on its grid": arIn("k002", "Mark on its grid"), "Clear space":
    arIn("k003", "Clear space"),
  "Aa": "Aa",
  "Edition 1": arIn("k004", "Edition 1"),
  "The mark, the colour, the type and the rules for using them.":
    arIn("k005",
      "The mark, the colour, the type and the rules for using them."),
  "Cover": arIn("k006", "Cover"), "The idea": arIn("k007", "The idea"),
    "The logo": arIn("k008", "The logo"),
  "Clear space and size": arIn("k009", "Clear space and size"),
  "Logo family": arIn("k010", "Logo family"), "Colour": arIn("k011", "Colour"),
  "Colour pairs": arIn("k012", "Colour pairs"), "Type": arIn("k013", "Type"),
  "Imagery": arIn("k014", "Imagery"), "Brand device": arIn("k015",
    "Brand device"),
  "In use": arIn("k016", "In use"), "Misuse": arIn("k017", "Misuse"),
  "Checklist": arIn("k018", "Checklist"),
  "01 The idea": arIn("k019", "01 The idea"), "02 The logo": arIn("k020",
    "02 The logo"),
  "03 Space and size": arIn("k021", "03 Space and size"), "04 The family":
    arIn("k022", "04 The family"),
  "05 Colour": arIn("k023", "05 Colours"), "06 Colour in use":
    arIn("k024", "06 Colours in use"),
  "07 Type": arIn("k025", "07 Type"), "08 Imagery": arIn("k026", "08 Images"),
  "09 The device": arIn("k027", "09 The mark"), "10 In use": arIn("k028",
    "10 In use"),
  "11 Misuse": arIn("k029", "11 Misuse"),
  "Our signature": arIn("k030", "Our signature"),
  "Reversed on ink": arIn("k031", "Reversed on ink"),
  "Reversed on the main colour": arIn("k032", "Reversed on the main colour"),
  "One colour": arIn("k033", "One colour"), "Room to breathe": arIn("k034",
    "Room to breathe"),
  "One mark, five ways": arIn("k035", "One mark, five ways"),
  "The palette": arIn("k036", "The palette"), "Pairs that read":
    arIn("k037", "Pairs that read"),
  "AA pass": arIn("k038", "Passes AA"), "below AA": arIn("k039", "Below AA"),
  "How pictures look": arIn("k040", "How pictures look"),
  "The mark as a pattern": arIn("k041", "The mark as a pattern"),
  "Repeat": arIn("k042", "Repeat"), "Crop": arIn("k043", "Crop"),
    "Orbit": arIn("k044", "Orbit"),
  "Wrapping, tissue, backgrounds":
    arIn("k045", "Packaging, tissue and backgrounds"),
  "Covers and large-format; the mark bleeds off the edge":
    arIn("k046", "Covers and large-format; the mark bleeds off the edge"),
  "Banners and decks: the mark turns round a point":
    arIn("k047", "Banners and decks: the mark turns round a point"),
  "The system at work": arIn("k048", "The system at work"),
  "Business card, front and back":
    arIn("k049", "Business card, front and back"),
  "Avatar and app icon": arIn("k050", "Avatar and app icon"),
  "Cover banner": arIn("k051", "Cover banner"), "Letterhead": arIn("k052",
    "Letterhead"),
  "What not to do": arIn("k053", "What not to do"),
  "Before it goes out": arIn("k054", "Before it goes out"),
    "Five checks": arIn("k055", "Five checks"),
  "The right lockup for the space":
    arIn("k056", "The right lockup for the space"),
  "Clear space kept on every side":
    arIn("k057", "Clear space kept on every side"),
  "Colours from the palette only":
    arIn("k058", "Colours from the palette only"),
  "Text passes the contrast pairs":
    arIn("k059", "Text passes the contrast pairs"),
  "Nothing stretched, rotated or shadowed":
    arIn("k060", "Nothing stretched, rotated or shadowed"),
  "Trade mark registrability is for the client to check with a professional.":
    arIn("k061",
      "Trade mark registrability is for the client to check with a "
      + "professional."),
  "Hierarchy": arIn("k062", "Hierarchy"), "Heading one": arIn("k063",
    "Heading one"),
  "Heading two, a line to lead in":
    arIn("k064", "Heading two, a line to lead in"),
  ["Body text sets at a comfortable measure and leaves room around it. " +
    "Contrast stays above the AA line."]:
      arIn("k065",
        "Body text is set to a comfortable line width with space around "
        + "it, and contrast stays above the AA limit."),
  "Caption and label": arIn("k066", "Caption and label"), "Name Surname":
    arIn("k067", "Name Surname"),
  "Title": arIn("k068", "Title"),
  "Keep the subject sharp and the ground simple":
    arIn("k069", "Keep the subject sharp and the ground simple"),
  "Leave room for the lockup inside its clear space":
    arIn("k070", "Leave room for the lockup inside its clear space"),
  "Let the palette show up as accents, never as a filter":
    arIn("k071", "Let the palette show up as accents, never as a filter"),
  "The mark on its 100-unit grid. The dashed frame is its clear space.":
    arIn("k072",
      "The mark on its 100-unit grid. The dashed frame is its clear "
      + "space."),
  ["The bar shows the proportion each colour carries on a page. CMYK " +
    "values are a starting point for a printer's proof, not exact."]:
    arIn("k073",
      "The bar shows each colour's share of the page. CMYK values are a "
      + "starting point for a press proof, not exact."),
  "Full lockup, in print": arIn("k074", "Full lockup, in print"),
  "Full lockup on screen, true size at 1280 px":
    arIn("k075", "Full lockup on screen, true size at 1280 px"),
  "The mark alone, true size at 1280 px":
    arIn("k076", "The mark alone, true size at 1280 px"),
  ["Use the horizontal lockup unless the space is square, or the line " +
    "must read right to left."]:
      arIn("k077",
        "Use the horizontal form unless the space is square or the line "
        + "reads right to left."),
  "AA needs 4.5:1 for text and 3:1 for large text and graphics.":
    arIn("k078",
      "AA needs a ratio of 4.5:1 for text and 3:1 for large text and "
      + "graphics."),
  "mark: Avatars, app icons, favicons":
    arIn("k079", "Symbol: profile pictures and app icons"),
  "horizontal: The default: headers, documents, signs":
    arIn("k080", "Horizontal: the base for headers, documents and signs"),
  "stacked: Square spaces, stamps, packaging":
    arIn("k081", "Vertical: square spaces, stamps and packaging"),
  "arabic: Arabic documents, set right to left":
    arIn("k082", "Arabic: Arabic documents, right to left"),
  "bilingual: Bilingual signage and covers":
    arIn("k083", "Bilingual: bilingual signs and covers"),
};

const MISUSE: Record<string, string> = {
  "stretch it": arIn("k084", "Do not stretch it"), "squash it": arIn("k085",
    "Do not squash it"),
  "rotate it": arIn("k086", "Do not rotate it"), "add a shadow":
    arIn("k087", "Do not add a shadow"),
  "recolour it outside the palette":
    arIn("k088", "Do not change its colours outside the palette"),
  "set it on a busy ground": arIn("k089", "Do not put it on a busy background"),
  "set it in a colour that fades into the ground":
    arIn("k090", "Do not put it in a colour that melts into the background"),
  "crowd it: keep the clear space":
    arIn("k091", "Do not crowd it: keep the safe space"),
};

const LK: Record<string, string> = { mark: arIn("k092", "Symbol"), horizontal:
  arIn("k093", "Horizontal"),
  stacked: arIn("k094", "Vertical"), arabic: arIn("k095", "Arabic"),
    bilingual: arIn("k096", "Bilingual") };
const VAR: Record<string, string> = { colour: arIn("k097", "Colour"), reversed:
  arIn("k098", "Reversed"),
  "one-colour": arIn("k099", "One colour"), black: arIn("k100", "Black") };

/** Pattern rules for sentences that carry numbers or names. */
const RULES: [RegExp, (m: RegExpExecArray) => string][] = [
  [/^(.*): one mark, one palette, one voice$/, (m) =>
    arIn("k101", m[0]!, { s0: m[1]! })],
  [new RegExp("^The mark is built on a (\\d+)-unit grid, so it can be " +
    "redrawn at any size without losing its proportions\\. Everything in " +
    "these pages follows from it\\.$"),
    (m) =>
      arIn("k102", m[0]!, { s0: m[1]! })],
  [new RegExp("^Keep (\\S+)x clear on every side\\. x is (\\S+)% of the " +
    "mark's height \\((\\S+) units on this artboard\\)\\.$"),
    (m) =>
      arIn("k103", m[0]!, { s0: m[1]!, s1: m[2]!, s2: m[3]! })],
  [/^(\d+) mm wide$/, (m) => arIn("k104", m[0]!, { s0: m[1]! })],
  [/^(\d+) px wide$/, (m) => arIn("k105", m[0]!, { s0: m[1]! })],
  [/^(\d+) px$/, (m) => arIn("k106", m[0]!, { s0: m[1]! })],
  [/^(text|large-text|graphic); needs (\S+):1$/, (m) =>
    arIn("k107", m[0]!, {
      s0: arIn(KIND[m[1]!]!, m[1]!), s1: m[2]! })],
  [new RegExp("^(.*) (mark|horizontal|stacked|arabic|bilingual) " +
    "\\((colour|reversed|one-colour|black)\\)$"),
    (m) => `${m[1]!}، ${LK[m[2]!]} (${VAR[m[3]!]})`],
  [/^(.*) brand device, (tile|crop|orbit)$/, (m) =>
    arIn("k108", m[0]!, { s0: m[1]! })],
  [/^(.*): brand guide$/, (m) =>
    arIn("k109", m[0]!, { s0: m[1]! })],
  [/^Do not (.+)$/, (m) => MISUSE[m[1]!] ?? m[0]],
  [/^(.+) on (.+)$/, (m) =>
    arIn("k110", m[0]!, { s0: m[1]!, s1: m[2]! })],
  [/^Headings and body\. (.+)$/, (m) =>
    arIn("k111", m[0]!, { s0: m[1]! })],
];

export function arabize(html: string): string {
  const one = (raw: string): string => {
    const t = raw.trim();
    if (!t) return raw;
    const hit = T[t] ?? RULES.map(([re, f]) => { const m = re.exec(t);
      return m ? f(m) : undefined; }).find(Boolean);
    return hit ? raw.replace(t, hit) : raw;
  };
  return html.replace(/>([^<>]+)</g, (_m, t: string) => `>${one(t)}<`)
    .replace(/aria-label="([^"]*)"/g, (_m, t: string) =>
      `aria-label="${one(t)}"`);
}

/** Text nodes still in Latin letters after translation, for the test.
 * Names the designer signed (brand, colours) and font names are proper
 * nouns and are passed in `keep`. */
export function leftovers(html: string, keep: string[] = []): string[] {
  const out: string[] = [];
  const body = html.replace(/<style[\s\S]*?<\/style>/g, "");
  const proper = [...keep, "CMYK", "RGB", "AA", "SIL Open Font License 1.1",
    "Inter", "Noto Sans Arabic", "Bold", "Aa"];
  for (const m of body.matchAll(/>([^<>]+)</g)) {
    let t = m[1]!.replace(/&amp;/g, "&");
    for (const k of proper) t = t.split(k).join(" ");
    t = t.replace(/\b(on|[A-Za-z]{13})\b/g, " ");
    if (/[A-Za-z]{3,}/.test(t)) out.push(m[1]!.trim());
  }
  return [...new Set(out)];
}
