// Face test media made on the fly: nothing is kept in git. The one face
// is the committed portrait; the other is a public-domain NASA photo
// that scikit-image ships (a test-only dependency).
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pythonPath } from "../src";
import { ff } from "./media";

export const PORTRAIT = resolve(__dirname,
  "../../../lab/cap-map/video-a/portrait.png");

export const MODELS = process.env["VIDEO_TOOLS_FACE_MODELS"] ??
  join(homedir(), ".cache/video-tools/faces");

/** True when OpenCV, scikit-image and both models are in place. */
export function facesReady(): boolean {
  const py = spawnSync(pythonPath(), ["-c", "import cv2, skimage.data"]);
  return py.status === 0 && existsSync(PORTRAIT) &&
    ["yunet.onnx", "sface.onnx"].every((m) =>
      existsSync(join(MODELS, m)));
}

/** The second, different face, written as a PNG. */
export function otherFace(path: string): string {
  execFileSync(pythonPath(), ["-c",
    "import sys, skimage.data as d, skimage.io as io;" +
    "io.imsave(sys.argv[1], d.astronaut())", path]);
  return path;
}

/** Two seconds of a still, with a lighting filter applied. */
export function stillClip(path: string, image: string,
  filter: string): string {
  ff(["-loop", "1", "-framerate", "24", "-i", image, "-t", "2",
    "-vf", `scale=640:-2,${filter},format=yuv420p`, path]);
  return path;
}
