// A clip the bake step made (video-fx-clip, mockup-screen-clip) on a
// page (R2B). The video and its poster are the order's own baked files
// already in the markup; this plays it, muted and looped, only while it
// is on screen. Reduced motion never plays it: the poster stays.
import type { Adapter } from "../core";

export const bakedVideo: Adapter = (host, _p, env) => {
  const v = host.querySelector("video");
  if (!v) throw new Error("no clip in this block");
  if (env.reducedMotion) { v.controls = true; return; }
  v.muted = true;
  const seen = new IntersectionObserver((rows) => {
    for (const r of rows) {
      if (r.isIntersecting) void v.play().catch(() => { v.controls = true; });
      else v.pause();
    }
  }, { threshold: 0.25 });
  seen.observe(v);
  return { dispose: () => seen.disconnect() };
};
