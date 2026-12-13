// Builds that take many seconds are made once per test file and shared,
// so a test does not pay for the same kit twice and a busy machine has
// less to slow down. The build is the same; only the repeat is dropped.
import { buildKitFull, type FullKit } from "../src";
import { sidra } from "./brands";

const made = new Map<string, Promise<FullKit>>();

/** The full kit of `raw`, built on first ask and kept for the file. */
export function fullKit(key: string, raw: unknown,
  opts: Parameters<typeof buildKitFull>[1] = {}): Promise<FullKit> {
  let p = made.get(key);
  if (!p) { p = buildKitFull(raw, opts); made.set(key, p); }
  return p;
}

/** The full kit of the Sidra test brand with the default profile. */
export const plainKit = () => fullKit("sidra", sidra);
