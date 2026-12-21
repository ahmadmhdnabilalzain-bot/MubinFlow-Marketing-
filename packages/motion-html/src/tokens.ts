import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "six-digit hex colour");

export const fontFile = z.object({
  family: z.string().min(1),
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
    display: z.string().min(1),
    body: z.string().min(1),
    files: z.array(fontFile).default([]),
  }),
  logoSvg: z.string().optional(),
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
