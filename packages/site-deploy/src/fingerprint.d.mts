export declare function inboxPrint(address: string | null | undefined):
  string | null;
export declare function fingerprintOf(
  files: readonly { path: string; bytes: Uint8Array }[],
  config: string | null,
  inbox?: string | null,
): string;
