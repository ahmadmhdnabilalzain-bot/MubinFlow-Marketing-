// Motion UI pieces: loaders, an AI thinking state, an assistant pill,
// orbs, glow cards and animated chart bars. Plain HTML and CSS (no
// script), English and Arabic (right to left), motion on transform and
// opacity only; reduced motion shows the finished picture.
import { clientLine, shownLang } from "../../../org/client-arabic/lines";
import { BASE_CSS, safeColour } from "./base";
import { A } from "./pieces-a";
import { B } from "./pieces-b";
import type { CatalogueRow, Lang, Piece, PieceId, PieceOptions }
  from "./types";

const ALL = { ...A, ...B };

export const UI_MOTION_CATALOGUE: CatalogueRow[] = [
  { id: "loader-dots", group: "loaders",
    title: clientLine("motion.dotsLoader") },
  { id: "loader-bar", group: "loaders",
    title: clientLine("motion.barLoader") },
  { id: "loader-ring", group: "loaders",
    title: clientLine("motion.ringLoader") },
  { id: "thinking", group: "thinking",
    title: clientLine("motion.thinkingState") },
  { id: "assistant-pill", group: "assistant",
    title: clientLine("motion.assistantPill") },
  { id: "orb", group: "orbs", title: clientLine("motion.orb") },
  { id: "glow-card", group: "cards",
    title: clientLine("motion.glowCard") },
  { id: "chart-bars", group: "charts",
    title: clientLine("motion.animatedChartBars") },
];

export const UI_MOTION_IDS = UI_MOTION_CATALOGUE.map((r) => r.id);

/** Builds one piece. Throws on an unknown id. */
export function uiMotionPiece(id: PieceId, opts: PieceOptions = {}): Piece {
  const raw = ALL[id];
  if (!raw) throw new Error(`unknown ui-motion piece: ${id}`);
  // the words read Arabic only once their group is gated (4me), and
  // the piece's lang and dir say what the words really are
  const lang: Lang = shownLang(opts.lang ?? "en", "motion.loading");
  let html = raw.html({ ...opts, lang }, lang)
    .replace('class="mfu', `class="mfu${opts.still ? " mfu-still" : ""}`);
  html = html.replace(/^<(div|button) class="mfu/, (_, tag) => `<${tag} dir="${
    lang === "ar" ? "rtl" : "ltr"}" lang="${lang}" style="--mfu-accent:${
    safeColour(opts.accent, "#3b82f6")}" class="mfu`);
  return { id, lang, html, css: `${BASE_CSS}\n${raw.css}`.trim(),
    animates: raw.animates };
}

/** The properties a piece's keyframes animate, read from its CSS. */
export function animatedProperties(css: string): string[] {
  const out = new Set<string>();
  for (const m of css.matchAll(/@keyframes[^{]+\{((?:[^{}]|\{[^{}]*\})*)\}/g))
    for (const d of (m[1] ?? "").matchAll(/([a-z-]+)\s*:/g))
      out.add(d[1]!);
  return [...out].sort();
}

/** A full page of pieces, one per row, for a preview or a proof. */
export function uiMotionPage(ids: PieceId[], opts: PieceOptions = {}): string {
  const ps = ids.map((i) => uiMotionPiece(i, opts));
  const css = [...new Set(ps.flatMap((p) => p.css.split(/\n(?=\.mfu|@)/)))]
    .join("\n");
  return `<!doctype html><meta charset=utf-8><style>body{margin:0;`
    + `padding:16px;display:grid;gap:18px;background:#fff}${css}</style>`
    + ps.map((p) => `<section data-piece="${p.id}">${p.html}</section>`)
      .join("");
}

export type { CatalogueRow, Lang, Piece, PieceId, PieceOptions }
  from "./types";
import { uiMotionBlocks } from "./web-blocks";
export const WEB_BLOCKS = uiMotionBlocks(UI_MOTION_IDS);
