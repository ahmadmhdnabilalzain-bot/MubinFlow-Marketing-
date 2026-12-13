// Hand the result to vector-kit: its clean-up, then it is ready for
// the small-size check and renders there.
import { cleanSvg } from "@payroll/marketing-vector-kit";
import { vectorise, type Options, type Result } from "./index";

export function vectoriseForKit(png: Buffer, o: Options = {}): Result {
  const r = vectorise(png, o);
  return { svg: cleanSvg(r.svg), report: r.report };
}
