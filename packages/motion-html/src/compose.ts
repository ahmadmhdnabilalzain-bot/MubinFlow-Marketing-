import { runtimeScript, type Anim } from "./runtime";
import {
  directionOf,
  formats,
  type BrandTokens,
  type Direction,
  type Format,
} from "./tokens";

/** What a template hands back: markup, its own CSS and its timing. */
export type Piece = {
  html: string;
  css: string;
  anims: Anim[];
  duration: number;
  dir: Direction;
  /** Local picture files the piece uses, copied beside the clip. */
  assets?: string[];
};

export type Clip = {
  html: string;
  width: number;
  height: number;
  duration: number;
  fps: number;
};

export function fontFaces(t: BrandTokens): string {
  return t.fonts.files
    .map(
      (f) =>
        `@font-face{font-family:"${f.family}";font-weight:${f.weight};` +
        `src:url("fonts/${f.file.split("/").pop()}");}`,
    )
    .join("\n");
}

function baseCss(t: BrandTokens, w: number, h: number): string {
  const c = t.colours;
  return `
:root{--ground:${c.ground};--ink:${c.ink};--accent:${c.accent};
--accent-ink:${c.accentInk ?? c.ground};
--display:"${t.fonts.display}",sans-serif;--body:"${t.fonts.body}",sans-serif;
--u:${Math.min(w, h) / 100}px;}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px;overflow:hidden;background:var(--ground)}
#root{position:relative;width:${w}px;height:${h}px;color:var(--ink);
font-family:var(--body);overflow:hidden}
.rtl{direction:rtl;letter-spacing:0}
.abs{position:absolute}
`;
}

export function compose(
  p: Piece,
  t: BrandTokens,
  format: Format,
  fps = 30,
): Clip {
  const { w, h } = formats[format];
  const html = `<!doctype html>
<html lang="${p.dir === "rtl" ? "ar" : "en"}" dir="${p.dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=${w}, height=${h}">
<style>
${fontFaces(t)}
${baseCss(t, w, h)}
${p.css}
</style>
</head>
<body>
<div id="root"${p.dir === "rtl" ? ' class="rtl"' : ""}
 data-composition-id="main" data-start="0"
 data-duration="${p.duration}" data-width="${w}" data-height="${h}"
 data-fps="${fps}">
${p.html}
</div>
<script>
window.__anims = ${JSON.stringify(p.anims)};
${runtimeScript}
</script>
</body>
</html>
`;
  return { html, width: w, height: h, duration: p.duration, fps };
}

export { directionOf };
