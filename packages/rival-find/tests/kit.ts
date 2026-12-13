// Invented shops and recorded adapters. No real shop appears here.
import type { ClientBrief, IgProfile, IgReader, SearchHit,
  SearchProvider, SiteFacts, SiteReader } from "../src";

export const brief: ClientBrief = { name: "Nursery Nook",
  host: "nurserynook.example", country: "AE",
  categories: ["Cribs", "Cots", "Changing tables",
    "Nursery furniture"], productWords: ["baby cot"] };

const uaeText = (extra = "") => `Call +971 4 555 0100. Prices in AED. `
  + `Free delivery across Dubai. ${extra}`;

export const sites: Record<string, SiteFacts> = {
  "littlehaven.example": { url: "https://littlehaven.example/",
    name: "Little Haven", links: ["https://www.instagram.com/littlehaven/"],
    categories: ["Cribs", "Cots", "Changing tables"],
    text: uaeText() },
  "cotandcrib.ae": { url: "https://cotandcrib.ae/", name: "Cot & Crib UAE",
    links: [], categories: ["Baby cots", "Nursery furniture", "Bedding"],
    text: "Showroom, Sharjah. Tel +971 6 555 0101" },
  "tinytoys.example": { url: "https://tinytoys.example/",
    name: "Tiny Toys", links: ["https://instagram.com/tinytoys"],
    categories: ["Baby toys", "Plush", "Puzzles"], text: uaeText() },
  "dubaicribs.example": { url: "https://dubaicribs.example/",
    name: "Dubai Cribs", links: ["https://instagram.com/dubaicribs"],
    categories: ["Cribs", "Cots", "Nursery furniture"],
    text: "Cribs and cots, shipped worldwide. Prices on request." },
  "unverified.example": { url: "https://unverified.example/",
    name: "Unverified Cots", links: ["https://instagram.com/unv"],
    categories: ["Cots", "Cribs"], text: uaeText() },
  "unknownv.example": { url: "https://unknownv.example/",
    name: "Unknown Cribs", links: ["https://instagram.com/unk"],
    categories: ["Cots", "Cribs"], text: uaeText() },
  "nohandle.example": { url: "https://nohandle.example/",
    name: "Zzyzx Cots", links: [], categories: ["Cots", "Cribs"],
    text: uaeText() },
};

const hits = (): SearchHit[] => [
  ...Object.values(sites).map((s) => ({ url: s.url, title: s.name,
    snippet: "" })),
  { url: "https://nurserynook.example/", title: "client", snippet: "" },
  { url: "https://www.instagram.com/p/XYZ/", title: "post",
    snippet: "" }];

/** Recorded search: every query sees the same hits; the Instagram
 * site search for Cot & Crib finds its handle. */
export function recordedSearch(): SearchProvider & { seen: string[] } {
  const seen: string[] = [];
  return { seen, search: async (q) => {
    seen.push(q);
    if (q.includes("cotandcrib.ae")) return [{
      url: "https://www.instagram.com/cotandcribuae/", title: "",
      snippet: "" }];
    return hits();
  } };
}
export const recordedSites = (): SiteReader => ({
  read: async (u) => Object.values(sites).find((s) => s.url === u) });

const profiles: Record<string, IgProfile> = {
  littlehaven: { handle: "littlehaven", followers: 9000, verified: true },
  cotandcribuae: { handle: "cotandcribuae", followers: 20000,
    verified: true },
  tinytoys: { handle: "tinytoys", followers: 90000, verified: true },
  unv: { handle: "unv", followers: 5000, verified: false },
  unk: { handle: "unk", followers: 5000 },
};
const posts: Record<string, number> = { littlehaven: 20,
  cotandcribuae: 6, tinytoys: 40 };
export const recordedIg = (): IgReader => ({
  profile: async (h) => profiles[h],
  postsSince: async (h) => posts[h] });
