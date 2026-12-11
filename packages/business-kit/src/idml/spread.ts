// Spreads, pages, frames and stories. Page and frame positions are in
// points in the spread's own space, whose origin is its centre.
import { MM } from "../page";
import { HEAD, NS, el, n } from "./xml";
import type { Frame, PageSpec, Template } from "./model";

const pt = (mm: number): number => mm * MM;

/** Page numbers per spread: a facing document opens on a single
 * right-hand page (left-hand for a right-to-left binding) and the
 * rest pair up; otherwise each page stands alone. */
export function spreadsOf(count: number, facing: boolean): number[][] {
  if (!facing) return Array.from({ length: count }, (_, i) => [i]);
  const out: number[][] = [[0]];
  for (let i = 1; i < count; i += 2) {
    out.push(i + 1 < count ? [i, i + 1] : [i]);
  }
  return out;
}

const rectPath = (w: number, h: number): string =>
  el("PathGeometry", {}, el("GeometryPathType", { PathOpen: false },
    el("PathPointArray", {}, [[0, 0], [0, h], [w, h], [w, 0]].map(([x, y]) =>
      el("PathPointType", { Anchor: `${n(x!)} ${n(y!)}`,
        LeftDirection: `${n(x!)} ${n(y!)}`,
        RightDirection: `${n(x!)} ${n(y!)}` })))));

function frameXml(f: Frame, id: string, ox: number, oy: number,
  story: string | null): string {
  const w = pt(f.w), h = pt(f.h);
  const at = { Self: id, Name: f.label, ItemTransform:
    `1 0 0 1 ${n(ox + pt(f.x))} ${n(oy + pt(f.y))}` };
  const props = el("Properties", {}, rectPath(w, h));
  if (f.kind === "rect") {
    return el("Rectangle", { ...at, FillColor: `Color/${f.fill}`,
      StrokeColor: "Swatch/None", ContentType: "GraphicType" }, props);
  }
  return el("TextFrame", { ...at, ParentStory: story ?? "",
    ContentType: "TextType", FillColor: "Swatch/None",
    StrokeColor: "Swatch/None" }, props);
}

function pageXml(p: PageSpec, i: number, t: Template, x: number,
  y: number, id: string): string {
  const w = pt(p.w), h = pt(p.h), s = n(pt(t.safe));
  const guides = (p.folds ?? []).map((m, k) => el("Guide", {
    Self: `${id}g${k}`, Orientation: "Vertical", Location: n(pt(m)),
    FitToPage: true, GuideType: "Ruler" }));
  return el("Page", { Self: id, Name: p.name, GeometricBounds:
    `0 0 ${n(h)} ${n(w)}`, ItemTransform: `1 0 0 1 ${n(x)} ${n(y)}`,
    AppliedMaster: "ub" }, [
    el("MarginPreference", { ColumnCount: 1, ColumnGutter: 12, Top: s,
      Bottom: s, Left: s, Right: s }), ...guides]);
}

export type SpreadOut = { xml: string; id: string; stories:
  { id: string; text: string; style: string }[] };

export function spreadXml(t: Template, idx: number[], sid: string):
  SpreadOut {
  const pages = idx.map((i) => t.pages[i]!);
  const total = pages.reduce((a, p) => a + pt(p.w), 0);
  const maxH = Math.max(...pages.map((p) => pt(p.h)));
  const order = t.rtl ? [...idx.keys()].reverse() : [...idx.keys()];
  const xs: number[] = [];
  let cur = -total / 2;
  for (const k of order) { xs[k] = cur; cur += pt(pages[k]!.w); }
  const stories: SpreadOut["stories"] = [];
  const kids: string[] = [];
  pages.forEach((p, k) => {
    const pid = `${sid}p${k}`;
    kids.push(pageXml(p, idx[k]!, t, xs[k]!, -maxH / 2, pid));
  });
  pages.forEach((p, k) => p.frames.forEach((f, j) => {
    const fid = `${sid}f${k}_${j}`;
    const story = f.kind === "text" ? `${fid}s` : null;
    if (f.kind === "text") stories.push({ id: story!, text: f.text,
      style: f.style });
    kids.push(frameXml(f, fid, xs[k]!, -maxH / 2, story));
  }));
  const xml = HEAD + el("idPkg:Spread", {}, el("Spread", { Self: sid,
    PageCount: pages.length, BindingLocation: t.rtl ? pages.length : 0,
    ShowMasterItems: true, ItemTransform: "1 0 0 1 0 0",
    AllowPageShuffle: true }, kids))
    .replace("<idPkg:Spread", `<idPkg:Spread ${NS}`);
  return { xml, id: sid, stories };
}

export function storyXml(id: string, text: string, style: string): string {
  const paras = text.split("\n").map((ln) => el("ParagraphStyleRange", {
    AppliedParagraphStyle: `ParagraphStyle/${style}` }, el(
    "CharacterStyleRange", { AppliedCharacterStyle:
      "CharacterStyle/$ID/[No character style]" },
    [el("Content", {}, ln.replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")), "<Br/>"])));
  return HEAD + el("idPkg:Story", {}, el("Story", { Self: id,
    AppliedTOCStyle: "n", TrackChanges: false, StoryTitle: "$ID/",
    AppliedNamedGrid: "n" }, [el("StoryPreference", { OpticalMarginAlignment:
    false }), ...paras])).replace("<idPkg:Story", `<idPkg:Story ${NS}`);
}

export const masterXml = (): string => HEAD + el("idPkg:MasterSpread", {},
  el("MasterSpread", { Self: "ub", Name: "A-Master", NamePrefix: "A",
    BaseName: "Master", PageCount: 1, ItemTransform: "1 0 0 1 0 0" },
  el("Page", { Self: "ubp", Name: "A", GeometricBounds: "0 0 100 100",
    ItemTransform: "1 0 0 1 0 0" }))).replace("<idPkg:MasterSpread",
  `<idPkg:MasterSpread ${NS}`);
