// The source of a piece, read through Files as the tool host stores
// it: a JSON record of the route, the source text and further files.
import {
  MARKETING_RENDER_LIMITS, MarketingRenderFile, MarketingRenderRoute,
  type MarketingRenderRoute as Route,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingFiles,
} from "@payroll/marketing/marketing";
import { z } from "zod";

const L = MARKETING_RENDER_LIMITS;

const Stored = z.strictObject({
  route: MarketingRenderRoute,
  source: z.string().min(1).max(L.maxFileChars),
  files: z.array(MarketingRenderFile).max(L.maxFiles),
});

/** A source read back. */
export type Source = { route: Route; source: string;
  files: { path: string; text: string }[] };

/** Reads and checks a stored source for a client. */
export async function readSource(files: MarketingFiles, client: string,
  ref: string, route: Route) {
  const r = await files.read(client, ref);
  if (!r.ok) {
    return marketingRefuse(r.code === "not-found" ? "not-found"
      : r.code === "client-mismatch" ? "client-mismatch" : "invalid-input",
    `the source could not be read: ${r.message}`);
  }
  let parsed;
  try {
    parsed = Stored.safeParse(JSON.parse(new TextDecoder().decode(r.bytes)));
  } catch { parsed = null; }
  if (!parsed?.success) {
    return marketingRefuse("invalid-input", "the stored source is not in "
      + "the shape the tool host writes");
  }
  const s = parsed.data;
  const total = s.files.reduce((n, f) => n + f.text.length,
    s.source.length);
  if (s.route !== route || total > L.maxTotalChars) {
    return marketingRefuse("invalid-input", s.route !== route
      ? `the stored source is for the ${s.route} route, not ${route}`
      : `the source holds ${total} characters; at most ${L.maxTotalChars}`);
  }
  return marketingOk({ source: s as Source });
}
