// What every adapter gets: one host element on the test page, the
// block's default props, and an env that says if the visitor asked for
// less motion. An adapter mounts the block as the page would and
// returns a note (the form or state the block reports) and a cleanup.
import type { Env } from "@rt/capabilities";

export interface Ctx {
  host: HTMLElement;
  env: Env;
  reduced: boolean;
  // Defaults of the descriptor's props schema, with asset paths
  // pointed at the fixtures the live script serves.
  p: Record<string, any>;
}
export interface Done { note?: string; dispose?: () => void }
export type Adapter = (c: Ctx) => Promise<Done | void> | Done | void;

export const FX = {
  glb: "/fx/box.glb", clip: "/fx/clip.glb", explode: "/fx/explode.glb",
  phone: "/fx/phone.glb", shatter: "/fx/shatter.glb",
  poster: "/fx/poster.svg", webm: "/fx/loop.webm", mp4: "/fx/loop.mp4",
  hls: "/fx/film/",
};

// Evidence a block drew something that is gone by the time the page is
// read (an intro strip that ends): the text seen while it was up.
export const mark = (text: string) => {
  (window as any).__seen = text;
};

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
