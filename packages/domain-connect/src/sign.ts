// Signed apply links (spec: "Digitally Sign Requests"). A template with
// `syncPubKeyDomain` needs the query string signed with our private key
// (RSA, SHA-256); the provider reads our public key from the TXT record
// `<key>.<syncPubKeyDomain>`. The private key is never in the repository
// and never printed: only the public key's TXT records are.
import {
  createSign, createVerify, generateKeyPairSync,
} from "node:crypto";

export const MARKETING_KEY_LABEL = "_dcpubkeyv1";

export function marketingNewSigningKey(): {
  privatePem: string; publicPem: string;
} {
  const k = generateKeyPairSync("rsa", { modulusLength: 2048 });
  return { privatePem: k.privateKey.export({ type: "pkcs8",
    format: "pem" }) as string, publicPem: k.publicKey.export({
    type: "spki", format: "pem" }) as string };
}

/** The apply URL with `sig` and `key` appended to its query string. */
export function marketingSignLink(
  url: string, privatePem: string, key = MARKETING_KEY_LABEL,
): string {
  const at = url.indexOf("?");
  if (at < 0) throw new Error("a link to sign needs a query string");
  const qs = url.slice(at + 1);
  const sig = createSign("RSA-SHA256").update(qs).sign(privatePem, "base64");
  return `${url}&sig=${encodeURIComponent(sig)}&key=${key}`;
}

/** What a provider does: check `sig` over the query without sig/key. */
export function marketingVerifyLink(url: string, publicPem: string): boolean {
  const m = /^(.*?\?.*?)&sig=([^&]+)&key=[^&]+$/.exec(url);
  if (!m) return false;
  const qs = (m[1] as string).split("?")[1] as string;
  return createVerify("RSA-SHA256").update(qs)
    .verify(publicPem, decodeURIComponent(m[2] as string), "base64");
}

/** The public key as the TXT records the spec describes (p=n,a=RS256,d=). */
export function marketingPublicKeyTxt(publicPem: string): string[] {
  const der = publicPem.replace(/-----[A-Z ]+-----|\s/g, "");
  const parts = der.match(/.{1,200}/g) ?? [];
  return parts.map((d, i) => `p=${i + 1},a=RS256,d=${d}`);
}
