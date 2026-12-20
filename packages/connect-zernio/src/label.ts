// The AI label on a post (LEDGER 4sd; the platforms' own rules in
// marketing/prepublish-rules): set at creation, in the entry's
// `platformSpecificData`, because Meta and TikTok cannot add it later.
// Only the platforms listed here are sent a label by the connector; a
// platform that is not listed is never claimed as labelled (the gate then
// holds an AI-made piece for it). `verified` is true where the field is
// in skills/zernio; false where it is the platform's own API name and not
// yet read in Zernio's live reference.
export type LabelField = { key: string; verified: boolean };

export const LABEL_FIELDS: Readonly<Record<string, LabelField>> = {
  instagram: { key: "isAiGenerated", verified: true },
  facebook: { key: "isAiGenerated", verified: true },
  tiktok: { key: "is_aigc", verified: false },
  youtube: { key: "containsSyntheticMedia", verified: false },
};

/** Whether the connector sends the AI label to this platform. */
export const sendsAiLabel = (platform: string): boolean =>
  Object.hasOwn(LABEL_FIELDS, platform);

/** The entry's platform data with the label, when one is asked for. */
export function withLabel(platform: string, aiGenerated: boolean | undefined,
  data: Record<string, unknown> | undefined): Record<string, unknown>
  | undefined {
  const f = aiGenerated ? LABEL_FIELDS[platform] : undefined;
  return f ? { ...data, [f.key]: true } : data;
}
