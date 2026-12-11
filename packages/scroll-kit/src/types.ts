// The shapes the scroll kit passes around. Facts: the pack file
// skills/motion-design/repo-patterns.md section 5 and
// docs/research/media-repos-build.md item B7, both read 2026-12-10.
import { z } from "zod";

export type Refusal = { ok: false; code: Code; message: string };
export type Code = "bad-input" | "tool-missing" | "tool-failed"
  | "too-many-frames" | "mismatch";
export type Result<T> = { ok: true; value: T } | Refusal;

export const no = (code: Code, message: string): Refusal =>
  ({ ok: false, code, message: message.slice(0, 500) });

export const FRAME_FORMATS = ["webp", "jpeg"] as const;

export const FileEntry = z.strictObject({
  name: z.string().regex(/^frame-\d{5}\.(webp|jpg)$/),
  bytes: z.number().int().positive(),
});

/** What the extractor measured and wrote: enough to check the frames
 * later and to say where they came from. */
export const Manifest = z.strictObject({
  version: z.literal(1),
  source: z.strictObject({
    name: z.string().min(1).max(200),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
    bytes: z.number().int().positive(),
    durationSec: z.number().positive(),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    fps: z.number().positive(),
  }),
  frames: z.strictObject({
    count: z.number().int().min(2).max(2000),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    format: z.enum(FRAME_FORMATS),
    quality: z.number().int().min(1).max(100),
    fps: z.number().positive(),
    /** Numbered from zero, five digits. */
    pattern: z.string().regex(/^frame-%05d\.(webp|jpg)$/),
  }),
  files: z.array(FileEntry).min(2).max(2000),
  totalBytes: z.number().int().positive(),
});
export type Manifest = z.infer<typeof Manifest>;
