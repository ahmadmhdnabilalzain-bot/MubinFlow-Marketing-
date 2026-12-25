/** The scripted writer and seats of a month with no model. */
export function dryAgents(): { agents: {
  write: (brief: unknown, days: string[], platform: unknown,
    catalogue: unknown, notes: unknown, forms?: string[]) =>
    Promise<Record<string, unknown>[]> } };
