// The pictures a tool makes reach the model as images, in the pilot and
// in the production host alike: this is the one implementation.
import type {
  MarketingFiles, MarketingToolHost, MarketingToolRun,
} from "@payroll/marketing/marketing";
import { PICTURE_TOOLS, sourcesOf } from "./collect";
import { convert, type Options } from "./convert";

export { LIMITS, type Limits } from "./limits";
export { sizeOf } from "./dims";
export { PICTURE_TOOLS, sourcesOf, typeOf } from "./collect";
export { convert, type Image, type Report, type Options } from "./convert";
export { ffmpegScaler, type Scaler } from "./scale";

type Hostable = { forRun(run: MarketingToolRun): MarketingToolHost };

/** The tool host, with the pictures of each tool that makes them
 * listed as `images` and the account of the rest as `imageReport`. */
export function withPictures(tools: Hostable, files: MarketingFiles,
  folder: string, o: Options = {}): Hostable {
  return { forRun: (run) => {
    const inner = tools.forRun(run);
    return { call: async (name, input) => {
      const r = await inner.call(name, input);
      if (!r.ok || !PICTURE_TOOLS.includes(name)) return r;
      const sources = sourcesOf(name, r.output);
      if (sources.length === 0) return r;
      const { images, report } = await convert(files, folder, run.client,
        sources, o);
      return { ...r, output: { ...(r.output as object), images,
        imageReport: report } };
    } };
  } };
}

/** The pictures of the chat agent's own looks, as images (5dq). */
export function chatPictures(files: MarketingFiles, folder: string,
  o: Options = {}) {
  return async (client: string, refs: readonly string[]) =>
    (await convert(files, folder, client,
      refs.map((ref) => ({ ref, strict: true })), o)).images;
}
