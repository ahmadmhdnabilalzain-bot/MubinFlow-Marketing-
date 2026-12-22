export function readGaps(service: string): unknown;
export function launchGate(service: string, data: unknown):
  { ok: boolean; open: string[]; deferred: string[]; problems: string[] };
