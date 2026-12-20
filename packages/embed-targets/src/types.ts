// What one embeddable scene is, the options a page may set, and what a
// build of one target hands back.
export type EmbedScene = {
  name: string;
  /** Full WebGL2 fragment shader (#version 300 es), `out vec4`. */
  fs: string;
  /** CSS colour or gradient shown first and when WebGL2 is missing. */
  fallback: string;
  /** Seconds for one seamless cycle at speed 1. */
  loop: number;
  speed: number;
  /** Time, in seconds, of the frame kept for reduced motion. */
  still: number;
  /** Extra uniforms, one to four floats each. */
  u: Record<string, number[]>;
};

export type EmbedOptions = {
  /** Canvas size against its box: 0.25 to 2. */
  scale: number;
  /** Ceiling on device pixels per CSS pixel: 1 to 3. */
  dpi: number;
  /** Frame ceiling: 1 to 120. */
  fps: number;
  /** Build the canvas only once the box scrolls into view. */
  lazyLoad: boolean;
  /** true: failures fall back silently; false: they warn. */
  production: boolean;
};

export type EmbedTarget = "html" | "react" | "next" | "vue" | "svelte"
  | "framer" | "webflow" | "json";

export type EmbedFile = { file: string; code: string };
export type EmbedOutput = { target: EmbedTarget; files: EmbedFile[];
  bytes: number; gzip: number };
