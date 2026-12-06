# Third-party notices

Nothing here is a claim of compliance or certification.

- `pdfjs-dist` 5.4.149, Apache-2.0: reads the text of a PDF with its
  positions (`src/pdf.ts`). Node has no PDF reader, and a PDF's text
  sits in compressed streams under font encodings; it cannot be taken
  with Node's own modules.
- `pdf-lib` 1.17.1, MIT: cuts one page out of a PDF so that a scanned
  page can be shown to the model alone (`src/pdf.ts`). Node cannot
  rewrite a PDF.
- `@anthropic-ai/claude-agent-sdk` 0.3.337: the model vendor's own
  client, as in the runner (`src/sdk-see.ts` only); see the runner's
  notice for its terms.
- `zod` 4.6.7, MIT: the strict shape of the model's answer.
- `tsx` 4.23.15, MIT, `vitest` 5.1.2, MIT and `@types/node` 22.20.7,
  MIT (development).

Word, PowerPoint and Excel files are read with Node's own `zlib` and a
small zip reader (`src/zip.ts`) and XML walker (`src/xml.ts`), so no
library is added for them.
