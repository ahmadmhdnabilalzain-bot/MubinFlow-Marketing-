// Reads a card twice, as a list of elements: from the HTML the printer
// gets (laid out by Takumi) and from the IDML package. Millimetres from
// the trim's top left.
import { Renderer } from "@takumi-rs/core";
import { fromHtml } from "@takumi-rs/helpers/html";
import { type Identity, loadRegistry }
  from "@payroll/marketing-brand-kit";
import { tokensOf } from "../src/design";
import { cmykOf } from "../src/print";
import { fontsFor, pxOfMm } from "../src/takumi";

export type Seen = { kind: "shape" | "text"; box: number[];
  colour: string; text?: string; sizePt?: number; font?: string;
  align?: string; rtl?: boolean };

type Node = { type: string; children?: Node[]; text?: string;
  src?: string; dir?: string; style?: Record<string, string> };
type Laid = { width: number; height: number; transform: number[];
  children: Laid[]; runs: { y: number }[] };

const mm = (px: number) => px / pxOfMm(1);
const ink = (hex: string) => cmykOf(hex).join(" ");
const box = (pts: number[][]): number[] => {
  const xs = pts.map((p) => p[0]!), ys = pts.map((p) => p[1]!);
  const x = Math.min(...xs), y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
};

/** The points a path passes through, not its curve handles. */
const onPath = (d: string): number[][] =>
  [...d.matchAll(/([MLQC])([^MLQCZ]+)/g)].map((m) =>
    m[2]!.trim().split(/[ ,]+/).map(Number).slice(-2));

/** An inline SVG's filled parts, at the box it was laid out in. */
function drawn(svg: string, at: Laid): Seen[] {
  const [, vw, vh] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)!;
  const kx = at.width / Number(vw), ky = at.height / Number(vh);
  const place = (p: number[]) => [mm(at.transform[4]! + p[0]! * kx),
    mm(at.transform[5]! + p[1]! * ky)];
  const rect = /<rect[^>]*fill="(#\w+)"/.exec(svg);
  const out: Seen[] = rect ? [{ kind: "shape", colour: ink(rect[1]!),
    box: box([place([0, 0]), place([Number(vw), Number(vh)])]) }] : [];
  for (const m of svg.matchAll(/<path [^>]*\/>/g)) {
    const fill = /fill="(#\w+)"/.exec(m[0])![1]!;
    let d = / d="([^"]+)"/.exec(m[0])![1]!;
    d = d.replace(/M(\d+) (\d+)h(\d+)v1h-\d+z/g, (_, x, y, n) =>
      `M${x} ${y}L${+x + +n} ${+y + 1}`);
    out.push({ kind: "shape", colour: ink(fill),
      box: box(onPath(d).map(place)) });
  }
  return out;
}

function faceOf(id: Identity, text: string): string {
  const face = tokensOf(id).body;
  const fid = /\p{Script=Arabic}/u.test(text)
    ? face.arabic ?? face.latin : face.latin;
  const f = loadRegistry().fonts.find((x) => x.id === fid)!;
  return `${f.family} ${f.style}`;
}

export async function printPage(id: Identity,
  html: string): Promise<Seen[]> {
  const t = tokensOf(id), r = new Renderer();
  for (const f of fontsFor(t.body, t.heading)) await r.registerFont(f.data);
  const { node, css } = fromHtml(html);
  const root = node as unknown as Node;
  const laid = await r.measure(node, { width: Math.round(pxOfMm(90)),
    css }) as unknown as Laid;
  const out: Seen[] = [{ kind: "shape", box: [-3, -3, 96, 56],
    colour: ink(root.style!["backgroundColor"]!) }];
  root.children!.forEach((n, i) => {
    const at = laid.children[i]!;
    if (n.type !== "text") {
      out.push(...drawn(n.children![0]!.src!, at.children[0]!));
      return;
    }
    const s = n.style!, rtl = (n.dir ?? root.dir) === "rtl";
    out.push({ kind: "text", text: n.text!,
      colour: ink(s["color"] ?? root.style!["color"]!),
      box: [mm(at.transform[4]!), mm(at.transform[5]! + at.runs[0]!.y),
        mm(at.width), mm(at.height)],
      sizePt: parseFloat(s["fontSize"]!) * 0.75, rtl,
      font: faceOf(id, n.text!),
      align: s["textAlign"] ?? (rtl ? "right" : "left") });
  });
  return out;
}

const PT = 72 / 25.4;
const attr = (xml: string, name: string) =>
  new RegExp(` ${name}="([^"]*)"`).exec(xml)?.[1];
const unesc = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&amp;/g, "&");

/** Each page's frames, in the order the file holds them. */
export function idmlPages(zip: Map<string, Buffer>): Seen[][] {
  const text = (n: string) => zip.get(n)!.toString("utf8");
  const inks = new Map([...text("Resources/Graphic.xml").matchAll(
    /<Color [^>]*>/g)].map((m) => [attr(m[0], "Self")!,
    attr(m[0], "ColorValue")!]));
  const styles = new Map([...text("Resources/Styles.xml").matchAll(
    /<ParagraphStyle [^>]*[^/]>[\s\S]*?<\/ParagraphStyle>/g)].map((m) =>
    [attr(m[0], "Self")!, m[0]]));
  const spreads = [...zip.keys()].filter((n) => n.startsWith("Spreads/"))
    .sort((a, b) => Number(a.match(/\d+/)![0]) - Number(b.match(/\d+/)![0]));
  return spreads.map((n) => {
    const xml = text(n), page = /<Page [^>]*>/.exec(xml)![0];
    const [, , , , px, py] = attr(page, "ItemTransform")!.split(" ")
      .map(Number) as number[];
    return [...xml.matchAll(
      /<(Polygon|TextFrame) [\s\S]*?<\/\1>/g)].map((m): Seen => {
      const [, , , , tx, ty] = attr(m[0], "ItemTransform")!.split(" ")
        .map(Number) as number[];
      const pts = [...m[0].matchAll(/Anchor="([-\d.]+) ([-\d.]+)"/g)]
        .map((p) => [(Number(p[1]) + tx! - px!) / PT,
          (Number(p[2]) + ty! - py!) / PT]);
      if (m[1] === "Polygon") {
        return { kind: "shape", box: box(pts),
          colour: inks.get(attr(m[0], "FillColor")!)! };
      }
      const story = text(
        `Stories/Story_${attr(m[0], "ParentStory")}.xml`);
      const s = styles.get(attr(story, "AppliedParagraphStyle")!)!;
      return { kind: "text", box: box(pts),
        text: unesc(/<Content>([\s\S]*?)<\/Content>/.exec(story)![1]!),
        colour: inks.get(attr(s, "FillColor")!)!,
        sizePt: Number(attr(s, "PointSize")),
        font: `${/<AppliedFont[^>]*>([^<]*)</.exec(s)![1]} ${
          attr(s, "FontStyle")}`,
        align: attr(s, "Justification") === "RightAlign" ? "right" : "left",
        rtl: attr(s, "ParagraphDirection") === "RightToLeftDirection" };
    });
  });
}
