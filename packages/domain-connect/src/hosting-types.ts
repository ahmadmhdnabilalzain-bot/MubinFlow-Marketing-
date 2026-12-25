// The shapes of the hosting pack (LEDGER 5cr, 4qt): the PDF a client
// gets to put the finished site on their own company and domain.
import type { Lang, Text } from "./guide-types";

/** Who holds the client's domain records. */
export type DomainCompany = "cloudflare" | "godaddy" | "tasjeel"
  | "aeserver" | "hostinger" | "etisalat" | "du" | "other";
/** Where the client's site files go. */
export type FilesHost = "cpanel" | "hostinger" | "cloudflare-pages"
  | "other";

export type PackStep = {
  id: string; text: Text;
  /** An explanation, not an action: it has no tick box. */
  note?: true;
  /** A masked screen of ours and the red box on it. */
  pic?: { screen: string; mark: string };
};
export type PackSection = {
  id: string; title: Text; steps: PackStep[];
  /** A warning box shown above the steps. */
  warn?: Text;
  /** A message the client copies and sends. */
  message?: Text;
  /** No tick boxes at all (undo, who to ask). */
  plain?: true;
  /** The provider guide's steps shown here: opening, or adding. */
  guide?: "open" | "add";
  sources: string[];
};

export type PackInput = {
  client: string; domain: string;
  /** The company's name as the client knows it. */
  company: string; files: FilesHost;
  /** The server address from the client's hosting account; not needed
   * for Cloudflare Pages. */
  ip?: string;
  /** The name of the zip we hand over. */
  zip: string;
  /** No web space yet: the pages start with getting it. */
  newSpace?: true;
  nameServers?: readonly string[];
};

export type PackText = { section: PackSection; lang: Lang };
