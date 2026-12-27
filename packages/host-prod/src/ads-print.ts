// The print of a kept file's bytes as they are now.
import { createHash } from "node:crypto";
import type { ProdHost } from "./build";

export const mediaPrintOf = (h: ProdHost) => async (client: string,
  file: string) => {
  const f = await h.ports.files.read(client, file);
  return f.ok ? createHash("sha256").update(f.bytes).digest("hex")
    : undefined;
};
