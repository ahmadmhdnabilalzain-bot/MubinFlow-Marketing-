/**
 * Seam for paid image-to-3D and text-to-3D services. It refuses until the
 * owner has decided to connect one (money is the owner's decision).
 */
export interface PaidModelRequest {
  provider: string;
  prompt?: string;
  imageUrl?: string;
}

export type PaidModelProvider = (req: PaidModelRequest) =>
  Promise<Uint8Array>;

export class PaidModelRefused extends Error {
  constructor(provider: string) {
    super(`paidModel refused: no paid 3D service is connected ` +
      `(asked for "${provider}"). The owner decides whether to connect one.`);
    this.name = "PaidModelRefused";
  }
}

let connected: PaidModelProvider | null = null;

/** Called by wiring code only once the owner has connected a service. */
export function connectPaidModel(p: PaidModelProvider | null): void {
  connected = p;
}

export async function paidModel(req: PaidModelRequest): Promise<Uint8Array> {
  if (!connected) throw new PaidModelRefused(req.provider);
  return connected(req);
}
