import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "six-digit hex colour");

/** A family name is written inside CSS quotes in the page's style, so it
 * holds nothing that could end them. */
const family = z.string().min(1).regex(/^[^"'<>{};\\\r\n]+$/,
  "a font family name");
/** The logo is written into the page as it is, and the page is rendered
 * in a browser: a drawing only, that runs nothing and fetches nothing
 * from outside itself. */
const ACTIVE = new RegExp(["<script", "<foreignObject", "<iframe", "<img",
  "<object", "<embed", "<!ENTITY", "[\\s/\"']on\\w+\\s*=", "javascript:",
  "@import", "(?:href|src)\\s*=(?!\\s*[\"']?(?:#|data:image/))",
  "url\\((?!\\s*[\"']?(?:#|data:))"].join("|"), "i");
const drawing = z.string()
  .regex(/^\s*(?:<\?xml[^>]*>\s*|<!--[\s\S]*?-->\s*|<!DOCTYPE[^>]*>\s*)*<svg/i,
    "the logo is an SVG drawing")
  .refine((s) => !ACTIVE.test(s),
    "the logo SVG holds script, a handler or an outside address");
export const fontFile = z.object({
  family,
  file: z.string().min(1),
  weight: z.number().int().min(100).max(900).default(700),
});

/** The brand values every template reads. Colours are hex, fonts are
 * families, optionally backed by local files that are copied into the
 * render project so the clip never reaches for the network. */
export const brandTokens = z.object({
  name: z.string().min(1),
  colours: z.object({
    ground: hex,
    ink: hex,
    accent: hex,
    accentInk: hex.optional(),
  }),
  fonts: z.object({
    display: family,
    body: family,
    files: z.array(fontFile).default([]),
  }),
  logoSvg: drawing.optional(),
});

export type BrandTokens = z.infer<typeof brandTokens>;
export type BrandInput = z.input<typeof brandTokens>;

export const formats = {
  "16:9": { w: 1920, h: 1080 },
  "9:16": { w: 1080, h: 1920 },
  "1:1": { w: 1080, h: 1080 },
  "4:5": { w: 1080, h: 1350 },
} as const;
export type Format = keyof typeof formats;
export const formatNames = Object.keys(formats) as Format[];

export type Direction = "ltr" | "rtl";

/** Arabic script anywhere in the text means the line runs right to left. */
export function directionOf(text: string): Direction {
  return /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/.test(text)
    ? "rtl"
    : "ltr";
}

export function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
