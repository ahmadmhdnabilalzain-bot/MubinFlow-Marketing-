// The Arabic edition of the guide: the fixed words of the pages, set
// right to left. The words are ours and written for the UAE reader in
// plain modern standard Arabic; the brand's own story and values are
// shown as the designer signed them. A page text with no entry here
// stays English, and a test lists any such text, so none slips through.
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/brand-kit-guide-ar.json";
const arIn = marketingArabicIn("brand-kit-guide-ar", arGroup);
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
  "01 The idea": "01 الفكرة", "02 The logo": "02 الشعار",
  "03 Space and size": "03 المساحة والحجم", "04 The family": "04 العائلة",
  "05 Colour": "05 الألوان", "06 Colour in use": "06 الألوان في الاستخدام",
  "07 Type": "07 الخطوط", "08 Imagery": "08 الصور",
  "09 The device": "09 العنصر المميز", "10 In use": "10 في الاستخدام",
  "11 Misuse": "11 الاستخدام الخاطئ",
  "Our signature": arIn("k019", "Our signature"),
  "Reversed on ink": arIn("k020", "Reversed on ink"),
  "Reversed on the main colour": arIn("k021", "Reversed on the main colour"),
  "One colour": arIn("k022", "One colour"), "Room to breathe": arIn("k023",
    "Room to breathe"),
  "One mark, five ways": arIn("k024", "One mark, five ways"),
  "The palette": arIn("k025", "The palette"), "Pairs that read":
    arIn("k026", "Pairs that read"),
  "AA pass": "يجتاز AA", "below AA": "دون AA",
  "How pictures look": arIn("k027", "How pictures look"),
  "The mark as a pattern": arIn("k028", "The mark as a pattern"),
  "Repeat": arIn("k029", "Repeat"), "Crop": arIn("k030", "Crop"),
    "Orbit": arIn("k031", "Orbit"),
  "Wrapping, tissue, backgrounds": "التغليف والورق الرقيق والخلفيات",
  "Covers and large-format; the mark bleeds off the edge":
    arIn("k032", "Covers and large-format; the mark bleeds off the edge"),
  "Banners and decks: the mark turns round a point":
    arIn("k033", "Banners and decks: the mark turns round a point"),
  "The system at work": arIn("k034", "The system at work"),
  "Business card, front and back":
    arIn("k035", "Business card, front and back"),
  "Avatar and app icon": arIn("k036", "Avatar and app icon"),
  "Cover banner": arIn("k037", "Cover banner"), "Letterhead": arIn("k038",
    "Letterhead"),
  "What not to do": arIn("k039", "What not to do"),
  "Before it goes out": arIn("k040", "Before it goes out"),
    "Five checks": arIn("k041", "Five checks"),
  "The right lockup for the space":
    arIn("k042", "The right lockup for the space"),
  "Clear space kept on every side":
    arIn("k043", "Clear space kept on every side"),
  "Colours from the palette only":
    arIn("k044", "Colours from the palette only"),
  "Text passes the contrast pairs":
    arIn("k045", "Text passes the contrast pairs"),
  "Nothing stretched, rotated or shadowed":
    arIn("k046", "Nothing stretched, rotated or shadowed"),
  "Trade mark registrability is for the client to check with a professional.":
    arIn("k047",
      "Trade mark registrability is for the client to check with a "
      + "professional."),
  "Hierarchy": arIn("k048", "Hierarchy"), "Heading one": arIn("k049",
    "Heading one"),
  "Heading two, a line to lead in":
    arIn("k050", "Heading two, a line to lead in"),
  ["Body text sets at a comfortable measure and leaves room around it. " +
    "Contrast stays above the AA line."]: "يُضبط النص الأساسي بعرض سطر " +
    "مريح ويترك حوله مساحة، ويبقى التباين فوق حدّ AA.",
  "Caption and label": arIn("k051", "Caption and label"), "Name Surname":
    arIn("k052", "Name Surname"),
  "Title": arIn("k053", "Title"),
  "Keep the subject sharp and the ground simple":
    arIn("k054", "Keep the subject sharp and the ground simple"),
  "Leave room for the lockup inside its clear space":
    arIn("k055", "Leave room for the lockup inside its clear space"),
  "Let the palette show up as accents, never as a filter":
    arIn("k056", "Let the palette show up as accents, never as a filter"),
  "The mark on its 100-unit grid. The dashed frame is its clear space.":
    arIn("k057",
      "The mark on its 100-unit grid. The dashed frame is its clear "
      + "space."),
  ["The bar shows the proportion each colour carries on a page. CMYK " +
    "values are a starting point for a printer's proof, not exact."]:
    "يبيّن الشريط نسبة كل لون في الصفحة. قيم CMYK نقطة انطلاق لبروفة " +
    "المطبعة وليست دقيقة.",
  "Full lockup, in print": arIn("k058", "Full lockup, in print"),
  "Full lockup on screen, true size at 1280 px":
    arIn("k059", "Full lockup on screen, true size at 1280 px"),
  "The mark alone, true size at 1280 px":
    arIn("k060", "The mark alone, true size at 1280 px"),
  ["Use the horizontal lockup unless the space is square, or the line " +
    "must read right to left."]: "استخدم الصيغة الأفقية ما لم تكن المساحة " +
    "مربعة أو كان السطر يُقرأ من اليمين إلى اليسار.",
  "AA needs 4.5:1 for text and 3:1 for large text and graphics.":
    "يتطلب AA نسبة 4.5:1 للنص و3:1 للنص الكبير والرسوم.",
  "mark: Avatars, app icons, favicons":
    "الرمز: الصور الشخصية وأيقونات التطبيقات",
  "horizontal: The default: headers, documents, signs":
    "أفقي: الأساس في الترويسات والمستندات واللافتات",
  "stacked: Square spaces, stamps, packaging":
    "عمودي: المساحات المربعة والأختام والتغليف",
  "arabic: Arabic documents, set right to left":
    "عربي: المستندات العربية من اليمين إلى اليسار",
  "bilingual: Bilingual signage and covers":
    "ثنائي اللغة: اللافتات والأغلفة ثنائية اللغة",
};

const MISUSE: Record<string, string> = {
  "stretch it": "لا تمدّده", "squash it": "لا تضغطه",
  "rotate it": "لا تُدِرْه", "add a shadow": "لا تضف ظلًا",
  "recolour it outside the palette": "لا تغيّر ألوانه خارج اللوحة",
  "set it on a busy ground": "لا تضعه على خلفية مزدحمة",
  "set it in a colour that fades into the ground":
    "لا تضعه بلون يذوب في الخلفية",
  "crowd it: keep the clear space": "لا تزاحمه: حافظ على المساحة الآمنة",
};

const LK: Record<string, string> = { mark: "الرمز", horizontal: "أفقي",
  stacked: "عمودي", arabic: "عربي", bilingual: "ثنائي اللغة" };
const VAR: Record<string, string> = { colour: "ملوّن", reversed: "معكوس",
  "one-colour": "لون واحد", black: "أسود" };

/** Pattern rules for sentences that carry numbers or names. */
const RULES: [RegExp, (m: RegExpExecArray) => string][] = [
  [/^(.*): one mark, one palette, one voice$/, (m) =>
    `${m[1]}: شعار واحد ولوحة ألوان واحدة وصوت واحد`],
  [new RegExp("^The mark is built on a (\\d+)-unit grid, so it can be " +
    "redrawn at any size without losing its proportions\\. Everything in " +
    "these pages follows from it\\.$"),
    (m) => `بُني الشعار على شبكة من ${m[1]} وحدة، فيمكن إعادة رسمه بأي ` +
      "حجم دون أن تختل نسبه. وكل ما في هذه الصفحات يستمد منه."],
  [new RegExp("^Keep (\\S+)x clear on every side\\. x is (\\S+)% of the " +
    "mark's height \\((\\S+) units on this artboard\\)\\.$"),
    (m) => `اترك مساحة ${m[1]}× خالية من كل جانب. x يساوي ${m[2]}٪ من ` +
      `ارتفاع الشعار (${m[3]} وحدة على هذه اللوحة).`],
  [/^(\d+) mm wide$/, (m) => `عرض ${m[1]} مم`],
  [/^(\d+) px wide$/, (m) => `عرض ${m[1]} بكسل`],
  [/^(\d+) px$/, (m) => `${m[1]} بكسل`],
  [/^(text|large-text|graphic); needs (\S+):1$/, (m) =>
    `${{ text: "نص", "large-text": "نص كبير", graphic: "عنصر رسومي" }[m[1]!]}` +
    `؛ يتطلب ${m[2]}:1`],
  [new RegExp("^(.*) (mark|horizontal|stacked|arabic|bilingual) " +
    "\\((colour|reversed|one-colour|black)\\)$"),
    (m) => `${m[1]}، ${LK[m[2]!]} (${VAR[m[3]!]})`],
  [/^(.*) brand device, (tile|crop|orbit)$/, (m) => `${m[1]}، العنصر المميز`],
  [/^(.*): brand guide$/, (m) => `${m[1]}: دليل الهوية البصرية`],
  [/^Do not (.+)$/, (m) => MISUSE[m[1]!] ?? m[0]],
  [/^(.+) on (.+)$/, (m) => `${m[1]} على ${m[2]}`],
  [/^Headings and body\. (.+)$/, (m) => `للعناوين والنص. ${m[1]}`],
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
