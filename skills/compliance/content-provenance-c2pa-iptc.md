Verified: 2026-12-14

# Content provenance: C2PA manifests and IPTC source types

Read when a file from an AI tool, an editor or a stock source goes into
a deliverable, when a platform shows or drops a credential, when a
client asks "how do we prove it is AI" or "how do we keep the label",
and when text, logos or edits are added to a generated image. The
legal duty to label and the platform rules: [AI-generated
content](ai-generated-content.md). This file holds the mechanics.

Sources: C2PA Technical Specification 2.5 (October 2026) [S30814] and
the IPTC Digital Source Type vocabulary [S30815], both opened
2026-12-14. No UAE rule mandates either standard; they are how a file
carries its own record [judgment].

Exact labels, clause numbers and the dated IPTC list: [C2PA labels and
clauses](c2pa-labels-and-clauses.md).

Map: manifest basics (1), hard and soft binding (2), update manifests
(3), actions to record (4), IPTC values (5), typeset text over a
generated image (6), checks and traps (7).

## 1. What a manifest is

- A C2PA manifest is a signed record inside or beside a file: claims
  about who made it and what was done, with a signature. It is
  tamper-evident: a change that is not recorded breaks validation
  [S30814].
- A file may carry a chain of manifests. The latest one is the active
  manifest; older ones stay as ingredients, so the history survives.
- A credential proves what a signer asserted, not that the content is
  true. A file with none proves nothing either way [judgment].

## 2. Hard binding and soft binding

- Hard binding: one or more cryptographic hashes that identify the whole
  asset or part of it. It proves this manifest belongs to this exact
  file and that the file has not changed. A manifest holds no more than
  one hard-binding assertion [S30814] 12.2.
- The type depends on the format: a data hash over byte ranges for any
  file; a box hash for JPEG, PNG, GIF and other box formats; a BMFF
  hash for MP4 and similar; a collection hash for a folder of assets;
  a multi-asset hash for a file with parts, such as an Ultra HDR image
  [S30814] 12.2.2.
- Soft binding: an identifier computed from the content, such as a
  fingerprint, or an invisible watermark. It lets a copy that differs in
  bits (resized, recompressed) be matched to its manifest, and lets a
  stripped manifest be found again in a repository. A soft binding may
  never serve as the hard binding [S30814] 12.2.3.
- Metadata outside the manifest (EXIF, XMP) should be inside the hard
  binding where possible; it is attributed to the signer only if it is
  copied into a signed assertion [S30814] 12.2.2.9.
- Practical rule [judgment]: any re-export (resize, transcode, caption
  burn-in) breaks the hard binding. A tool that cannot write a new
  manifest leaves a file with a broken or missing credential. Export
  from a tool that signs, then test.

## 3. Update manifests

An update manifest adds assertions without touching the content
[S30814] 11.3.3:
- Use it when the content and everything covered by the bindings stay
  the same, for example adding a note or recording a publication.
- It holds no hash assertions, because the content has not changed.
- Its actions may only be one of four: c2pa.edited.metadata, c2pa.opened,
  c2pa.published, c2pa.redacted. Any other action, or a thumbnail,
  implies a content change and is rejected (failure code
  manifest.update.invalid).
- It holds exactly one ingredient assertion, relationship parentOf,
  pointing to the manifest and signature of the asset being updated.
- It may not redact the hard-binding assertion or the c2pa.actions
  assertion of the asset it updates (8.8 on redaction).
- Where the existing hash fixes the manifest store by offset and length,
  the store must start at the same offset after updating.
So a tool that crops, filters or places a layer must write a standard
manifest (new hard binding), not an update manifest.

## 4. Actions that matter in agency work [S30814] 16.4

- c2pa.created: the file was made new. Compulsory first action for a
  new asset; its digitalSourceType says how it began. At most one
  created or opened action in a whole manifest.
- c2pa.opened: an existing asset was opened for editing and is set as
  the parentOf ingredient. No digitalSourceType needed with it.
- c2pa.placed: another asset was placed in as a componentOf ingredient
  (a photo, a logo, a generated layer).
- c2pa.edited, c2pa.modified, c2pa.drawing, c2pa.filtered,
  c2pa.resized, c2pa.translated, c2pa.rendered, c2pa.reviewed.
  Version 2.5 added modified, rendered and reviewed, and deprecated
  c2pa.removed in favour of c2pa.deleted [S30814] F.1.
- c2pa.edited.metadata and c2pa.published: allowed in update manifests.
- 2.5 adds a c2pa.ai-disclosure assertion: model type and name, an
  identifier, a content profile with a human oversight level. It
  complements digitalSourceType; it does not replace it [S30814] 16.8.2.
  Oversight values it pairs with source types: fully_autonomous with
  trainedAlgorithmicMedia; prompt_guided with trainedAlgorithmicMedia;
  human_validated with compositeWithTrainedAlgorithmicMedia;
  not applicable with digitalCreation.

## 5. IPTC digital source types in use [S30815]

Values live under http://cv.iptc.org/newscodes/digitalsourcetype/; the
XMP field is Iptc4xmpExt:DigitalSourceType. Live terms (2026-12-14):
- digitalCapture: captured with a digital camera or recorder.
- computationalCapture: multi-frame capture merged by non-generative
  processing (HDR).
- negativeFilm, positiveFilm, print: digitised from film or a print.
- humanEdits: augmentation, correction or enhancement by humans using
  non-generative tools.
- digitalCreation: made by a human using non-generative tools.
- algorithmicallyEnhanced: sharpening or noise reduction without
  changing the main content.
- trainedAlgorithmicMedia ("Created using Generative AI"): made
  algorithmically by a model trained on captured content.
- compositeWithTrainedAlgorithmicMedia ("Edited using Generative AI"):
  augmentation, correction or enhancement using a generative model,
  such as inpainting or outpainting.
- compositeSynthetic ("Composite including generative AI elements"): a
  mix of several elements, at least one generative.
- composite: a mix of several elements, any of which may or may not be
  generative. compositeCapture: a mix of elements all captured.
- algorithmicMedia: made purely by an algorithm with no training data.
- dataDrivenMedia, screenCapture, virtualRecording.
- Retired: minorHumanEdits (retired 2024-09-17), digitalArt (retired
  2024-09-17), softwareImage (retired 2022-06-14). Do not write them.
C2PA adds two values: empty (a blank new file) and trainedAlgorithmicData
(model output that is data, not media) [S30814] 16.4.1.4.5.

## 6. Text set by a person over a generated image

The case: a designer takes a generated image and types a headline, a
price or a logo on it in a layout tool. Reading the two standards
together [judgment]:
1. The picture content is still generated. A human edit with
   non-generative tools does not change that origin. Never relabel the
   result humanEdits or digitalCreation.
2. In C2PA the layout tool opens the generated file (c2pa.opened, a
   parentOf ingredient whose manifest records c2pa.created with
   trainedAlgorithmicMedia) and records the type as c2pa.placed or
   c2pa.edited actions. The parent's record stays in the chain, so the
   final file's history still shows the generative start.
3. For the flat export, write trainedAlgorithmicMedia in the IPTC
   field when the picture itself is the generated element. Use
   compositeSynthetic when generated and non-generated pictures are
   combined, or compositeWithTrainedAlgorithmicMedia when a generative
   model edited an existing real image.
4. The typeset text is a human element and the credential should name
   the editing tool in the action's softwareAgent. It does not remove
   the AI record.
5. If the tool cannot write C2PA, write the IPTC field by hand with
   exiftool and keep the generator's original file with its manifest in
   the project folder, tied to the export by name [judgment].
6. The visible label duty is separate: see the AI content file. A
   credential is not a viewer label.

## 7. Checks and traps

- After every export: read the credential with a validator (the C2PA
  verify tool or the platform's own reader), read the IPTC field with
  exiftool, and log both with the file name, date and tool.
- Stripping happens at upload on many platforms; the log, not the
  public file, is the agency's proof [judgment].
- Do not describe an update manifest as "re-signed content"; it is
  metadata only.
- Do not write a compositing or "AI-assisted" claim from memory of the
  tool's marketing; read the file.
- Version drift: 2.3 (December 2025), 2.4 (April 2026), 2.5 (October
  2026); a validator built on an older version may reject newer actions
  [S30814] F.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
