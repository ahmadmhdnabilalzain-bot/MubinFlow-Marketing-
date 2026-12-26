export function sweepPaid(o?: { dir?: string; now?: () => number;
  http?: (r: any) => Promise<any> }): Promise<{ key: string;
  state: string }[]>;
