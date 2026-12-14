# Read what a Gulf audience says

## Trigger

Comments, replies, quote posts or direct messages from a Gulf
audience arrive, as a pull from a listening tool or a platform
connector, and someone must know what they mean. Also when a
listening report quotes a sentiment label on Arabic posts.

## Studied references

- **Brandwatch's account of its sentiment model** [S17]: a vendor
  states a measured accuracy band and that people disagree with each
  other on labels. Why it works: it sets an honest ceiling. We copy
  the habit: every read names how sure it is.
- **GPTAraEval** [S19]: a large test of a chat model on Arabic found
  dialect weaker than Modern Standard. Why it works as a warning: a
  fluent model still misreads dialect, so a Gulf word is read against
  the dialect files, not from fluency.
- **ORCA** [S18]: a public benchmark that treats Arabic as a set of
  varieties. Why it works: it separates varieties instead of averaging
  them, as the six-market read does.
- **Arabizi detection** [S20]: Latin-script Arabic mixed with English
  is common and must be converted before it is read. Why it works: it
  names the first failure of any comment read.

The counting and the sentiment test belong to
[social listening](../../social-listening/SKILL.md); this playbook is
the reading of the words.

## Inputs

- The posts, each with platform, date, country if known, and whether
  it is an original, a reply or a quote.
- The query version and the sentiment test result from
  [social listening](../../social-listening/SKILL.md). Without a
  passed test, no label is quoted; read for meaning only.
- The brand sheet, the persona and the UAE audience.

## Steps

1. **Sort the script.** Mark each post as Arabic script, Latin-script
   Arabic (Arabizi), English or mixed. Done when none is unsorted;
   convert Arabizi before reading, and mark the conversion as a guess.
2. **Fix the speaker.** Say whether the markers read Emirati, white
   dialect or untabled ([Emirati markers](
   ../frameworks/emirati-markers.md)). Done when each post has one of
   the three or "not told"; a marker is a hint, never proof, and a
   speech that is not Emirati is not named.
3. **Read for meaning, then for tone.** What is said, then how: praise,
   complaint, question, joke, sarcasm, a request. Done when each post
   has one of those and a reason. Sarcasm and humour are the weak point
   of every reader ([humour](../frameworks/humour-and-wordplay.md));
   where a line could be praise or mockery, return `unsure`.
4. **Check words that shift.** A word may be warm in one market and
   rude in another ([words that shift](
   ../frameworks/words-that-shift-meaning.md)). Done when each such
   word is read by each reader group in the audience.
5. **Read the address.** Note how the poster addresses the brand (a
   title, a kunya, a family word) ([address](
   ../frameworks/address-and-honorifics.md)); the reply must answer in
   kind. Done when the right form is noted per post.
6. **Flag the sensitive.** A post that touches religion, royalty, the
   nation or health is marked and passed to the escalation path; the
   system does not argue it ([sensitivities](
   ../frameworks/sensitivities.md)).
7. **Group, then say how sure.** Group by what people want (praise,
   delivery, price, service, rumour). Done when each group has a count
   with its base and a line on what the read could not settle.
8. **Hand back.** Return the grouped read to the editor and the
   listening pack with the unsure list. A reply drafted from it goes
   through the Arabic gate like any other Arabic.

## Done when

Every post has a script, a speaker note or "not told", a meaning, a tone and
a confidence; sensitive posts are flagged; the unsure list is written;
no figure is quoted without its base and a passed sentiment test; and
the report says "checked by automated readers".

## Failure modes

- Reading Arabizi as English and calling it off topic.
- Taking one reader group's word for the whole audience.
- Calling sarcasm praise because the words are warm.
- Quoting a share of positive posts from an untested label.
- Writing that a person or native speaker read the comments.

## Choosing

- Sentiment test not passed: read for meaning only; quote no label.
- Latin-script Arabic: convert first and mark the conversion a guess;
  not as English.
- Post that could be praise or mockery: `unsure`, never a label.
- Post on religion, royalty, the nation or health: flag and pass to
  the escalation path; do not read it for sentiment.
- One reader group's word: not the audience's; read each group.
- Groups with small counts: give the count and its base; no share
  under five posts.

## Traps

- Calling sarcasm praise because the words are warm.
- Quoting a share from an untested label.
- Writing that a person read the comments.
