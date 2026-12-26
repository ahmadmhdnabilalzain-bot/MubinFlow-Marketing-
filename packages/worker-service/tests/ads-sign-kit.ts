// A stand-in for the creative director in tests of the ads road: it signs
// what it is shown. ads-signature.test.ts tests the signing itself.
import {
  adSignKey, ADS_SIGNED, type AdsSigner,
} from "../src/ads-signature";
import type { AdsCreative } from "../src/ads-ports";
import type { CreativeMaker } from "../src/ads-preview";

export const yesSigner: AdsSigner = { about: async () => "the brief",
  file: async () => new Uint8Array([1]),
  report: async () => ({ note: {}, bytes: new Uint8Array([2]) }),
  read: () => async () => ({ verdict: "clear" as const, why: "signed",
    costMicros: 0 }) };

type Records = { put: (c: string, k: string, v: never) => Promise<unknown> };

export const signShown = async (records: unknown, client: string,
  order: string, ad: AdsCreative) => {
  await (records as Records).put(ADS_SIGNED, adSignKey(client, order, ad),
    { by: "creative-director", words: "signed", at: "" } as never);
};

/** A maker whose ads come back signed. */
export const signingMaker = (records: unknown,
  make: CreativeMaker): CreativeMaker => async (client, order, ...rest) => {
  const ads = await make(client, order, ...rest);
  for (const ad of ads) await signShown(records, client, order, ad);
  return ads;
};
