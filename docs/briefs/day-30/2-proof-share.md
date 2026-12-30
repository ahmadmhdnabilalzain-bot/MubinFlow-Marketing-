# Proof of step 2, shared out

The version is 0ba5f9887d. Code after it on the lead's branch is the same;
only docs, org lists and the ledger differ. You change no program code.

Read `docs/briefs/next-lead/2-proof.md` (how to run everything, sections 1
and 5) and `1-step2-state.md`. Set the runner up as section 1 says, with
`docs/verification/step2-proof/proof-tools.patch` applied on
`claude/w-prove`. Your message names your parts. The branches of rigs that
section 5 names may be read and their tools copied to a throwaway tree.

For each part: run it on a clean tree of 0ba5f9887d, read the output
yourself, write one line (command, result, counts). A red: run it alone
again; then find the cause to the line and say whether it is the program or
the rig. Do not mend the program: tell the lead at once, one message for
each real fault, with the way to repeat it.

Nothing is committed but `docs/verification/step2-proof/z2-<your letter>.txt`
on your branch: commands, counts, times, no weakness written out.
