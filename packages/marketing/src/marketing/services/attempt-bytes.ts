// Another file reference with the same bytes is not another picture.
import { sha256Of } from "./asset-derived";
import type { MakeAttempt } from "./make-attempts";
import type { MarketingToolEnv } from "./toolhost-types";

/** Whether the new file holds bytes no earlier attempt of the asset
 * did. A file that cannot be read proves nothing. */
export async function marketingNewBytes(env: MarketingToolEnv, a: MakeAttempt,
  before: readonly MakeAttempt[]): Promise<boolean> {
  const sum = async (ref: string) => {
    const r = await env.ports.files.read(env.run.client, ref);
    return r.ok ? sha256Of(r.bytes) : null;
  };
  const made = a.file ? await sum(a.file) : null;
  if (made === null) return false;
  for (const x of before) {
    if (x.asset !== a.asset || !x.file) continue;
    const had = await sum(x.file);
    if (had === null || had === made) return false;
  }
  return true;
}
