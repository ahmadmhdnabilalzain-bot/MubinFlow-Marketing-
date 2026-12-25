export function encodePng(pix: Uint8Array, w: number, h: number,
  ch: number, bits?: number): Buffer;
export function decodePng(buf: Buffer): { width: number; height: number;
  channels: number; bits: number; data: Buffer };
