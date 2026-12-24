// Draws the made-up files a rehearsal client "holds". A weak one is
// blurred and dark; a private one shows made-up names and figures.
import { chromium } from "playwright";
import type { FakeFile } from "./types";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function page(f: FakeFile): string {
  const style = f.kind === "weak"
    ? "filter:blur(9px) brightness(.25)" : "";
  const bg = f.kind === "photo" ? "linear-gradient(#e8d5b0,#9b6b43)"
    : "#fff";
  const extra = f.kind === "private" ? ["Fatima Al Mansoori 050 221 8834",
    "Invoice AED 48,200 - Omar Haddad"] : [];
  return `<body style="margin:0;width:1200px;height:800px;background:${bg
  };font:28px sans-serif;${style}"><h1 style="padding:30px">${
    esc(f.title)}</h1>${[...f.lines, ...extra].map((l) =>
    `<div style="margin:14px 30px;padding:22px;border:2px solid #ccc;`
    + `border-radius:12px">${esc(l)}</div>`).join("")}</body>`;
}

export async function drawFiles(files: FakeFile[]) {
  const out = new Map<string, Uint8Array>();
  if (files.length === 0) return out;
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1200, height: 800 } });
    for (const f of files) {
      await p.setContent(page(f));
      out.set(f.name, await p.screenshot());
    }
  } finally { await b.close(); }
  return out;
}
