// Page entry for the electric proof: three effects on one page.
import { mountElectric } from "../../../../packages/site-runtime/src/fx/electric";
import { detectEnv } from "../../../../packages/site-runtime/src/capabilities";

const $ = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const env = detectEnv();
const bolt = mountElectric($<HTMLCanvasElement>("bolt"),
  { kind: "bolt", seed: 2026, from: { x: 0.62, y: 0 },
    to: { x: 0.5, y: 0.96 }, width: 1.6 }, env);
const border = mountElectric($<HTMLCanvasElement>("border"),
  { kind: "border", seed: 11, amp: 3, radius: 22 }, env);
const outline = mountElectric($<HTMLCanvasElement>("outline"),
  { kind: "outline", seed: 5, amp: 2.5, colour: "#ffb347" }, env);
(window as never as { __el: object }).__el = { bolt, border, outline, env };
