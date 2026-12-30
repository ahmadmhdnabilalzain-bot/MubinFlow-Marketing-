export function headlineLines(c: { id: string; headline?: string }):
  { id: string; ar: string; en: string | undefined }[];
export function hashOf(
  lines: readonly { id: string; ar: string }[]): string;
