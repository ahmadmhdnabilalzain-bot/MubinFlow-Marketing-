// Spec to email-builder document. Alignment is logical ("start" is the
// right edge in Arabic), so the same spec reads correctly both ways.
import type { TReaderDocument } from "@usewaypoint/email-builder";
import type { Block, EmailParsed, Leaf, Premium } from "./spec";
import type { Tokens } from "./tokens";
import { ctxOf } from "./parts";
import { feature, header, hero, quote, stats } from "./premium";
import { footer as footerHtml } from "./footer";

type Doc = Record<string, unknown>;
type Align = "left" | "center" | "right";
const PAD = { top: 8, bottom: 8, right: 24, left: 24 };
const PREMIUM = { header, hero, feature, stats, quote };
const FLUSH = { top: 0, bottom: 0, right: 0, left: 0 };

export function compile(e: EmailParsed, t: Tokens): TReaderDocument {
  const rtl = e.lang === "ar";
  const doc: Doc = {};
  let n = 0;
  const add = (type: string, data: unknown): string => {
    const id = `b${++n}`;
    doc[id] = { type, data };
    return id;
  };
  const side = (a?: "start" | "center" | "end"): Align =>
    a === "center" ? "center"
      : (a === "end") === rtl ? "left" : "right";
  const leaf = (b: Leaf): string => {
    const textAlign = side("align" in b ? b.align : undefined);
    const style = (extra: object = {}) =>
      ({ padding: PAD, textAlign, ...extra });
    switch (b.type) {
      case "heading":
        return add("Heading", { props: { text: b.text, level: b.level },
          style: style({ color: t.primary }) });
      case "text":
        return add("Text", { props: { text: b.text },
          style: style({ color: t.ink, fontSize: 17 }) });
      case "button": {
        const bg = b.tone === "accent" ? t.accent : t.primary;
        return add("Button", { props: { text: b.text, url: b.url,
          buttonBackgroundColor: bg,
          buttonTextColor: b.tone === "accent" ? t.onAccent : t.onPrimary,
          buttonStyle: "rounded" }, style: style() });
      }
      case "image":
        return add("Image", { props: { url: b.src, alt: b.alt,
          ...(b.width ? { width: b.width } : {}),
          ...(b.link ? { linkHref: b.link } : {}),
          contentAlignment: "middle" }, style: { padding: PAD, textAlign } });
      case "divider":
        return add("Divider", { props: { lineColor: t.primary,
          lineHeight: 1 }, style: { padding: PAD } });
      case "spacer":
        return add("Spacer", { props: { height: b.height } });
    }
  };
  const ctx = ctxOf(t, rtl);
  const raw = (html: string): string => add("Html", {
    props: { contents: html }, style: { padding: FLUSH } });
  const premium = (b: Premium): string => raw(PREMIUM[b.type](ctx, b as never));
  const block = (b: Block): string => {
    if (b.type === "columns") return columns(b.columns);
    if (b.type === "footer") return raw(footerHtml(ctx, b));
    if (b.type in PREMIUM) return premium(b as Premium);
    return leaf(b as Leaf);
  };
  const columns = (cols: Leaf[][]): string => {
    const ids = cols.map((c) => ({ childrenIds: c.map(leaf) }));
    const [a, b, c] = [ids[0], ids[1], ids[2]];
    return add("ColumnsContainer", { props: {
      columnsCount: cols.length, columnsGap: 16,
      columns: [a, b, c ?? { childrenIds: [] }] }, style: {} });
  };
  const children = e.blocks.map(block);
  doc["root"] = { type: "EmailLayout", data: {
    backdropColor: t.backdrop, canvasColor: t.canvas, textColor: t.ink,
    fontFamily: "MODERN_SANS", childrenIds: children } };
  return doc as TReaderDocument;
}
