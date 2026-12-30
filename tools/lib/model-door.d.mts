// Types of the part of the door that the TypeScript tests use.
export const REPO: string;
export function assemble(role: string, root?: string,
  opts?: { service?: string; [k: string]: unknown }): {
  prefix: string; tail: string; order?: string; [k: string]: unknown };
