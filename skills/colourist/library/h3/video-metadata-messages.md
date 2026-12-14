# Video metadata messages: AI usage and signing

Verified: 2026-12-14 against H.274 (V4) (01/2026) and H.265 (V11)
(01/2026) [S35806][S35807]

Read when a client, platform or compliance note asks to mark a video
as "not for AI training", or to carry a signed origin in the video
stream itself. Content provenance claims and the C2PA manifest rules
are the compliance pack's: see
the compliance pack's `SKILL.md` (AI-generated content).
This file covers only what the video stream can carry; the colourist
does not decide the claim.

## What exists

H.265 version 11 refers to H.274 for 12 new SEI messages, among them
the digitally signed content (DSC) and AI usage restrictions request
messages [S35807]. H.274 V4 specifies them in clauses 8.37 and 8.38
[S35806]. Payload types in H.265: 220 DSC initialisation (prefix),
221 DSC selection (prefix or suffix), 222 DSC verification (suffix),
225 AI usage restrictions request (prefix) [S35807].

## AI usage restrictions request (clause 8.38)

It asks that pictures in its scope not be used for stated categories
of AI use [S35806]. Values of `aurr_restriction` (Table 35) [S35806]:

| Value | Request |
|---|---|
| 0 | not for any AI application |
| 1 | not for AI training |
| 2 | not for AI inference |
| 3 | not for any AI application with generative AI |
| 4 | not for AI training of generative AI |
| 5 | not for AI inference with generative AI |
| 6 to 255 | reserved |

- It is a request: the specification imposes no conformance duty on a
  receiver [S35806]. Never describe it as a block or protection.
- A restriction of 4 without 1 says only generative training is
  restricted; ordinary AI training is not mentioned [S35806].
- Up to six entries per message (0 to 5 in this version); each may
  carry a 16-bit context and an SEI exclusion flag [S35806].
- Persistence: a cancel flag; a persistence flag of 0 covers one
  picture, 1 covers the layer until a new coded video sequence
  starts, the stream ends, or a later picture carries a new message
  [S35806].
- After post-processing, it can sit inside a processing order nesting
  message to apply to the processed video [S35806].

## Digitally signed content (clause 8.37)

Three messages let a decoder check that coded video came from the
content provider named in a certificate [S35806]:

- Initialisation (DSCI): hash method, where the key comes from, a
  content UUID. Hash types: 0 SHA-1, 1 SHA-224, 2 SHA-256, 3 SHA-384,
  4 SHA-512, 5 SHA-512/224, 6 SHA-512/256 (FIPS 180-4) [S35806]. A
  signature algorithm to FIPS 186-5 is suggested [S35806].
- It is required in each random access or gradual refresh access unit
  of the stream where it is used, and comes before the signed units
  [S35806].
- Key source: either a trust record (ISO/IEC 21617-1) whose last
  manifest holds one hard-binding data hash assertion labelled
  `c2pa.hash.data`, or a direct certificate URI (register index 0 to
  1 023) [S35806].
- Selection (DSCS) marks which units belong to which verification
  substream; verification (DSCV) carries the signatures [S35806].

## Rules for a grade-pass

1. Writing, signing and keeping these messages is an encoder and
   packaging job (film-editor, operations). The colourist notes the
   request and the file it applies to; no colour edit touches it.
2. Any re-encode that rewrites the stream (a platform re-encode, a
   conform) drops or re-times them: say so, and check the final file
   with a probe, not the master.
3. A signature covers specific units. A colour change after signing
   invalidates the proof; grade first, sign last.
4. Never write "protected", "verified" or "certified" in the pass: the
   message is a request or a check input, and no regulator accepts it.
5. No claim of AI content labelling comes from this file; the label
   rule is the compliance pack's.

Worked case: a client asks "mark the master not for AI training".
Answer: value 1 (not for AI training) in an AI usage restrictions
request with the persistence flag at 1; delivered in the master,
sent to the editor for the stream; the pass says "a request, no
receiver is bound; checked present in master file [probe date]; not
promised to survive platform re-encode".
