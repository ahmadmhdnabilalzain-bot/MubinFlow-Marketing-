export function withOrderWords<T>(of: object,
  read: () => Promise<{ brief: string; words: string[];
    merged?: (later: { from: string; at: string; text: string;
      state?: "open" | "done" | "refused" }[]) => string[] }>,
  work: () => T): T;
export function requireOrderWords(): void;
type LostAt = { role?: string; step?: string; job?: string };
export function onLostRuling(tell: (at: LostAt) => void,
  found?: (at: LostAt) => void): void;
