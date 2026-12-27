export function sweepPaid(o?: { dir?: string; now?: () => number;
  root?: string;
  http?: (r: any) => Promise<any> }): Promise<{ key: string;
  state: string }[]>;
