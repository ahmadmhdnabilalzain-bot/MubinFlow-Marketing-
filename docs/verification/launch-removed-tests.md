# Assertions of the two test files removed with the old launch path

Removed in 372b205fd: `packages/site-deploy/tests/elsewhere.test.ts` and
`review-delete.test.ts`. Paths below are in `packages/site-deploy/tests`
unless given in full. "restored" means written back on this branch.
A list, not a wide table, for the line limit.

- cPanel publish is ok, at the domain's https address
  held by: restored-cpanel, publishes
- the domain serves the new pages
  held by: restored-cpanel, publishes
- the live record holds the build's fingerprint
  held by: restored-cpanel, publishes
- the order's state holds no key
  held by: restored-cpanel, publishes
- a second run says already live
  held by: restored-cpanel, publishes
- a second run makes no call
  held by: changed: it reads the host, writes nothing (restored-cpanel,
  already-live)
- a failed read-back leaves the old site served
  held by: restored-cpanel, read-back
- a failed read-back leaves no file of ours in theirs
  held by: restored-cpanel, read-back (their files byte for byte)
- a failed read-back counts once, nothing recorded live
  held by: restored-cpanel, read-back
- unapproved build is refused, old site served
  held by: restored-cpanel, not approved
- cPanel waits for a confirmed backup before writing over a file
  held by: gone by design: the switch writes over no file of theirs
  (launch-switch, keeps their copy)
- the confirmation gate names the files, then lets it go on
  held by: review-host-backup; apps/web/tests/host-backup
- a confirmation for another folder does not count
  held by: review-host-backup (restored)
- a confirmation for another publish does not count
  held by: review-host-backup (restored)
- a file changed since it was confirmed asks again
  held by: apps/web/tests/host-backup
- WordPress: a capital-named file leaves their page as it was
  held by: review-delete (restored)
- files: nothing removed where the server ignores capitals
  held by: review-delete (restored: the write is now refused)
- files: a file they added after the copy stays
  held by: review-delete (restored: write and rollback refused)
- DNS: a record they added meanwhile survives
  held by: review-delete (restored)
