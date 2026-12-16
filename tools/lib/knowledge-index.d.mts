// Types of the generated knowledge index (tools/lib/knowledge-index.mjs).
export const INDEX_DIR: string;
export function indexPath(pack: string): string;
export function packMarkdown(dir: string): string[];
export function indexText(pack: string,
  files: Map<string, string>): string;
export function indexFiles(root: string, packs: string[],
  made?: Record<string, string>):
  Record<string, string>;
