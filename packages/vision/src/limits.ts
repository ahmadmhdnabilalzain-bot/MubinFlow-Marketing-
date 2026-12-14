// What one tool call may show the model as images. The numbers come
// from the vision guide of the Claude API
// (platform.claude.com/docs/en/build-with-claude/vision):
// - at most 600 images a request, and a stricter size limit on every
//   image once a request holds more than 20 (so the cap here is far
//   below both);
// - 10 MB per image as base64 on the API, 5 MB on Amazon Bedrock, which
//   is 3.75 MB of bytes, the figure used here so that any platform
//   takes it;
// - images above the model's long edge are downscaled by the model:
//   1568 px on the standard tier, 2576 px on the high-resolution tier.
//   Downscaling here first spares the tokens and the bytes.
export const LIMITS = {
  /** Images shown per call; the runner shows at most 8 as well. */
  maxImages: 8,
  /** The long edge, in pixels, of an image shown. */
  maxLongEdge: 1568,
  /** Bytes of one image after the downscale. */
  maxBytes: 3_750_000,
  /** Bytes of all the images of one call. */
  maxTotalBytes: 16_000_000,
} as const;

export type Limits = { -readonly [K in keyof typeof LIMITS]: number };
