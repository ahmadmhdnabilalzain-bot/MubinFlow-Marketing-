Verified: 2026-12-14

# C2PA 2.5: clause numbers, action and assertion labels, IPTC list

Read when you must name a C2PA label exactly, cite a clause, check what
a tool wrote into a file, or choose an IPTC source type value. The
working rules and the typeset-text case are in [content
provenance](content-provenance-c2pa-iptc.md); this file is the lookup.

Source: C2PA Technical Specification 2.5, October 2026, read in full on
2026-12-14 [S30814]. IPTC vocabulary [S30815]. Clause numbers below are
those of that edition; later editions renumber, so re-check.

Map: where things sit (1), assertion labels (2), action labels (3),
ingredients and digital source type (4), disclosure, receipts and
other labels (5), IPTC terms with dates (6).

## 1. Where things sit

- 2.3.13 hard binding; 2.3.14 soft binding; 8.8 redaction of
  assertions; 11.3.3 update manifests; 12.2 binding to content
  (12.2.2 hard bindings, 12.2.2.9 non-C2PA metadata, 12.2.3 soft
  bindings).
- 16.2 table of standard assertions. 16.3 content binding and
  integrity. 16.4 provenance and workflow. 16.5 ingredient. 16.6
  content description and enrichment. 16.7 trust and validation
  adjuncts. 16.8 policy and disclosure. 16.9 supporting structures.
- 16.4.1 actions: 16.4.1.2 at least one actions assertion; 16.4.1.4
  fields; 16.4.1.4.5 digital source type; 16.4.1.5 watermarking;
  16.4.1.12 actions and ingredients; 16.4.1.13 deprecated actions.
- 16.4.5 repository receipt; 16.5.3 ingredient relationships; 16.8.1
  environmental sustainability; 16.8.2 AI disclosure.
- Appendix F: version history (2.5 October 2026, 2.4 April 2026, 2.3
  December 2025, 2.2 May 2025, 2.1 September 2024, 2.0 January 2024,
  1.4 November 2023).

## 2. Assertion labels (16.2, table 3)

Content binding and integrity (16.3):
- c2pa.hash.data; c2pa.hash.boxes; c2pa.hash.bmff.v3 (bmff removed,
  bmff.v2 deprecated); c2pa.hash.collection.data;
  c2pa.hash.multi-asset; c2pa.hash.segment; c2pa.soft-binding.
Provenance and workflow (16.4):
- c2pa.actions and c2pa.actions.v2; c2pa.asset-ref;
  c2pa.external-reference; c2pa.linked-resource-integrity;
  c2pa.repository-receipt.
Ingredient (16.5): c2pa.ingredient, .v2 and .v3 (use v3).
Content description (16.6):
- c2pa.alternative-content-representation; c2pa.asset-type
  (deprecated) and c2pa.asset-type.v2; c2pa.cloud-data;
  c2pa.depthmap.GDepth; c2pa.embedded-data; font.info; c2pa.metadata;
  c2pa.thumbnail.claim and c2pa.thumbnail.ingredient.
Trust and validation (16.7):
- c2pa.certificate-status; c2pa.session-keys; c2pa.time-stamp.
Policy and disclosure (16.8):
- c2pa.ai-disclosure; c2pa.environmental-sustainability.
Rules worth knowing:
- A manifest holds at most one hard-binding assertion and any number
  of soft bindings (12.2).
- An update manifest holds no hash assertions, no thumbnail and only
  four action values (11.3.3; section 3 below).
- A linked-resource-integrity assertion appears only in
  created_assertions (16.4.3).
- An external reference assertion should sit in gathered_assertions;
  putting one in created_assertions makes the signer answerable for
  the data it points to (16.4.2).

## 3. Action labels (16.4.1)

Live labels: c2pa.converted, c2pa.created, c2pa.cropped, c2pa.deleted,
c2pa.drawing, c2pa.dubbed, c2pa.edited, c2pa.edited.metadata,
c2pa.enhanced, c2pa.filtered, c2pa.mastered, c2pa.mixed, c2pa.modified,
c2pa.opened, c2pa.orientation, c2pa.placed, c2pa.published,
c2pa.redacted, c2pa.remixed, c2pa.rendered, c2pa.repackaged,
c2pa.resized, c2pa.resized.proportional, c2pa.reviewed,
c2pa.transcoded, c2pa.translated, c2pa.trimmed, c2pa.unknown,
c2pa.watermarked.bound, c2pa.watermarked.unbound.
Meaning, short:
- Non-editorial: edited.metadata, enhanced (noise reduction,
  sharpening), published, redacted, repackaged, resized.proportional,
  transcoded, converted, watermarked.bound and .unbound.
- Perceptible: cropped, deleted, drawing, dubbed, filtered, mastered,
  mixed, orientation, placed, remixed, rendered, resized, translated,
  trimmed.
- c2pa.edited is for editorial changes; when the signer cannot tell
  whether a change is editorial, it must use c2pa.modified.
- c2pa.unknown: something happened but the claim generator cannot say
  what.
- c2pa.reviewed: content read and assessed without change.
- c2pa.watermarked.bound needs a soft-binding assertion naming the
  watermark, referenced in relatedAssertions (16.4.1.5).
Deprecated, never write (may appear in old files, 16.4.1.13):
c2pa.copied, c2pa.formatted, c2pa.version_updated, c2pa.printed,
c2pa.managed, c2pa.produced, c2pa.saved, c2pa.removed (use
c2pa.deleted); c2pa.watermarked (use bound or unbound).
Action fields (16.4.1.4): reason (redaction values include
c2pa.PII.present, c2pa.invalid.data, c2pa.trade-secret.present,
c2pa.government.confidential), when (or whenStart and whenEnd, never
both), softwareAgent (or softwareAgentIndex), digitalSourceType,
changes, parameters, description. A toolchain that applies a filter to
every photo it ingests declares c2pa.filtered each time, even where the
effect is not visible.

## 4. Ingredients and digital source type (16.5, 16.4.1.12)

- Relationship values (16.5.3): parentOf (the asset derives from it;
  also used with update manifests), componentOf (one of several
  parts), inputTo (input to a computational process such as an AI
  model that led to this asset).
- Adding a parentOf ingredient requires a c2pa.opened action; adding
  a componentOf one requires c2pa.placed (standard manifests only).
- A c2pa.created action for a generated asset may reference inputTo
  ingredients to record prompts or reference images.
- c2pa.deleted may reference a componentOf ingredient when it removes
  all of that ingredient's content.
- An ingredient with an active manifest takes its digital source type
  from that manifest; one without may carry its own digitalSourceType
  field, equal to a signed c2pa.created. An ingredient assertion may
  not carry both activeManifest and digitalSourceType (16.5.12).
- Every standard manifest needs an actions assertion; exactly one
  c2pa.created or c2pa.opened, in the first actions assertion of
  created_assertions or of gathered_assertions, not both, else
  assertion.action.malformed (2.5, 14.10.1.2 step 4); created needs a
  digitalSourceType. allActionsIncluded is required: true states every
  action is listed (16.4.1.3). Clause map 2.4 to 2.5: see the
  quality-reviewer pack, `library/review-method/c2pa-validation.md`.

## 5. Disclosure, repository receipts and other labels

AI disclosure, label c2pa.ai-disclosure (16.8.2) [S30814]:
- Fields: modelType (required, from table 8, such as c2pa.types.model,
  c2pa.types.model.huggingface.transformers, .caffe, .coreml, .flax),
  modelName, modelIdentifier (URI or package URL), contentProfile,
  scientificDomain (arXiv taxonomy codes such as cs.AI), metadata.
- contentProfile.humanOversightLevel: fully_autonomous (no review after
  the model output), prompt_guided (humans set prompts or settings but
  gave no final approval) or human_validated (a human approved the
  output before release).
- Fields marked pending in the edition read: modelFrontier,
  trainingCleared, category, harmEvaluation, evaluationMethod,
  evaluationDate. Do not write them.
- It complements digitalSourceType and actions; it is not a label for
  viewers.
Environmental sustainability, c2pa.environmental-sustainability
(16.8.1): energy_kwh, carbon_kgco2e (gross, no offsets), water_litres,
each with a value of zero or more and an optional measurementMethod in
reverse-DNS form. An action may point to it through relatedAssertions.
Ingestion: the c2pa.repository-receipt assertion (16.4.5, new in 2.5)
proves a manifest store was ingested by a manifest repository: a
JSON-LD repository object, an anchor with a proof and its location, and
the identifier of the active manifest. It may appear only in an update
manifest. The spec's reader's guide adds that ingredients must be
validated when they are ingested. Use it to prove, for
example, that the agency's registry held a credential on a given day
[judgment].

## 6. IPTC digital source types, with dates [S30815]

Twenty terms; 17 live and 3 retired (list read 2026-12-14). Modified
dates in brackets.
- digitalCapture (2024-09-17); computationalCapture (2024-09-17);
  negativeFilm and positiveFilm (2024-09-26); print (2024-09-17).
- humanEdits (2024-09-17); digitalCreation (2024-09-17);
  algorithmicallyEnhanced (2024-10-23).
- trainedAlgorithmicMedia, "Created using Generative AI" (2024-10-23);
  compositeWithTrainedAlgorithmicMedia, "Edited using Generative AI"
  (2024-09-17); compositeSynthetic, "Composite including generative AI
  elements" (2022-06-14); composite, "Composite of elements, any of
  which may or may not be generative AI" (2024-09-17);
  compositeCapture (2022-06-14).
- algorithmicMedia (2022-06-14); dataDrivenMedia (2022-06-14);
  screenCapture (2024-09-17); virtualRecording (2024-09-17).
- Retired: minorHumanEdits (retired 2024-09-17, "minor augmentation
  or correction by a human"); digitalArt (retired 2024-09-17, "media
  created by a human using digital tools"); softwareImage (retired
  2022-06-14, "created by computer software").
C2PA adds http://c2pa.org/digitalsourcetype/empty and
trainedAlgorithmicData (16.4.1.4.5).

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
