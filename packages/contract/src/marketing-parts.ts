// What is too long for one answer is read in numbered parts, never cut:
// the text is kept as it was at part 1, so later parts never shift.

export type MarketingPart = { text: string; part: number; parts: number };

const kept = new WeakMap<object, Map<string, string[]>>();

/** `text` in pieces of at most `room`, broken after a line or a word
 * where one is near; joined they are `text`. */
function split(text: string, room: number): string[] {
  const out: string[] = [];
  let at = 0;
  while (text.length - at > room) {
    const window = text.slice(at, at + room);
    const after = Math.max(window.lastIndexOf("\n"),
      window.lastIndexOf(" ")) + 1;
    const take = after > room / 2 ? after : room;
    out.push(text.slice(at, at + take));
    at += take;
  }
  return [...out, text.slice(at)];
}

/** Keeps `text` for `owner` under `key` and gives its first part. */
export function marketingFirstPart(owner: object, key: string, text: string,
  room: number): MarketingPart {
  const all = split(text, room);
  const mine = kept.get(owner) ?? new Map<string, string[]>();
  kept.set(owner, mine.set(key, all));
  return { text: all[0]!, part: 1, parts: all.length };
}

/** Part `part` of what is kept; null where there is none. */
export function marketingNextPart(owner: object, key: string,
  part: number): MarketingPart | null {
  const all = kept.get(owner)?.get(key);
  const text = all?.[part - 1];
  return text === undefined ? null : { text, part, parts: all!.length };
}
