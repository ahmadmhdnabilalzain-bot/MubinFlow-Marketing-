// A talk is answered, ruled or confirmed only in a seat's own words.
// The words come with the call the seat already makes; a call that
// brings none is refused and made once more, and then the talk is left
// as it stands. Code writes nothing in their place.
export async function ownWords<T>(call: () => Promise<T>,
  words: (got: T) => string, who: string): Promise<T> {
  for (let go = 0; go < 2; go++) {
    const got = await call();
    if (words(got).trim()) return got;
  }
  throw new Error(`${who} gave no words of its own`);
}

/** A side of a talk with no words of its own is a silent one: no try is
 * counted against the work (the runner's `noAnswer`). */
export const mute = (who: string) => Object.assign(
  new Error(`${who} gave no words of its own`), { noAnswer: true });
