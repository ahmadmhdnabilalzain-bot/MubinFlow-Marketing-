// The client's own ad files, handed in as a client hands them: the
// bytes are stored as the browser's send stores them, then taken by the
// upload route's own step, which records and judges them.
import path from "node:path";
import { vi } from "vitest";
import { keepAdFile } from "../../apps/web/src/server/ad-file";
import type { HostKit } from "../../apps/web/src/server/kit";
import { adFileBytes } from "../../packages/host-prod/tests/ads-files-kit";
import type { World } from "./world";

const WEB = path.resolve(import.meta.dirname, "../../apps/web");

/** A tall film and a tall picture, for the platforms ticked. */
export async function handInAdFiles(w: World, client: string,
  platforms: readonly string[]) {
  const { mp4, png } = adFileBytes();
  // the route's step finds the host's files from the web app's folder
  const cwd = vi.spyOn(process, "cwd").mockReturnValue(WEB);
  try {
    for (const [extension, bytes] of [["mp4", mp4], ["png", png]] as const) {
      const put = await w.h.ports.files.put(client, { purpose: "media",
        extension, bytes });
      if (!put.ok) throw new Error(put.message);
      const kept = await keepAdFile({ ports: w.h.ports } as HostKit, client,
        put.ref, platforms);
      if (!kept.ok) throw new Error(kept.why);
    }
  } finally {
    cwd.mockRestore();
  }
}
