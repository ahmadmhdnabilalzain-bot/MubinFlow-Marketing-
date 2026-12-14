# Playbook: build, test and hand in an email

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
5. **Run the check script** on the output and fix each item:
   `node skills/crm-email-specialist/scripts/email-check.mjs out.html`.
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
