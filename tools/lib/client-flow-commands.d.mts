type Ask = (a: { seat: string; system: string; task: string;
  model?: string; channel?: string; work?: string }) => Promise<unknown>;
export function liveAsk(job: string, service?: string,
  send?: (a: unknown) => unknown): Ask;
