# Arabic added by FX1, awaiting the attested-usage check (4cx)

New Arabic lines in `src/messages/ar.json`, not yet through the
gulf-reader's attested-usage check. Until then they are plain Modern
Standard wording; nothing tells a client a native speaker read them.

- `me.figures.posts.*` (title, lead, none)
- `me.questions.groups.*` (five group labels)
- `me.money.line.*` (piece names: ستوري and ريلز are transliterations
  to attest; the rest is plain Modern Standard)
- `me.waiting.otherTitle`
- `titles.*` (twenty page titles)
- Money is shown as "AED" and the figure in both languages.

## Added by w-grant-wire, awaiting the Arabic record gate (4me)

- `me.job.token.*` (the secret field's label, hint, hours, send and
  done lines): plain Modern Standard wording, no record yet.
- The advice that says where to delete the Cloudflare token
  (`marketingCfDeleteAdvice`) and the "could not make a change" lines
  are served in English only until they have an Arabic record.

## Added by w-app-visual-2, awaiting the attested-usage check (4cx)

- `me.plan.yours`, `me.plan.perPackage`; `me.chat.agent`, `me.chat.you`,
  `me.chat.attach`: plain Modern Standard wording, no native reader yet.
- `me.figures.heroPath`: plain Modern Standard wording.

## Added by w-app-design, awaiting the attested-usage check (4cx)

- `me.home.reviewNow`, `nextUp`, `open`, `ofSix`; `me.money.means`;
  `me.money.line.seoGeo` (the five initialisms joined with "و"): plain
  Modern Standard wording, no native reader yet.
- Digits: Arabic screens use Latin digits throughout (the `ar-AE` form);
  a test holds that, so a screen never mixes the two.
- `me.help.*` still waits for its gate record (`PENDING_ARABIC`); until
  one is filed the widget shows its English, as the gate rules. Run:
  `node tools/arabic-gate.mjs run messages:ar:me.help` (paid seats).
