// No drink that can be taken for alcohol in a UAE client's picture,
// unless the order says so: one rule for scene words and for scripts.
const WORDS = '(?:wine|champagne|prosecco|beers?|lager|pint|'
  + 'whisk(?:e)?y|bourbon|vodka|rum|gin|brandy|cognac|liquor|cocktails?|'
  + 'tumblers?|highball|decanter|bar counter|spirit bottles?|'
  + '(?:heavy|stemmed|cut)[ -](?:crystal )?glass(?:es)?|'
  + '(?:amber|golden) (?:drink|liquid)|glass of (?:amber|gold)\\w*)';
const DRINK = new RegExp(`\\b${WORDS}\\b`, 'i');

// "no wine or beer": the denial takes the drinks it names, nothing else
const NAMED = `(?:(?:any|a|an|the|visible|other)\\s+|(?:glass|bottle)(?:es|s)?`
  + `\\s+of\\s+)*(?:${WORDS}|alcohol(?:ic drinks?)?)`
  + '(?:\\s+glass(?:es)?|\\s+bottles?)?';
const DENIED = new RegExp('\\b(?:no|never|without)\\s+'
  + `(?:(?:show|serve|include)\\s+)?${NAMED}`
  + `(?:\\s*(?:,|or|nor|and\\s+no)\\s*${NAMED})*\\b`, 'gi');

/** The words that read as alcohol, or null. "no wine" is no drink. */
export function drinkFault(text) {
  const said = String(text ?? '').replace(DENIED, '');
  return DRINK.exec(said)?.[0] ?? null;
}
