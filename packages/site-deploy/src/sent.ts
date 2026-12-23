// The way back on a host we reach as files, by one rule: we write over
// or remove only what is provably what we ourselves last put there, or
// is already as it should be. Anything else stops and changes nothing;
// "restored" is said only after the live files are read back.
import { createHash } from "node:crypto";
import type { Backup, SiteFile } from "./adapter";
import { HostError } from "./adapter";

export const shaOf = (bytes: Uint8Array): string =>
  createHash("sha256").update(bytes).digest("hex");

export const sentOf = (files: SiteFile[]): Record<string, string> =>
  Object.fromEntries(files.map((f) => [f.path, shaOf(f.bytes)]));

/** What the host holds at a path now. */
export type Live = {
  /** The bytes there, or null when the host shows nothing there. */
  read(path: string): Promise<Uint8Array | null>;
  stamp(path: string): string | undefined;
  write(path: string, bytes: Uint8Array): Promise<void>;
  remove(path: string): Promise<void>;
};

/** "done": as before the publish. "ours": what we sent, to be taken
 * back. "lost": ours, and we hold no copy. "theirs": anything else. */
type State = "done" | "ours" | "lost" | "theirs";

function judge(b: Backup, path: string, live: Live) {
  const was = b.files.find((f) => f.path === path);
  const absent = b.absent?.includes(path) ?? false;
  return async (): Promise<State> => {
    const now = await live.read(path);
    const sha = now && shaOf(now);
    if (was && sha === shaOf(was.bytes)) return "done";
    if (absent && now === null) return "done";
    const uncopied = !was && !absent;
    // one we could not copy and never reached still has its old date
    if (uncopied && b.stamps?.[path]
      && live.stamp(path) === b.stamps[path]) return "done";
    if (sha !== b.sent![path]) return "theirs";
    return uncopied ? "lost" : "ours";
  };
}

const not = (why: string, paths: string[]) =>
  new HostError("not-restored", `${why}: ${paths.join(", ")}`, paths);

export async function restoreSent(b: Backup, live: Live): Promise<void> {
  const paths = Object.keys(b.sent ?? {});
  const states = new Map<string, State>();
  for (const p of paths) states.set(p, await judge(b, p, live)());
  const of = (s: State) => paths.filter((p) => states.get(p) === s);
  if (of("theirs").length) throw not("changed since we put our copy "
    + "there, so nothing was written over", of("theirs"));
  for (const p of of("ours").reverse()) {
    // asked again just before: someone may be at work on the site
    const still = await judge(b, p, live)();
    if (still === "done") continue;
    if (still !== "ours") throw not("changed while we were putting the "
      + "site back, so we stopped", [p]);
    const was = b.files.find((f) => f.path === p);
    if (was) await live.write(p, was.bytes);
    else await live.remove(p);
  }
  const left: string[] = [];
  for (const p of paths) {
    if (await judge(b, p, live)() !== "done") left.push(p);
  }
  if (left.length) throw not("still as we published it, not as it was "
    + "before", left);
}
