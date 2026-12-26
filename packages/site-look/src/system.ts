// Which system a page is built on, from what the page itself shows.
// Runs in the page with `cheap.ts`; reads only, and names none where
// the page gives no sign.

/** The name, or null. */
export const systemOf = (): string | null => {
  const generator = document.querySelector("meta[name=generator i]")
    ?.getAttribute("content") ?? "";
  const refs = [...document.querySelectorAll("script[src],link[href]")]
    .map((e) => e.getAttribute("src") ?? e.getAttribute("href") ?? "")
    .join(" ");
  const root = document.documentElement;
  const signs: [string, boolean][] = [
    ["Shopify", /cdn\.shopify\.com/.test(refs)],
    ["WordPress", /wordpress/i.test(generator)
      || /\/wp-(content|includes)\//.test(refs)],
    ["Wix", /wix\.com/i.test(generator)
      || /(wixstatic|parastorage)\.com/.test(refs)],
    ["Squarespace", /squarespace/i.test(generator)
      || /squarespace(-cdn)?\.com/.test(refs)],
    ["Webflow", root.hasAttribute("data-wf-site")
      || /webflow/i.test(generator)],
    ["Salla", /cdn\.salla\.(sa|network)/.test(refs)],
    ["Zid", /media\.zid\.store/.test(refs)],
    ["Next.js", /\/_next\/static\//.test(refs)],
  ];
  const found = signs.find(([, yes]) => yes)?.[0];
  if (found) return found;
  // any other generator names itself in its first word
  const word = /^[A-Za-z][A-Za-z0-9.+-]{1,30}/.exec(generator.trim());
  return word ? word[0] : null;
};
