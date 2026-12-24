# Provenance when text is placed over a generated picture

Verified: 2026-12-14 [S38102] [S38103] [S40201]. The legal duty and the platform
labels are in the compliance pack ([content provenance](
../../compliance/content-provenance-c2pa-iptc.md), [labels and
clauses](../../compliance/c2pa-labels-and-clauses.md)); this file is
what the generation plan records. Plan step 9b points here.

## Values to record (table)

| Step | C2PA action | digitalSourceType (IPTC URI tail) |
|---|---|---|
| Generator makes the picture | `c2pa.created` | `trainedAlgorithmicMedia` |
| Layout tool opens that file | `c2pa.opened` (parentOf) | none needed |
| Logo or picture placed | `c2pa.placed` (componentOf) | on the ingredient |
| Text added in post | `c2pa.addedText` | `humanEdits` (optional) |
| Export resized | `c2pa.resized` | none |
| Flat export, IPTC field | not an action | `trainedAlgorithmicMedia` |

Base URI: `http://cv.iptc.org/newscodes/digitalsourcetype/`.

## Rules

1. The picture stays generated. Typeset text is a human edit with
   non-generative tools (`humanEdits`: "augmentation, correction or
   enhancement by one or more humans using non-generative tools"); it
   never turns the file into `humanEdits` or `digitalCreation` as a
   whole [S38103].
2. `c2pa.created` needs a `digitalSourceType` and a manifest holds at
   most one created or opened action. The editor therefore opens the
   generated file (`c2pa.opened`, parent) and records the text as
   `c2pa.addedText`; the parent's `trainedAlgorithmicMedia` stays in the
   chain [S38102] 16.4.1.2, 16.4.1.4.5. Spec Table 4: "Textual content
   was inserted into the asset, such as on a text layer or as a
   caption." [S40201]. Do not use `c2pa.edited` for text.
3. `c2pa.placed` is for another asset set in as a `componentOf`
   ingredient (a logo file, a real photograph). It must point to that
   ingredient; the validator rejects it otherwise (`assertion.action.
   ingredientMismatch`) [S38102].
4. Real photograph plus generated layer: `compositeSynthetic`. A
   generative model edits a real picture (inpaint, outpaint):
   `compositeWithTrainedAlgorithmicMedia` [S38103].
5. An ingredient with no manifest may carry its own
   `digitalSourceType`; one with an active manifest may not carry both
   (`assertion.ingredient.malformed`) [S38102] 16.5.12.
6. `digitalSourceType` on `c2pa.addedText` is optional (16.4.1.4.5: "An action
   may include a digitalSourceType key") [S40201]. We set `humanEdits` only
   when the client's own person typed the text with a non-generative tool; text
   set by our code takes none [judgment]. If the tool writes nothing, keep the
   generator's file and log the IPTC value by hand.

## Worked case (fictional)

A sweets reel still from the generator carries `c2pa.created`,
`trainedAlgorithmicMedia`. The compositing step opens it, sets the price line
and places the shop logo. Record: `c2pa.opened`; `c2pa.placed` for the logo
(componentOf); `c2pa.addedText` for the price line;
`c2pa.resized` on export. IPTC field on the flat file:
`compositeSynthetic` if the logo is a captured or drawn element beside
the generated picture, else `trainedAlgorithmicMedia`. Log both with the
file name.
