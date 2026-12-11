// The page scripts, read from the files that the tests also read.
import fs from "node:fs";

const dir = new URL("./runtime/", import.meta.url);
const read = (n: string) => fs.readFileSync(new URL(n, dir), "utf8");

/** One classic script for the page: loader, then scrub. */
export const runtimeSource = (): string =>
  `${read("frames.cjs")}\n${read("scrub.cjs")}`;

export const runtimeFiles = { frames: new URL("frames.cjs", dir),
  scrub: new URL("scrub.cjs", dir) };
