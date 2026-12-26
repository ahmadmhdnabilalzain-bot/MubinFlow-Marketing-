export function intakeJob(client: unknown): string;
export function chatFolder(ctx: { dir?: string; root?: string;
  job?: string; client?: string }): string | null;
export function clientFolders(root: string, client: string,
  number?: string): string[];
