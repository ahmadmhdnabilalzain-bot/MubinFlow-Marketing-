# Playbook: read what named accounts post

## Trigger

Step 3 of the weekly watch; a new client; a ride that needs
proof that the leaders have or have not used a thing. Output:
counts and measures for the note's `figures`.

## Inputs

The five leaders named in the client's `research-dossier` (the city
field) and its nearest-field accounts; the client's account; the span.

## Steps

1. List handles and platforms; check the 40-account and 600-post
   limits of the task. Done when the list fits.
2. Call `public_read` for each account, then its posts since 28 days
   ago ([reading public figures](../frameworks/reading-public-figures.md)).
   Done when each read is stored and `complete` and `notRead` are noted.
3. Ask for the measures over the stored readings. Done when posts a
   week by kind, share by kind, median views over followers by kind
   and the client's gap to the leaders' median are in hand.
4. Find kinds that moved: share at least doubled across 3 or more
   accounts. Done when moving kinds are listed with counts.
5. For each, read 5 posts as a person would: the hook, the sound as
   named, the language. Record what, not who commented.
6. Write what the leaders do not do: a kind, a language, a place,
   a person on camera. Done when the difference is stated.

Replies and creator posts are read as themes and counts: see
[listen to replies](listen-to-replies.md). Ad libraries are read
on the public pages with `web_read`
([read the Ad Library](read-ad-library.md)):
the agent notes address, first seen, hook and offer in the agency's
working paper.

## Decision points

- Fewer than five posts for a kind: "not enough to say".
- An account hides its figures: use what is read; name `notRead`.
- A provider reading that is cut: say `complete` false.

## Failure modes

- Reading only the top post of each account.
- Naming a rival in anything a client sees: the rival study is the
  agency's own working paper and is never shown to the client. The
  paper may name accounts; client text says "accounts in the field".
- Storing commenters.

## Effort

45 minutes for a client of five leaders.

## Traps

- Comparing accounts of different size on raw views.
- Quoting a boosted post as the account's norm.
- Reading the list once and never refreshing it.

## Choosing

- First baseline: five leaders and the client, 28 days.
- Proof that leaders have not used a thing: read 60 posts a handle
  and say "not seen in 60 posts".
- A new format: add accounts from the nearest field.
- Over 40 accounts: stop; narrow the question.
