// Motion's scroll(), reduced to one call: progress 0..1 of an element
// across the viewport ("cover") or through a tall pinned section
// ("contain"), the same two ranges the native timelines use.
import { scroll } from "motion";

export type RangeName = "cover" | "contain";

const OFFSETS: Record<RangeName, [string, string]> = {
  cover: ["start end", "end start"],
  contain: ["start start", "end end"],
};

export function scrollTrack(target: HTMLElement, range: RangeName,
  cb: (p: number) => void): () => void {
  return scroll((p: number) => cb(p), {
    target, offset: OFFSETS[range] as never,
  });
}
