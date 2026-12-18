# w-logo-list (am-9)

The signed intake of order mubinflow-ae-site keeps four logo files in
one comma-joined string in `brandSource.logo.file`. The council dropped
every draft ("only 0 drafts held the fixed facts") and the rehearsal
gate (LEDGER 4mq) blocked a paid run.

Fix: one normaliser (`marketingLogoFiles`, twin `logoFiles`) gives the
kept files as a list, primary first; a draft keeps the brand when its
logo is one of them; signing refuses a joined string (`logo-file-joined`).

Live proof (free, scripted): `output.txt` holds the council
`--rehearse` run on a copy of the real order (jobs copied from
origin/claude/w-site-mubinflow into a scratch dir, `MF_JOBS_ROOT`
pointing at the copy, nothing written to `jobs/`). Before the fix the
same run was refused (lab/w-site-mubinflow/council/rehearse2.txt); now
it passes. No paid council was run.
