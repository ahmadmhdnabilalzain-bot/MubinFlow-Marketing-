// What a brand pack is made from and what it holds.
import type { MarketingFont, MarketingLogoLayout } from "./types";

export type PackPalette = { ground: string; ink: string; primary: string;
  secondary: string; accent: string };

export type PackMockId = "card" | "bag" | "carton" | "jar" | "bottle"
  | "phone" | "cup" | "sign" | "paycard" | "book" | "tag";

export type PackKind = "suite" | "series" | "deck";

export type PackSpec = {
  id: string;
  name: string;
  /** What the business is, in a few words, for the notes. */
  sector: string;
  tagline: string;
  palette: PackPalette;
  /** The library logo that draws the main mark. */
  mark: string;
  /** More marks (library ids) for the series packs. */
  marks?: string[];
  font: MarketingFont;
  layout: MarketingLogoLayout;
  kind: PackKind;
  /** How many logo files (svg, and png beside each) a series holds. */
  logos: number;
  mockups: PackMockId[];
};

export type PackFile = { path: string; data: Uint8Array };

export type Pack = {
  spec: PackSpec;
  files: PackFile[];
  manifest: { id: string; kind: PackKind; files: { path: string; bytes:
    number; sha256: string }[] };
};
