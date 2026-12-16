# File upload: formats, limits, checks, storage

Verified: 2026-12-16 (OWASP File Upload cheat sheet and MDN read).

Use when: a form or app lets a visitor send a file (CV, photo,
document, proof of payment). Not for: how a media library is organised
(see [headless CMS modelling](headless-cms-modelling.md)), bot abuse of
the form (see [form spam](../../frameworks/form-spam-controls.md)).

Map: the screen from "Upload screen"; checks from "Checks that count";
storage from "Storage and scanning"; the choice from "Choosing".

## Upload screen

- Formats: list the few types the job needs and no others (a CV: PDF
  and DOCX; a photo: one image type the client agreed). Show the list
  and the size limit next to the control, in both languages. [S45700]
- `accept` on the input is a hint that narrows the file picker; it
  does not stop a file reaching the server. [S45705]
- Limits: one size limit per file and one per form, set from what the
  storage and the email or CRM step can take. The server enforces
  them; the browser check only saves a wasted wait. [S45700]
- Progress: show bytes sent and a cancel button; cancel aborts the
  request (`AbortController`) and leaves nothing half stored.
  [judgment]
- Retry: one automatic retry for a network drop, then a clear message
  and a manual retry button that keeps the chosen file. [judgment]
- Keep the form fields if the upload fails; never ask the visitor to
  fill the form again.
- Error copy, one line per failure, plain and in both languages: wrong
  type (name the allowed ones), too large (name the limit), network
  failure (say it can be retried), refused after checking (say it
  could not be accepted; do not explain the scan). [judgment]
- Accessibility: the control has a visible label, the limits sit in
  its description, and progress and errors are announced in a live
  region.

## Checks that count

Client checks help people; every rule is enforced again on the server.

1. Allowlist the extension, after decoding the name. Blocklists are
   weak on their own: double extensions, null bytes, case changes and
   alternate server extensions get past them. [S45700]
2. The `Content-Type` header comes from the sender and can be spoofed;
   use it as a quick check only. [S45700]
3. Check the file's signature (its first bytes) against the expected
   type. It is also easy to bypass, so never use it alone. [S45700]
4. An extension is not security: no one check is enough, so layer
   them. [S45700]
5. Images: decode and re-encode into an allowed format and strip
   metadata, with an up-to-date library that has resource limits. A PDF
   can hold script and embedded files: remove them (content
   disarm and reconstruction) before anyone opens it. Refuse ZIP
   files unless the brief needs them. [S45700]
6. Replace the visitor's filename with a generated one (a random id);
   if the original name must show, cap its length and limit its
   characters. [S45700]
7. Only identified or authorised visitors may upload, and the upload
   request is protected against cross-site forgery. [S45700]

## Storage and scanning

- Store on a different host or private bucket, outside the web root.
  A public file is served by a handler that maps an id to the file,
  not by its path. [S45700]
- Hand out a signed link of short life for a private file; never a
  permanent public URL for personal documents. [judgment]
- Permissions: the app may write; nothing else may read or run the
  file. Turn off per-directory config overrides on any upload folder.
  [S45700]
- Malware scanning: run antivirus or a sandbox where one exists. Name
  who owns it in the hand-over (the host, a plugin, or the client's
  service) so nobody assumes another party does it. [S45700][judgment]
- Retention: set an end date for each kind of file and delete on it;
  a deletion route for the visitor goes through the data owner (see
  [data protection](../../../compliance/data-protection.md)).
- Offer a way to report illegal or abusive content when files are
  publicly retrievable. [S45700]
- Frontend side: a filename or file text shown back on a page goes in
  as text, never as HTML (see
  [security basics](../../frameworks/security-basics.md)).

## Choosing

- Form posts the file to the server: fits a small CV or photo upload.
  Misfit: a large video (use a direct-to-storage signed upload).
- Direct to storage with a signed upload link: fits large files and a
  serverless host. Misfit: when the file must be inspected before
  storage; scan after landing and quarantine until clean.
- Platform's own upload (Shopify, WordPress forms plugin): fits when it
  has type and size limits; check them against this list.
- Email attachment: misfit for personal documents (see
  [security basics](../../frameworks/security-basics.md)).

## Quality gate

Done when each rule above has a server-side test with a wrong type, a
renamed extension, an oversize file and a cancelled upload; the error
copy is in both languages; and the hand-over names the scan owner and
the retention date.
