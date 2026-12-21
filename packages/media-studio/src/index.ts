// Media on the studio: the Media port's `renderPiece` and `analyse`,
// made on the studio's scene, composition and shot routes. A render
// made here costs nothing to buy; `generate` stays not-connected.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  marketingOk, marketingRefuse, type MarketingMedia,
} from "@payroll/marketing/marketing";
import { analyseFile } from "./analyse";
import { renderPiece } from "./render";
import type { StudioMediaOptions } from "./types";

export type { StudioLimits, StudioMediaOptions } from "./types";

const no = (what: string) => marketingRefuse("not-connected",
  `${what} is not made on the studio`);

/** The Media port, made on the studio. */
export function createStudioMedia(o: StudioMediaOptions): MarketingMedia {
  return {
    renderPiece: (client, request) => renderPiece(o, client, request),
    analyse: async (client, ref) => {
      return withLocal(o, client, ref);
    },
    estimate: async () => marketingOk({ estimate: 0 }),
    generate: async () => no("generation"),
    render: async () => no("lettering"),
  };
}

async function withLocal(o: StudioMediaOptions, client: string,
  ref: string) {
  const dir = fs.mkdtempSync(path.join(o.workRoot ?? os.tmpdir(),
    "media-studio-"));
  try {
    const file = path.join(dir, `file.${ref.split(".").pop() ?? "bin"}`);
    // Written to the folder in pieces: a film is never held whole.
    const got = await o.files.readToFile(client, ref, file);
    if (!got.ok) return marketingRefuse(got.code === "client-mismatch"
      ? "client-mismatch" : "not-found", got.message);
    return await analyseFile(o, client, ref, file);
  } catch {
    return marketingRefuse("invalid-input", "the file could not be "
      + "measured: FFmpeg did not read it");
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
export { runpodShotEngine, runpodShotGuard } from "./runpod-shot";
export type { RunpodShotConfig } from "./runpod-shot";
export { retime, withoutAnchors } from "./retime";
export type {
  LineTiming, RetimeChange, RetimeResult,
} from "./retime";
