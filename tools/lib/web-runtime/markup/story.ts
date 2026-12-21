// feature-story: each feature fades in as it is reached. The pictures
// are already in the markup, in their reserved boxes; this only adds the
// reveal. Reduced motion, or no observer: everything shows at once.
import { FEATURE_STORY_CSS } from "@src/scroll-kit/src/feature-story";
import type { Adapter } from "../core";

export const featureStory: Adapter = (host, p, env) => {
  const style = document.createElement("style");
  style.textContent = FEATURE_STORY_CSS;
  host.prepend(style);
  const items = [...host.querySelectorAll<HTMLElement>("[data-feature]")];
  if (env.reducedMotion || p["reveal"] === "none"
    || !("IntersectionObserver" in window)) return;
  items.forEach((i) => i.setAttribute("data-mf-in", "0"));
  const io = new IntersectionObserver((hits) => hits.forEach((h) => {
    if (!h.isIntersecting) return;
    (h.target as HTMLElement).setAttribute("data-mf-in", "1");
    io.unobserve(h.target);
  }), { rootMargin: "0px 0px -12% 0px" });
  items.forEach((i) => io.observe(i));
  return { dispose: () => io.disconnect() };
};
