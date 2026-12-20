// The real frame source: every frame drawn by the shader-library look
// renderer in headless Chromium (software WebGL2). Read-only use of the
// library's own page and looks table.
import looks from "../../shader-library/src/looks/looks.json" with
  { type: "json" };
import { openLooks } from "../../shader-library/live/looks-bundle";
import type { FrameSource } from "../src/index";

type Row = { id: string };
const rows = looks as Row[];
export const hasLook = (id: string) => rows.some((r) => r.id === id);
export const lookIds = () => rows.map((r) => r.id);

export async function openSource(): Promise<{ source: FrameSource;
  close: () => Promise<void> }> {
  const { browser, frame } = await openLooks();
  const source: FrameSource = async (shot, set, t, w, h, mime) => {
    const row = rows.find((r) => r.id === shot.look);
    if (!row) throw new Error(`no such look: ${shot.look}`);
    return frame(row, set, t, w, h, mime);
  };
  return { source, close: () => browser.close() };
}
