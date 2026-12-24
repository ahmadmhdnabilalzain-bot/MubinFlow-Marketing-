# `media_make`: pictures and loops for the page

Verified: 2026-12-15 against the contract and the tool host.

Use it to make the art slots of your own landing page build that the
signed generation plan names. You do not write the plan, and you never
ask for what it does not name. You call it only inside a
`landing-page-build` task of your own piece, and only with act `make`.
The quality reviewer judges each attempt; you never accept your own.

The choice of picture or loop and the way to write the prompt are in
[art ordering](../craft/art-ordering.md) and
[GPU studio](../craft/gpu-studio.md).

## The ask

```json
{ "client": "<the task's client>", "act": "make", "piece": "<key>",
  "plan": { "...": "the plan's ref and version" },
  "asset": "<step id in the plan>", "key": "hero-wide-001" }
```

- `client` must be the task's client; `piece` is your task's key.
- `plan` is the reference to the signed generation plan, with its
  version. `asset` is one asset of it.
- `key` is required for `make` and is what makes the call act once. It
  is 8 to 80 characters: letters, digits, `.`, `_`, `:`, `-`, the
  first a letter or digit. Make one new key for each new attempt.
- Same key, same piece and asset: you get the first answer back with
  `replayed: true` and nothing more is spent. A retry after a lost
  answer must reuse the key. The same key for another call is refused
  as `key-used`.
- `promptData` (at most 4,000 characters) and `references` (at most
  14 stored files of the client) are the plan's own on a first
  attempt. Changing either on a first attempt is `plan-refused`.
- Make the phone crop as its own asset, not a crop of the wide one.

## A further attempt: `redo`

An asset has at most two attempts. The second names the first and why:

```json
"redo": { "replaces": 1, "why": "the light falls from the right",
  "cause": "prompt-fault", "fix": "Do state the light side first." }
```

- `replaces`: 1 or 2, an attempt that stands open: the reviewer
  refused it, a charge failed, or it was made and the viewer found it
  not usable. An attempt that stands is `redo-refused`.
- `why`: at most 300 characters, what was wrong.
- `cause`, one of: `brief-gap`, `prompt-fault`, `wrong-route`,
  `rules-break`, `asset-unlocked`, `reference-fault`, `size-fault`,
  `words-fault`, `provider-fault`, `output-fault`, `taste-fault`.
  Never "other".
- `fix`: at most 300 characters and a rule that starts "Do ..." or
  "Do not ...", with no quotation of 25 characters or more of anyone's
  words. It becomes a lesson proposal, so write what to do next time,
  not what went wrong.
- A redo may change `promptData` and `references`; say so in `why`.
- Without `cause` and `fix` the answer is `redo-refused`: nothing is
  sent and nothing is spent.

## What the answer means

`attempt`, `state` (`made`, `pending`, `accepted`, `rejected`,
`failed`, `failed-charged`), `file` (a stored reference), `cost`,
`seed`, `looked` (`usable`, `problem`, `not-available`), `usable`,
`viewerFound`, `replaces`, `redoes`, `replayed`. Call an attempt
usable only where `usable` is `true`. The model, the adapter and the
cost are the operator's: never write them in a client's document.
`looked: not-available` is "not looked at", not "passed".

## Refusals

- `other-client`: `client` is not the task's. Next: fix `client`.
- `not-your-task`: not your piece, not a landing build, or not `make`. Next:
  stop; report.
- `plan-refused`: no plan, asset not in plan, attempt rule,
  first-attempt prompt changed. Next: read the words; ask for an amended plan;
  never split an ask.
- `redo-refused`: no earlier attempt, attempt stands, no cause or fix. Next:
  fix the redo.
- `make-refused`: first-shot gate or the adapter said no. Next: read what is
  missing; report.
- `key-used`: the key made another call. Next: use a new key.
- `not-connected`: no route or adapter for this kind. Next: say "not made"; no
  placeholder.
- `store-failed`, `internal`, `facts-unreadable`: the host failed. Next: try
  once with the same key; else report.

A refusal names plan, attempt or route: report it and stop.
There is no spending cap of ours. When the supplier refuses for lack
of money, the job stops at once, nothing is retried and the lead is
alarmed.

Never fill a slot with a stand-in.
