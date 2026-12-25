export const CODE_WHY: string;
export function codeFaults(files: { path: string; text: string }[],
  opts?: { recorded?: (file: { path: string; text: string }) => boolean;
    listed?: (file: { path: string; text: string }) => boolean;
    icons?: string[] }): string[];
