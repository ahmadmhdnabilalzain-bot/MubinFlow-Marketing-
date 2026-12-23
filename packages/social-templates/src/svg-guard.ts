// A logo or wordmark SVG is judged by the one filter both renderers
// use (motion-html's).
import { svgFault } from "@payroll/marketing-motion-html/svg-guard";

export function safeSvg(svg: string): string {
  const fault = svgFault(svg);
  if (fault) throw new Error(`brand: the logo SVG ${fault}`);
  return svg;
}
