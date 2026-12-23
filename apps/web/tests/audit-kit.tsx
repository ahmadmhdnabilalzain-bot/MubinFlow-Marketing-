// Small helpers shared by the audit tests: a rendered page as text.
import { prerender } from "react-dom/static";

export const html = async (el: unknown) => {
  const { prelude } = await prerender(el as React.ReactElement);
  return new Response(prelude as never).text();
};

export const form = (o: Record<string, string | string[]>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) {
    for (const x of [v].flat()) f.append(k, x);
  }
  return f;
};

/** `redirect` as Next raises it, so a test can read where it went. */
export class Went extends Error {
  constructor(readonly to: string) { super(`redirect ${to}`); }
}
export const went = async (p: Promise<unknown>) => {
  try { await p; } catch (e) {
    if (e instanceof Went) return e.to;
    throw e;
  }
  return null;
};
