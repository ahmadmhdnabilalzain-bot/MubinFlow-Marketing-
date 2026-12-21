// Page script for the lab page and the browser test. Mounts the grid
// and exposes a small handle so a test can read the picture.
import { detectEnv } from "../../capabilities";
import { mountWebcamGrid, type WebcamGrid } from "./index";

const lang = new URLSearchParams(location.search).get("lang") === "ar" ?
  "ar" : "en";
document.documentElement.lang = lang;
document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
document.getElementById("title")!.textContent = lang === "ar" ?
  "شبكة الكاميرا" : "Camera grid";
const grid: WebcamGrid = mountWebcamGrid(
  document.getElementById("host")!, { env: detectEnv(), lang });

function hash(): number {
  const c = grid.canvas;
  const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
  let h = 2166136261;
  for (let i = 0; i < d.length; i += 7) h = Math.imul(h ^ d[i]!, 16777619);
  return h >>> 0;
}
(window as unknown as Record<string, unknown>)["__wcg"] = {
  hash, state: () => grid.state(), frames: () => grid.frames() };
