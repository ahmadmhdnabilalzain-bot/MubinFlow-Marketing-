"use client";
// A pressed picture of the month grows to fill the screen and goes back
// to its place (the browser's view transition; a plain change without
// one). Arrows, swipe and Escape work; neighbours are decoded ahead.
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { keyStep, neighbours, srcSetOf, stepIndex, swipeStep }
  from "../../lib/viewer";
import { withBase } from "../../lib/base-path";
import { HomeFilm } from "./home-film";

export type ViewItem = { key: string; src: string; ratio: number;
  alt: string; altLang?: "en" | undefined; blur?: string | undefined;
  film?: string | undefined; href: string; note: string;
  action: string };
export type ViewWords = { close: string; previous: string;
  next: string; play: string; pause: string };

const SIZES = "92vw";
const NAME = "home-open";

const rtl = () => document.documentElement.dir === "rtl";

/** Runs `change` as a view transition where the browser has one. */
function transit(change: () => void): Promise<void> {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || typeof document.startViewTransition !== "function") {
    flushSync(change);
    return Promise.resolve();
  }
  return document.startViewTransition(() => flushSync(change)).finished;
}

const thumbOf = (key: string | undefined) => key === undefined ? null
  : document.querySelector<HTMLImageElement>(
    `a[data-view="${CSS.escape(key)}"] img[data-fade]`);

/** Decodes the pictures on both sides before they are asked for. */
function useAhead(items: ViewItem[], at: number | null) {
  const [ready, setReady] = useState<string[]>([]);
  useEffect(() => {
    if (at === null) return;
    for (const i of neighbours(at, items.length)) {
      const it = items[i]!;
      const img = new Image();
      img.sizes = SIZES;
      img.srcset = srcSetOf(withBase(it.src));
      img.decode().then(() => setReady((r) => [...r, it.key]))
        .catch((e: unknown) => console.warn("not decoded", it.key, e));
    }
  }, [items, at]);
  return ready;
}

/** Which picture is open, and how it opens, moves and closes. */
function useViewer(items: ViewItem[]) {
  const [at, setAt] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const show = (i: number) => {
    const from = thumbOf(items[i]?.key);
    if (from) from.style.viewTransitionName = NAME;
    void transit(() => {
      if (from) from.style.viewTransitionName = "";
      setAt(i);
      dialog.current?.showModal();
    });
  };
  const close = () => {
    const back = thumbOf(at === null ? undefined : items[at]?.key);
    void transit(() => {
      dialog.current?.close();
      setAt(null);
      if (back) back.style.viewTransitionName = NAME;
    }).finally(() => { if (back) back.style.viewTransitionName = ""; });
  };
  const step = (by: number) => {
    if (by) setAt((i) => i === null ? i : stepIndex(i, by, items.length));
  };
  useEffect(() => {
    const press = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = e.target instanceof Element
        ? e.target.closest<HTMLElement>("a[data-view]") : null;
      const i = items.findIndex((x) => x.key === a?.dataset.view);
      if (i < 0) return;
      e.preventDefault();
      show(i);
    };
    document.addEventListener("click", press, true);
    return () => document.removeEventListener("click", press, true);
  });
  return { at, dialog, close, step };
}

function Shown({ it, words }: { it: ViewItem; words: ViewWords }) {
  const box = { aspectRatio: it.ratio, ["--r" as string]: it.ratio,
    backgroundImage: it.blur ? `url(${it.blur})` : undefined };
  return <div className="home-view-box" style={box}>
    {it.film ? <HomeFilm src={withBase(it.film)} words={words}
      poster={withBase(it.src)} />
      // eslint-disable-next-line @next/next/no-img-element
      : <img src={withBase(it.src)} srcSet={srcSetOf(withBase(it.src))}
        sizes={SIZES} alt={it.alt} lang={it.altLang} draggable={false}
        className="home-view-media" />}
  </div>;
}

export function HomeViewer({ items, words }: { items: ViewItem[];
  words: ViewWords }) {
  const { at, dialog, close, step } = useViewer(items);
  const ready = useAhead(items, at);
  const from = useRef({ x: 0, y: 0 });
  const it = at === null ? null : items[at];
  const nav = (by: -1 | 1, label: string) => <button type="button"
    className="app-focus home-round home-glass" aria-label={label}
    onClick={() => step(by)}>
    {by < 0 ? <ArrowLeft size={20} aria-hidden className="app-dir" />
      : <ArrowRight size={20} aria-hidden className="app-dir" />}
  </button>;
  return <dialog ref={dialog} className="home-viewer"
    data-testid="home-viewer" data-decoded={ready.join(" ")}
    aria-label={it?.alt} onCancel={(e) => { e.preventDefault(); close(); }}
    onKeyDown={(e) => {
      if (!(e.target instanceof HTMLInputElement)) {
        step(keyStep(e.key, rtl()));
      }
    }}>
    {it ? <figure className="home-view" data-key={it.key}
      onPointerDown={(e) => {
        from.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        if (e.target instanceof HTMLInputElement) return;
        step(swipeStep(e.clientX - from.current.x,
          e.clientY - from.current.y, rtl()));
      }}>
      <Shown key={it.key} it={it} words={words} />
      <figcaption className="home-view-note">
        {nav(-1, words.previous)}
        <span>{it.note}</span>
        <Link href={it.href} className="app-focus underline">
          {it.action}</Link>
        {nav(1, words.next)}
      </figcaption>
    </figure> : null}
    <button type="button" autoFocus onClick={close}
      aria-label={words.close}
      className="app-focus home-round home-glass home-close">
      <X size={20} aria-hidden /></button>
  </dialog>;
}
