// Arabic that was drawn has to be read back before it is delivered: with
// no reader, or a reader that fails, the delivery stops and says so.
import { isArabic } from "./readback";
import { Stop, type Ctx } from "./run";

export const UNREAD = "Arabic text was drawn and could not be read back";
const FIX = "install the Arabic reader on this machine (pnpm --filter "
  + "./packages/arabic-check data), or have a person read the file named "
  + "before it is sent";

/** Runs the read-back of what was drawn; `run` is skipped only when
 * there is no reader and nothing drawn is Arabic. */
export async function readingDrawn(c: Ctx, drawn: readonly string[],
  file: string, run: () => Promise<void>): Promise<void> {
  const arabic = drawn.some(isArabic);
  if (!c.seams.ocr) {
    if (!arabic) return;
    throw new Stop("text", `${UNREAD}: no reader is installed`, [FIX],
      null, file);
  }
  try {
    await run();
  } catch (e) {
    if (e instanceof Stop || !arabic) throw e;
    throw new Stop("text", `${UNREAD}: the reader failed `
      + `(${(e as Error).message})`, [FIX], null, file);
  }
}
