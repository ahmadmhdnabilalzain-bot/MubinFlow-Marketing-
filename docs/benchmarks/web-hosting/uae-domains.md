# `.ae` domains and UAE specifics

Read 2026-12-11 from the .ae domain administration's policy copy
hosted by TDRA, and its FAQ. The `aeda.ae` site itself did not load
from this environment; the policy and FAQ were read on `tdra.gov.ae`.

## Rules read

- **Policy.** Domain Name Eligibility Policy AEDA-POL-007, version
  1.1, issued 22/09/2010, listed as current in its own table. [S27]
  A 1.0 copy dated 21/04/2008 is also online; do not use it.
- **Correction to `skills/web-developer/uae.md`.** Version 1.0 said
  free-zone entities are not eligible for `co.ae`; version 1.1
  lists "commercial entities licensed in the free zones" as eligible,
  alongside a valid UAE trade licence or a UAE trade mark applicant or
  holder. That matches the pack. [S27] The newest policy may still be
  later than 1.1: confirm with the registrar. [unverified]
- **`.ae` itself** is unrestricted: no documents needed. [S27]
- **Restricted names** (`co.ae` and others) must match, abbreviate or
  be closely connected to the registrant's company, trading or trade
  mark name. Names are 2 to 63 characters, English letters, digits and
  dashes, no leading or trailing dash, no dash in positions three and
  four. [S27]
- **Licence, not ownership.** One to five years; the registrant must
  have the right to use the name. The registry can revoke a licence
  for breach. [S27]
- **Registrars.** Registration, renewal and contact changes go
  through accredited registrars; resellers sit behind a registrar and
  are not accredited. [S28]
- **Transfer.** The registrant may move to another accredited
  registrar without losing remaining licence time, giving the new one
  the domain's authorisation code; a password-recovery route exists.
  [S28] So the client, not the agent, holds the code.

## What the agent does and does not do

- Never buy, renew or transfer a domain (spends money; an owner
  decision) and never hold the registrar login.
- Asks the client for DNS access limited to records, or for the
  records to be added by the client, and tests afterwards.
- Do not enable DNSSEC on a `.ae` zone without checking the registrar
  (existing playbook). [unverified]

## Local hosts and region

Local cPanel resellers exist (see `hosts-shared.md`). Hosting in the
UAE is a speed choice, not a legal claim; measure from UAE mobile. [S29]

## Not found

Current TDRA policy on registrant identity checks for `.ae`, and the
exact renewal-lapse (grace) rules, were not read. [unverified]
