# Terms and rights

Verified: 2026-12-14 (terms page effective 23 March 2026).
Pages: [S12][S3][S6][S1][S10].

## Which tier, which rule

- Paid services: Google does not use prompts (with system instructions,
  cached content and files such as images, videos and documents) or
  responses to improve its products, and processes them under its data
  processing addendum. Google logs prompts and responses for a limited
  time to detect breaches of its prohibited use policy and meet legal
  duties, and data may be stored or cached in any country where Google
  or its agents have facilities [S12].
- Unpaid services (AI Studio and the free quota): content and answers
  are used to improve Google's products, and human reviewers may read
  and annotate input and output after it is detached from the account.
  The terms say not to send sensitive, confidential or personal
  information to them [S12].
- In the EEA, Switzerland and the UK, paid-service data terms apply to
  all services; making API clients available to users there needs paid
  services only [S12].
- Omni and Nano Banana 3 list no free-tier calls, but the Omni pricing
  row still shows the free-tier data use as "Yes". Rule: never use a key
  on the free tier for client material; check the project is billed
  before the first call [S3][judgment].

## Ownership and use of output

- Google does not claim ownership of generated content; it may generate
  the same or similar content for others and keeps that right [S12].
- The user is responsible for the use of generated content and for what
  those it is shared with do with it; attribution may be required where
  the API returns citation data [S12].
- "Same or similar for others" means no exclusivity: never promise a
  client that a generated face, mascot or scene is unique [S12]
  [judgment].
- Whether a client holds copyright in an AI-made film is a legal
  question this pack does not answer; send it to counsel.

## Watermarking and labelling

- Every Omni film and every Nano Banana picture carries SynthID,
  invisible to viewers and detectable programmatically [S1][S13].
- SynthID is not a public label. Where a platform, a client contract or
  the law requires a visible or declared "AI-generated" label, add it
  yourself; the UAE and platform rules sit in `../compliance/SKILL.md`.
- What the mark proves, who can check it and what it survives:
  `synthid.md`. Speech and music carry an audio mark too.
- Re-encoding, cropping and heavy grading may weaken a watermark; the
  pages read give no figure. Keep the original file with its
  interaction id as provenance [judgment].

## Prohibited uses

- No attempt to bypass safety features; Google's prohibited use policy
  applies [S12]. That policy bars, among others: impersonating a living
  or dead person without disclosure in order to deceive; misleading
  claims of expertise in health, finance or law; and misrepresenting
  generated content as made solely by a human in order to deceive
  [S18]. It is being updated on 5 January 2027: re-read it then [S18].
- No use in clinical practice or to give medical advice, or where
  medical-device approval is needed [S12]. For a clinic client, film
  and pictures show a service, never a diagnosis or outcome claim
  (fixture client Sahaab; `../compliance/SKILL.md`).
- Minimum age 18 for API use; clients may not be directed at under-18s
  through the API [S12].
- API clients may only be offered in available regions [S12]. The
  United Arab Emirates is on the list read on 2026-12-10 [S25].

## People, minors and likeness

- Some recognisable people cannot be uploaded or edited; images of
  minors cannot be uploaded in the EEA, Switzerland or the UK [S1].
- Anywhere: a real person's face or voice in a generated film needs
  their written consent and the client's release before generation; the
  agent prepares the request and waits [judgment].
- Do not generate a named real person, a politician, a ruler or a
  public figure; do not ask Omni to mimic a living artist [judgment].

## Client material leaving for Google

1. The client's record must allow it (`mayLeave`); with no record,
   nothing leaves.
2. Use only the paid key attested for the project (`paidTier`).
3. Prefer `store=false` for footage that will not be edited again, and
   delete uploaded files at once; stored interactions stay 55 days on
   paid (adjustable down to 7) [S6].
4. Never put a secret, a key or a client contract in a prompt; logs keep
   prompts [S12][S6].
5. Do not send footage of staff, patients or customers without their
   consent on record; for the clinic, no patient images ever.

## Grounding terms

Results of Grounding with Google Search or Maps may not be cached,
resold, analysed or used to train; displayed text may be kept up to two
years for display evaluation and chat history; Maps data may not be
used for training [S12]. Do not use grounding to build a data set.

## Traps

- A key on the free tier because "it is only a test": the free tier
  uses content to improve products and human reviewers may read it;
  no client material, ever.
- Promising a client that a generated face, mascot or scene is theirs
  alone: Google may produce the same or similar for others.
- Sending client footage to a service whose data may be stored in any
  country where Google has facilities, without the client's leave
  setting allowing it.
- Treating "Google does not claim ownership" as "the client owns the
  copyright": a legal question, for counsel.

## Choosing

- Which tier for client work: paid, project billed, checked before the
  first call; free only for the agency's own non-sensitive tests.
- Whether the client's picture or footage may be sent: only if the
  client's record allows it (`mayLeave`); with no record, nothing
  leaves.
- A client in the EEA, UK or Switzerland: paid-service terms apply to
  all services, and some editing features are unavailable for uploads
  (see [Omni edit and extend](omni-edit-extend.md)).
- A copyright or exclusivity question: counsel; the pack states what
  Google's terms say and no more.
- Not suited: any statement that using the tool makes a piece compliant
  or approved.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
