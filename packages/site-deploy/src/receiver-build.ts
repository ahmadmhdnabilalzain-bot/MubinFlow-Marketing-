// A site hosted anywhere but our own Cloudflare has no server part of
// its own, so its forms post to our receiver instead: the delivered
// copy's form addresses are made whole and its content policy allows
// that one origin. The build that was approved is not changed.
import type { SiteFile } from "./adapter";

const ACTION = /(\saction=")\/api\/forms\/([A-Za-z0-9_-]+)(")/g;
const POLICY = /\.(html?|htaccess)$|(^|\/)(_headers|vercel\.json)$/i;

export type Receiver = {
  /** Our application's public address, with any base path. */
  base: string;
  /** The name the receiver knows this site by. */
  site: string;
};

export const receiverAction = (r: Receiver, id: string): string =>
  `${r.base.replace(/\/$/, "")}/forms/${r.site}/${id}`;

/** The form ids the pages post to on their own host. */
export function localFormIds(files: SiteFile[]): string[] {
  const ids = files.filter((f) => /\.html?$/i.test(f.path))
    .flatMap((f) => [...new TextDecoder().decode(f.bytes)
      .matchAll(ACTION)].map((m) => m[2]!));
  return [...new Set(ids)];
}

function rewrite(text: string, r: Receiver): string {
  const origin = new URL(r.base).origin;
  return text.replace(ACTION, (_m, a: string, id: string, z: string) =>
    `${a}${receiverAction(r, id)}${z}`)
    .replace(/(form-action|connect-src) 'self'/g, `$1 'self' ${origin}`);
}

/** The files with their forms sent to the receiver; the same files when
 * no page posts a form to its own host. */
export function receiverFiles(files: SiteFile[], r: Receiver): SiteFile[] {
  if (!localFormIds(files).length) return files;
  return files.map((f) => {
    if (!POLICY.test(f.path)) return f;
    const was = new TextDecoder().decode(f.bytes);
    const now = rewrite(was, r);
    return now === was ? f
      : { ...f, bytes: new TextEncoder().encode(now) };
  });
}
