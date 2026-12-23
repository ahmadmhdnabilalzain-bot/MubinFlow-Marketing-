// The client's own look on their public pages: name, colours and type
// from their brand sheet, a calm default without one. Only values that
// are safe inside a style sheet are taken.
import type { ProdHost } from "./build";

export type Look = { name: string; main: string; on: string;
  soft: string; font: string };

const CALM = "1F4E46", SOFT = "F6F5F1";
const HEX = /^[0-9A-F]{6}$/;
const FAMILY = /^[A-Za-z0-9 -]{1,60}$/;

/** Black or white words, whichever reads on the colour. */
export function onColour(hex: string): string {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const light = 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  return light > 0.179 ? "000000" : "FFFFFF";
}

type Sheet = { colour?: { colours?: { role: string; hex: string }[] };
  typography?: { families?: { script: string; family: string }[] } };

export function lookFrom(name: string, sheet: Sheet, lang: string): Look {
  const colours = sheet.colour?.colours ?? [];
  const main = colours.find((c) => c.role === "core"
    && HEX.test(c.hex))?.hex ?? CALM;
  const script = lang === "ar" ? "arabic" : "latin";
  const family = sheet.typography?.families?.find((f) =>
    f.script === script && FAMILY.test(f.family))?.family;
  return { name, main, on: onColour(main), soft: SOFT,
    font: `${family ? `"${family}",` : ""}system-ui,sans-serif` };
}

/** The newest brand sheet filed for the client. */
export async function lookOf(h: ProdHost, client: string, name: string,
  lang: string): Promise<Look> {
  const r = await h.ports.store.list(client, "document",
    (d: { envelope: { artifact: string } }) =>
      d.envelope.artifact === "brand-guidelines");
  const newest = !r.ok ? undefined : r.records.map((x) => x.record)
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
  return lookFrom(name, (newest?.body ?? {}) as Sheet, lang);
}

export const styleOf = (l: Look): string =>
  `:root{--main:#${l.main};--on:#${l.on};--soft:#${l.soft}}`
  + `body{font:16px/1.6 ${l.font};margin:0;background:var(--soft);`
  + "color:#1c1c1c}header{background:var(--main);color:var(--on)}"
  + "header,main{padding:1rem max(1rem,calc(50% - 22rem))}"
  + ".brand{margin:0;font-weight:700;font-size:1.25rem}"
  + "h1{line-height:1.25}label{display:block;margin:.75rem 0}"
  + "fieldset{border:0;padding:0;margin:0}"
  + ".goods{display:grid;gap:1rem;grid-template-columns:"
  + "repeat(auto-fill,minmax(14rem,1fr))}"
  + ".goods label,.slot,.sum{background:#fff;border:1px solid #d9d6cd;"
  + "border-radius:12px;padding:.75rem 1rem;margin:0}"
  + ".slot{display:flex;align-items:center;gap:.75rem;min-height:44px;"
  + "margin:.5rem 0}.sold{opacity:.65;border-style:dashed}"
  + "input,select{font:inherit;min-height:44px;width:100%;padding:.5rem;"
  + "box-sizing:border-box;border:1px solid #8a877e;border-radius:12px;"
  + "background:#fff;color:inherit}input[type=radio]{width:24px;"
  + "min-height:24px;accent-color:var(--main)}"
  + "button,.act{display:inline-flex;align-items:center;justify-content:"
  + "center;min-height:44px;font:inherit;font-weight:600;padding:0 1.5rem;"
  + "margin:.75rem 0;border:0;border-radius:12px;background:var(--main);"
  + "color:var(--on);text-decoration:none}"
  + "main a:not(.act){display:inline-block;min-height:44px;color:inherit}"
  + ":focus-visible{outline:3px solid #1c1c1c;outline-offset:2px}"
  + "[role=status],[role=alert]{font-weight:600}"
  + "[role=alert]{border-inline-start:4px solid #a4161a;"
  + "padding-inline-start:.75rem;color:#a4161a}"
  + ".trap{position:absolute;inset-inline-start:-99rem}";
