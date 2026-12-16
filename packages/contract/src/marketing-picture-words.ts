// Words that a picture of a website carries (LEDGER 4kp, 4ku): the
// words a visitor reads or clicks are live text in code, so a picture
// holds only decorative words, and each one is checked for spelling.
import { z } from "zod";
import { text } from "./primitives";

/** The fields every picture row has for the words inside the picture. */
export const marketingPictureWords = {
  words: z.array(text(1, 80)).max(20),
  spellingChecked: z.boolean(),
};

/** A row's words: every word of the picture was checked for spelling. */
export function checkPictureWords(
  row: { words: string[]; spellingChecked: boolean },
  at: (string | number)[], ctx: z.RefinementCtx,
) {
  if (row.words.length > 0 && !row.spellingChecked) {
    ctx.addIssue({ code: "custom", path: ["body", ...at, "spellingChecked"],
      message: "every word in a picture is checked for spelling" });
  }
}
