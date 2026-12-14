# C2PA validation: clauses, status codes and the run-time check list

Read when a file carries a C2PA manifest and the question is what a
validator's answer means, which code to write in the record, or which
action and source type the manifest states. It holds the exact clause
numbers, the status codes as spelled and the assertion fields; the
method (find, validate, record) is in [provenance check](
provenance-check.md). Verified: 2026-12-14 against C2PA specification
2.5, the newest version the site lists [S37701]. Clause numbers are 2.5's;
older versions number some clauses differently.

## States and where they are defined [S37701]

- Well-formed (clause 13.3.4): follows the spec; allowed assertions only; each
  assertion and ingredient meets its rules
- Valid (clause 13.3.5): well-formed, unmodified since signing,
  `claimSignature.validated`, `claimSignature.insideValidity`, and not
  `signingCredential.ocsp.revoked`
- Trusted (clause 13.3.6): valid and `signingCredential.trusted`

Validation steps: 14.5 locate the active manifest (14.5.5 check the hard
binding matches), 14.6 claim, 14.7 signature, 14.8 time stamp, 14.9
revocation (14.9.1 OCSP in the manifest, 14.9.2 online OCSP), 14.10
assertions (14.10.4.2.4 the `c2pa.actions` check), 14.11 ingredients, 14.12
asset content (14.12.1 data hash, 14.12.2 BMFF hash). Results are returned
as `success`, `informational` and `failure` arrays of `{code, url,
explanation}` (14.2.2); codes are listed in Appendix D (D.1 success, D.2
informational, D.3 failure) [S37701].

## Status codes that decide a review, as spelled [S37701]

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
- `assertion.action.malformed` (failure): actions assertion wrong, such as no
  or two `c2pa.created`/`c2pa.opened`
- `manifest.inaccessible` (failure): a remote manifest could not be fetched

A manifest with only `ocsp.unknown`, `skipped` or `inaccessible` is still
Valid (13.3.5 rejects only `ocsp.revoked`); write "valid, revocation not
confirmed". Other codes of the same families exist in Appendix D (hashed
URIs, ingredients, cloud data, live video); write any code exactly as the
validator printed it [S37701].

## Assertion fields to read (16.4.1) [S37701]

- Label `c2pa.actions.v2` (v1 `c2pa.actions` is deprecated). Field `actions`
  is an array; each action has `action`, optionally `digitalSourceType`,
  `softwareAgent`, `when` (or `whenStart` and `whenEnd` in v2), `reason`,
  `description`, `changes` and `parameters` (with `ingredients` or v1
  `ingredient`). Field `allActionsIncluded` says whether any other action
  was left out.
- 16.4.1.2: a new asset's first action is `c2pa.created`; an asset
  made by opening another starts with `c2pa.opened` (parentOf
  ingredient, no source type needed). At most one of the two in the
  whole set. `c2pa.created` always carries a `digitalSourceType`.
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

## Run-time check list

1. Fix the file: hash and size. A re-saved file is a new file.
2. Run the validator; save its output as printed, with version and date.
3. State the manifest state with its clause: well-formed (13.3.4), valid
   (13.3.5), trusted (13.3.6) or failed with the failure code.
4. Look for `assertion.dataHash.mismatch` or `assertion.bmffHash.mismatch`:
   the bytes changed after signing; ask for the original.
5. Read the revocation line: `ocsp.notRevoked` is confirmed;
   `ocsp.unknown`, `skipped`, `inaccessible` are "not confirmed";
   `ocsp.revoked` fails the manifest.
6. Read the first action. `c2pa.created` with a trained-media source
   type means generated: label it. `c2pa.opened` means an edit of an
   earlier file: follow the ingredient.
7. Read every later action for `c2pa.addedText`, `c2pa.placed`,
   `c2pa.filtered` and the like: they say what changed after
   creation, not whether the content is true.
8. If `allActionsIncluded` is not true, write "actions may be
   incomplete".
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
