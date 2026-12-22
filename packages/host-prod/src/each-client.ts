// The clock's work over every client: one client's failure is kept aside
// while the others are done, then said, with the client's id, so the step
// still counts as failed.
export async function eachClient(clients: readonly string[],
  run: (client: string) => Promise<void>): Promise<void> {
  const failed: string[] = [];
  for (const client of clients) {
    await run(client).catch((e) => {
      failed.push(`${client}: ${String((e as Error)?.message ?? e)}`);
    });
  }
  if (failed.length > 0) throw new Error(failed.join(" | "));
}
