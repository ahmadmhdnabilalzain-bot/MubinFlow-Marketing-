// What a concept card may not type (LEDGER 4yg), as plain code the
// tools read. The contract (packages/contract/src/marketing-concept-
// card.ts) holds the same rules for the schema; tools/concept-slots.
// test.mjs runs both on the same samples, so the two cannot differ.
export const CARD_SLOT = new RegExp(
  String.raw`\{(?:product|status):[1-9]\d?\}|\{action:(?:primary|secondary)\}`
  + String.raw`|\{brand\}`, 'g');

const TYPED_FACTS = [
  [/\b(?:19|20)\d{2}\b/, 'a year'],
  [/\bhttps?:\/\/|\bwww\.|\b[a-z0-9-]+\.(?:ae|com|net|org|io|co)\b/i,
    'a web address'],
  [/\blicen[cs]e\b|\btrade licen|\b(?:DET|TRN)\b|\bNo\.\s*\d/i,
    'a licence or registration'],
  [/\u00a9|\bcopyright\b/i, 'a copyright line'],
];

/** The typed facts in one text, each named; slots are not facts. */
export const cardTypedFacts = (value) => {
  const bare = String(value ?? '').replace(CARD_SLOT, '');
  return TYPED_FACTS.filter(([re]) => re.test(bare)).map(([, w]) => w);
};
