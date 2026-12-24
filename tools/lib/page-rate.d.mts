export function filesRateProblems(files: readonly { path: string;
  bytes: Uint8Array }[]): Promise<string[]>;
export function pageRateProblems(dir: string | null | undefined):
  Promise<string[]>;
