// Every line of the rendered pages stays within 80 characters (repo
// rule). A space in HTML may always become a newline, so long lines
// are broken at a space. Shared by scripts/render.mjs and the SEO and
// GEO stage (tools/lib/seo-geo-stage.mjs), so both see the same file.
export function wrap(html, max = 80) {
  return html.split("\n").map((line) => {
    const out = [];
    let rest = line;
    while (rest.length > max) {
      let at = rest.lastIndexOf(" ", max);
      if (at < 1) at = rest.indexOf(" ", max);
      if (at < 1) break;
      out.push(rest.slice(0, at));
      rest = rest.slice(at + 1);
    }
    out.push(rest);
    return out.join("\n");
  }).join("\n");
}
