// The signing port of the wallet passes. It is empty and stays off:
// an Apple pass is signed with the client's Pass Type ID certificate,
// and a Google pass link with the client's issuer service account.
// The agency holds neither, opens no account and spends nothing, so
// the kit builds unsigned bundles only. When a client supplies a
// certificate, a signer is written against this port and passed in;
// nothing here reads a key, a file or the environment.
import { KitRefused } from "./types";

export type PassSigner = {
  /** True only for a signer that holds a client's certificate. */
  open: boolean;
  /** Apple: the detached PKCS#7 signature (DER) of manifest.json. */
  signApple(manifest: Buffer): Promise<Buffer>;
  /** Google: the signed token for a save link, from the claims. */
  signGoogle(claims: object): Promise<string>;
};

const OFF = "wallet signing is off: it needs the client's certificate " +
  "or issuer account";

/** The empty port: closed, and it signs nothing. */
export const emptyPort: PassSigner = {
  open: false,
  signApple: async () => { throw new KitRefused([OFF]); },
  signGoogle: async () => { throw new KitRefused([OFF]); },
};

/** Adds a signature to an Apple bundle when the port is open; with the
 * empty port the bundle is returned as it came, unsigned. */
export async function signApple(files: Map<string, Buffer>,
  port: PassSigner = emptyPort): Promise<Map<string, Buffer>> {
  if (!port.open) return files;
  const manifest = files.get("manifest.json");
  if (!manifest) throw new KitRefused(["the bundle has no manifest.json"]);
  const out = new Map(files);
  out.set("signature", await port.signApple(manifest));
  return out;
}

/** The save link of a Google pass when the port is open, else null. */
export async function saveLink(claims: object,
  port: PassSigner = emptyPort): Promise<string | null> {
  if (!port.open) return null;
  return `https://pay.google.com/gp/v/save/${await port.signGoogle(claims)}`;
}
