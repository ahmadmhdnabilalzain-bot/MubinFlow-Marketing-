export function loopSession<S extends { run(r: any): Promise<any> }>(
  inner: S, o?: { services?: string[]; service?: string;
    ask?: (a: any) => Promise<any>; config?: unknown;
    pool?: (j: any) => any }): S;
export function injectLoop(o?: { config?: unknown;
  ask?: (a: any) => Promise<any> }): void;
