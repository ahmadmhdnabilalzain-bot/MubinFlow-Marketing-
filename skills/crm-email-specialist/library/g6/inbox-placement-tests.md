# Inbox placement tests and seed lists

Verified: 2026-12-13

A placement test sends a message to test mailboxes and records the
folder each one lands in. It is a sample, not a measure of the
audience's inbox.

## When to use, and when not

Use before a first send from a new domain or IP, after a template or
header change, and when engagement drops without a cause. Do not use
as the only evidence: a seed mailbox has no history with the sender,
so it behaves unlike a real subscriber.

## What can be run here

- Free: send to your own mailboxes at Gmail, Outlook.com, Yahoo and
  one Gulf host, and read the folder and the headers
  (`Authentication-Results`). This pack's check script reads a saved
  raw message for the two unsubscribe headers.
- Free dashboards: Google Postmaster Tools shows spam rate
  and authentication for Gmail recipients only [S6119]; its
  reputation dashboards are being retired.
- Paid placement tools (GlockApps, Litmus, Validity): needs the
  managing-director agent.
  Not run; no price was read.

## Rules: rule, start, depart, trap

1. **Test the real path.** Start: send through the same platform,
   domain, IP and template as the live send. Trap: a test from a
   personal mailbox that proves nothing about the platform.
2. **Use a small, mixed seed set.** Start: 6 to 10 mailboxes: Gmail
   (free and Workspace), Outlook.com, Yahoo, Apple iCloud, and the
   client's own domain. Trap: ten Gmail seeds.
3. **Read headers, not only folders.** Start: SPF, DKIM, DMARC lines
   in `Authentication-Results` and the alignment. Trap: "inbox" with
   DKIM failing; it will not last.
4. **Fresh seeds, fresh results.** A seed that the platform has seen
   sends before is not new. Start: label each run with date and
   template. Trap: comparing a May run to a December run.
5. **Never buy or share seed addresses of real people.** Seeds are
   mailboxes you own or a vendor's.

## Choosing

- **Own mailboxes plus Postmaster Tools** fits a small or mid client
  and every first send; it cannot see Outlook or Yahoo reputation.
- **Paid seed panel** fits a large sender with a dedicated IP and a
  deliverability complaint; not a client sending 5,000 a month.
- **Live canary: a 1 to 2 per cent engaged segment first** fits a
  large send with a known list; not a first-ever send, which needs
  the [ramp](../../frameworks/volume-ramp.md).

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Seed set named; path identical to live; headers read; date and
template recorded; no claim beyond what a sample shows.
