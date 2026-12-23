// Lighting rigs: six ways to light the same world. A rig reshapes the
// lighting the hour gives (sun colour and strength, fill, fog, rim), so
// a family looks lit like photography instead of flat. "daylight" is
// the hour untouched; any other rig replaces the hour's light whole.
import { lightingAt } from "./time";
import type { EnvOptions, Lighting, RigId } from "./types";

type Change = (l: Lighting) => Partial<Lighting>;

export const RIGS: Record<RigId, Change> = {
  daylight: () => ({}),
  // low, long, warm: the sun sits near the horizon and turns amber
  golden: () => ({ sunElevation: 0.14, sunColour: "#ffb066",
    sunIntensity: 2.1, ambient: 0.32, zenith: "#5a6fa6",
    horizon: "#f4b27a", fog: "#d9a07c", stars: 0, rim: 0.9,
    rimColour: "#ffd29a" }),
  // no hard sun: a big even sky, soft fog, almost no shadow
  overcast: () => ({ sunElevation: 0.5, sunIntensity: 0.55, ambient: 0.85,
    sunColour: "#dfe6ee", zenith: "#9aa6b4", horizon: "#c9d0d8",
    fog: "#c4cbd3", stars: 0, rim: 0, rimColour: "#ffffff" }),
  // three-point: a soft key, a fill and a cool rim, on a quiet ground
  softbox: () => ({ sunElevation: 0.62, sunColour: "#fff6ec",
    sunIntensity: 2.0, ambient: 0.5, zenith: "#e9edf3",
    horizon: "#f4f1ec", fog: "#eceae6", stars: 0, rim: 1.4,
    rimColour: "#cfe0ff" }),
  // night read with a pale key: stars out, cool light, a thin rim
  moonlit: () => ({ sunElevation: 0.35, sunColour: "#aebfe8",
    sunIntensity: 0.9, ambient: 0.16, zenith: "#070d22",
    horizon: "#16224a", fog: "#0c1430", stars: 1, rim: 1.0,
    rimColour: "#8fa6e0" }),
  // one warm practical light in a dark room; the rim is the lamp's
  lamplit: () => ({ sunElevation: 0.3, sunColour: "#ffcf94",
    sunIntensity: 0.7, ambient: 0.12, zenith: "#14101a",
    horizon: "#2a1d1c", fog: "#1d1514", stars: 0, rim: 1.1,
    rimColour: "#ffc27a" }),
};

/** The hour's lighting, shaped by a rig (none means daylight). */
export function applyRig(base: Lighting, rig?: RigId): Lighting {
  const change = RIGS[rig ?? "daylight"];
  if (!change) throw new Error(`unknown rig: ${rig}`);
  return { ...base, ...change(base) };
}

/** The lighting a build uses: its hour, then its rig. */
export const lightingFor = (o: EnvOptions): Lighting =>
  applyRig(lightingAt(o.time), o.rig);
