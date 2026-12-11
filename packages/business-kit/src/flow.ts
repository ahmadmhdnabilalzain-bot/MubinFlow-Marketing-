// A flow sets sections down a page, and starts a new page when the
// next line would cross the bottom margin. Nothing overflows: a
// heading is never left alone at the foot of a page.
import type { Tokens } from "./design";
import type { Block, Section } from "./content";
import { type Item, setLine, wrap } from "./typeset";
import { type Page, mm, rect } from "./page";

export type Spec = { w: number; h: number; margin: number;
  top: number; bottom: number; dir: "ltr" | "rtl" };
export type Start = (p: Page) => void;

export class Flow {
  pages: Page[] = [];
  y = 0;
  constructor(readonly spec: Spec, readonly tok: Tokens,
    private readonly start: Start) { this.next(); }

  get left() { return this.spec.margin; }
  get inner() { return this.spec.w - 2 * this.spec.margin; }
  get page(): Page { return this.pages[this.pages.length - 1]!; }

  next(): void {
    const p: Page = { w: this.spec.w, h: this.spec.h, items: [] };
    this.pages.push(p);
    this.start(p);
    this.y = this.spec.top;
  }

  private room(h: number): boolean {
    return this.y + h <= this.spec.h - this.spec.bottom;
  }

  private add(items: Item[]): void { this.page.items.push(...items); }

  heading(text: string, size = 16): void {
    if (!this.room(size * 4)) this.next();
    const x = this.spec.dir === "rtl" ? this.spec.w - this.left : this.left;
    this.add(setLine(this.tok.heading, text, size, this.tok.primary, x,
      this.y + size, this.spec.dir === "rtl" ? "right" : "left",
      this.spec.dir));
    const rx = this.spec.dir === "rtl" ? this.spec.w - this.left - mm(12)
      : this.left;
    this.add([rect(rx, this.y + size + 6, mm(12), 2, this.tok.accent)]);
    this.y += size + 20;
  }

  para(text: string, size = 10.5): void {
    const lead = size * 1.6, rtl = this.spec.dir === "rtl";
    for (const ln of wrap(this.tok.body, text, size, this.inner)) {
      if (!this.room(lead)) this.next();
      this.add(setLine(this.tok.body, ln, size, this.tok.ink,
        rtl ? this.spec.w - this.left : this.left, this.y + size,
        rtl ? "right" : "left", this.spec.dir));
      this.y += lead;
    }
    this.y += size * 0.6;
  }

  list(items: string[], size = 10.5): void {
    for (const t of items) this.bullet(t, size);
    this.y += size * 0.6;
  }

  private bullet(text: string, size: number): void {
    const lead = size * 1.6, rtl = this.spec.dir === "rtl";
    const indent = 14, w = this.inner - indent;
    wrap(this.tok.body, text, size, w).forEach((ln, i) => {
      if (!this.room(lead)) this.next();
      const x = rtl ? this.spec.w - this.left - indent : this.left + indent;
      if (i === 0) {
        const bx = rtl ? this.spec.w - this.left - 4 : this.left;
        this.add([rect(bx, this.y + size * 0.55, 4, 4, this.tok.accent)]);
      }
      this.add(setLine(this.tok.body, ln, size, this.tok.ink,
        rtl ? x : x, this.y + size, rtl ? "right" : "left",
        this.spec.dir));
      this.y += lead;
    });
  }

  rows(rows: [string, string][], size = 10.5): void {
    const lead = size * 1.7, rtl = this.spec.dir === "rtl";
    const col = Math.min(this.inner * 0.34, 150);
    const kx = rtl ? this.spec.w - this.left : this.left;
    const vx = rtl ? kx - col : this.left + col;
    for (const [k, v] of rows) {
      const lines = wrap(this.tok.body, v, size, this.inner - col);
      if (!this.room(lead * lines.length)) this.next();
      this.add(setLine(this.tok.heading, k, size - 1, this.tok.primary, kx,
        this.y + size, rtl ? "right" : "left", this.spec.dir));
      for (const ln of lines) {
        this.add(setLine(this.tok.body, ln, size, this.tok.ink, vx,
          this.y + size, rtl ? "right" : "left", this.spec.dir));
        this.y += lead;
      }
    }
  }

  block(b: Block): void {
    if (b.k === "para") this.para(b.text);
    else if (b.k === "list") this.list(b.items);
    else this.rows(b.rows);
  }

  section(s: Section): void {
    this.heading(s.title);
    s.blocks.forEach((b) => this.block(b));
    this.y += 10;
  }
}
