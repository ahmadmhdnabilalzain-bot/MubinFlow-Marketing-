// The kept restore points, in memory for the tests.
import type { Backup } from "../src/adapter";

export function memoryBackups() {
  const kept = new Map<string, Backup>();
  return { kept,
    put: async (client: string, key: string, b: Backup) => {
      kept.set(`${client}/${key}`, b);
    },
    get: async (client: string, key: string) =>
      kept.get(`${client}/${key}`) };
}
