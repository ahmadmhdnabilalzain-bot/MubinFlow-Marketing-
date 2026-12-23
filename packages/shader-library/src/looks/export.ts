// Export of a look as code that stands alone: an HTML snippet, a React
// component or a Svelte component. Each carries the fragment shader and
// the baked numbers of the chosen settings; no library, no request.
// Shows the still first; draws live only with WebGL2, no reduced-motion
// request and no low-power hint; pauses when hidden or off screen;
// cleans up.
import { PAUSE_JS, PAUSE_TS } from "./pause";
import { LOOK_VERTEX, LOOP_SECONDS, marketingLookFragment } from "./glsl";
import { marketingLookSchema, marketingLookNormalise,
  type MarketingLookSettings } from "./schema";
import { marketingTechniqueById } from "./techniques";
import { marketingLookUniforms } from "./uniforms";
import type { MarketingLookRow } from "./types";

export type MarketingLookFormat = "html" | "react" | "svelte";
export type MarketingLookExported = { format: MarketingLookFormat;
  code: string; file: string; bytes: number };

const pascal = (s: string): string => s.split(/[^a-z0-9]+/i)
  .map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");

const MOUNT = `${PAUSE_JS}
function mfLook(box, cfg) {
  if (typeof IntersectionObserver !== "function") return () => {};
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nav = navigator, con = nav.connection || {};
  const low = con.saveData || (nav.deviceMemory && nav.deviceMemory <= 2)
    || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2);
  const cv = document.createElement("canvas");
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const gl = cv.getContext("webgl2");
  if (!gl) return () => {};
  const sh = (t, s) => { const o = gl.createShader(t);
    gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, cfg.vs));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, cfg.fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return () => {};
  gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]),
    gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(pr, n);
  gl.uniform1fv(u("u_s"), cfg.s); gl.uniform3fv(u("u_c"), cfg.c);
  gl.uniform3f(u("u_b"), ...cfg.b); gl.uniform1f(u("u_n"), cfg.n);
  gl.uniform1f(u("u_g"), cfg.g); gl.uniform1f(u("u_e"), cfg.e);
  let mx = .5, my = .5, raf = 0, vis = true, seen = true;
  const draw = (t) => {
    const dpr = Math.min(cfg.maxDpr, devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(box.clientWidth * dpr));
    const h = Math.max(1, Math.round(box.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u("u_res"), w, h); gl.uniform2f(u("u_m"), mx, my);
    gl.uniform1f(u("u_a"), t * cfg.speed / cfg.loop * Math.PI * 2);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const lost = (e) => { e.preventDefault(); cancelAnimationFrame(raf);
    cv.remove(); };
  const free = () => { cancelAnimationFrame(raf); cv.remove();
    cv.removeEventListener("webglcontextlost", lost);
    gl.deleteBuffer(buf); gl.deleteProgram(pr);
    gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  cv.addEventListener("webglcontextlost", lost);
  box.appendChild(cv);
  if (rm || low) { draw(cfg.still); return free; }
  let held = false, clock = 0, last = 0;
  const tick = (now) => { if (vis && seen && !held) {
      clock += last ? Math.min(now - last, 100) : 0; draw(clock / 1000); }
    last = now; raf = requestAnimationFrame(tick); };
  const btn = mfPause(box, (h) => { held = h; });
  const mv = (e) => { const r = box.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width;
    my = 1 - (e.clientY - r.top) / r.height; };
  const vc = () => { vis = document.visibilityState !== "hidden"; };
  const io = new IntersectionObserver((es) => {
    seen = es[es.length - 1].isIntersecting; });
  io.observe(box);
  box.addEventListener("pointermove", mv);
  document.addEventListener("visibilitychange", vc);
  const q = matchMedia("(prefers-reduced-motion: reduce)");
  const calm = () => { if (!q.matches) return;
    cancelAnimationFrame(raf); btn.remove(); draw(cfg.still); };
  q.addEventListener?.("change", calm);
  raf = requestAnimationFrame(tick);
  return () => { free(); io.disconnect(); btn.remove();
    q.removeEventListener?.("change", calm);
    box.removeEventListener("pointermove", mv);
    document.removeEventListener("visibilitychange", vc); };
}`;


const MOUNT_TS = `${PAUSE_TS}
type MfCfg = { vs: string; fs: string; s: number[];
  c: number[]; b: number[]; n: number; g: number; e: number;
  speed: number; loop: number; still: number; maxDpr: number };
type MfNav = Navigator & { deviceMemory?: number;
  connection?: { saveData?: boolean } };

function mfLook(box: HTMLElement, cfg: MfCfg): () => void {
  if (typeof IntersectionObserver !== "function") return () => {};
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nav = navigator as MfNav, con = nav.connection ?? {};
  const low = con.saveData || (nav.deviceMemory && nav.deviceMemory <= 2)
    || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2);
  const cv = document.createElement("canvas");
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const gl = cv.getContext("webgl2");
  if (!gl) return () => {};
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, cfg.vs],
    [gl.FRAGMENT_SHADER, cfg.fs]] as const) {
    const o = gl.createShader(t)!;
    gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return () => {};
  gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]),
    gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(pr, n);
  gl.uniform1fv(u("u_s"), cfg.s); gl.uniform3fv(u("u_c"), cfg.c);
  gl.uniform3f(u("u_b"), cfg.b[0]!, cfg.b[1]!, cfg.b[2]!);
  gl.uniform1f(u("u_n"), cfg.n); gl.uniform1f(u("u_g"), cfg.g);
  gl.uniform1f(u("u_e"), cfg.e);
  let mx = .5, my = .5, raf = 0, vis = true, seen = true;
  const draw = (t: number) => {
    const dpr = Math.min(cfg.maxDpr, devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(box.clientWidth * dpr));
    const h = Math.max(1, Math.round(box.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u("u_res"), w, h); gl.uniform2f(u("u_m"), mx, my);
    gl.uniform1f(u("u_a"), t * cfg.speed / cfg.loop * Math.PI * 2);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const lost = (e: Event) => { e.preventDefault();
    cancelAnimationFrame(raf); cv.remove(); };
  const free = () => { cancelAnimationFrame(raf); cv.remove();
    cv.removeEventListener("webglcontextlost", lost);
    gl.deleteBuffer(buf); gl.deleteProgram(pr);
    gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  cv.addEventListener("webglcontextlost", lost);
  box.appendChild(cv);
  if (rm || low) { draw(cfg.still); return free; }
  let held = false, clock = 0, last = 0;
  const tick = (now: number) => { if (vis && seen && !held) {
      clock += last ? Math.min(now - last, 100) : 0; draw(clock / 1000); }
    last = now; raf = requestAnimationFrame(tick); };
  const btn = mfPause(box, (h) => { held = h; });
  const mv = (e: PointerEvent) => { const r = box.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width;
    my = 1 - (e.clientY - r.top) / r.height; };
  const vc = () => { vis = document.visibilityState !== "hidden"; };
  const io = new IntersectionObserver((es) => {
    seen = es[es.length - 1]!.isIntersecting; });
  io.observe(box);
  box.addEventListener("pointermove", mv);
  document.addEventListener("visibilitychange", vc);
  const q = matchMedia("(prefers-reduced-motion: reduce)");
  const calm = () => { if (!q.matches) return;
    cancelAnimationFrame(raf); btn.remove(); draw(cfg.still); };
  q.addEventListener?.("change", calm);
  raf = requestAnimationFrame(tick);
  return () => { free(); io.disconnect(); btn.remove();
    q.removeEventListener?.("change", calm);
    box.removeEventListener("pointermove", mv);
    document.removeEventListener("visibilitychange", vc); };
}`;

function config(row: MarketingLookRow, v: MarketingLookSettings): string {
  const t = marketingTechniqueById(row.tech);
  const schema = marketingLookSchema(row, t);
  const k = marketingLookUniforms(row, t, schema,
    marketingLookNormalise(schema, v));
  const r = (a: ArrayLike<number>) => JSON.stringify(
    Array.from(a, (x) => Math.round(x * 1e4) / 1e4));
  const cfg = { vs: LOOK_VERTEX, fs: marketingLookFragment(t.body) };
  return `{ vs: ${JSON.stringify(cfg.vs)},
    fs: ${JSON.stringify(cfg.fs)},
    s: ${r(k.s)}, c: ${r(k.c)}, b: ${r(k.b)},
    n: ${k.n}, g: ${k.g}, e: ${k.e}, speed: ${k.speed},
    loop: ${LOOP_SECONDS}, still: ${t.stillAt}, maxDpr: 1.5 }`;
}

/** A short, repeatable mark of some text (FNV-1a), so two exports on
 * one page do not share an id. */
const mark = (s: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++)
    h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
};

/** The snippet: the box, then a script that takes the box just before
 * it, so a copy pasted twice still draws in both. */
function snippet(row: MarketingLookRow, about: string, grad: string,
  cfg: string): string {
  const id = `mf-look-${row.id}-${mark(cfg + grad)}`;
  return `<!-- ${row.name}: ${about} -->
<div id="${id}" style="position:relative;overflow:hidden;width:100%;
height:100%;min-height:320px;background:${grad}"></div>
<script>
${MOUNT}
(function () {
  var s = document.currentScript, p = s && s.previousElementSibling;
  mfLook(p && p.id === "${id}" ? p : document.getElementById("${id}"),
    ${cfg});
})();
</script>
`;
}

export function marketingLookExport(row: MarketingLookRow,
  v: MarketingLookSettings, format: MarketingLookFormat):
  MarketingLookExported {
  const t = marketingTechniqueById(row.tech);
  const name = pascal(row.name) || "Look";
  // The fallback wears the chosen colours, not the look's own.
  const chosen = marketingLookNormalise(marketingLookSchema(row, t), v);
  const grad = `linear-gradient(160deg, ${row.colours.map(
    (c, i) => String(chosen[`colour${i}`] ?? c)).join(", ")})`;
  const cfg = config(row, v);
  let code: string, file: string;
  if (format === "html") {
    file = `${row.id}.html`;
    code = snippet(row, t.about, grad, cfg);
  } else if (format === "react") {
    file = `${name}.tsx`;
    code = `// ${row.name}: ${t.about}
import { useEffect, useRef } from "react";

${MOUNT_TS}

const CFG: MfCfg = ${cfg};

export function ${name}({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => mfLook(ref.current!, CFG), []);
  return <div ref={ref} className={className} style={{ position:
    "relative", overflow: "hidden", width: "100%", height: "100%",
    background: ${JSON.stringify(grad)} }} />;
}
`;
  } else {
    file = `${name}.svelte`;
    code = `<!-- ${row.name}: ${t.about} -->
<script>
  import { onMount } from "svelte";
${MOUNT.replace(/^/gm, "  ")}
  const CFG = ${cfg};
  let box;
  onMount(() => mfLook(box, CFG));
</script>

<div bind:this={box} style="position:relative;overflow:hidden;width:100%;
height:100%;background:${grad}"></div>
`;
  }
  return { format, code, file, bytes: code.length };
}

/** A prompt that describes the look and its settings in words. */
export function marketingLookPrompt(row: MarketingLookRow,
  v: MarketingLookSettings): string {
  const t = marketingTechniqueById(row.tech);
  const schema = marketingLookSchema(row, t);
  const lines = schema.controls.filter((c) => c.kind !== "colour")
    .map((c) => `- ${c.label}: ${String(v[c.key] ?? c.default)}`);
  const cols = schema.controls.filter((c) => c.kind === "colour")
    .map((c) => `${c.label} ${String(v[c.key] ?? c.default)}`);
  return `Animated WebGL2 background: ${t.name.toLowerCase()}. ${t.about}
Colours: ${cols.join(", ") || "built in"}.
Settings:
${lines.join("\n")}
Loop: seamless every ${LOOP_SECONDS} seconds at speed 1; still frame for \
reduced motion.`;
}
