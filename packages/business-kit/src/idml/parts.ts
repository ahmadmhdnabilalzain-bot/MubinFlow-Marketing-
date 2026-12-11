// The fixed parts of an IDML package: colours, fonts, styles and the
// document preferences (page size, bleed, binding, margins).
import { MM } from "../page";
import { HEAD, NS, el, n } from "./xml";
import type { Cmyk, Font, ParaStyle, Swatch, Template } from "./model";

const pt = (mm: number): number => mm * MM;
const list = (c: Cmyk): string => c.join(" ");

export function graphicXml(sw: Swatch[]): string {
  const base = [
    el("Color", { Self: "Color/Black", Model: "Process", Space: "CMYK",
      ColorValue: "0 0 0 100", Name: "Black" }),
    el("Color", { Self: "Color/Registration", Model: "Registration",
      Space: "CMYK", ColorValue: "100 100 100 100", Name: "Registration" }),
    el("Color", { Self: "Color/Paper", Model: "Process", Space: "CMYK",
      ColorValue: "0 0 0 0", Name: "Paper" }),
    el("Swatch", { Self: "Swatch/None", Name: "None",
      ColorEditable: false, ColorRemovable: false }),
  ];
  const own = sw.map((s) => el("Color", { Self: `Color/${s.name}`,
    Model: "Process", Space: "CMYK", ColorValue: list(s.cmyk),
    Name: s.name }));
  return HEAD + el("idPkg:Graphic", {}, [...base, ...own])
    .replace("<idPkg:Graphic", `<idPkg:Graphic ${NS}`);
}

/** Fonts by name only: no font file is ever put in the package. */
export function fontsXml(fonts: Font[]): string {
  const fam = [...new Set(fonts.map((f) => f.family))];
  const kids = fam.map((f, i) => el("FontFamily", { Self: `di${i}`,
    Name: f }, fonts.filter((x) => x.family === f).map((x) =>
    el("Font", { Self: `di${i}Font/${x.family} ${x.style}`,
      FontFamily: f, Name: `${x.family} ${x.style}`,
      PostScriptName: x.ps, FontStyleName: x.style }))));
  return HEAD + el("idPkg:Fonts", {}, kids)
    .replace("<idPkg:Fonts", `<idPkg:Fonts ${NS}`);
}

const ALIGN = { left: "LeftAlign", right: "RightAlign",
  centre: "CenterAlign" } as const;

function paraStyle(s: ParaStyle, rtl: boolean): string {
  const props = el("Properties", {}, [
    el("AppliedFont", { type: "string" }, s.font.family),
    el("Leading", { type: "unit" }, n(s.leading))]);
  return el("ParagraphStyle", { Self: `ParagraphStyle/${s.name}`,
    Name: s.name, FillColor: `Color/${s.colour}`, PointSize: s.size,
    FontStyle: s.font.style, Justification: ALIGN[s.align],
    SpaceAfter: s.spaceAfter ?? 0, KeyboardShortcut: "0 0",
    ParagraphDirection: rtl ? "RightToLeftDirection"
      : "LeftToRightDirection",
    CharacterDirection: rtl ? "RightToLeftDirection"
      : "LeftToRightDirection",
    Composer: rtl ? "$ID/HL Composer World Ready"
      : "$ID/HL Composer" }, props);
}

export function stylesXml(styles: ParaStyle[], rtl: boolean): string {
  const none = el("ParagraphStyle", { Self:
    "ParagraphStyle/$ID/[No paragraph style]", Name:
    "$ID/[No paragraph style]", Imported: false });
  const chr = el("CharacterStyle", { Self:
    "CharacterStyle/$ID/[No character style]", Name:
    "$ID/[No character style]", Imported: false });
  return HEAD + el("idPkg:Styles", {}, [
    el("RootCharacterStyleGroup", { Self: "rcsg" }, [chr]),
    el("RootParagraphStyleGroup", { Self: "rpsg" },
      [none, ...styles.map((s) => paraStyle(s, rtl))])])
    .replace("<idPkg:Styles", `<idPkg:Styles ${NS}`);
}

/** Page size, bleed, binding side and margins (the safe area). */
export function prefsXml(t: Template): string {
  const [w, h] = t.trim, b = pt(t.bleed);
  const doc = el("DocumentPreference", { PageHeight: n(pt(h)),
    PageWidth: n(pt(w)), PagesPerDocument: t.pages.length,
    FacingPages: t.facing, DocumentBleedTopOffset: n(b),
    DocumentBleedBottomOffset: n(b), DocumentBleedInsideOrLeftOffset: n(b),
    DocumentBleedOutsideOrRightOffset: n(b),
    DocumentBleedUniformSize: true,
    PageBinding: t.rtl ? "RightToLeftBinding" : "LeftToRightBinding" });
  const s = n(pt(t.safe));
  const margin = el("MarginPreference", { ColumnCount: 1, ColumnGutter: 12,
    Top: s, Bottom: s, Left: s, Right: s });
  return HEAD + el("idPkg:Preferences", {}, [doc, margin])
    .replace("<idPkg:Preferences", `<idPkg:Preferences ${NS}`);
}

export const tagsXml = (): string => HEAD +
  el("idPkg:Tags", {}, [el("XMLTag", { Self: "XMLTag/Root", Name: "Root" },
    el("Properties", {}, el("TagColor", { type: "enumeration" },
      "LightBlue")))]).replace("<idPkg:Tags", `<idPkg:Tags ${NS}`);

export const backingXml = (): string => HEAD +
  el("idPkg:BackingStory", {}, el("XmlStory", { Self: "ubs",
    AppliedTOCStyle: "n", TrackChanges: false, StoryTitle: "$ID/",
    AppliedNamedGrid: "n" }, el("XMLElement", { Self: "ube",
    MarkupTag: "XMLTag/Root" }))).replace("<idPkg:BackingStory",
    `<idPkg:BackingStory ${NS}`);
