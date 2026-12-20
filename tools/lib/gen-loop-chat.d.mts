export function chatSession<S extends { run(r: any): Promise<any> }>(
  inner: S, o?: { services?: string[]; ask?: (a: any) => Promise<any>;
    config?: unknown; gate?: (t: string) => string[];
    onRecord?: (r: unknown) => void }): S;
