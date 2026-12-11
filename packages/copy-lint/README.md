# copy-lint

A linter for client copy, English and Arabic. It runs on the textlint
kernel (MIT) with rules written for this repository. Every finding names
the rule and the exact words; none is a score.

## What it checks

- **Banned and risky claims** (error, rules `claim-*`):
  `claim-compliance` (certified, compliant, approved by a regulator),
  `claim-superlative` (best, largest, only, first, number one),
  `claim-health` (cures, clinically proven, weight-loss promises) and
  `claim-finance` (guaranteed returns, risk-free, return figures).
  A claim the client can prove is passed in `proven` (phrases from the
  claims log); a finding that sits inside such a phrase moves to
  `cleared`, so a reviewer still sees it.
- **Signs of machine-written copy** (warning, rules `ai-tell-1` to
  `ai-tell-10`, plus `ai-tell-6-format` and `ai-tell-10-numerals`): the
  ten families in `skills/taste/ai-tells.md`. Family 9 (words left in
  for whoever asked) is an error.
- **Client voice** (error, rule `voice`): a JSON file per client, see
  `tests/fixtures/voice-cafe.json`. It holds `avoid` words with a
  reason, `prefer` swaps, `noExclamation`, `noEmoji`,
  `maxSentenceWords` and `allowSigns`, the ai-tell rules the guide asks
  for by name.

Arabic matching ignores vowel marks and tatweel, folds the alef, yaa and
taa marbuta variants, and allows one attached prefix letter.

## Verdict

`lintCopy` returns the verdict from `skills/taste/ai-tells.md`:
`fail`, `fix_and_pass` or `no_signs_found`, with the reasons. Its
thresholds are ours, not a published standard. `pass` is true when no
error finding is left and the verdict is not `fail`. `no_signs_found`
does not mean clean: the swap question (would the line sit unchanged on a
rival's page) is not answerable by a rule.

## What a rule cannot see

Drifting address, one flat register, a dialect that does not fit the
brief, an invented source, a wise-sounding short sentence, and whether a
phrase is in real Gulf use. Those stay with the reader agents. A word
list also cannot tell a quoted customer from the brand's own voice:
quoted text is a reason to keep a sign, and the maker records it.

## Use

```
pnpm --filter ./packages/copy-lint lint <file> [--voice v.json] \
  [--proven "phrase;phrase"] [--kind headline|hook|caption|body] [--json]
```

From code: `lintCopy(text, { format, voice, proven, kind })`. The exit
code is 0 only when `pass` is true. `.md` files are read as markdown.

## Licences and claims

textlint kernel and plugins: MIT. Rules, patterns and tests are our own
words. Nothing here is a claim of compliance, certification or regulator
acceptance; the claim rules exist to keep such claims out of copy that has
no proof behind it. Fixtures use invented brands.

## Tests

`pnpm --filter ./packages/copy-lint test` runs the fixtures offline.
