export const ASKS: number;
export const LOST: string;
export function asking(dir: string, key: string): { refused: string,
  told?: boolean,
  done?: never, failed?: never, unsent?: never } | { refused?: never,
  done(): void, failed(why: unknown): void, unsent(): void };
