// Which outcome the host access card may show. The code arrives in the
// page's address, so "saved" and "removed" are shown only when the
// record says so too.

export function outcomeToShow(code: string | undefined,
  access: { held: boolean } | null): string | undefined {
  if (code === "saved") return access?.held ? code : undefined;
  if (code === "removed") return access && !access.held ? code : undefined;
  return code;
}
