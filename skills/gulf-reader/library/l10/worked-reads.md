# Worked reads: three invented UAE clients

Verified: 2026-12-14

Every business here is fictional. Facts are dated 2026-12-14 with the
source tag. The client's approver confirms every claim; no
compliance is claimed. Each read ends with its why-not field.

## 1. Sahab Mobile: a 20-second voice-over with subtitles

Piece: reel voice-over, a generated Arabic voice,
adult audience in the UAE. Script line 3: `احصل على ٥٠ جيجا بـ ٩٩ درهماً`
("get 50 GB for 99 dirhams"). Subtitle for line 3:
`احصل على ٥٠ جيجابايت مقابل ٩٩ درهماً فقط` (40 characters with spaces).

Reading by method ([read a voice-over](read-a-voice-over.md)):
1. Strands: spoken (3 lines), subtitle (3), title (one end card),
   lockup (`سحاب` beside `Sahab`).
2. Breath: line 3 is one breath. Fine.
3. Mouth: `٥٠` and `٩٩` need a spoken note (the voice may say digits
   one by one); ask for the read-back. `جيجا` against `جيجابايت`: the
   subtitle and the voice differ in length, not in meaning.
4. Subtitle: 40 characters is under the 42 a line [S9900]. At 2.5
   seconds that is 16 characters a second, within the 17 for a
   phone-first film. Pass.
5. Lockup: the Arabic name sits right of the Latin on screen; the
   brief names Arabic as lead. Finding F1, level 3, order.
6. Telecom claim `فقط` and the price: route to the editor for the
   client's approver ([sector word lists 2](../g4/sector-word-lists-2.md)).

Verdict: `failed` (F1 is level 3). The voice-over also cannot be
settled by text: name the audio read-back. Fix F1: swap the lockup order.
Why-not: full depth chosen; script-only rejected (numbers spoken);
titles-only rejected (there is a voice).

## 2. Tamr and Lime: a hashtag for a juice launch

Tag: `#عصيرنا_أحلى` ("our juice is sweeter") and a Latin twin
`#asiirna`. Reading ([read hashtags and handles](
read-hashtags-and-handles.md)):
1. Cuts: the Arabic tag has one cut by its underscore. The Latin twin
   has two: `asiir-na` and `as-iirna`; the second reads as nothing
   rude, but a tag with two cuts is logged, level 4.
2. Aloud: both fine; no religious or sector wording.
3. Mixed script: the tag stands alone in a caption, but sits beside a
   Latin handle; ask for the machine Arabic check on the rendered post.
4. Search recipe: `"عصيرنا_أحلى" lang:ar -is:retweet` on X [S9906];
   not run (no listening access in this job): written as "not run".

Verdict: `passed with fixes`; drop the Latin twin or write `#asiir_na`.
Why-not: Arabic tag chosen; Latin tag rejected (mass Arabic campaign);
no-tag rejected (the campaign needs posts grouped).

## 3. Fursan Gym: a split panel on a slang headline

Headline: `وايد قوة، وايد حماس` and the body `عيش اللحظة مع فرسان`. Readers:
editor passed, Gulf reader failed (the pair reads as a copy of a
heard line), back-translation passed.

Run: `panel-verdict.mjs` returned `unsure`, rung 2: "split: a pass
and a fail".
1. Cause: evidence. One reader doubts `وايد` used twice; it is an
   Emirati marker in [Emirati markers](../../frameworks/emirati-markers.md).
2. Usage check ([usage check recipes](usage-check-recipes.md)): two
   dated UAE sources for `وايد` are needed; none were found in this
   fictional job, so the word stays "unattested for this line".
3. Over-correction: the Gulf reader's wish to add a heritage word
   (`أصالة`) is rejected; the brief did not ask for heritage.
4. Round 3: `unsure` goes to rung 3, the plainer line
   `قوة وحماس كل يوم` (strength and enthusiasm every day).

Why-not: majority vote rejected (a taste-and-evidence split); a fourth
reader rejected (same blind spots); leaving out rejected (the line
carries the offer; the plainer line comes first).

## Choosing

- **Use a worked read** to see how a method is applied; the method file
  decides, not the example.
- **Rule:** a voice-over, a hashtag or a split verdict is read by its own
  method file first, then compared with the example nearest to it.
- **Trap:** copying a verdict. The invented clients differ from yours in
  reader, medium and claim; a different reader changes the level.
- **Near alternative and why not:** reading an example in place of the
  method; the example shows one path and hides the two not taken.
