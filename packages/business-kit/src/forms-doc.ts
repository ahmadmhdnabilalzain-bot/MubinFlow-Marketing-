// A page of pdfme fields. Positions are given from the start edge,
// so a right-to-left edition mirrors itself: start is the right edge,
// text aligns right, and the same layout code serves both.
import { generate } from "@pdfme/generator";
import { line, rectangle, svg, text } from "@pdfme/schemas";
import { contrast } from "@payroll/marketing-brand-kit";
import type { Tokens } from "./design";
import { hasArabic, visual } from "./forms-text";
import { fontsFor } from "./takumi";

export const W = 210, H = 297, M = 18;
type Fld = Record<string, unknown>;
export type Align = "start" | "end" | "centre";
export type TextOpt = { size?: number; head?: boolean; colour?: string;
  align?: Align; fill?: string; lh?: number; v?: "top" | "middle" };

function fontMap(t: Tokens): Record<string, unknown> {
  const f = (id: string | undefined) => fontsFor({ latin: id ?? t.body.latin })
    [0]!.data;
  const entry = (id: string | undefined) => ({ data: f(id), subset: true });
  return { latHead: { ...entry(t.heading.latin), fallback: true },
    latBody: entry(t.body.latin), arHead: entry(t.heading.arabic),
    arBody: entry(t.body.arabic) };
}

export class Doc {
  fields: Fld[] = [];
  inputs: Record<string, string> = {};
  constructor(readonly rtl: boolean, readonly t: Tokens) {}

  private add(f: Fld, content: string): void {
    const name = `f${this.fields.length}`;
    this.fields.push({ name, ...f });
    this.inputs[name] = content;
  }
  private x(x: number, w: number): number {
    return this.rtl ? W - x - w : x;
  }
  private align(a: Align = "start"): string {
    if (a === "centre") return "center";
    return (a === "start") === this.rtl ? "right" : "left";
  }

  text(s: string, x: number, y: number, w: number, h: number,
    o: TextOpt = {}): void {
    const ar = hasArabic(s);
    const face = (ar ? "ar" : "lat") + (o.head ? "Head" : "Body");
    this.add({ type: "text", position: { x: this.x(x, w), y },
      width: w, height: h, fontName: face, fontSize: o.size ?? 9,
      fontColor: o.colour ?? this.t.ink, alignment: this.align(o.align),
      verticalAlignment: o.v ?? "top", lineHeight: o.lh ?? 1.3,
      ...(o.fill ? { backgroundColor: o.fill } : {}) },
      ar ? visual(s) : s);
  }
  rect(x: number, y: number, w: number, h: number, fill: string): void {
    this.add({ type: "rectangle", position: { x: this.x(x, w), y },
      width: w, height: h, color: fill, borderWidth: 0,
      borderColor: fill }, "");
  }
  rule(x: number, y: number, w: number, colour: string): void {
    this.add({ type: "line", position: { x: this.x(x, w), y },
      width: w, height: 0.3, color: colour }, "");
  }
  logo(markup: string, x: number, y: number, w: number, h: number): void {
    this.add({ type: "svg", position: { x: this.x(x, w), y },
      width: w, height: h }, markup);
  }
  /** White or the ink, whichever reads better on this fill. */
  onFill(fill: string): string {
    return contrast("#FFFFFF", fill) >= contrast(this.t.ink, fill)
      ? "#FFFFFF" : this.t.ink;
  }

  async pdf(): Promise<Uint8Array> {
    const template = { basePdf: { width: W, height: H,
      padding: [0, 0, 0, 0] }, schemas: [this.fields] };
    return generate({ template: template as never,
      inputs: [this.inputs], plugins: { text, rectangle, line, svg },
      options: { font: fontMap(this.t) as never } });
  }
}
