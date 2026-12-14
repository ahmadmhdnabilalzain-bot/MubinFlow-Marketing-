# C2PA validation: clauses, status codes and the run-time check list

Read when a file carries a C2PA manifest and the question is what a
validator's answer means, which code to write in the record, or which
action and source type the manifest states. It holds the clause
numbers (current and previous), the status codes as spelled and the
assertion fields; the method (find, validate, record) is in
[provenance check](provenance-check.md). Read on 2026-12-14 against
C2PA specification 2.5, the newest the site lists (2.6 returns not
found), and against 2.4 for the previous numbering [S39500][S39501].
Chapters moved in 2.5: clause numbers below are 2.5's, then 2.4's.

## Clause crosswalk (2.5 now; 2.4 before) [S39500][S39501]

- Manifest states: 13.3.4 well-formed, 13.3.5 valid, 13.3.6 trusted
  (2.4: 14.3.4, 14.3.5, 14.3.6)
- Returning results, arrays `success`, `informational`, `failure`:
  14.2, structures 14.2.2 (2.4: 15.2, codes in 15.2.2)
- Validate the signature 14.7; time stamp 14.8 (2.4: 15.7, 15.8)
- Revocation, whole step: 14.9 (2.4: 15.9)
- Stapled OCSP in the manifest store: 14.9.1 (2.4: 15.9.1)
- Online OCSP, with `skipped`, `inaccessible`, `unknown`: 14.9.2
  (2.4: 15.9.2)
- Assertion validation: 14.10; which actions assertion must exist:
  14.10.1.2 (2.4: 15.10.1.2); `c2pa.actions` check: 14.10.4.2.4
  (2.4: 15.10.3.2.3); assertion metadata check: 14.10.4.1 (new in 2.5)
- Ingredients 14.11 (2.4: 15.11); asset content 14.12, data hash
  14.12.1, BMFF hash 14.12.2 (2.4: 15.12)
- Actions assertion: 16.4.1; first action 16.4.1.2; every action
  listed (`allActionsIncluded`) 16.4.1.3; fields 16.4.1.4; digital
  source type 16.4.1.4.5 (2.4: 18.15, 18.15.2, 18.15.3, 18.15.4,
  18.15.4.5)
- Status code lists: Appendix D, D.1 success, D.2 informational, D.3
  failure (2.4: in 15.2.2)

## Revocation: which clause holds which case [S39500]

- Unknown online status: 14.9.2. "If the certStatus field of the
  response is unknown, a signingCredential.ocsp.unknown informational
  code shall be recorded." Same clause: `ocsp.skipped` (validator
  chose no online check) and `ocsp.inaccessible` (no response).
- Stapled case: 14.9.1, a response in the manifest store. All its
  conditions met: `signingCredential.ocsp.notRevoked` (or an online
  check as well). Only `certStatus` revoked: failure
  `signingCredential.ocsp.revoked`. 14.9.1 defines no `unknown`.
- Stapled in the `rVals` header or added by later generators: 14.9
  introduction. No revocation method at all: treated as not revoked.
- Valid (13.3.5) fails only on `signingCredential.ocsp.revoked`, so
  unknown, skipped and inaccessible leave the manifest valid.

## States and where they are defined [S39500]

- Well-formed (clause 13.3.4): follows the spec; allowed assertions only; each
  assertion and ingredient meets its rules
- Valid (clause 13.3.5): well-formed, unmodified since signing,
  `claimSignature.validated`, `claimSignature.insideValidity`, and not
  `signingCredential.ocsp.revoked`
- Trusted (clause 13.3.6): valid and `signingCredential.trusted`

Validation steps: 14.5 locate the active manifest (14.5.5 check the hard
binding matches), 14.6 claim, 14.7 signature, 14.8 time stamp, 14.9
revocation (14.9.1 stapled, 14.9.2 online), 14.10 assertions (14.10.4.2.4
the `c2pa.actions` check), 14.11 ingredients, 14.12 asset content (14.12.1
data hash, 14.12.2 BMFF hash). Results are returned as `success`,
`informational` and `failure` arrays of `{code, url, explanation}`
(14.2.2); codes are listed in Appendix D (D.1 success, D.2 informational,
D.3 failure) [S39500].

## Status codes that decide a review, as spelled [S39500]

- `claimSignature.validated` (success): signature checks out
- `claimSignature.insideValidity` (success): signed inside the certificate's
  validity
- `signingCredential.trusted` (success): signer chains to a trust list the
  validator holds
- `signingCredential.ocsp.notRevoked` (success): not revoked at signing
- `assertion.dataHash.match` (success): file bytes match the hard binding
- `signingCredential.ocsp.unknown` (informational): revocation status unknown:
  treat as valid, not confirmed
- `signingCredential.ocsp.skipped` (informational): validator chose no online
  check
- `signingCredential.ocsp.inaccessible` (informational): online check got no
  answer
- `timeOfSigning.outsideValidity` (informational): claimed signing time outside
  the chain's validity or after the trusted time stamp
- `ingredient.unknownProvenance` (informational): an ingredient has no manifest
- `assertion.dataHash.mismatch` (failure): bytes changed after signing
  (tampering or re-save)
- `assertion.bmffHash.mismatch` (failure): same, for video and audio boxes
- `claimSignature.mismatch` (failure): signature failed
- `claimSignature.outsideValidity` (failure): signed outside the certificate's
  validity
- `signingCredential.untrusted` (failure): signer on no trust list the
  validator holds
- `signingCredential.invalid` (failure): credential not valid for signing
- `signingCredential.ocsp.revoked` (failure): the issuer revoked the credential
- `claim.hardBindings.missing` (failure): no hard binding present
- `assertion.action.malformed` (failure): "An actions assertion is
  malformed", such as `c2pa.created` or `c2pa.opened` missing, doubled or
  not the first action of the first actions assertion (14.10.4.2.4), no
  `actions` field, or `when` beside `whenStart` or `whenEnd`
- `assertion.metadata.malformed` (failure): "The processStart and
  processEnd fields of an assertion's metadata are present but
  processStart is later than processEnd" (14.10.4.1; new in 2.5). Only
  that check runs on an assertion's metadata; its other content is not
  validated
- `manifest.inaccessible` (failure): a non-embedded (remote) manifest was
  inaccessible at the time of validation
- `manifest.inaccessible.malformed` (failure): the store was retrieved and
  is readable but cannot be interpreted as a valid store, such as a
  malformed JUMBF structure or an unrecognised box format (14.5.2.1,
  14.5.3.1)
- `manifest.inaccessible.encrypted` (failure): the store is encrypted or
  inside an encrypted region of the asset
- `claim.malformed` (failure): a required claim field is absent, or
  `claim_generator_info` has no `name` (14.6.2)

A manifest with only `ocsp.unknown`, `skipped` or `inaccessible` is still
Valid (13.3.5 rejects only `ocsp.revoked`); write "valid, revocation not
confirmed". Other codes of the same families exist in Appendix D (hashed
URIs, ingredients, cloud data, live video); write any code exactly as the
validator printed it [S39500].

## Assertion fields to read (16.4.1) [S39500][S39501]

- Label `c2pa.actions.v2` (v1 `c2pa.actions` is deprecated). Field `actions`
  is an array; each action has `action`, optionally `digitalSourceType`,
  `softwareAgent`, `when` (or `whenStart` and `whenEnd` in v2), `reason`,
  `description`, `changes` and `parameters` (with `ingredients` or v1
  `ingredient`).
- 16.4.1.3, every action listed: "The generator shall set the
  actions-map-v2 field, allActionsIncluded". True: every action is
  described. False, or omitted: "additional, unrecorded actions may have
  been performed". 2.5 states "In previous versions of this
  specification, this field was optional"; 2.4 (18.15.3) said "should".
  A file opened and re-saved unchanged must set it true.
- 16.4.1.2: a new asset's first action is `c2pa.created`; an asset
  made by opening another starts with `c2pa.opened` (parentOf
  ingredient, no source type needed). In 2.5 one of the two must be the
  first action of the first actions assertion, in `created_assertions`
  or `gathered_assertions` and not both (14.10.1.2, 14.10.4.2.4); 2.4
  said "no more than one" in the set (18.15.2). `c2pa.created` always
  carries a `digitalSourceType`.
- Actions an audit meets (Table 4): `c2pa.created`, `c2pa.opened`,
  `c2pa.placed` (a componentOf ingredient added), `c2pa.addedText`
  (visible text added), `c2pa.adjustedColor`, `c2pa.filtered`,
  `c2pa.cropped`, `c2pa.resized`, `c2pa.edited`, `c2pa.modified`,
  `c2pa.dubbed`, `c2pa.mixed`, `c2pa.converted`, `c2pa.repackaged`,
  `c2pa.published`, `c2pa.redacted`. `c2pa.color_adjustments` and
  `c2pa.removed` are deprecated. A custom action is namespaced
  (`com.example.name`).
- `digitalSourceType` (16.4.1.4.5): an IPTC term, as a URL, or
  `http://c2pa.org/digitalsourcetype/empty` or `.../trainedAlgorithmicData`.
  A generated image carries
  `http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia`.
  The `c2pa.ai-disclosure` assertion (16.8.2) adds `modelType` and
  `humanOversightLevel` (`fully_autonomous`, `prompt_guided`,
  `human_validated`).
- Redaction may not remove `c2pa.actions` (failure
  `assertion.action.redacted`).

## Signing algorithms and model types [S40900][S40901]

Read when a validator prints an algorithm, a signer asks which to use,
or a manifest names an AI model. C2PA 2.5 clause 12.3.1 lists the
allowed claim signature algorithms; its deprecated list is empty. The
IANA COSE registry (updated 2026-11-13) gives each its number.

- ES256 -7, ES384 -35, ES512 -36 (ECDSA): allowed; IANA marks them
  "Deprecated" in favour of the fully specified names below
- ESP256 -9, ESP384 -51, ESP512 -52: allowed; same maths as ES256,
  ES384, ES512 with the curve fixed (P-256, P-384, P-521)
- PS256 -37, PS384 -38, PS512 -39 (RSASSA-PSS): allowed
- EdDSA -8: allowed for the Ed25519 instance only; IANA marks -8
  "Deprecated". Fully specified `Ed25519` is -19. Ed448 (-53) is on
  the IANA list but not on C2PA's: not allowed
- ML-DSA-44 -48, ML-DSA-65 -49, ML-DSA-87 -50: allowed; signatures
  about 2420, 3309 and 4627 bytes; the key's parameter set must match
- Pairing: P-256 with ES256 or ESP256, P-384 with ES384 or ESP384,
  P-521 with ES512 or ESP512; a validator may reject other pairings
- The two sources disagree on "deprecated": C2PA governs a manifest
  (its list is empty, so ES256 is not a defect); IANA's column only
  says what COSE users should prefer. Write the algorithm as printed.

Model types (`c2pa.types.model.*`, Table 8) name an AI model in the
asset type assertion (16.6.3, `c2pa.asset-type.v2`, `types` field) and
as `modelType` in `c2pa.ai-disclosure` (16.8.2). Values: `.caffe`,
`.caffe2`, `.catboost`, `.coreml`, `.flax`, `.huggingface.transformers`,
`.jax`, `.keras`, `.lightgbm`, `.ml_net`, `.mxnet`, `.onnx`,
`.openvino` (also `.openvino.parameter`, `.openvino.topology`),
`.paddle`, `.pytorch`, `.sklearn`, `.tensorflow`, `.tensorrt`,
`.tflite`, `.torchscript`, `.xgboost`; bare `c2pa.types.model` is a
model no other value describes. A value outside the table is an
entity namespace (such as `com.example.types.x`), not an error.
The value says the format of the model, not that the output is
true or safe.

## Run-time check list

1. Fix the file: hash and size. A re-saved file is a new file.
2. Run the validator; save its output as printed, with version and date.
3. State the manifest state with its clause: well-formed (13.3.4), valid
   (13.3.5), trusted (13.3.6) or failed with the failure code.
4. Look for `assertion.dataHash.mismatch` or `assertion.bmffHash.mismatch`:
   the bytes changed after signing; ask for the original.
5. Read the revocation line: `ocsp.notRevoked` is confirmed (stapled,
   14.9.1, or online, 14.9.2); `ocsp.unknown` (14.9.2), `skipped`,
   `inaccessible` are "not confirmed" and the manifest stays valid;
   `ocsp.revoked` fails it.
5a. Look for the malformed family: `manifest.inaccessible.malformed`
   (store unreadable), `claim.malformed`, `assertion.action.malformed`,
   `assertion.metadata.malformed` (processStart after processEnd). Each
   is a failure: ask the supplier for the original; do not repair.
6. Read the first action. `c2pa.created` with a trained-media source
   type means generated: label it. `c2pa.opened` means an edit of an
   earlier file: follow the ingredient.
7. Read every later action for `c2pa.addedText`, `c2pa.placed`,
   `c2pa.filtered` and the like: they say what changed after
   creation, not whether the content is true.
8. If `allActionsIncluded` is not true or is absent (16.4.1.3), write
   "actions may be incomplete".
9. Write the record line: state, codes, source type, signer, date.
   Without a validator write `held: manifest present, not validated`.

Worked case (invented): a hero still arrives; the validator prints
`claimSignature.validated`, `signingCredential.untrusted`,
`signingCredential.ocsp.unknown`. State: valid (13.3.5) but not
trusted (13.3.6), revocation not confirmed. First action `c2pa.created`
with `trainedAlgorithmicMedia`: generated. A later `c2pa.addedText` is
the studio's headline. Record: "valid, not trusted, revocation not
confirmed, generated, text added after". Label it; do not call it
trusted.

Second worked case (invented): a clip prints `manifest.inaccessible`
and, from a second tool, `assertion.metadata.malformed`. The first says
a remote manifest was not fetched (state unknown, hold, retry once);
the second is a failure on the manifest read: processStart is after
processEnd. Record both codes as printed; ask for the original.
