// The flow placed in a phone or a laptop. The proportions come from the
// mockup-studio recipes (see walkthrough/geometry.ts); the frame is
// drawn in CSS so it renders headless, frame from time alone.
import type { Plan } from "../walkthrough/plan";
import type { Part } from "./scene";

const px = (n: number): string => `${n.toFixed(2)}px`;

const CSS = `
.body{position:absolute;background:var(--surface)}
.soft .body{box-shadow:0 calc(var(--u)*2.4) calc(var(--u)*7)
rgba(0,0,0,.5)}
.island{position:absolute;background:#05070a;border-radius:99px}
.base{position:absolute;background:var(--surface);
filter:brightness(.82);
border-radius:0 0 calc(var(--u)*2) calc(var(--u)*2)}
.notch{position:absolute;background:#05070a;
border-radius:0 0 calc(var(--u)*.8) calc(var(--u)*.8)}`;

/** Body, island or base: behind the screens, inside the camera. */
export function deviceFrame(p: Plan): Part {
  const { body, stage, baseH, device } = p.layout;
  const box = (c: string, r: { x: number; y: number; w: number;
    h: number }, extra = "") => `<div class="${c}" style="left:${px(r.x)};` +
    `top:${px(r.y)};width:${px(r.w)};height:${px(r.h)};${extra}"></div>`;
  let html = box("body", body, `border-radius:${px(body.r)}`);
  if (device === "phone") {
    const w = stage.w * 0.3;
    html += box("island", { x: stage.x + (stage.w - w) / 2,
      y: stage.y + stage.h * 0.012, w, h: w * 0.28 });
  }
  if (device === "laptop") {
    const w = body.w * 1.04;
    html += box("base", { x: body.x - (w - body.w) / 2,
      y: body.y + body.h, w, h: baseH });
    const nw = body.w * 0.12;
    html += box("notch", { x: body.x + (body.w - nw) / 2, y: body.y + body.h,
      w: nw, h: baseH * 0.5 });
  }
  return { html, css: CSS, anims: [] };
}
