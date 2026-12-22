// The counts in Cloudflare D1: each step is one statement, so two sends
// at once are two, never one. Ids of counted sends go after their day.

export type D1 = { prepare(sql: string): {
  bind(...v: unknown[]): {
    run(): Promise<{ meta: { changes?: number } }>;
    all(): Promise<{ results: unknown[] }>;
  };
} };

export const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS counts (key TEXT PRIMARY KEY, "
    + "n INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS seen (day TEXT NOT NULL, id TEXT NOT "
    + "NULL, PRIMARY KEY (day, id))",
  "CREATE TABLE IF NOT EXISTS beat (job TEXT PRIMARY KEY, "
    + "at INTEGER NOT NULL)",
];

export function d1Store(db: D1) {
  return {
    async claim(day: string, id: string): Promise<boolean> {
      await db.prepare("DELETE FROM seen WHERE day < ?").bind(day).run();
      const r = await db.prepare("INSERT OR IGNORE INTO seen (day, id) "
        + "VALUES (?, ?)").bind(day, id).run();
      return r.meta.changes === 1;
    },
    async bump(key: string): Promise<void> {
      await db.prepare("INSERT INTO counts (key, n) VALUES (?, 1) ON "
        + "CONFLICT (key) DO UPDATE SET n = n + 1").bind(key).run();
    },
  };
}
