// How a web server with mod_rewrite shows a site kept in memory: the
// client's files, and our block where their `.htaccess` holds one.
export type Shown = { status: number; body?: Buffer;
  headers?: Record<string, string> };

export function serve(disk: Map<string, Buffer>, root: string,
  path: string, rewrites: boolean): Shown {
  const get = (p: string) => disk.get(`${root}/${p}`);
  const file = (p: string): Shown => {
    const got = get(p === "" || p.endsWith("/") ? `${p}index.html` : p);
    return got ? { status: 200, body: got } : { status: 404 };
  };
  const rules = get(".htaccess")?.toString("latin1") ?? "";
  const at = decodeURIComponent(path.slice(1));
  const inFolder = /^(mf-[a-z0-9]{16})\/mf-probe$/.exec(at);
  if (inFolder && rewrites) return file(`${inFolder[1]}/mf-marker.txt`);
  // a broken-off block is a broken file: the server refuses the site
  if (/^# BEGIN MubinFlow /m.test(rules)
    && !/^# END MubinFlow/m.test(rules)) return { status: 500 };
  const block = /^# BEGIN MubinFlow (\S+)\r?\n([\s\S]*?)^# END MubinFlow/m
    .exec(rules);
  if (!block || !rewrites || /^mf-[a-z0-9]{16}\//.test(at)) return file(at);
  const [, name, body] = block;
  for (const r of body!.matchAll(
    /^RewriteRule \^(\S*?)\$ (\S+) \[R=(\d+),L\]$/gm)) {
    if (r[1]!.replace(/\\(.)/g, "$1") === at && !r[1]!.startsWith("((")
      && !r[1]!.startsWith("(?")) return { status: Number(r[3]),
      headers: { location: r[2]! } };
  }
  if (at.split("/").some((p) => p.startsWith("."))) return file(at);
  if (at && !at.endsWith("/")) {
    if (get(`${name}/${at}`)) return file(`${name}/${at}`);
    if (get(`${name}/${at}/index.html`)) return { status: 301,
      headers: { location: `/${at}/` } };
  } else if (get(`${name}/${at}index.html`)) return file(`${name}/${at}`);
  return file(at);
}
