declare const worker: {
  fetch(req: Request, env: { BUCKET: unknown; SIGNING_KEY?: string;
    TOKEN_SHA256?: string }, ctx?: unknown, now?: () => number):
  Promise<Response>;
};
export default worker;
export function sign(secret: string, key: string, method: string,
  exp: number): Promise<string>;
export function sha256(s: string): Promise<string>;
export function keyOk(k: unknown): boolean;
