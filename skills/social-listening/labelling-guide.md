# Labelling guide

Read when labelling the 200 posts or settling a disputed label.

## What is being labelled

The sentiment of the post towards the subject of the query (the brand,
product or topic), not the writer's mood and not the tool's view.
Label from the post alone; do not look up the author or the thread.

Classes (one per post):

- positive: praise, thanks, recommendation, intent to buy or return.
- negative: complaint, anger, warning, refusal, call to boycott.
- neutral: a question, a fact, news, an ad repost, a price query, a
  booking request.
- unclear: unreadable, off topic, a name collision (for example
  سحاب meaning "clouds"), or an emoji with no context. Scored apart.

Flags (add any that apply; flags do not change the class):
sarcasm, mixed, dialect, arabizi, code-switch, religious-phrase.

## Rules

1. Mixed posts: label the overall verdict. Where the post praises one
   thing and condemns another with equal weight, label neutral and add
   the flag mixed.
2. Sarcasm: label the intended meaning. If two readers cannot agree on
   the intent, label unclear and flag sarcasm. Sarcasm is the usual
   place a tool is confidently wrong [S18].
3. Questions: neutral, unless the question is a complaint in disguise
   ("why does nobody answer?"): negative.
4. Religious and courtesy phrases carry meaning that a word list
   misses [judgment]:
   - ما شاء الله, الله يعطيكم العافية, جزاكم الله خير: warmth or thanks;
     positive when attached to the brand.
   - إن شاء الله: neutral; it states a plan.
   - حسبي الله عليهم: strong negative.
   - الله يهديكم: ambiguous; read the rest of the post, else unclear.
5. Emoji count when the text is neutral; they do not override words.
   A laughing emoji after a complaint usually marks sarcasm.
6. Reposts and quotes: label the added comment; a bare repost is
   neutral.
7. News headlines about the brand: neutral unless the post adds
   opinion; sentiment of the event is not sentiment about the brand.
8. Competitor mentions: label towards the client only if it is
   named; otherwise unclear.

## Worked examples (fictional posts, fictional clinic)

1. "ما شاء الله، الدكتورة ريم ممتازة والموعد كان بالوقت"
   (Mashallah, Dr Reem is excellent and the appointment was on time.)
   positive; religious-phrase.
2. "كم سعر جلسة الليزر؟" (How much is a laser session?) neutral.
3. "حسبي الله على اللي ما يرد على الواتساب" (God is enough for me
   against whoever does not answer on WhatsApp.) negative;
   religious-phrase.
4. "برافو، ساعة وأنا أنتظر. خدمة خمس نجوم 👏" (Bravo, I have waited an
   hour. Five-star service.) negative; sarcasm.
5. "وايد زحمة والانتظار ساعة، بس الليزر كان زين" (Very busy and an hour's
   wait, but the laser was good.) neutral; mixed; dialect.
6. "sa7ab clinic wayed zain, 7agazt mbarra7" (Sahab clinic very good, I
   booked yesterday.) positive; arabizi; dialect.
7. "Great results but the parking is a nightmare" positive or neutral:
   mixed; the verdict is in the first clause; label positive and flag.
8. "سحاب اليوم غطت السما" (Clouds covered the sky today.) unclear;
   name collision.
9. "🙄" alone: unclear.
10. "الله يهديكم" alone: unclear.

## Agreement and disputes

Two readers label all 200; compute Cohen's kappa [S20]. Under 0.60 the
rules are not clear enough [S29]; list the disputed posts by flag,
tighten the rule for the flag with the most disputes, relabel those
posts and recompute. Keep a short log of each rule change with its
date, so a later re-test uses the same rules.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
