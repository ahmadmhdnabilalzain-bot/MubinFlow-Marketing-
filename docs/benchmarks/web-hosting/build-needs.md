# What the build must include (top ten) and what is not done

1. **A host-access playbook** per host type (cPanel, Plesk,
   WordPress, Vercel, Netlify, Cloudflare, Webflow, Shopify, Wix):
   permission to ask for, grant steps, revoke steps, backup,
   rollback; one page each. Facts in this folder.
2. **A secure access request** (the app form) naming permission,
   reason and end date; secrets only in the secret store.
3. **Narrowest access first**: folder-limited SFTP, project-scoped or
   zone-scoped tokens, application password for one named user.
4. **Expiry on every token** that allows it, and a revoke advice with
   the exact screen in the hand-over note, checked next day.
5. **Back up first** and restore once on staging before any live
   change; copies kept off the host.
6. **Staging with noindex plus authentication**, client's written
   approval before live.
7. **Mail-safe DNS order**: export, change the web record only,
   copy every record before any name-server move, test SPF, DKIM and
   DMARC after.
8. **Rollback written per host type** and the protective-action rule.
9. **Builder honesty**: say at once what Webflow, Shopify and Wix
   cannot do from outside, and quote a rebuild separately.
10. **UAE rules**: `.ae` eligibility by policy 1.1, registrar and
    authorisation code stay with the client, no data-residency claim.

## Not done

- Plesk backup guide not read in full; Plesk and Wix collaborator
  roles, Netlify team roles, Cloudflare Workers rollbacks not read.
- Webflow, Wix and UAE-host facts rest on search summaries (marked
  re-read); host prices are vendor claims.
- Tool licences marked `[judgment]` need checking in each repository.
- WordPress plugin backups, Plesk staging, Webflow DNS records and
  Shopify domain records were not studied.
- `aeda.ae` pages did not load; current `.ae` policy beyond 1.1
  unconfirmed.
