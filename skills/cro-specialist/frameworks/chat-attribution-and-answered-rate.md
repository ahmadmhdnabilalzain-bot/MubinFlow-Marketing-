# Chats, calls and hours: attribution, answered rate, labelling sample

Use when visitors arrive from a tracked link and then talk to the
business in WhatsApp or by phone, when a layout changes by opening
hours, or when conversations must be labelled by channel by hand.
Counting basics are in [conversion counting](conversion-counting.md).

Decision rule: a chat belongs to the channel that carried the visitor
into it, shown by something the link or the first message carries; where
nothing carries it, call it "unknown" and report the unknown share.

Map: tracked link to chat from "From a tracked link to a chat"; hours
layouts from "Answered rate by hour band"; labelling from "Sampling
conversations to label".

## From a tracked link to a chat

The campaign tags on a link live in the browser's visit. A tap on a
WhatsApp link opens the app, and the tags do not go with it; only the
prefilled message text does. [S45] So the channel must be written
into what crosses over.

1. Tag the entry link ([UTM convention](../../measurement/utm-convention.md)):
   source, medium, campaign. Click the live link and check the visit
   lands under the right channel; link-in-bio tools and in-app
   browsers can drop the tags.
2. Fire `click_whatsapp` on each tap with the page, the button place
   and the visit's `utm_source` as parameters ([event taxonomy](
   ../../measurement/event-taxonomy.md)). Done when taps by channel
   can be listed.
3. Put a short code in the prefilled text from the same tag, "ref IG-
   spring", per page and channel [judgment]. The visitor can edit
   the text, so the code is evidence, not proof.
4. The person answering codes each new chat in a sheet: code seen,
   code missing, source said in words, outcome. Ten minutes a day.
5. Reconcile monthly, per channel: chats coded ÷ taps. Chats far
   above taps means the route is partly outside the site; taps far
   above chats means people stop at the app. Report the share with no
   code as its own line, never spread over the channels.
6. Do not match a chat to a visit by time alone; if you must, label it
   "probable" and keep it out of the channel totals [judgment].
7. Ads that open WhatsApp directly report a message in the ad
   platform, not a site visit: a separate route, reconciled separately.

## Answered rate by hour band

A layout that shows a call button in office hours and a message route
after them can lose leads in the gap. Measure the gap, not the taps.

1. Fix the bands in the business's local time and the hours in force
   that week (Ramadan and Friday hours differ; record them).
2. Per band, count: taps (`click_to_call`, `click_whatsapp`, form
   starts), calls received from the phone log, calls answered, calls
   returned, first replies in chat, forms answered. [judgment]
3. Compute, per band: answered rate = calls answered ÷ calls received;
   returned rate = missed calls called back within the promised time ÷
   missed calls; reply rate = chats and forms with a human reply within
   the promised time ÷ all; median time to first reply.
4. Reached rate = leads who had a human conversation within the
   promise ÷ taps and starts. The layout works if the after-hours
   reached rate is close to the in-hours one; the difference is what
   the layout costs. [judgment]
5. Small counts: a rate from fewer than 30 events is a range, not a
   point: [intervals](../../measurement/intervals.md), "A proportion
   from a small panel", and [noise in counts](
   ../../measurement/small-sample-decisions.md).
6. If missed calls are material, the fix is staffing or a callback
   promise, not button wording.

## Sampling conversations to label

When there are too many chats to label by hand (say 300), or a first
pass was made by a model, label a sample and say how it was drawn.

1. Frame: every conversation in the window, from the inbox export,
   not the ones someone remembers.
2. Strata [judgment]: code present by channel, and no code split by
   hour band. Label all of a small stratum; draw at random, with the
   seed written down, from a large one. Aim for 30 or more labelled per
   stratum.
3. Labels: channel, outcome, and "unknown". Two independent passes label 10 to
   20% of the sample; write the share where they agreed, then the rule that
   settles each kind of disagreement.
4. Worked case (invented): 300 chats. Coded Instagram 90 and coded site
   60: verify 20 each. Uncoded in hours 90 and uncoded after hours 60:
   label 40 from each. The sheet holds 120. If 14 of 40 uncoded in-hours
   chats say Instagram, the stratum share is 35%, with a range of about
   plus or minus 11 points once the finite stratum is allowed for
   ([intervals](../../measurement/intervals.md), "Finite populations
   and partial samples"). Scale each stratum by its size before adding.
5. Report the channel shares with ranges and the unknown share. No
   names or numbers in the notes.

## Choosing

Read 2026-12-14 from WhatsApp's own page [S18100]: a click-to-chat
link is `https://wa.me/<number>` with the full international number,
no zeros, brackets or dashes; `?text=` carries the URL-encoded
prefilled message; `https://wa.me/?text=` gives a message with no
number. Nothing on that page carries a campaign tag to the app, so
the code in the text is the only carrier [S18100].

- Few chats a day, one person answers: pick code in the text plus a daily
  sheet; not time matching. Cheap; the sheet is the record.
- Many chats, several channels: pick code plus a stratified label sample; not
  labelling all by hand. Strata give a range at a fraction of the effort.
- Ads open WhatsApp directly: pick the ad platform's own message count,
  reported apart; not site taps. There is no site visit to tag.
- Business answers by phone in office hours only: pick answered rate by hour
  band; not button wording tests. The loss is in the gap, not the label.
- Under 30 events a band: pick a range and the raw counts; not a point rate. A
  small panel moves too much.

Do not use the code where the client will not have it answered by a
person who reads it; an unread code is noise. The link format and the
absence of tag carry-over are the vendor's page; the pick by brief is
[judgment].

## Failure modes

- Counting a tap as a chat, or a chat as a sale.
- A code that the page adds only to one language's links.
- Reading a changed answered rate from one week of ten calls.
