# Worked case: Zahra Home, a surge after a product fault

> Part of the ads management service (LEDGER 4uo), not content creation.

Invented client, a small-appliance brand in Sharjah. A batch of kettles
with a loose lid is recalled at 10:00. By 11:00, 30 mentions arrive.
Method: [intent classes](../frameworks/intent-classes.md), "A copied
post, and bystanders".

## A copied post, and bystanders

Order wording on file: "Order 7731 kettle lid cracked on first use".
The surge window is minutes 0 to 60 after the recall post. Rows (shown
in part):

- m01: account 2 days old, 6 followers, minute 12, "Order 7731 kettle
  lid cracked on first use, scam brand". No order on file.
- m02: account 3 days old, 4 followers, minute 14, identical words to
  m01. No order on file.
- m03: account 1,100 days old, 640 followers, minute 20, "my kettle lid
  is loose, what do I do". Order on file.
- m04: account 900 days old, 2,300 followers, minute 30, "my cousin in
  Al Nahda got one of those kettles". No order on file.

Apply by reading `scripts/coordination-flags.mjs surge.json`:
m01 is copied, new-account, few-followers, in-surge: coordinated. m02
is new-account, few-followers, in-surge, identical: coordinated. m03 has
an order: customer. m04 has one flag (in-surge) and no order: other.

## Steps applied

1. Two or more flags and no order on file: m01 and m02 are reported by
   the platform steps, not answered, and kept out of the customer count.
2. Labels: customer, coordinated, other. m04 is a bystander and a
   second-hand story: no customer reply.
3. "Al Nahda" exists in Sharjah and Dubai. Ask the client which before
   attributing m04's story to a branch or a route.
4. Report by class across all 30 mentions: 14 customers, 9 coordinated,
   7 other. The three sum to 30.

## Finished output

- Customer replies drafted for the 14, safety routing level 3 for the
  lid fault ([escalation speed](../frameworks/escalation-speed.md)).
- 9 reported, none answered, none counted as customers.
- 7 other: no reply; one question to the client about the place name.
