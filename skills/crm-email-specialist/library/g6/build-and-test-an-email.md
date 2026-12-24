# Playbook: build, test and hand in an email

**Advice only: not a service we sell.**

Verified: 2026-12-13

From a signed-off copy and design to a tested file the performance
lead can release. It sits under the pack's
[email campaign playbook](../../playbooks/email-campaign.md): that one
plans and sends; this one builds and proves the file.

## When to use, and when not

Use for any new template or any email with Arabic, a new layout or a
new platform. Not for a copy-only edit to a live template: change the
text, re-run steps 5 to 7.

## Inputs

`copy-deliverable` (signed off, Arabic checked by the Arabic editor),
`design-deliverable`, the segment and its language split, the
platform and its template syntax, the client's audience log of email
clients (or "unknown").

## Steps

1. **Read the audience's clients.** From the send log or the platform
   report, list the clients above 5 per cent. If unknown, assume the
   [floor](email-client-rendering.md): Outlook for Windows, Gmail
   app, Apple Mail.
2. **Choose the layout** by the Choosing part of the rendering file
   and write why in the build sheet.
3. **Build in MJML** ([MJML](mjml-build.md)) or the platform builder.
   For Arabic follow [RTL](rtl-email-build.md); for access follow
   [accessible email](accessible-email.md).
4. **Compile and pin.** Record the tool version and the command.
5. **No gate reads the HTML**: apply this script by reading it, item by item:
   `skills/crm-email-specialist/scripts/email-check.mjs out.html`.
6. **Test send** through the live path to the seed set
   ([placement](inbox-placement-tests.md)); read headers and the
   one-click pair on a saved message.
7. **Look at it:** two phones, Gmail web, Outlook for Windows if
   available; dark mode; images off. Write what was not tested.
8. **Hand in** the file, the build sheet (versions, layout reason,
   clients tested and not, check output, seed results), the plain
   text part, and the pre-send checklist
   ([pre-send](../../checklists/pre-send.md)).

## Quality gate

Check script clean or each item explained; Arabic tested with real
text; unsubscribe and one-click verified on a real message; untested
clients listed; no claim of compliance; the release decision stays
with the client's release path, not this file.

Worked example: [Najd Dates](build-najd-dates-eid-email.md).

## Choosing

- Gmail app and Apple Mail dominate: hybrid single-column build.
- Outlook for Windows above 15 per cent: add ghost tables and test in
  that client; not a flex layout.
- Arabic audience: the RTL build with the language-split send.
- One-off text announcement: plain-text-style email, no build.
- Template reused weekly: lock it and re-run the check script only.

## Traps

- Testing on one phone and calling it tested.
- No plain-text part.
- Compiling with a different tool version from the one pinned.
- A tick in the platform's preview taken as a render test.
