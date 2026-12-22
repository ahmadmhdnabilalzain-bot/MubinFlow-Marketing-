type Records = { get<T>(c: string, k: string): Promise<T | undefined>;
  put(c: string, k: string, v: unknown): Promise<void> };
export function fileComment(records: Records, c: { client: string;
  id: string; words: string; at: string; piece: string; order: string;
  service: string }): Promise<string>;
