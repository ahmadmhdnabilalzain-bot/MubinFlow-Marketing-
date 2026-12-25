// A small site the tests serve from themselves: no live web.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

const words = (n: number) => Array.from({ length: n }, (_, i) =>
  `word${i}`).join(" ");

export function pdfBytes(text: string): Buffer {
  const stream = `BT /F1 18 Tf 20 100 Td (${text}) Tj ET`;
  const objs = ["<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] "
    + "/Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  let out = "%PDF-1.4\n";
  const at: number[] = [];
  objs.forEach((o, i) => { at.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
    + at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")
    + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\n`
    + `startxref\n${x}\n%%EOF`;
  return Buffer.from(out, "latin1");
}

const page = (title: string, body: string) => `<!doctype html>
<html lang="en"><head><title>${title}</title>
<meta name="author" content="A. Writer"></head>
<body><nav><a href="/">Home</a></nav><article><h1>${title}</h1>
${body}</article></body></html>`;

export const hits: string[] = [];

export async function site(): Promise<{ server: Server; base: string }> {
  const server = createServer((req, res) => {
    const p = req.url ?? "/";
    hits.push(p);
    const ok = (t: string, b: string | Buffer, s = 200) => {
      res.writeHead(s, { "content-type": t }); res.end(b); };
    const base = `http://127.0.0.1:${(server.address() as AddressInfo)
      .port}`;
    const md = "# Index\n\n- [A](https://x.test/a.md)\n";
    if (p === "/page.md") return ok("text/markdown", md);
    if (p === "/llms.txt") return ok("text/plain; charset=utf-8", md);
    if (p === "/robots.txt") return ok("text/plain",
      `User-agent: *\nDisallow: /private\nSitemap: ${base}/sm.xml\n`);
    if (p === "/sm.xml") return ok("application/xml",
      `<sitemapindex><sitemap><loc>${base}/sm1.xml</loc></sitemap>`
      + "</sitemapindex>");
    if (p === "/sm1.xml") return ok("application/xml", "<urlset>"
      + ["a", "b", "pricing"].map((x) => `<url><loc>${base}/${x}</loc>`
      + "</url>").join("") + "</urlset>");
    if (p === "/article") return ok("text/html", page("The Article",
      `<p>${words(120)}</p><table><tr><th>A</th><th>B</th></tr>`
      + "<tr><td>1</td><td>2</td></tr></table>"
      + "<script>alert('x')</script>"
      + "<a href=\"/a\">a page</a><img src=\"/i.png\">"));
    if (p === "/spa") return ok("text/html", "<!doctype html><html>"
      + "<head><title>Shell</title></head><body><div id=\"root\">"
      + "</div><script>document.getElementById('root').innerHTML="
      + `'<article><h1>Made by script</h1><p>${words(120)}</p>`
      + "</article>';</script></body></html>");
    if (p === "/file.pdf") return ok("application/pdf",
      pdfBytes("Hello from a PDF"));
    if (p === "/private") return ok("text/html", page("Secret",
      `<p>${words(100)}</p>`));
    if (p === "/members") return ok("text/html", "forbidden", 403);
    if (p === "/login-spa") return ok("text/html", "<html><body><div "
      + "id=\"root\"></div><script>document.getElementById('root')"
      + ".innerHTML='<form><input type=password></form>'</script>"
      + "</body></html>");
    if (p === "/big") return ok("text/html", "<html><body><p>"
      + "x ".repeat(3_500_000) + "</p></body></html>");
    const m = /^\/(c\d+)$/.exec(p);
    if (m || p === "/c") {
      const n = m ? Number(m[1]!.slice(1)) : 0;
      return ok("text/html", page(`Crawl ${n}`, `<p>${words(80)}</p>`
        + [1, 2].map((k) => `<a href="/c${n * 2 + k}">next</a>`).join("")
        + "<a href=\"/private\">hidden</a><a href=\"/logout\">out</a>"));
    }
    return ok("text/html", page(p, `<p>${words(80)}</p>`));
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  return { server, base: `http://127.0.0.1:${(server.address() as
    AddressInfo).port}` };
}
