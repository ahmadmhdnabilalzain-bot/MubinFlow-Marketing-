export function lifecycleOf(spec: { kind: string; artifact: string;
  agent: string; jobNumber: string;
  version?: number | undefined; runsDir?: string | undefined }, deps: { loop?: unknown;
  model?: string }, services: string[]): { held: boolean;
  block: string; modelFor(asked: string): string;
  record(out: { ok: boolean; model?: string }): unknown;
  write(dir: string, out: { ok: boolean; model?: string }): unknown };
