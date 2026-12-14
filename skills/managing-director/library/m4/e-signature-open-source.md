# E-signature: DocuSeal and Documenso

Verified: 2026-12-14

Read when the agency wants to send proposals, contracts and approvals
for signature without a paid signature product. Nothing is adopted;
paid plans need the owner. Not legal advice: whether a given document
may be signed electronically, and which kind of signature it needs, is
the agency's counsel's call against the UAE source of the day. A tool
here is a workflow, not a certificate; no claim of legal effect is made.

## DocuSeal

- Licence: AGPL v3 with a Section 7(b) additional term: a covered work
  must keep the original DocuSeal attribution in interactive user
  interfaces [S10307]. So the free build cannot be white-labelled.
- Features in the free build, as listed: 12 field types; file storage
  on disk or on S3, Google or Azure object storage; automatic PDF
  signature; PDF signature verification; mobile signing; an API and
  webhooks; embedded signing forms [S10316].
- Paid ("Pro") features listed: company logo and white-label, user
  roles, automated reminders, SMS invitation and identity checks,
  conditional fields and formulas, bulk send, SSO/SAML [S10316]. Any of
  these needs the owner.
- Arabic: the README says 7 UI languages and 14 signing languages
  [S10316]; the locale file has an Arabic entry [S10322]. Test an Arabic
  document with a right-to-left field layout before use.
- Settings that matter: storage location (disk or object store, and
  its country), email sending domain (SPF and DKIM), webhook URL and
  secret to your own system, retention and deletion, an admin account
  with two-step sign-in, and backups of database and files.

## Documenso

- Licence: AGPL v3 for the main code; `packages/ee` is under a
  commercial licence that permits production use only under an
  agreement with the vendor [S10308]. An Enterprise plan exists
  [S10317].
- Needs: a PostgreSQL database; Docker optional; a TypeScript stack;
  the developer quickstart starts the app, a database and a test mail
  server [S10317]. Production set-up: follow the vendor's self-hosting
  guide of the day.
- Arabic: the language file path read was not found; not verified.

## What a signed file must carry

Keep per signed document: the final PDF, the audit trail (who, when,
from which address), the hash or verification result, and the sender's
record. Record the retention period the contract sets. Check by opening
a signed PDF in a second reader and verifying the signature there.

## Trap

Sending a client contract through a tool whose email domain is not
authenticated: the message lands in spam, the client does not sign, and
the project starts without a contract. Send a test to three mail
providers first.

## Choosing

- DocuSeal fits an agency that wants proposals and contracts signed by
  clients with few steps, a stored audit trail and an API. It does not
  fit if the agency's brand must replace the tool's (white-label is
  paid) or if nobody will keep a server.
- Documenso fits an agency with a TypeScript developer who wants to
  build signing into its own portal. Why not for a non-technical team:
  production set-up is developer work, and parts are commercial.
- Near alternative: a paid signature product. Why not by default: it
  costs money (needs the owner); it fits when counsel requires a
  signature type the open tools do not provide.
- Not a signature: a PDF with a typed name. Fits only low-risk
  approvals the contract allows.
