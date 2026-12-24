# Email signatures: what each mail client does to them

Verified: 2026-12-14 (Gmail and Microsoft help pages read; a 2007
Microsoft page on the Word rendering engine read; the check script
ran; the Microsoft roaming-signature pages and the Exchange Online
parameter page read). The per-client CSS data is in the support tables
file, from the Can I email data file.

Per-client support tables, dark mode and the right-to-left markup are in
[support tables](email-client-support-tables.md).

Use when: a client's staff paste a signature into Gmail, Outlook or
Apple Mail and it breaks, or a template must work in all three. Not
for: the build steps (see [email signature](
../../playbooks/make-the-email-signature.md)); newsletters (the
graphic-designer pack holds email design).

Map: limits from "Limits"; clients from "Client by client"; Arabic
from "Arabic"; the script from "Ran here"; choice from "Choosing".

## Limits

- Gmail: up to 10,000 characters in a signature, and an image counts
  toward that limit; resize if it errors [S10651].
- Working size: about 10 KB of HTML, far under any limit [judgment].
- Width: 600 px at most [judgment]; most phones show less.

## Roaming and central signatures

Facts [S38300][S38301]:
- Outlook roams signatures from build 2303: they are stored in the
  user's mailbox, for Microsoft 365 and Outlook.com mailboxes only.
  Exchange on-premises, third-party and POP or IMAP accounts do not
  roam.
- On the first run Outlook copies only the signatures set as default for
  new messages or for replies and forwards into the mailbox. The others
  stay on the device under "Signatures on this device", usable but not
  editable unless tied to an account. Nothing is overwritten.
- Add-ins that rewrite signatures on disk or in the registry stop
  working once roaming is on.
- Tenant switch (Exchange Online): `Set-OrganizationConfig
  -PostponeRoamingSignaturesUntilLater $true` disables roaming for
  Outlook on the web and new Outlook for Windows; the default is
  `$false` (roaming on). Then set the signature per mailbox with
  `Set-MailboxMessageConfiguration` (`SignatureHtml`, `AutoAddSignature`,
  `AutoAddSignatureOnReply`).
- Device switch (classic Outlook, Windows): DWORD `DisableRoamingSignatures`
  = 1 in `HKCU\Software\Microsoft\Office\16.0\Outlook\Setup`, or the
  same name under `HKCU\SOFTWARE\Policies\Microsoft\Office\16.0\
  Outlook\Setup` for Group Policy; it stops migration at rollout
  [S38300].
- Microsoft has no plan to support roaming signature management in the
  Graph API [S38301]. A signature tool should use the Outlook signature
  API with event-based hooks [S38301].
- Google Workspace central signatures: the admin help page loads by
  script and was not readable today [unverified]; do not state its
  steps.
Choose: a client on Microsoft 365 with a signature vendor: the
client's IT sets the tenant switch to `$true` and the registry value,
then lets the vendor manage. A client with no vendor and under a few
dozen staff: leave roaming on and have each person paste the template
once.

## Client by client

- Gmail: signatures are set in Settings; formatting and images are
  added through the box or by pasting; keep to a table with inline
  styles [S10651] [judgment].
- Outlook: Microsoft's page covers new Outlook for Windows, classic
  Outlook for Windows, Outlook on the web and Outlook.com, and says
  that for bullets, tables or borders you may build the signature in
  Word and paste it in [S10657]. The 2007 page records that Outlook
  then used Word's engine to render HTML, with only a subset of HTML
  and CSS level 1 [S10652]; it is old, so treat it as the reason to
  keep layout in tables with inline styles and test, not as today's
  support list [unverified].
- Apple Mail: how a signature is installed was not sourced today
  [unverified]; how it renders is in the support tables [S38304]. The
  client checks its own Mac and iPhone.
- Rule: the same file is never assumed to render the same. We render it
  in code and send no test mail; the client checks its mail apps.
- Starting point: a two-column table (logo, text), inline styles, no
  background images, no web fonts, a system font stack with the Arabic
  font as a fallback list [judgment].
- Dark mode: a transparent logo with dark text may vanish; supply a
  logo version that holds on both grounds.
- Trap: a screenshot of the signature as an image. It is blocked,
  unreadable to a screen reader and not clickable.

## Arabic

- Put the Arabic block in its own table with `dir="rtl"` as an HTML
  attribute and the same on its cells; CSS alone can be dropped on
  paste [judgment]. Keep Latin names and numbers in their own spans.
- Check Arabic names mix with Latin company names without flipping.
- Digits: Western unless the client says otherwise; the phone number
  is one unbroken left-to-right run.

## Ran here

`../../scripts/signature-check.mjs` checks one signature file for
size, width, real text, image alt and size, and `dir="rtl"` on Arabic.
Its four tests pass. It does not render the file in a mail client; no
client was run here.

## Worked example (invented)

Khaleej Legal, a Sharjah firm, has 12 staff. One template, fields from
the data sheet: name, title, phone, firm, an Arabic line. The HTML
passes the script (4.2 KB, 520 px wide, alt on the logo). The client
pastes it into Gmail, Outlook and Apple Mail and sends screenshots back. The
legal footer is the firm's own text, placed not written.

## Choosing

- One HTML table template, pasted per person: staff up to a few
  dozen. Misfit: a firm of hundreds; use the central signature tool
  of their mail system.
- A central tool in the mail system: a large staff with changing
  details. Misfit: a tiny client with no admin.
- An image banner as a swap-in block below the text: a campaign line.
  Misfit: the whole signature as one image.
- Plain text only: a client with strict policy. Misfit: a brand
  that needs its mark in every message.

## Quality gate

The script passes; the file rendered in code at both widths and in
both modes; the client's screenshots filed, else "not checked in <app>"; Arabic
block right to left; footer client-owned.
