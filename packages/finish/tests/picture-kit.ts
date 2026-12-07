// Made-up pictures for the picture proof: a poster of a made-up
// bakery in the brand's own colours, drawn by ffmpeg at any shape, so
// that a layout is a drawing of its own and not a crop. Nothing here
// belongs to a real client.
import { execFileSync } from "node:child_process";

export const BRAND = [
  { name: "ground", hex: "#0B6E4F" }, { name: "band", hex: "#F2E8CF" },
  { name: "accent", hex: "#BC4B2A" },
];
const FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";

/** A poster at a size: a green ground, a cream band, a terracotta
 * block and two lines of white text with sharp edges. */
export function poster(file: string, w: number, h: number) {
  const u = Math.min(w, h);
  const band = `drawbox=x=0:y=ih*0.62:w=iw:h=ih*0.2:color=0xF2E8CF:t=fill`;
  const block = `drawbox=x=iw*0.08:y=ih*0.1:w=${Math.round(u * 0.3)}:`
    + `h=${Math.round(u * 0.3)}:color=0xBC4B2A:t=fill`;
  const text = (t: string, y: string, size: number, c: string) =>
    `drawtext=fontfile=${FONT}:text='${t}':fontsize=${Math.round(
      size * u)}:fontcolor=${c}:x=(w-text_w)/2:y=${y}`;
  const vf = [band, block,
    text("FRESH LOAVES", "h*0.66", 0.075, "0x0B6E4F"),
    text("AT SEVEN EVERY MORNING", "h*0.74", 0.04, "0x0B6E4F"),
    text("RIMAL BAKERY", "h*0.4", 0.06, "white")].join(",");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    `color=c=0x0B6E4F:s=${w}x${h}:d=1`, "-vf", vf, "-frames:v", "1",
    "-pix_fmt", "rgb24", file]);
}
