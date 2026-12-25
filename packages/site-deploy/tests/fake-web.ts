// How a web server with mod_rewrite shows a site kept in memory: the
// client's files, and our block where their `.htaccess` holds one.
export type Shown = { status: number; body?: Buffer;
  headers?: Record<string, string> };

export type Asked = { rewrites: boolean; origin: string; blind: boolean;
  /** The client's own redirects, in their rules. */
  force: { https: boolean; bare: boolean } };

/** Where the client's own rules send this request, if anywhere. */
function theirRedirect(asked: Asked, path: string): Shown | null {
  const to = new URL(path, asked.origin);
  if (asked.force.https) to.protocol = "https:";
  if (asked.force.bare) to.host = to.host.replace(/^www\./, "");
  return to.origin === asked.origin ? null
    : { status: 301, headers: { location: to.href } };
}

export function serve(disk: Map<string, Buffer>, root: string,
  path: string, asked: Asked): Shown {
  const { rewrites } = asked;
  const url = new URL(asked.origin);
  const get = (p: string) => disk.get(`${root}/${p}`);
  const file = (p: string): Shown => {
    const got = get(p === "" || p.endsWith("/") ? `${p}index.html` : p);
    return got ? { status: 200, body: got } : { status: 404 };
  };
  const rules = get(".htaccess")?.toString("latin1") ?? "";
  const at = decodeURIComponent(path.slice(1));
  const inFolder = /^(mf-[a-z0-9]{16})\/mf-(probe|tell)$/.exec(at);
  if (inFolder && rewrites) {
    const s = asked.blind ? "http" : url.protocol.slice(0, -1);
    return inFolder[2] === "probe" ? file(`${inFolder[1]}/mf-marker.txt`)
      : { status: 302, headers: { location: `/${inFolder[1]}/mf-marker.txt`
        + `?s=${s}&h=${url.hostname}` } };
  }
  // a broken-off block is a broken file: the server refuses the site
  if (/^# BEGIN MubinFlow /m.test(rules)
    && !/^# END MubinFlow/m.test(rules)) return { status: 500 };
  const block = /^# BEGIN MubinFlow (\S+)\r?\n([\s\S]*?)^# END MubinFlow/m
    .exec(rules);
  const theirs = () => theirRedirect(asked, path) ?? file(at);
  if (/^mf-[a-z0-9]{16}\//.test(at)) return file(at);
  if (!block || !rewrites) return theirs();
  // the forms our block steps aside from, for their own rules to answer
  const skip = /RewriteCond %\{ENV:mfs\}:\/\/%\{HTTP_HOST\} \^\((.*)\)\$/
    .exec(block[2]!)?.[1]!.replace(/\\/g, "").split("|") ?? [];
  const seen = `${asked.blind ? "http" : url.protocol.slice(0, -1)}://${
    url.hostname}`;
  if (skip.includes(seen)) return theirs();
  const [, name, body] = block;
  for (const r of body!.matchAll(
    /^RewriteRule \^(\S*?)\$ (\S+) \[R=(\d+),L\]$/gm)) {
    if (r[1]!.replace(/\\(.)/g, "$1") === at && !r[1]!.startsWith("((")
      && !r[1]!.startsWith("(?")) return { status: Number(r[3]),
      headers: { location: r[2]!.replace("%{ENV:mfs}", asked.blind
        ? "http" : url.protocol.slice(0, -1))
        .replace("%{HTTP_HOST}", url.hostname) } };
  }
  if (at.split("/").some((p) => p.startsWith("."))) return theirs();
  if (at && !at.endsWith("/")) {
    if (get(`${name}/${at}`)) return file(`${name}/${at}`);
    if (get(`${name}/${at}/index.html`)) return { status: 301,
      headers: { location: `/${at}/` } };
  } else if (get(`${name}/${at}index.html`)) return file(`${name}/${at}`);
  return theirs();
}
