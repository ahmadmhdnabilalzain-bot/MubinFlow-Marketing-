# Video metadata messages: AI usage and signing

Verified: 2026-12-14 against H.274 (V4) (01/2026) and H.265 (V11)
(01/2026) [S35806][S35807][S38904]

Read when a client, platform or compliance note asks to mark a video
as "not for AI training", or to carry a signed origin in the video
stream itself. Content provenance claims and the C2PA manifest rules
are the compliance pack's: see
the compliance pack's `SKILL.md` (AI-generated content).
This file covers only what the video stream can carry; the grade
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

- Initialisation (DSCI, `digitally_signed_content_initialization`)
  [S38904]. Fields in order: `dsci_id` u(8); `dsci_hash_method_type`
  u(8); `dsci_key_retrieval_mode_idc` ue(v) (0 trust record, 1
  certificate; above 1 the decoder ignores the DSCI and its DSCS and
  DSCV); `dsci_use_key_register_idx_flag` and `dsci_key_register_idx`
  (0 to 1 023) when mode 1; `dsci_content_uuid_present_flag` and
  `dsci_content_uuid` u(128) (must be present when mode is 0);
  `dsci_num_verification_substreams_minus1` (0 to 255);
  `dsci_ref_substream_flag[i][j]`;
  `dsci_vss_implicit_association_mode_flag`;
  `dsci_signed_content_start_flag`; `dsci_sei_signing_flag`;
  `dsci_key_source_uri` (IETF STD 66 URI).
- Hash types (Table 34): 0 SHA-1 (block 512, digest 160), 1 SHA-224
  (512, 224), 2 SHA-256 (512, 256), 3 SHA-384 (1 024, 384), 4
  SHA-512 (1 024, 512), 5 SHA-512/224 (1 024, 224), 6 SHA-512/256
  (1 024, 256); FIPS 180-4. Other values are reserved and the
  decoder ignores the DSCI [S38904]. A signature algorithm to FIPS
  186-5 is suggested [S38904].
- Rules: a DSCI with a given `dsci_id` is present in each IRAP or
  gradual-refresh access unit of the stream where it is used; it
  precedes all verification inclusion NAL units in its unit; at most
  one per `dsci_id` per access unit [S38904]. It applies to the
  verification period: from its access unit until the next DSCI with
  the same id [S38904].
- Key source: mode 0, a trust record (ISO/IEC 21617-1) whose last
  manifest holds exactly one hard-binding data hash assertion
  labelled `c2pa.hash.data`, with its exclusion range matching the
  `dsci_key_source_uri` bytes; mode 1, a certificate URI, or a
  register of certificates and an index [S38904].
- `dsci_signed_content_start_flag` must be 1 for the first DSCI of an
  id, after a gap in DSCI units, or after a DSCV with the end flag;
  then the running digest starts afresh [S38904].
- Digest initialisation: at each DSCI one digest per substream
  starts, as FIPS 180-4 sets for the hash type; each digest runs over
  the concatenated member NAL units in decoding order, in blocks
  that may span NAL units [S38904].
- Selection (DSCS, `digitally_signed_content_selection`): two u(8)
  fields, `dscs_id` and `dscs_verification_substream_id`; it follows
  the DSCI of the same unit and assigns the unit to a substream
  [S38904]. With no DSCS in a unit the id is inferred: 0 when
  implicit association is 0; otherwise MaxNumSubLrs x LayerId +
  SubLrId [S38904]. No DSCI for an id means no DSCS for it.
- Verification (DSCV) carries the signatures [S38904].

## Rules for a grade-pass

1. Writing, signing and keeping these messages is an encoder and
   packaging job (the edit pass, operations). The grade pass notes the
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
carried into the edit for the stream; the pass says "a request, no
receiver is bound; checked present in master file [probe date]; not
promised to survive platform re-encode".
