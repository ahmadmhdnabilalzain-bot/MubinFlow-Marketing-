// The way back on a host of files: our block out of their file as it is
// now, or the block of the release that was live before this one.
import { HostError } from "../adapter";
import { withBlock } from "./block";
import { look, ours, type Folder, type Seen } from "./look";
import { Lost, mendHalf, replace } from "./write";
import type { Outcome, Switching } from "./engine";

const why = (e: unknown) => e instanceof Error ? e.message : "a fault";

export const EMPTY: Outcome = { code: "stuck", held: true,
  why: "your .htaccess was emptied or cut short by a write of ours and "
    + "could not be put back. The copy from before it is kept" };

export const inFile = (i: Switching, seen: Seen) =>
  i.state.folders?.find((f) => seen.names.includes(f.name));

/** Takes our block out of their file as it is now, or names the release
 * before. */
export async function wayBack(i: Switching): Promise<Outcome> {
  const out = await takeOut(i);
  i.save();
  return out;
}

const gone = (i: Switching, keep: number) => {
  delete i.state.unproved;
  delete i.state.refused;
  delete i.state.backing;
  i.state.history = (i.state.history ?? []).slice(0, keep);
};

/** As `wayBack`, but the order's history is not saved: the caller saves
 * it together with what it records as live. */
export async function takeOut(i: Switching): Promise<Outcome> {
  try {
    const mended = await mendHalf(i);
    if (mended === "lost") return EMPTY;
    const seen = await look(i.site);
    if (seen.broken) return { code: "stuck", why: "the marks around our "
      + "block in your .htaccess are damaged, so it was left alone" };
    if (!seen.names.length) {
      const ourWay = i.state.backing?.to === "";
      gone(i, 0);
      if (ourWay) return { code: "put-back", now: "", why: "our lines were "
        + "taken out by a way back that stopped part way" };
      return { code: mended ? "put-back" : "nothing-changed", now: "",
        why: "our lines are not in your .htaccess" };
    }
    const on = inFile(i, seen);
    if (!on) return { code: "nothing-changed", why: "the lines of ours in "
      + "your .htaccess are from another publish, so they were left" };
    const h = i.state.history ?? [];
    const n = h.includes(on.name) ? h.indexOf(on.name) : h.length;
    // a run that stopped part way had already taken the later one out
    if (n < h.length - 1) {
      gone(i, n + 1);
      return { code: "put-back", now: on.name,
        why: "the release before is live" };
    }
    return await stepBack(i, on, h[n - 1], n);
  } catch (e) {
    return e instanceof Lost ? EMPTY : { code: "stuck", why: why(e),
      host: e instanceof HostError ? e.code : "host-error" };
  }
}

/** To the release named `to`, or with none, to their file without us.
 * What cannot be checked is not guessed at: nothing is written. */
async function stepBack(i: Switching, on: Folder, to: string | undefined,
  n: number): Promise<Outcome> {
  const f = i.state.folders?.find((x) => x.name === to);
  const block = to && f && await ours(i.site, f)
    ? (await i.copies.get(to))?.find((x) => x.path === "block")?.bytes
    : undefined;
  if (to && !block) return { code: "stuck", why: "the release before this "
    + "one can no longer be checked, so nothing was changed" };
  // on the order before the write, so that a later ask can say what it did
  i.state.backing = { to: to ?? "" };
  i.save();
  // a file that held only our lines goes; theirs stays as it is now
  let replaced = false;
  const switched = await replace(i, on.name, (rest, names) => {
    // their own file is there now: nothing of ours is put into it
    replaced = !names.includes(on.name);
    if (replaced) return undefined;
    return block ? withBlock(new TextDecoder().decode(block), rest)
      : !rest.length && i.state.created ? null : rest;
  });
  if (replaced) {
    gone(i, 0);
    return { code: "put-back", now: "", why: "your .htaccess was replaced "
      + "as we went back, so our lines are out of it and nothing was "
      + "written" };
  }
  if (!switched) {
    delete i.state.backing;
    return { code: "stuck", why: "your .htaccess did not take the change" };
  }
  gone(i, n);
  return { code: "put-back", now: to ?? "", why: to
    ? "the release before is live"
    : "our lines are out of your .htaccess" };
}
