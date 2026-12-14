import "lenis/dist/lenis.css";
import "../css/tokens.css";
import "../css/base.css";
import "../css/bar.css";
import "../css/tour.css";
import "../css/sections.css";
import "../css/motion.css";
import { detectTier, reduced, afterPaint, stillIndex } from "./env.js";
import { runPreloader } from "./preloader.js";
import { initMenu } from "./menu.js";
import { initCursor } from "./cursor.js";
import { createChapters } from "./chapters.js";

const root = document.documentElement;
const tier = detectTier();
const still = stillIndex();
const tour = document.getElementById("tour");
if (tier === "poster") root.classList.remove("live");
if (still !== null) root.classList.add("bare");

let lenis = null;
const lock = (on) => {
  if (lenis) (on ? lenis.stop() : lenis.start());
  document.body.style.overflow = on ? "hidden" : "";
};
initMenu({ onLock: lock });
initCursor();

const live = root.classList.contains("live");
const sceneReady = live ? startTour() : Promise.resolve();
runPreloader({ ready: sceneReady, bare: still !== null });
progressFallback();

async function startTour() {
  const chapters = createChapters(tour);
  let target = chapters.read();
  const set = () => {
    target = still === null
      ? chapters.read() : still / (chapters.count - 1);
    chapters.apply(target);
  };
  set();
  addEventListener("scroll", set, { passive: true });
  if (!reduced()) {
    const { default: Lenis } = await import("lenis");
    lenis = new Lenis({ lerp: 0.1, anchors: true });
  }
  new IntersectionObserver(([e]) => {
    tour.classList.toggle("in-view", e.isIntersecting);
    scene && scene.setActive(e.isIntersecting);
  }, { rootMargin: "20% 0px" }).observe(tour);
  let scene = null;
  await afterPaint();
  try {
    const m = await import("./scene/index.js");
    scene = await m.mountScene({
      canvas: document.getElementById("gl"),
      tier, rtl: root.dir === "rtl", getProgress: () => target,
      count: chapters.count,
    });
    document.getElementById("gl").classList.add("is-on");
    document.querySelector(".poster").classList.add("is-off");
  } catch (err) {
    console.warn("scene unavailable, poster stays", err);
  }
}

function progressFallback() {
  if (CSS.supports("animation-timeline: scroll()")) return;
  const bar = document.querySelector(".bar__progress");
  const upd = () => {
    const h = root.scrollHeight - innerHeight;
    bar.style.setProperty("--p", h > 0 ? scrollY / h : 0);
  };
  addEventListener("scroll", upd, { passive: true });
  upd();
}
