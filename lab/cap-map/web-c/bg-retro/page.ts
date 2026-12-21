// Lab page script: mounts one retro background behind the hero, read
// from ?bg=crt|radar|glyphs|dither, with the real environment checks.
import { detectEnv } from "../../../../packages/site-runtime/src/capabilities";
import {
  mountBgRetro, type RetroKind,
} from "../../../../packages/site-runtime/src/fx/bg-retro";

const kind = (new URLSearchParams(location.search).get("bg") ??
  "crt") as RetroKind;
const env = detectEnv();
const host = document.getElementById("bg")!;
const phone = env.width < 700;
const m = mountBgRetro(host, env, {
  kind, intensity: kind === "dither" ? 0.55 : 0.85, x: 0.55,
  cell: kind === "glyphs" ? (phone ? 14 : 18) : 3,
  centre: phone ? [0.5, 0.74] : [0.76, 0.5],
});
document.documentElement.dataset["bg"] = kind;
(window as unknown as { __bg: unknown }).__bg = {
  kind, env, mounted: m !== null, mode: m?.mode ?? "css",
  get frames() { return m?.frames ?? 0; },
  get steps() { return m?.steps ?? 0; },
  get scale() { return m?.scale ?? 0; },
};
