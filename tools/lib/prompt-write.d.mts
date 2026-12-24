export function writeForMaker(o: { ask: (q: { system: string;
  task: string; review?: boolean }) => Promise<{ text: string;
  callId: string; costUsd: number | null }>; maker: string;
  brief: string }): Promise<{ costUsd: number } & ({ prompt: string }
  | { faults: string[] })>;
export function standInReading(q: { draft: string; maker: string },
  words?: string): { text: string; callId: string; costUsd: number };
export function seatAsk(q: { system: string; task: string }):
  Promise<{ text: string; callId: string; costUsd: number | null }>;
