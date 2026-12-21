// Five tactile controls on one page. The bench reads `?lang=ar` and
// `?rm=1` (reduced motion is also read from the browser setting).
import {
  burst, mountHold, mountScrub, mountSlide, mountSquish, type Burst,
  type Lang,
} from "../../../../packages/site-runtime/src/fx/micro-tactile";

const q = new URLSearchParams(location.search);
const lang: Lang = q.get("lang") === "ar" ? "ar" : "en";
const reduced = q.get("rm") === "1" ||
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const T = lang === "ar"
  ? { hold: "اضغط للتأكيد", slide: "اسحب للتأكيد", sw: "الإشعارات",
      scrub: "الميزانية", unit: "درهم", party: "احتفل" }
  : { hold: "Hold to confirm", slide: "Slide to confirm",
      sw: "Notifications", scrub: "Budget", unit: "AED", party: "Celebrate" };
document.documentElement.lang = lang;
document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
const root = document.getElementById("root")!;
const bursts: number[] = [];
const party = (el: HTMLElement | null) => {
  const r = el?.getBoundingClientRect();
  const b: Burst = burst(document, { x: r ? r.left + r.width / 2 : 200,
    y: r ? r.top : 200, reduced });
  bursts.push(b.count);
};
const cell = (title: string) => {
  const s = document.createElement("section");
  const h = document.createElement("h2");
  h.textContent = title; s.append(h); root.append(s);
  return s;
};
mountHold(cell("1 hold"), { label: T.hold, lang, reduced, ms: 1500,
  onConfirm: party });
mountSlide(cell("2 slide"), { label: T.slide, lang, reduced,
  onConfirm: party });
mountSquish(cell("3 squish"), { label: T.sw, lang, reduced });
mountScrub(cell("4 scrub"), { label: T.scrub, value: 1250, step: 50,
  max: 100000, lang, unit: T.unit, arabicDigits: lang === "ar" });
const pb = document.createElement("button");
pb.type = "button"; pb.textContent = T.party; pb.dataset["role"] = "party";
pb.style.cssText = "min-block-size:3rem;padding:0 1.25rem;font:inherit";
pb.addEventListener("click", () => party(pb));
cell("5 confetti").append(pb);
(window as never as Record<string, unknown>)["__mt"] = { bursts };
