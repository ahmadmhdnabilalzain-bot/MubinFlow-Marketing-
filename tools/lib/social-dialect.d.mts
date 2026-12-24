export function dialectAsked(text: unknown): string | undefined;
export function dialectHold(dialect: string | undefined): string | undefined;
export function refuseDialect(dialect: string | undefined,
  langs: readonly string[]): void;
