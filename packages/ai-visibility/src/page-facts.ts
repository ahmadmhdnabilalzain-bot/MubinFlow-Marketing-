// What a page says about itself, for the files made from it: its title,
// its own description and its language. Read from the html as served;
// nothing is added.
import { parseHTML } from "linkedom";

export interface PageFacts { title: string; description: string;
  lang: string }

const one = (s: string) => s.replace(/\s+/g, " ").trim();

export function pageFacts(html: string): PageFacts {
  const { document } = parseHTML(html);
  return { title: one(document.querySelector("title")?.textContent ?? "")
    || one(document.querySelector("h1")?.textContent ?? ""),
  description: one(document.querySelector("meta[name='description']")
    ?.getAttribute("content") ?? ""),
  lang: document.documentElement?.getAttribute("lang") ?? "" };
}
