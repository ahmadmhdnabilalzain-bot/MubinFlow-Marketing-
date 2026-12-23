// particle-form: the word was shaped on the server at build time
// (vector-kit is Node only); the page receives the points.
import { mountParticleForm } from "@src/particle-form/src/mount";
import { layer, type Adapter } from "./core";

export const particleForm: Adapter = (host, p, env, shape) => {
  if (!shape) throw new Error("no shape for the word");
  const s: any = shape;
  const h = mountParticleForm(layer(host),
    { ...s, home: Float32Array.from(s.home) },
    { colour: p.colour, size: p.size, radius: p.radius, push: p.push,
      start: p.start, seed: p.seed, label: p.label,
      reducedMotion: env.reducedMotion });
  return { dispose: h.dispose };
};
