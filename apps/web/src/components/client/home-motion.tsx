"use client";
// What moves on the home once it is on screen: pictures fade in over
// their blurred stand-ins, the ones below are fetched before they are
// reached, the lit edge follows the pointer, and the main button leans
// towards it (never on a phone).
import { useEffect } from "react";
import { springOn } from "../../lib/spring";

function fade(root: HTMLElement) {
  for (const img of root.querySelectorAll<HTMLImageElement>(
    "img[data-fade]")) {
    if (img.complete) continue;
    img.dataset.pending = "";
    const done = () => { delete img.dataset.pending; };
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  }
}

/** Fetches a picture one screen before it is reached. */
function ahead(root: HTMLElement) {
  const near = new IntersectionObserver((all) => {
    for (const e of all) {
      if (!e.isIntersecting) continue;
      if (e.target instanceof HTMLImageElement) e.target.loading = "eager";
      near.unobserve(e.target);
    }
  }, { rootMargin: "100% 0px" });
  root.querySelectorAll("img[loading=lazy]").forEach((i) =>
    near.observe(i));
  return () => near.disconnect();
}

function light(root: HTMLElement) {
  const move = (e: PointerEvent) => {
    const f = e.target instanceof Element
      ? e.target.closest<HTMLElement>(".home-frame") : null;
    if (!f) return;
    const box = f.getBoundingClientRect();
    f.style.setProperty("--mx", `${e.clientX - box.left}px`);
    f.style.setProperty("--my", `${e.clientY - box.top}px`);
  };
  root.addEventListener("pointermove", move);
  return () => root.removeEventListener("pointermove", move);
}

const clamp = (v: number) => Math.max(-8, Math.min(8, v));

function pull(root: HTMLElement) {
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!fine || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return () => {};
  }
  const at = () => root.querySelector<HTMLElement>("[data-pull]");
  const set = (name: string) => (v: number) =>
    at()?.style.setProperty(name, `${Math.round(v * 100) / 100}px`);
  const x = springOn(set("--pull-x"));
  const y = springOn(set("--pull-y"));
  const move = (e: PointerEvent) => {
    const b = at()?.getBoundingClientRect();
    if (!b) return;
    const dx = e.clientX - (b.left + b.width / 2);
    const dy = e.clientY - (b.top + b.height / 2);
    const near = Math.abs(dx) < b.width / 2 + 48
      && Math.abs(dy) < b.height / 2 + 48;
    x.aim(near ? clamp(dx * 0.2) : 0);
    y.aim(near ? clamp(dy * 0.2) : 0);
  };
  window.addEventListener("pointermove", move);
  return () => { window.removeEventListener("pointermove", move);
    x.stop(); y.stop(); };
}

export function HomeMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".home-look");
    if (!root) return;
    fade(root);
    const stops = [ahead(root), light(root), pull(root)];
    return () => stops.forEach((stop) => stop());
  }, []);
  return null;
}
