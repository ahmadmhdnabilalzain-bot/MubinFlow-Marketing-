// What the viewer records, through a sink the caller passes.
import type { SessionEnd } from "@payroll/marketing-runner";

export type ViewerEvent = { kind: "viewer"; at: string; client: string;
  file: string; model: string; questions: string[];
  frames: { ref: string; atMs: number; role: string }[];
  references: string[]; system: string;
  calls: { name: string; input: unknown }[]; said: string;
  submitted: unknown; end: SessionEnd; seconds: number };

export type ViewerSink = { event(e: ViewerEvent): void | Promise<void> };
