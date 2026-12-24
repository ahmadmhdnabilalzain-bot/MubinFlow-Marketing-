# Worked example: platform leads against the log (Reef Fujairah Dive)

A dive school (invented) runs a lead-form ad in November 2026. The
ad platform says 188 leads. The school's form log says 130 rows.

1. Sources ranked: the first-party log first. Both cover 1 to 30 Nov.
2. iOS: the platform shows iOS 96, Android 62, desktop 30. iOS is the
   biggest family, yet people who decline tracking at the system prompt
   cannot be attributed, so it should run under the log, not over.
3. A jump: of the iOS 96, 26 came before 14 Nov (about 2 a day) and 70
   from 14 Nov (about 4 a day). Android and desktop did not move. That
   is a double-fire from the 14 Nov site release; halve the 70 only.
4. Duplicates: 6 log rows repeat the same phone within a day; the log
   falls from 130 to 124 rows.
5. Run: `reconcile-leads.mjs --log 124 --platform
   ios=26,ios-late=70,android=62,desktop=30 --factor ios-late:2`
   Output: platform total 188; reconciled 153; log 124; gap +29
   (23.4%): platform is over the log; look for duplicates.

Report: reconciled platform figure 153 against a first-party log of
124. The remaining 29 sit over the log, so some iOS leads are still
counted twice or the form fired on reload. What would close it: a
server-side event with the form's row id as the dedup key. Cost per
lead uses the 124. Spend on the client's own ad account is not on our
invoice.
