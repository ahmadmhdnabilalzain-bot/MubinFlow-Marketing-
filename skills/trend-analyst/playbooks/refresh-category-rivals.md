# Playbook: refresh the stored top five of a category

Verified: 2026-12-14

## Trigger

Once a month for each category the agency has taken orders in, and at
once when an order meets an entry in `org/category-rivals.json` whose
`asOf` is more than 45 days old (stale). A category with no entry is
built once, on first use, the same way. Output: the category's entry
in the file, signed by the marketing-strategist.

## Inputs

The category (named as the client's line of business), the current
entry if one exists, the public read of accounts (`public_read`), the
video reader, and the UAE file. The bar for websites is the best
anywhere we studied; for social and ads it is the client's own city.
This list is social: it is read for the client's city, named in
`source`.

## What an entry holds

`category`; `city` (one entry per city); `asOf` (the date of the read);
five `accounts`, each with `handle`, `site`, why it works (two plain
sentences) and the ids of the posts studied; `source` (how the five were
found). Nothing the client sees: the file is the agency's own working
paper.

## Steps

1. Find the field. List accounts in that city that sell what the category
   sells, with a public Instagram page the platform shows as verified
   or that the brand's own site links. Done when at least eight are
   listed with the reason each is in the field, not next door.
2. Choose five: three direct, two that set the standard of the
   category. Keep an account that is still on the list and still
   posts at least four times a month; swap one that does not, and say
   why. Done when each of the five has a reason written.
3. Read each account's last 30 posts through `public_read`
   ([reading public figures](../frameworks/reading-public-figures.md)):
   date, format, caption language, hook, call to action, visible
   counts, paid label. Watch each video through the video reader;
   write "not watched" where it was not, and count it. Done when
   each account has a stored reading with `complete` and `notRead`.
4. Say why it works. For each account name the two or three posts
   that beat its own median and the shot fact behind each (the
   opening, the length, the language, the voice), not "good
   content". Done when each account has its two sentences and the
   studied post ids.
5. Write the entry: `asOf` today, the five accounts, the `source`.
   Done when the entry holds every field and no handle is invented.
6. Send it to the marketing-strategist, the one reviewer and the
   signer; answer each note. Done when the strategist's signature is
   logged. An entry is used only once signed.

## Decision points

- Fewer than five fit the field in the city: take the nearest kind of
  account there and say so in `source`.
- An account hides its figures: use what is read; name `notRead`.
- A reading is cut by the provider: `complete` false, and the entry
  says which account.
- A new category in the middle of an order: build it first; the
  order waits for the signature, not for a fixed time.

## Failure modes

- Copying last month's five without reading again.
- Five accounts of one size, none that sets the standard.
- An account from outside the city because it is more famous.
- A client's name or figures in the entry.

## Effort

One category: five accounts of 30 posts, about two hours. It is
shared by every client of that category and city until it is stale.

## Choosing

- Keep an account that still posts at least four times a month and
  still sets the category's pace.
- Swap an account that has gone quiet or lost its standing.
Near alternative: refresh only when a client asks; not allowed, since
an order must find the entry fresh.
