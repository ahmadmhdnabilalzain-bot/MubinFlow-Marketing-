export function sweepPaid(o?: { dir?: string; now?: () => number;
  root?: string;
  told?: (at: string, key: string, file: string,
    faults: readonly string[]) => unknown;
  http?: (r: any) => Promise<any> }): Promise<{ key: string;
  state: string }[]>;
