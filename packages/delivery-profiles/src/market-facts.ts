// A short way to say where a figure comes from, for the display rows.
import type { Fact } from "./types";

/** Facts that all come from one page: path names, one source. */
export const FX = (src: string, ...paths: string[]) =>
  Object.fromEntries(paths.map((k): [string, Fact] =>
    [k, { status: "published", src }]));
