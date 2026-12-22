// No drink that can be taken for alcohol in a UAE client's picture,
// unless the order says so: one rule for scene words and for scripts.
const DRINK = new RegExp('\\b(?:wine|champagne|prosecco|beers?|lager|pint|'
  + 'whisk(?:e)?y|bourbon|vodka|rum|gin|brandy|cognac|liquor|cocktails?|'
  + 'tumblers?|highball|decanter|bar counter|spirit bottles?|'
  + '(?:heavy|stemmed|cut)[ -](?:crystal )?glass(?:es)?|'
  + '(?:amber|golden) (?:drink|liquid)|glass of (?:amber|gold)\\w*)\\b',
'i');

/** The words that read as alcohol, or null. "no wine" is no drink. */
export function drinkFault(text) {
  const said = String(text ?? '').replace(/\b(?:no|never|without) [^,.;]*/gi,
    '');
  return DRINK.exec(said)?.[0] ?? null;
}
