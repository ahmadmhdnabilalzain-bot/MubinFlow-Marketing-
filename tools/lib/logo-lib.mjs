// The logo library, loaded from its source (the tools are plain
// scripts: run them with `node --import tsx`).
import { register } from 'tsx/esm/api';
register();

export const LIB = await import(new URL(
  '../../packages/logo-library/src/index.ts', import.meta.url).href);
