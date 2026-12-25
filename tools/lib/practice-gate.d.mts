export declare const PASS_MARK: number;
export declare const ROUND_SIZE: number;
export declare const ROUND_DIR: string;
export declare const INTERVIEW_MODELS: string;
export declare const SERVICES: string[];
export type Passable = { ending: string; score: number;
  guesses: { matters: boolean }[] };
export declare function interviewFingerprint(root: string,
  model?: string): string;
export declare function conversationPass(r: Passable): boolean;
export declare function roundProblems(round: unknown, fingerprint: string,
  keptIds: string[]): string[];
export declare function readFiled(root: string, folder?: string): {
  clients: { client: { id: string }; kept: boolean }[]; round: unknown };
export declare function releaseProblems(root: string,
  model?: string): string[];
export declare function filedText(value: unknown): string;
export declare function unfiled(value: unknown): unknown;
export declare const PRIVATE_DIR: string;
