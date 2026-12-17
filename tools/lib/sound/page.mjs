// The waveform page of a pack: one card per sound, cover and player.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function packPage(kind, rows, palette) {
  const hex = (c) => `rgb(${c.join(",")})`;
  const cards = rows.map((r) => `<figure><img src="${r.slug}.png" `
    + `alt="Waveform of ${esc(r.slug)}" width="240" height="80">`
    + `<figcaption>${esc(r.slug)}<small>${r.seconds.toFixed(2)} s, `
    + `${r.lufs} LUFS</small></figcaption>`
    + `<audio controls preload="none" src="${r.slug}.mp3"></audio>`
    + "</figure>").join("\n");
  return `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(kind)} sounds</title>
<style>
body{margin:0;padding:16px;background:${hex(palette.ink)};
color:${hex(palette.paper)};font:16px system-ui,sans-serif}
main{display:grid;gap:12px;grid-template-columns:
repeat(auto-fill,minmax(240px,1fr))}
figure{margin:0;background:${hex(palette.ink2)};padding:8px}
img{width:100%;height:auto}
small{display:block;color:${hex(palette.paper)};opacity:.7}
audio{width:100%}
</style></head><body><h1>${esc(kind)}: ${rows.length} sounds</h1>
<main>
${cards}
</main></body></html>
`;
}
