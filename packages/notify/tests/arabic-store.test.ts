// LEDGER 4me: the words of the notices live in the client Arabic store.
// The Arabic is shown once the group `notices` has its gate record; until
// then the client reads the English in its place.
import { describe, expect, it } from "vitest";
import { clientGroupShown } from "../../../org/client-arabic/lines";
import { KINDS, notificationFor, uiWords } from "../src/words";

const LETTERS = /[\u0600-\u06FF]/;

describe("4me: the notices wait for their gate record", () => {
  it("every notice reads the English until the group is gated", () => {
    for (const k of KINDS) {
      const [en, ar] = [notificationFor(k, "en"), notificationFor(k, "ar")];
      expect(LETTERS.test(en.title + en.body)).toBe(false);
      if (clientGroupShown("notices.x")) {
        expect(LETTERS.test(ar.title + ar.body)).toBe(true);
      } else {
        expect([ar.title, ar.body]).toEqual([en.title, en.body]);
      }
    }
  });
  it("the bell words follow the same rule", () => {
    const [en, ar] = [uiWords("en"), uiWords("ar")];
    expect(en.unread(3)).toBe("3 unread");
    if (clientGroupShown("notices.x")) {
      expect(LETTERS.test(ar.ask + ar.unread(3))).toBe(true);
    } else expect(ar.ask).toBe(en.ask);
  });
});
