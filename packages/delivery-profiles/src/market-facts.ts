// Short ways to say where a figure comes from, for the new rows.
import type { Fact } from "./types";

export { np, own, pub, tp } from "./facts";

/** Facts that all come from one page: path names, one source. */
export const FX = (src: string, ...paths: string[]) =>
  Object.fromEntries(paths.map((k): [string, Fact] =>
    [k, { status: "published", src }]));

/** The note every unsure row carries. */
export const CONFIRM = "confirm with the platform";
