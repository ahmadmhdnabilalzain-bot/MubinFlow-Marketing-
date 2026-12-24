// Types for the TypeScript tests that import this module.
export function standInArabic<T>(lines: T):
  Promise<{ approved: boolean; lines: T }>;
