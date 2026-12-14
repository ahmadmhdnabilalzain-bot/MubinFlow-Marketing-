# Choosing a sending service and an IP

Verified: 2026-12-13

An email service provider (ESP) sends the mail; an IP address carries
the reputation. A senior chooses the service for the client's volume,
integrations and support, then the IP for the client's pattern.

## When to use, and when not

Use at a new account, a migration ([migration
playbook](../../playbooks/platform-migration.md))
or a deliverability fault tied to the pool. Prices change weekly: no
price is quoted here; read the vendor page on the day, and any paid
plan "needs the managing-director agent".

## IP types

- **Shared IP**: many senders on one pool. Reputation is the pool's;
  the ESP polices it. Fits low and irregular volume.
- **Dedicated IP**: yours alone; you carry the whole reputation and
  must warm it. A new address has no history and mail from it may go
  to junk or be blocked; warm-up takes about two to six weeks,
  depending on the provider, starting with the most active users
  [S6117].
- **Several dedicated IPs**: one per message type (service against
  promotional), which Gmail advises where you send from more than one
  address [S6100].

## Rules: rule, start, depart, trap

1. **Match IP to volume and rhythm.** Start: shared below a steady
   volume of roughly 100,000 messages a month [judgment]. Depart: a
   brand with strict control needs, or a mailing with a very high
   peak, may want dedicated sooner. Trap: a dedicated IP for a sender
   that mails twice a quarter; it never builds reputation.
2. **Warm on a schedule, not a hunch.** Start: the pack's
   [volume ramp](../../frameworks/volume-ramp.md) and the provider's own
   automatic warm-up where it has one [S6117]. Trap: a campaign
   deadline that ends the ramp early.
3. **Authenticate with your own domain.** Start: a branded sending
   domain and DKIM keys on it, not the ESP's default. Trap: leaving
   the ESP's shared DKIM, so reputation is not the client's.
4. **Check the exit before the entry.** Start: can you export
   contacts, suppressions and templates? Trap: a platform that keeps
   the suppression list.
5. **Read the vendor's limits yourself.** Start: sending caps, API
   rate limits, webhook retries, data region. See the
   [ESP reference](esp-reference.md).

## Choosing

- **Shared IP on a reputable ESP** fits a shop sending a weekly
  newsletter and flows; not a sender with a spiky 500,000-message
  promotion, where a pool's neighbours decide the outcome.
- **Dedicated IP with a warm-up plan** fits steady high volume and a
  clean engaged list; not a list with unknown consent.
- **Transactional on its own subdomain and IP, marketing elsewhere**
  fits any client that sends receipts and promotions; not a sender
  whose volume is too small to split
  ([transactional](transactional-and-newsletter.md)).

State in the brief why the choice fits and why the nearest does not.

## Quality gate

IP type argued from volume and rhythm; warm-up schedule attached;
own-domain DKIM on; export tested; no price quoted unread.
