export const ASKS: number;
export const LOST: string;
export const LOST_SAID: string;
export function asking(dir: string, key: string): { refused: string,
  done?: never, failed?: never, unsent?: never } | { refused?: never,
  done(): void, failed(why: unknown): void, unsent(): void };
