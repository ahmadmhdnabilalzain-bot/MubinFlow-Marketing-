export function limitFor(seconds: number): number;
export function ffLimit(cmd: string, args?: readonly string[],
  seconds?: number): { timeout: number; killSignal: "SIGKILL" };
