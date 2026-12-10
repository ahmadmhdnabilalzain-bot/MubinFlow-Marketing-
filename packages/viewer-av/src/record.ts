// What the viewer records, through a sink the caller passes. The
// raw reply is kept; the key and the film's bytes never are.
export type AvEvent = {
  kind: "viewer-av" | "describe" | "viewer-both";
  at: string; client: string; file: string; provider: string;
  model: string; address?: string; sentAs?: "inline" | "file" | "address";
  lengthMs?: number; prompt?: string; said?: string;
  estimateMicros?: number; costMicros?: number;
  costBasis?: "by table" | "usage"; outcome: string; seconds?: number;
  reports?: unknown[];
};
export type AvSink = { event(e: AvEvent): void | Promise<void> };
