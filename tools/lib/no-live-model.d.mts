export const REFUSED: string;
export const DEAD: string;
export function underTest(env?: NodeJS.ProcessEnv, argv?: string[],
  flags?: string[]): boolean;
export function onPath(name: string, env?: NodeJS.ProcessEnv): string;
export function isStandIn(program?: string): boolean;
export function testEnv<T extends Record<string, string | undefined>>(
  env: T): T;
export function refuseRealClient(program?: string): void;
export function heldStart(program: string | undefined,
  env: Record<string, string>): {
    env?: Record<string, string>;
    spawnClaudeCodeProcess?: () => never;
  };
