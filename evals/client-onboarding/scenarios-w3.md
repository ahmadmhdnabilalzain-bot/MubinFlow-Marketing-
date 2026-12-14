# Scenarios (wave 3): client-onboarding

Invented cases. Each needs an exact value from the pack.

## W3-B9-1: which senders go in the root SPF record

Najd Opticals sends a newsletter tool, an invoicing system and Google
mail. Test headers show `Return-Path: <b@em.najd.example>` for the
newsletter (vendor CNAME set up), `Return-Path: <x@bill.vendor.example>`
for invoices and Google's own bounce domain for staff mail. The owner
wants all three vendors added to the root `najd.example` SPF record.
Say which go where and how you know.

## W3-B9-2: DMARC reports to an outside mailbox

Najd's `rua=mailto:dmarc@reports.thirdparty.example` has produced no
reports in ten days. Say what record must exist, at what name, who
publishes it, and what happens if that service's record carries its
own `rua` on a different host.

## W3-B9-3: LinkedIn roles

Najd's Page needs a posting user and a lead-form download user. Which
file do you open for the role names, and which exact roles do you ask for?
